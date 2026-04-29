// State 
let simNodes = [];
let simEdges = [];
let selectedNode = null;
let nodeDegMap = {};   // degree of each node, set in buildNetwork
let globalMaxDeg = 0;  // max degree across all nodes, set in buildNetwork
let selectedBucket = null; // currently highlighted legend bucket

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
    // Compute degree for each node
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

    // Layout: full sidebar width, label sits above each bar
    const sidebarW = document.getElementById("sidebar").clientWidth;
    const pad = { top: 4, right: 30, bottom: 44, left: 8 };
    const W = sidebarW - 16;
    const plotW = W - pad.left - pad.right;
    const barH = 16;      // bar rectangle height
    const labelH = 13;    // height reserved for name label above bar
    const gap = 6;        // gap between rows
    const rowH = labelH + barH + gap;
    const chartH = top10.length * rowH;
    const H = pad.top + chartH + pad.bottom;

    const svg = d3.select("#barchart")
        .attr("width", W)
        .attr("height", H);

    svg.selectAll("*").remove();

    const maxDeg = d3.max(top10, d => d.degree) || 1;
    const xScale = d3.scaleLinear().domain([0, maxDeg]).range([0, plotW]);

    const g = svg.append("g").attr("transform", `translate(${pad.left},${pad.top})`);

    // Subtle vertical gridlines
    const tickVals = [0, Math.round(maxDeg * 0.25), Math.round(maxDeg * 0.5), Math.round(maxDeg * 0.75), maxDeg];
    tickVals.forEach(v => {
        g.append("line")
            .attr("x1", xScale(v)).attr("x2", xScale(v))
            .attr("y1", 0).attr("y2", chartH)
            .attr("stroke", "#f9e3d4")
            .attr("stroke-opacity", 0.2)
            .attr("stroke-dasharray", "3,3");
    });

    // Bar rows
    const rows = g.selectAll("g.bar-row")
        .data(top10)
        .join("g")
        .attr("class", "bar-row")
        .attr("transform", (_, i) => `translate(0,${i * rowH})`)
        .style("cursor", "pointer")
        .on("click", (_, d) => {
            const live = simNodes.find(n => n.Id === d.Id);
            if (live) selectNode(live);
        });

    // Character name label above the bar
    rows.append("text")
        .attr("class", "bar-label")
        .attr("x", 0)
        .attr("y", labelH - 2)
        .attr("text-anchor", "start")
        .text(d => d.Label.length > 20 ? d.Label.slice(0, 19) + "…" : d.Label);

    // Bar rectangle 
    rows.append("rect")
        .attr("class", "bar")
        .attr("x", 0)
        .attr("y", labelH)
        .attr("width", d => xScale(d.degree))
        .attr("height", barH)
        .attr("rx", 2);

    // Value label just right of bar end
    rows.append("text")
        .attr("class", "bar-value")
        .attr("x", d => xScale(d.degree) + 3)
        .attr("y", labelH + barH / 2 + 4)
        .text(d => d.degree);

    // x-axis baseline
    g.append("line")
        .attr("x1", 0).attr("x2", plotW)
        .attr("y1", chartH).attr("y2", chartH)
        .attr("stroke", "#f9e3d4")
        .attr("stroke-width", 1.5);

    // x-axis ticks + tick labels
    tickVals.forEach(v => {
        const tx = xScale(v);
        g.append("line")
            .attr("x1", tx).attr("x2", tx)
            .attr("y1", chartH).attr("y2", chartH + 5)
            .attr("stroke", "#f9e3d4");
        g.append("text")
            .attr("class", "axis-tick")
            .attr("x", tx)
            .attr("y", chartH + 16)
            .attr("text-anchor", "middle")
            .text(v);
    });

    // x-axis title
    g.append("text")
        .attr("class", "axis-label")
        .attr("x", plotW / 2)
        .attr("y", chartH + 34)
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
    selectedBucket = null;
    d3.selectAll(".node").classed("faded", false).classed("active", false);
    d3.selectAll(".link").classed("faded", false).classed("active", false);
    // Reset any swatch highlights
    d3.selectAll(".swatch-rect").attr("stroke", "none").attr("stroke-width", 0);
    d3.select("#info-text").text("Click a character or bar to explore their connections");
}

// Color Legend, click to highlight
function buildLegend(maxDeg) {
    const legendSel = d3.select("#color-legend");
    legendSel.selectAll("*").remove();

    const W = document.getElementById("sidebar").clientWidth - 16;

    const numBuckets = 10;
    const perRow = 5;
    const buckets = Array.from({ length: numBuckets }, (_, i) => {
        const lo = Math.round((i / numBuckets) * maxDeg);
        const hi = i === numBuckets - 1
            ? maxDeg
            : Math.round(((i + 1) / numBuckets) * maxDeg) - 1;
        const t = (i + 0.5) / numBuckets;
        const col = i % perRow;
        const row = Math.floor(i / perRow);
        return { lo, hi, color: d3.interpolateWarm(t), index: i, col, row };
    });

    const swatchH = 18;
    const labelH = 28;   // two lines of label below each swatch (lo + hi)
    const rowH = swatchH + labelH + 4;
    const swatchW = Math.floor((W - (perRow - 1) * 2) / perRow);
    const titleH = 28;   // two lines of title
    const H = titleH + 2 * rowH + 6;

    const svg = legendSel
        .attr("width", W)
        .attr("height", H);

    // Two-line title using tspan
    const titleEl = svg.append("text")
        .attr("class", "chart-title")
        .attr("x", 0).attr("y", 12)
        .attr("text-anchor", "start");
    titleEl.append("tspan").text("Node Color: Connections");
    titleEl.append("tspan")
        .attr("x", 0).attr("dy", "1.2em")
        .text("(click a swatch to highlight)");

    const g = svg.append("g").attr("transform", `translate(0,${titleH})`);

    function applyBucketSelection(bucket) {
        if (selectedBucket !== null && selectedBucket === bucket.index) {
            selectedBucket = null;
            d3.selectAll(".node").classed("faded", false).classed("active", false);
            d3.selectAll(".link").classed("faded", false);
            d3.select("#info-text").text("Click a character or bar to explore their connections");
            g.selectAll(".swatch-rect").attr("stroke", "none").attr("stroke-width", 0);
            return;
        }
        selectedBucket = bucket.index;
        selectedNode = null;

        d3.selectAll(".node")
            .classed("faded", nd => {
                const deg = nodeDegMap[nd.Id] || 0;
                return deg < bucket.lo || deg > bucket.hi;
            })
            .classed("active", false);

        d3.selectAll(".link")
            .classed("faded", e => {
                const sd = nodeDegMap[e.source.Id] || 0;
                const td = nodeDegMap[e.target.Id] || 0;
                return (sd < bucket.lo || sd > bucket.hi) && (td < bucket.lo || td > bucket.hi);
            });

        const matchCount = simNodes.filter(n => {
            const deg = nodeDegMap[n.Id] || 0;
            return deg >= bucket.lo && deg <= bucket.hi;
        }).length;

        d3.select("#info-text")
            .text(`Highlighting ${matchCount} characters with ${bucket.lo}\u2013${bucket.hi} connections`);

        g.selectAll(".swatch-rect")
            .attr("stroke", d => d.index === bucket.index ? "#fff" : "none")
            .attr("stroke-width", d => d.index === bucket.index ? 2 : 0);
    }

    buckets.forEach(b => {
        const x = b.col * (swatchW + 2);
        const y = b.row * rowH;

        const sg = g.append("g")
            .attr("class", "swatch-group")
            .style("cursor", "pointer")
            .on("click", () => applyBucketSelection(b));

        sg.append("rect")
            .attr("class", "swatch-rect")
            .datum(b)
            .attr("x", x).attr("y", y)
            .attr("width", swatchW).attr("height", swatchH)
            .attr("rx", 2)
            .attr("fill", b.color)
            .attr("stroke", "none");

        // Two-line label: lo on first line, hi on second line
        const labelEl = sg.append("text")
            .attr("class", "axis-tick")
            .attr("x", x + swatchW / 2)
            .attr("y", y + swatchH + 11)
            .attr("text-anchor", "middle");
        labelEl.append("tspan").text(b.lo);
        labelEl.append("tspan")
            .attr("x", x + swatchW / 2)
            .attr("dy", "1.2em")
            .text(b.hi);
    });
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
    nodeDegMap = degMap;
    globalMaxDeg = maxDeg;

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
    buildLegend(maxDeg);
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