import cytoscape from "cytoscape";
let cy = null;

import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'

async function loadGraph() {
  const nodes = await fetch("/people.json").then((res) => res.json());
  const edges = await fetch("/relationships.json").then((res) => res.json());

  cy = cytoscape({
    container: document.getElementById("cy"),
    elements: [...nodes, ...edges],
    style: [
      {
        selector: "node",
        style: {
          color: "#cdd6f4",
          "text-valign": "center",
          "text-halign": "center",
          "text-outline-width": 2,
          "background-color": "#585b70",
          "text-outline-color": "#585b70",
          label: "data(label)",
          "font-size": 12,
        },
      },
      {
        selector: 'node[type="main"]',
        style: {
          "color": "#181825",
          "background-color": "#cba6f7",
          "text-outline-color": "#cba6f7",
        },
      },
      {
        selector: "edge",
        style: {
          width: 2,
          "line-color": "#6c7086",
          "target-arrow-shape": "triangle",
          "target-arrow-color": "#6c7086",
          "source-arrow-color": "#6c7086",
          "curve-style": "bezier",
        },
      },
      {
        selector: 'edge[type="main"]',
        style: {
          "line-color": "#cba6f7",
          "target-arrow-color": "#cba6f7",
          "source-arrow-color": "#cba6f7",
        },
      },
      {
        selector: 'edge[type="past"]',
        style: {
          "line-style": "dashed",
          "line-color": "#7f849c",
          "target-arrow-color": "#7f849c",
          "source-arrow-color": "#7f849c",
          display: "none",
        },
      },
      {
        selector: 'edge[type="wants"]',
        style: {
          "line-style": "dotted",
          "line-color": "#b4befe",
          "target-arrow-color": "#b4befe",
          "source-arrow-color": "#b4befe",
        },
      },
      {
        selector: 'edge[mutual="true"]',
        style: {
          "source-arrow-shape": "triangle",
        },
      },
      {
        selector: 'node[type="past"]',
        style: {
          display: "none", // Start hidden
        },
      },
    ],
    layout: {
      name: "cose",
      animate: true,
      fit: true,
      padding: 30,
      randomize: false,
      nodeOverlap: 2,
      idealEdgeLength: function (edge) {
        return 200;
      },
      edgeElasticity: function (edge) {
        return 100;
      },
      nestingFactor: 9,
      gravity: 0.5,
      numIter: 10000,
      componentSpacing: 200,
      nodeRepulsion: function (node) {
        return 800000;
      },
    },
  });
}

function togglePast(show) {
  if (!cy) return;
  cy.style()
    .selector('edge[type="past"]')
    .style("display", show ? "element" : "none")
    .selector('node[type="past"]')
    .style("display", show ? "element" : "none")
    .update();
}

function toggleLabels(show) {
  if (!cy) return;
  // When labels are hidden we set the node label to an empty string;
  // when shown we restore to the node's data(label).
  cy.style()
    .selector("node")
    .style("label", show ? "data(label)" : "")
    .update();
}

loadGraph().then(() => {
  const pastCheckbox = document.getElementById("togglePast");
  const labelsCheckbox = document.getElementById("toggleLabels");

  // Keep previous behavior: past relationships start hidden
  pastCheckbox.checked = false;

  pastCheckbox.addEventListener("change", (e) => {
    togglePast(e.target.checked);
  });

  if (labelsCheckbox) {
    // labelsCheckbox may be absent depending on markup; only wire if present
    labelsCheckbox.addEventListener("change", (e) => {
      toggleLabels(e.target.checked);
    });
  }

  // Apply initial states after cytoscape is ready
  togglePast(pastCheckbox.checked);
  if (labelsCheckbox) {
    toggleLabels(labelsCheckbox.checked);
  }
});
