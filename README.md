Where do the bikes go? 

Project Overview
This project explores how CitiBike movement changes throughout a regular day in NY using data from June 2013. It focuses on identifying station imbalances, daily movement patterns, and differences between morning and evening commuting hours.

Interactive Visualization: https://observablehq.com/@ceren-serpin/where-do-the-bikes-go
The visualization includes: 
- Animated bike movement across 48 half-hour intervals
- Color coded station imbalances
- Circle sizes representing the magnitude of net bike movement
- Directional arrows representing the top 20 routes per interval
- Play/Pause controls and a time slider
- Station-Level tool tips

Dataset
The original dataset comes from CitiBike System Data, using June 2013 trip records. 
NYC Borough boundaries are from the NYC Maps repository. 

Technologies Used
- Python
- Pandas
- Jupyter Notebook
- Altair
- JavaScript
- D3.js
- Observable

Project Files
- data_prep.ipynb : Data Cleaning, transformation, and aggregation.
- static_visualization_ipynb : Static visualizations comparing six times throughout the day.
- static_visualization.html : Exported static visualization.
- station_imbalances.csv : Processed station level arrivals, departures, and net changes.
- station_flows.csv : Processed route-level trip data
- 943d02a567c96b5c.js : Observable Visualization code
- Where do the bikes go_.html : Interactive Visualization
- requirements.txt : python dependencies

Reproducing the Animation 
1. Download or clone this repository
2. Install the python dependencies
3. Download the June 2013 Citi Bike trip dataset and put it in the project directory
4. Make sure the file name matches the filename referenced in data_prep.ipynb
5. Run data_prep.ipynb to generate the static visualization
6. Open the observable notebook to explore the interactive visualization

Key Findings
- Station imbalances are particularly noticeable during morning and evening commuting hours. 
Several areas that gain bikes in the morning experience the opposite pattern in the evening.
- These patterns demonstrate how daily travel behavior contributes to bicycle redistribution across the city and why
bike-sharing systems may require active rebalancing.
The analysis measures averages net bike movement rather than actual bicycle availability at individual stations.

Video Presentation
https://www.loom.com/share/e5f413b5d7c14f3383fbc2a6dd7d93f0
