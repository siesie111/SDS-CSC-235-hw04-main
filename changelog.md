# Changelog

In order to receive a regrade on this submission you **must** fully answer the following. Incomplete or missing answers will result in no regrade. 

## 1. Clearly list all changes you made from your last submission to this submission.

**index.html:**
- Added `<svg id="color-legend"></svg>` to the sidebar so the color legend has a container to render into.
- Fixed the id from `"color legend"` (space) to `"color-legend"` (hyphen) to match the JS selector.

**index.js:**
- Removed the redundant SVG chart title ("Top 10 Characters by Connections") that was overlapping the HTML `<h2>` heading — the heading already serves as the chart title.
- Fixed a broken template literal bug: `barsG` was using single quotes instead of backticks, so the bars group was never offset and all bars stacked on top of each other.
- Restructured the bar chart layout: bars now span the full sidebar width, with character name labels placed above each bar (instead of right-aligned beside it), freeing more horizontal space for the bars.
- Added subtle vertical gridlines at 0%, 25%, 50%, 75%, and 100% of the max value for easier reading.
- Added 5 x-axis tick marks with numeric values and the axis title "Number of Connections".
- Fixed `buildLegend()`: renamed a typo variable (`sovg` → `svg`) that was causing a JS crash.
- Replaced the plain gradient color legend with 5 discrete colored swatches, each labeled with the exact connection range it represents (e.g. 0–24, 25–48), using the same `d3.interpolateWarm` palette as the network nodes.
- Added click-to-highlight on legend swatches: clicking a swatch fades all nodes and edges outside that connection range, and highlights the matching ones. The footer bar updates with a count of matching characters.
- Clicking the same swatch again deselects and restores the full network.
- Added `nodeDegMap`, `globalMaxDeg`, and `selectedBucket` as module-level state variables so `buildLegend` can access degree data for filtering.
- Updated `clearSelection()` to also reset `selectedBucket` and remove swatch highlight borders.

**style.css:**
- Added `.chart-title`, `.axis-label`, and `.axis-tick` styles for the new SVG text elements.
- Added a hover color change on bars (`.bar:hover`) so bars look clearly clickable.
- Added `#color-legend { margin-top: 12px; display: block; }` to space the legend below the bar chart.

**sketch.txt:**
- Updated the visualization plan to describe the new bar chart layout (full-width bars, labels above bars, gridlines, 5 tick marks).
- Added a description of the color legend and its click-to-highlight interaction.
- Added a new interaction item (item 2) describing how clicking a legend swatch highlights nodes by connection range.

**test.txt:**
- Rewrote both analysis tasks as genuine analytical questions rather than procedural instructions (e.g. "which characters remain well-connected at high weight thresholds?" rather than "drag the slider to 64").


## 2. Reflect on your experience prioritizing, working on, and completing this assignment. Moving forward, what changes will you make in these areas to work towards better first submissions of assignments? 

I will split the website into small separate sections, and check if the elements contained in each section match the expectations for the homework. This splitting-sections technique will help me avoid being overwhelmed by the entire website, and instead focus on one section at a time to be more detailed and careful. I will also write down a checklist of required visualization elements (title, axis labels, legend, etc.) before starting to code, and use it as a review step after finishing each section.

## 3. Reflect on your learning from this resubmission. What content were you shaky on in the pervious submission, and how did you augment your learning to do better in this submission? What learning strategies did this redo help you develop that you will use on future first submissions of assignments? 

I was shaky on making sure that I include all required elements (labeled axes, legends with meaningful ranges, titles, etc.) when creating a visualization like a bar chart. I went back and reviewed the class slides on bar charts and other visualization types to remind myself what each element is for and why it matters for the reader. I also learned to look more carefully for JavaScript bugs like broken template literals and typo variable names, which caused silent rendering failures that were hard to debug just by looking at the output. This redo helped me realize that writing down everything we have learned about a visualization before coding — as a checklist — is a practical way to avoid missing required elements on first submissions.