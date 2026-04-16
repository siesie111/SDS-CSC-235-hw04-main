# Changelog

In order to receive a regrade on this submission you **must** fully answer the following. Incomplete or missing answers will result in no regrade. 

## 1. Clearly list all changes you made from your last submission to this submission.

In index.html, I add the color legend svg to the sidebar

In index.js, 
1. I added a "Top 10 Characters by Connections" title above the bar chart
2. I added an x-axis line and label ("Number of Connections") below the bars
3. I added a buildLegend() function that draws a gradient color legend in the sidebar explaining that node color encodes degree (purple = fewer connections, yellow = more connections)

In style.css, 
1. I added .chart-title and .axis-label styles for the new text elements
2. I added a hover color change on bars (.bar:hover) so they look clearly clickable

In text.txt, I rewrote both task questions as genuine analysis questions (what patterns exist? which characters are central vs. peripheral?) rather than procedural instructions ("click the bar chart")


## 2. Reflect on your experience prioritizing, working on, and completing this assignment. Moving forward, what changes will you make in these areas to work towards better first submissions of assignments? 

I will split the website into small separate sections, and check if the elements contained in each sections matches the expectations for the homework. This splitting sections technique will help me to not be overwhelmed by the entire website, and rather focus on one section at a time to be more detailed and careful. 

## 3. Reflect on your learning from this resubmission. What content were you shaky on in the pervious submission, and how did you augment your learning to do better in this submission? What learning strategies did this redo help you develop that you will use on future first submissions of assignments? 

I was shaky on making sure that I include all elements(labeling x and y axis, including legends, including title, etc.) necesary when creating a visualization like bar chart. I went back and reviewed the slides where we talked about bar charts and other visualizations, and what elements should we include in each to make it a clear and informational visualization. This redo helps me to realize that it will be helpful to write down everything we have learned about the visualization before starting to code. This written note can serve as a checklist to double check after we have done coding to avoid being overwhelmed. 