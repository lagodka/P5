const WIDTH_MM = 254;
const HEIGHT_MM = 254;
const PAD_MM = 25.4;
const DPI = 100;

// const WIDTH = Math.ceil(WIDTH_MM / 25.4 * DPI);
// const HEIGHT = Math.ceil(HEIGHT_MM / 25.4 * DPI);
// const PAD = Math.ceil(PAD_MM / 25.4 * DPI);

const WIDTH = 1000;
const HEIGHT = 1000;
const PAD = 100;

const GRID_X = 10;
const GRID_Y = 10;

const CELL_W = (WIDTH - 2 * PAD) / GRID_X;
const CELL_H = (HEIGHT - 2 * PAD) / GRID_Y;

const SEED = 12345;

function setup() {
    randomSeed(SEED);
    createCanvas(WIDTH, HEIGHT);
    background(255);
    noLoop();
    strokeWeight(0.5);
}

function drawGrid() {
    background(255);

    for (let col = 0; col < GRID_X; col++) {
        for (let row = 0; row < GRID_Y; row++) {
            let x = PAD + col * CELL_W;
            let y = PAD + row * CELL_H;

            drawRects(x, y, CELL_W, CELL_H);
            // Create a random patch for the cell
            createPatch(x, y, CELL_W, CELL_H);

            // Draw grid lines
            stroke(0);
            noFill();
            rect(x, y, CELL_W, CELL_H);
        }
    }
}

function drawRects(x, y, w, h) {
    noStroke()
    let n = floor(random(1, 3)) * 2;

    let wn = w / n;
    let hn = h / n;

    for (let row = 0; row < n; row++) {
        for (let col = 0; col < n; col++) {
            if (random() < 0.5) {
                fill(random(100, 240));
                rect(x + row * wn, y + col * hn, wn, hn);
            }
        }
    }
}

function molnarTriangles(x, y, w, h, both = true) {
    fill("red");
    stroke(0);
    let xStart = x;
    let xEnd = x + w;

    if (random(1.0) < 0.5) {
        xStart = x + w;
        xEnd = x;
    }

    const nDiagonals = round(10 * pow(random(), 0.8));

    let drawUpper = random() < 0.5;

    if (both || drawUpper) {
        // Upper Triangle 
        for (let i = 1; i <= nDiagonals; i++) {
            let x1 = map(i, 0, nDiagonals, xEnd, xStart)
            let y1 = y;
            let x2 = xEnd;
            let y2 = map(i, 0, nDiagonals, y, y + h);
            line(x1, y1, x2, y2);
        }
    }

    if (both || !drawUpper) {
        // Lower Triangle 
        for (let i = 1; i <= nDiagonals; i++) {
            let x1 = map(i, 0, nDiagonals, xStart, xEnd)
            let y1 = y + h;
            let x2 = xStart;
            let y2 = map(i, 0, nDiagonals, y + h, y);
            line(x1, y1, x2, y2);
        }
    }
}

function runOne(actions) {
    const i = floor(random() * actions.length)
    actions[i]?.();
}

function runAll(actions) {
    console.log("runAll got:", actions);
    actions.forEach(fn => fn());
}

function runRandomWeighted(actions) {
    const choice = weightedPick([
        [runOne, 8],
        [runAll, 4],
        [() => { }, 1], // nothing
    ]);
    choice(actions);
}

function createPatch(x, y, w, h, index = null) {
    let xC = x + w / 2;
    let yC = y + h / 2;
    let w2 = w / 2;
    let h2 = h / 2;

    const patchTypes = [
        // Vertical split, a = left, b = right
        {
            weight: 1,
            run: () => {
                const actions = [
                    () => molnarTriangles(x, y, w2, h),
                    () => molnarTriangles(xC, y, w2, h)
                ];
                runRandomWeighted(actions);
            }
        },
        // Horizontal split, a = top, b = bottom
        {
            weight: 1,
            run: () => {
                const actions = [
                    () => molnarTriangles(x, y, w, h2),
                    () => molnarTriangles(x, yC, w, h2)
                ];
                runRandomWeighted(actions);
            }
        },
        // L-Shape with random orientation
        {
            weight: 1,
            run: () => {
                let left = random() < 0.5;
                let top = random() < 0.5;

                const actions = [
                    () => molnarTriangles(x, top ? y : yC, w, h2),
                    () => molnarTriangles(left ? x : xC, y, w2, h)
                ];
                runAll(actions);
            }
        },
        // Triangle
        {
            weight: 1,
            run: () => {
                const actions = [
                    () => molnarTriangles(x, y, w, h, false)
                ];
                runAll(actions);
            }
        },
    ];

    const patch = index !== null
        ? patchTypes[index]
        : weightedPick(
            patchTypes.map(p => ([p, p.weight]))
        );

    patch.run();
}

function draw() {
    drawGrid();
}

function mousePressed() {
    drawGrid();
}

function keyPressed() {
    if (key == "s") {
        saveCanvas("gl_molnar_" + SEED + ".png");
    }
}

function weightedPick(entries) {
    let total = entries.reduce((sum, [, w]) => sum + w, 0);
    let r = random(total);

    for (const [value, weight] of entries) {
        if ((r -= weight) <= 0) return value;
    }
}
