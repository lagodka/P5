const params = new URLSearchParams(window.location.search);
const sketchName = params.get("sketch") || "sketch";

const script = document.createElement("script");
script.src = `js/sketches/${sketchName}.js`;
document.body.appendChild(script);