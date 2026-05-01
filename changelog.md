# Changelog

In order to receive a regrade on this submission you **must** fully answer the following. Incomplete or missing answers will result in no regrade. 

## 1. Clearly list all changes you made from your last submission to this submission.

**index.html:**
- Added `<svg id="color-legend"></svg>` inside a `#color-legend-container` div positioned as an overlay in the top-right corner of `#network-container`, so the legend floats above the network without overlapping the sidebar.
- Fixed the id from `"color legend"` (space) to `"color-legend"` (hyphen) to match the JS selector.
- Updated the `<h5>` subtitle to state the analytical purpose of the tool: identifying central characters and the density of their relationships, in addition to encoding descriptions.

**index.js:**
- Removed the redundant SVG chart title ("Top 10 Characters by Connections") that was overlapping the HTML `<h2>` heading.
- Fixed a broken template literal bug: `barsG` was using single quotes instead of backticks, so the bars group was never offset and all bars stacked on top of each other.
- Restructured the bar chart layout: bars now span the full sidebar width, with character name labels placed above each bar, freeing more horizontal space for the bars themselves.
- Added subtle vertical gridlines at 0%, 25%, 50%, 75%, and 100% of the max degree value.
- Added 5 x-axis tick marks with numeric values, an x-axis baseline, and the axis title "Number of Connections" below the chart.
- Added a rotated y-axis title "Character" so both axes are properly labeled.
- Increased the bar chart left margin to accommodate the y-axis title without clipping.
- Fixed `buildLegend()`: corrected a typo variable name (`sovg` -> `svg`) that was causing a JS crash.
- Replaced the plain gradient color legend with 10 discrete colored swatches in a single horizontal row overlaid on the network, each labeled with the exact connection range it represents (e.g. 0-12, 13-24), using the same d3.interpolateWarm palette as the network nodes.
- Added click-to-highlight on legend swatches: clicking a swatch fades all nodes and edges outside that connection range; a white border appears on the active swatch.
- Clicking the same swatch again deselects and restores the full network.
- The footer bar updates to show how many characters fall in the highlighted range.
- Added `nodeDegMap`, `globalMaxDeg`, and `selectedBucket` as module-level state variables so `buildLegend` can access degree data for filtering.
- Updated `clearSelection()` to also reset `selectedBucket` and remove swatch highlight borders.

**style.css:**
- Added `.chart-title`, `.axis-label`, and `.axis-tick` styles for the new SVG text elements.
- Added a hover color change on bars (`.bar:hover`) so bars look clearly clickable.
- Replaced `.header-top` flex layout (legend moved out of header) with `#color-legend-container` as `position: absolute; top: 10px; right: 10px` inside `#network-container`, with a semi-transparent dark background and border.

**sketch.txt:**
- Updated the visualization plan to reflect the final bar chart layout (full-width bars, labels above bars, both axes titled, gridlines, 10-swatch legend).
- Updated the color legend description to reflect 10 discrete swatches in a single horizontal row overlaid on the network.
- Updated the layout section to show the legend is an overlay on the network, not in the sidebar.
- Added clicking a legend swatch as a distinct interaction type.

**test.txt:**
- Rewrote both analysis tasks as genuine analytical questions rather than procedural instructions.


## 2. Reflect on your experience prioritizing, working on, and completing this assignment. Moving forward, what changes will you make in these areas to work towards better first submissions of assignments? 

I will split the website into small separate sections, and check if the elements in each section match the homework expectations. This technique will help me focus on one section at a time to be more detailed and careful. I will also write down a checklist of required visualization elements (title, both axis labels, legend with meaningful ranges, etc.) before coding, and use it as a review step after finishing each section.

## 3. Reflect on your learning from this resubmission. What content were you shaky on in the pervious submission, and how did you augment your learning to do better in this submission? What learning strategies did this redo help you develop that you will use on future first submissions of assignments? 

I was shaky on including all required elements (both axis labels, legends with meaningful data-linked ranges, descriptive titles) when creating visualizations. I reviewed the class slides on bar charts to remind myself what each element is for and why it matters. I also learned to check more carefully for JavaScript bugs like broken template literals and typo variable names. This redo helped me realize that writing a checklist of required elements before coding is a practical strategy to avoid missing things on future first submissions.