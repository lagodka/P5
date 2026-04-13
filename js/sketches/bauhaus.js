let colors = ["#eb421b", "#0d8557", "#f49abe", "#f6ba0e", "#3769c6", "#342f28"];
let cols = 6;
let rows = 6;
let margin = 20;
let shapes = [];
let grid;

const shapeFactories = [
    (c) => new RoundedSquare(c,
        Array.from({ length: 4 }, () => floor(random(2)))
    ),
    (c) => new Quadrant(c, floor(random(4)))
];

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
    redraw();
}

function setup() {
    noLoop();
    createCanvas(windowWidth, windowHeight);
    grid = new Grid(cols, rows);
    grid.populate();

    console.log(grid.cells)
    // createPattern();
}

function mousePressed() {
    // createPattern();
    redraw();
}

function pickNextColor(colors, left, top) {
    let choices = colors.filter(c => c !== left && c !== top);
    return random(choices);
}

function createPattern() {
    const shapeFactories = [
        (c) => new RoundedSquare(c,
            Array.from({ length: 4 }, () => floor(random(2)))
        ),
        (c) => new Quadrant(c, floor(random(4)))
    ];

    shapes = [];
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            let left = col > 0 ? shapes[row * cols + (col - 1)].color : null;
            let top = row > 0 ? shapes[(row - 1) * cols + col].color : null;

            let c = pickNextColor(colors, left, top);

            let shape = random(shapeFactories);
            shapes.push(shape(c));
        }
    }
}

function draw() {
    background("#efdfc0");
    const gridW = width - (2 * margin);
    const gridH = height - (2 * margin);
    grid.draw(margin, margin, gridW, gridH);
    // noStroke();

    // if (shapes.length === 0) return;

    // const w = width - (2 * margin);
    // const h = height - (2 * margin);
    // const gridSize = min(w, h);
    // const cellSize = gridSize / max(cols, rows);
    // const xOffset = margin + (w - gridSize) / 2;
    // const yOffset = margin + (h - gridSize) / 2;

    // for (let row = 0; row < rows; row++) {
    //     for (let col = 0; col < cols; col++) {
    //         const i = row * cols + col;
    //         const shape = shapes[i];

    //         const x = xOffset + col * cellSize;
    //         const y = yOffset + row * cellSize;

    //         shape.draw(x, y, cellSize);
    //     }
    // }
}

class Grid {
    constructor(rows, cols) {
        Object.assign(this, { rows, cols });
        this.cells = new Array(rows * cols).fill(null);
    }

    getIndex(col, row) {
        return row * this.cols + col;
    }

    inBounds(col, row) {
        return (col >= 0 && col < this.cols) && (row >= 0 && row < this.rows);
    }

    setCell(col, row, shape) {
        if (!this.inBounds(col, row)) return;
        console.log(shape)
        this.cells[this.getIndex(col, row)] = shape;
    }

    getCell(col, row) {
        if (!this.inBounds(col, row)) return;
        return this.cells[this.getIndex(col, row)];
    }

    populate() {
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                // let left = col > 0 ? this.shapes[row * this.cols + (col - 1)].color : null;
                // let top = row > 0 ? this.shapes[(row - 1) * cols + col].color : null;

                // let c = pickNextColor(colors, left, top);
                const c = random(colors);

                let shape = random(shapeFactories);
                this.setCell(col, row, shape(c));
            }
        }
    }

    draw(x, y, w, h) {
        const cellW = w / this.cols;
        const cellH = h / this.rows;

        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                const i = row * this.cols + col;
                const xC = x + col * cellW;
                const yC = y + row * cellH;

                noFill();
                stroke(0);
                rect(xC, yC, cellW, cellH);

                const shape = this.getCell(col, row);
                if (shape) {
                    shape.draw(xC, yC, cellW, cellH);
                }
            }
        }
    }
}


class RoundedSquare {
    constructor(color, corners) {
        this.color = color;
        this.corners = corners;
    }

    draw(x, y, w, h) {
        noStroke();
        fill(this.color);
        rect(x, y, w, h,
            this.corners[0] * w,
            this.corners[1] * w,
            this.corners[2] * w,
            this.corners[3] * w,
        );
    }
}

class Quadrant {
    constructor(color, start) {
        this.color = color;
        this.start = start;
    }

    draw(x, y, s, h) {
        const size = s * 2;

        let corners = [
            [0, 0, 0],
            [1, 0, HALF_PI],
            [1, 1, PI],
            [0, 1, PI + HALF_PI]
        ];

        let [ox, oy, angle] = corners[this.start];

        let cx = x + ox * size / 2;
        let cy = y + oy * size / 2;

        noStroke();
        fill(this.color);
        arc(cx, cy, size, size, angle, angle + HALF_PI);
    }
}