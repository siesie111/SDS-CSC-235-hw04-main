// State 
let simNodes = [];
let simEdges = [];
let selectedNode = null;

// Tooltip 
const tooltip = d3.select("#tooltip");

function showTooltip(event, d) {
    const degree = simEdges.filter(e => e.source.Id === d.Id || e.target.Id === d.Id).length;
    tooltip.classed("visible", true)
           .html(`<strong>${d.Label}</strong> Connections: ${degree}`);
    positionTooltip(event);
}

function positionTooltip(event) {
    const rect = document.getElementById("network-container").getBoundingClientRect();
    tooltip.style("left", (event.clientX - rect.left + 12) + "px")
           .style("top",  (event.clientY - rect.top  - 10) + "px");
}

function hideTooltip() {
    tooltip.classed("visible", false);
}

// Bar Chart 
function buildBarChart(nodes, edges) {
    // Compute connections for each node
    const degMap = {};
    nodes.forEach(n => degMap[n.Id] = 0);
    edges.forEach(e => {
        const s = e.source.Id ?? e.source;
        const t = e.target.Id ?? e.target;
        if (s in degMap) degMap[s]++;
        if (t in degMap) degMap[t]++;
    });

    const top10 = nodes
        .map(n => ({ ...n, degree: degMap[n.Id] || 0 }))
        .sort((a, b) => b.degree - a.degree)
        .slice(0, 10);

    const W = document.getElementById("sidebar").clientWidth - 32;
    const rowH = 32;
    const axisH = 30;
    const titleH = 22;
    const H = top10.length * rowH + axisH + titleH + 10;
    const labelW = 110;
    const barMaxW = W - labelW - 40;

    const svg = d3.select("#barchart")
        .attr("width", W)
        .attr("height", H);

    svg.selectAll("*").remove();

    const maxDeg = d3.max(top10, d => d.degree) || 1;

    const xScale = d3.scaleLinear()
        .domain([0, maxDeg])
        .range([0, barMaxW]);

    // Chart title 
    svg.append("text")
        .attr("class", "chart-title")
        .attr("x", W/2)
        .attr("y", 15)
        .attr("text-anchor", "middle")
        .text("Top 10 Characters by Conections")

    const barsG = svg.append("g").attr("transform", 'translate(0, ${titleH})');

    const rows = barsG.selectAll("g")
        .data(top10)
        .join("g")
        .attr("transform", (_, i) => `translate(0,${i * rowH + 4})`);
    
        // Name label
    rows.append("text")
        .attr("class", "bar-label")
        .attr("x", labelW - 6)
        .attr("y", 16)
        .attr("text-anchor", "end")
        .text(d => d.Label.length > 14 ? d.Label.slice(0, 13) + "…" : d.Label);

    // Clicking the charcter bar to focus in the network
    rows.append("rect")
        .attr("class", "bar")
        .attr("x", labelW)
        .attr("y", 4)
        .attr("width", d => xScale(d.degree))
        .attr("height", 18)
        .attr("rx", 2)
        .on("click", (_, d) => {
            // Find matching sim node (bar data is a copy, need the live node)
            const live = simNodes.find(n => n.Id === d.Id);
            if (live) selectNode(live);
        });

    // Degree value
    rows.append("text")
        .attr("class", "bar-value")
        .attr("x", d => labelW + xScale(d.degree) + 4)
        .attr("y", 16)
        .text(d => d.degree);

    // x-axis line
    const axisY = top10.length * rowH + 2;
 
    barsG.append("line")
        .attr("x1", labelW).attr("x2", labelW + barMaxW)
        .attr("y1", axisY).attr("y2", axisY)
        .attr("stroke", "#f9e3d4")
        .attr("stroke-width", 1);
 
    // x-axis ticks 
    const tickVals = [0, Math.round(maxDeg / 2), maxDeg];
    tickVals.forEach(v => {
    const tx = labelW + xScale(v);
    barsG.append("line")
        .attr("x1", tx).attr("x2", tx)
        .attr("y1", axisY).attr("y2", axisY + 4)
        .attr("stroke", "#f9e3d4")
        .attr("stroke-width", 1);
    barsG.append("text")
        .attr("class", "axis-tick")
        .attr("x", tx)
        .attr("y", axisY + 14)
        .attr("text-anchor", "middle")
        .text(v);
    });

    // x-axis title
    barsG.append("text")
    .attr("class", "axis-label")
    .attr("x", labelW + barMaxW / 2)
    .attr("y", axisY + 30)
    .attr("text-anchor", "middle")
    .text("Number of Connections");
}

// Node Selection 
function selectNode(d) {
    if (selectedNode && selectedNode.Id === d.Id) {
        clearSelection();
        return;
    }

    selectedNode = d;

    // Collect IDs of direct neighbours
    const neighbours = new Set([d.Id]);
    simEdges.forEach(e => {
        const s = e.source.Id ?? e.source;
        const t = e.target.Id ?? e.target;
        if (s === d.Id || t === d.Id) { neighbours.add(s); neighbours.add(t); }
    });

    d3.selectAll(".node")
        .classed("faded",  nd => !neighbours.has(nd.Id))
        .classed("active", nd => nd.Id === d.Id);

    d3.selectAll(".link")
        .classed("faded",  e => e.source.Id !== d.Id && e.target.Id !== d.Id)
        .classed("active", e => e.source.Id === d.Id || e.target.Id === d.Id);

    d3.select("#info-text")
        .text(`${d.Label} — ${neighbours.size - 1} connections`);
}

function clearSelection() {
    selectedNode = null;
    d3.selectAll(".node").classed("faded", false).classed("active", false);
    d3.selectAll(".link").classed("faded", false).classed("active", false);
    d3.select("#info-text").text("Click a character to explore their connections");
}

// Color Legend
function buildLegend() {
    const legendSel = d3.select("#color-legend");
    legendSel.selectAll("*").remove();
 
    const W = document.getElementById("sidebar").clientWidth - 32;
    const H = 44;
    const barW = W - 10;
    const barH = 12;
    
    const sovg = legendSel
        .attr("width", W)
        .attr("height", H);
    
    // Title
    svg.append("text")
        .attr("class", "chart-title")
        .attr("x", 0).attr("y", 12)
        .attr("text-anchor", "start")
        .text("Node Color: Degree of Connections");
    
    // Gradient bar
    const defs = svg.append("defs");
    const grad = defs.append("linearGradient").attr("id", "deg-gradient");
    const steps = 10;
    for (let i = 0; i <= steps; i++) {
        grad.append("stop")
        .attr("offset", `${(i / steps) * 100}%`)
        .attr("stop-color", d3.interpolateWarm(i / steps));
    }
 
    svg.append("rect")
        .attr("x", 0).attr("y", 18)
        .attr("width", barW).attr("height", barH)
        .attr("rx", 3)
        .attr("fill", "url(#deg-gradient)");
    
    svg.append("text")
        .attr("class", "bar-label").attr("x", 0).attr("y", 44)
        .attr("text-anchor", "start").text("Fewer connections");
    
    svg.append("text")
        .attr("class", "bar-label").attr("x", barW).attr("y", 44)
        .attr("text-anchor", "end").text("More connections");
}

// Network 
function buildNetwork(nodes, edges) {
    const container = document.getElementById("network-container");
    const W = container.clientWidth;
    const H = container.clientHeight;

    d3.select("#network").selectAll("*").remove();

    const svg = d3.select("#network")
        .attr("width", W)
        .attr("height", H);

    // Zooming network 
    const g = svg.append("g");
    svg.call(d3.zoom()
        .scaleExtent([0.1, 8])
        .on("zoom", event => g.attr("transform", event.transform))
    );

    // Connections map for sizing
    const degMap = {};
    nodes.forEach(n => degMap[n.Id] = 0);
    edges.forEach(e => {
        if (degMap[e.Source] !== undefined) degMap[e.Source]++;
        if (degMap[e.Target] !== undefined) degMap[e.Target]++;
    });
    const maxDeg = d3.max(Object.values(degMap));

    const rScale = d3.scaleSqrt().domain([0, maxDeg]).range([3, 18]);
    const wScale = d3.scaleLinear()
        .domain(d3.extent(edges, e => +e.weight))
        .range([0.5, 4]);

    // Prepare simulation data
    simNodes = nodes.map(n => ({ ...n }));
    const nodeById = Object.fromEntries(simNodes.map(n => [n.Id, n]));

    simEdges = edges
        .filter(e => nodeById[e.Source] && nodeById[e.Target])
        .map(e => ({ ...e, source: e.Source, target: e.Target }));

    const simulation = d3.forceSimulation(simNodes)
        .force("link", d3.forceLink(simEdges).id(d => d.Id).distance(60).strength(0.4))
        .force("charge", d3.forceManyBody().strength(-120))
        .force("center", d3.forceCenter(W / 2, H / 2))
        .force("collide", d3.forceCollide().radius(d => rScale(degMap[d.Id] || 0) + 2));

    // Edges
    const link = g.append("g")
        .selectAll("line")
        .data(simEdges)
        .join("line")
        .attr("class", "link")
        .attr("stroke-width", d => wScale(+d.weight));

    // Nodes
    const node = g.append("g")
        .selectAll("g")
        .data(simNodes)
        .join("g")
        .attr("class", "node")
        // Drag 
        .call(d3.drag()
            .on("start", (event, d) => {
                if (!event.active) simulation.alphaTarget(0.3).restart();
                d.fx = d.x; d.fy = d.y;
            })
            .on("drag", (event, d) => { d.fx = event.x; d.fy = event.y; })
            .on("end", (event, d) => {
                if (!event.active) simulation.alphaTarget(0);
                d.fx = null; d.fy = null;
            })
        );

    node.append("circle")
        .attr("r", d => rScale(degMap[d.Id] || 0))
        .attr("fill", d => d3.interpolateWarm((degMap[d.Id] || 0) / maxDeg));

    // Only label high-degree nodes to reduce clutter
    node.filter(d => (degMap[d.Id] || 0) >= maxDeg * 0.3)
        .append("text")
        .attr("dy", d => rScale(degMap[d.Id]) + 10)
        .attr("text-anchor", "middle")
        .text(d => d.Label);

    // Node interactions: tooltip + click selection 
    node
        .on("mouseover", (event, d) => showTooltip(event, d))
        .on("mousemove", positionTooltip)
        .on("mouseout",  hideTooltip)
        .on("click", (event, d) => { event.stopPropagation(); selectNode(d); });

    // Click background to deselect
    svg.on("click", clearSelection);

    simulation.on("tick", () => {
        link.attr("x1", d => d.source.x).attr("y1", d => d.source.y)
            .attr("x2", d => d.target.x).attr("y2", d => d.target.y);
        node.attr("transform", d => `translate(${d.x},${d.y})`);
    });

    buildBarChart(simNodes, simEdges);
    buildLegend();
}

// Weight Filter 
document.getElementById("weight-filter").addEventListener("input", function () {
    const minW = +this.value;
    document.getElementById("weight-value").textContent = minW;

    const visibleEdges = new Set();
    const activeIds = new Set();

    simEdges.forEach(e => {
        if (+e.weight >= minW) {
            visibleEdges.add(e);
            activeIds.add(e.source.Id);
            activeIds.add(e.target.Id);
        }
    });

    d3.selectAll(".link").style("display", e => visibleEdges.has(e) ? null : "none");
    d3.selectAll(".node").style("display", d => activeIds.has(d.Id)  ? null : "none");
    d3.select("#info-text")
        .text(`Showing ${activeIds.size} characters and ${visibleEdges.size} connections (min. strength: ${minW})`);

    buildBarChart(
        simNodes.filter(n => activeIds.has(n.Id)),
        [...visibleEdges]
    );
});

// Reset 
document.getElementById("reset-btn").addEventListener("click", () => {
    document.getElementById("weight-filter").value = 1;
    document.getElementById("weight-value").textContent = "1";
    d3.selectAll(".link").style("display", null);
    d3.selectAll(".node").style("display", null);
    buildBarChart(simNodes, simEdges);
    clearSelection();
});

// Load Data 
Promise.all([
    d3.csv("asoiaf-all-nodes.csv"),
    d3.csv("asoiaf-all-edges.csv")
]).then(([nodes, edges]) => {
    buildNetwork(nodes, edges);
}).catch(err => {
    console.error("Failed to load data:", err);
});