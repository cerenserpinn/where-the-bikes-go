const _3 = (md) => {
return (
md`# Where do the bikes go?`
)
};

const _11 = (md) => {
return (
md`This project expores how CitiBike movement changes throughout a typical weekday in June 2013. The goal is to understand where bikes accumulate, where departures exceed arrivals, and how these patterns change throughout the day.

The interactive map displays station-level bike imbalances in 30-minute intervals. Blue circles represent stations gaining bikes, red circles represent stations losing bikes, and gray circles represent balanced stations. Larger circles indicate greater imbalances, while arrows represent the 20 most frequently reaveled routes during each time interval.

Use the playback button to watch the daily movement patterns or manually adjust the time slider to explore specific periods. Hover over stations to view their average arrivals, departures, and net change.`
)
};

const _16 = (md) => {
return (
md`The visualization reveals significant differences in bike movement between morning and evening commuting hours. During the morning, several areas of Manhattan experience concentrated bike arrivals, while other areas have more departures. In the evening, it seems like these patterns reverse.

The smaller station imblalances during other periods of the day suggest that commuting hours contribute significantly to the redistribution of bikes throughout the city. These patterns help explain why bike-sharing systems may need to redistribute bikes between stations to maintain availability.

The visualization represents average net movement rather than the actual number of bicycles available at each station.`
)
};

const _4 = async () => {
const d3 = await import("https://esm.sh/d3@7");

return {d3};
};

const _5 = async (FileAttachment) => {
const stations = await FileAttachment("station_imbalances.csv").csv({typed: true})
return {stations};
};

const _6 = async (FileAttachment) => {
const routes = await FileAttachment("station_flows.csv").csv({typed: true})
return {routes};
};

const _7 = async (d3) => {
const nyc = await d3.json("https://raw.githubusercontent.com/dwillis/nyc-maps/master/boroughs.geojson")
return {nyc};
};

const _8 = (d3,stations,routes,nyc,invalidation,display) => {
const chart = (() => {
  const width = 800;
  const height = 650;

  const container = document.createElement("div");

  // Create playback controls
  const controls = document.createElement("div");
  const button = document.createElement("button");
  button.textContent = "Pause";

  const slider = document.createElement("input");
  slider.type = "range";
  slider.min = "0";
  slider.max = "47";
  slider.value = "0";
  slider.style.width = "65%";

  controls.append(button,slider);
  container.append(controls);
  // Create SVG

  const svg = d3.create("svg")
  .attr("viewBox", [0,0, width, height])
  .style("background", "#ffffff")
  .style("font-family", "Arial");

  container.append(svg.node());
  const projection = d3.geoMercator()
  .center([-73.985,40.725])
  .scale(190000)
  .translate([width / 2, height / 2]);

  const path = d3.geoPath(projection);

  // Color and size
  const color = d3.scaleOrdinal()
  .domain(["Gaining", "Losing", "Balanced"])
  .range(["#2563eb", "#dc2626", "#b0b0b0"]);

  const radius = d3.scaleSqrt()
  .domain([0,d3.max(stations, d=> d.magnitude)])
  .range([1,12]);
  const routeWidth = d3.scaleLinear()
    .domain([0, d3.max(routes, d=> d.avg_trips)])
    .range([0.5,4]);


  // NYC Bacckground map
  svg.append("g")
  .selectAll("path")
  .data(nyc.features)
  .join("path")
  .attr("d", path)
  .attr("fill", "#eeeeee")
  .attr("stroke", "#cccccc");

  // Directional arrowheads
  svg.append("defs")
  .append("marker")
  .attr("id", "bike-arrow")
  .attr("viewBox", "0 -5 10 10")
  .attr("refX", 9)
  .attr("markerWidth", 4)
  .attr("markerHeight", 4)
  .attr("orient", "auto")
  .append("path")
  .attr("d", "M0,-5L10,0L0,5")
  .attr("fill", "#64748b");

  const routeLayer = svg.append("g")
  const stationLayer = svg.append("g")

  // Curent time
  const timeLabel = svg.append("text")
  .attr("x", 25)
  .attr("y", 40)
  .attr("font-size", 30)
  .attr("font-weight", "bold");

  svg.append("text")
  .attr("x", 25)
  .attr("y", 65)
  .attr("font-size", 13)
  .text("Typical weekday - June 2013");

  // Legend
  const legend = svg.append("g")
  .attr("transform", "translate(25,100)");

  ["Gaining", "Losing", "Balanced"].forEach((d,i) => {
    legend.append("circle")
    .attr("cx", 6)
    .attr("cy", i * 24)
    .attr("r", 6)
    .attr("fill", color(d));

    legend.append("text")
    .attr("x", 20)
    .attr("y", i * 24 + 4)
    .attr("font-size", 12)
    .text(d);
  });

  legend.append("text")
  .attr("y", 85)
  .attr("font-size", 11)
  .text("Circle size = net imbalance");

  legend.append("text")
  .attr("y", 105)
  .attr("font-size", 11)
  .text("Arrows = top 20 routes");

  // Update the map for each interval
  function update(interval){
    const currentStations = stations.filter(
      d => d.interval === interval
    );
    const currentRoutes = routes.filter(
      d => d.interval === interval
    );

    // Update directional routes
    routeLayer.selectAll("line")
    .data(currentRoutes, d=> `${d.start_station_id}-${d.end_station_id}`).join("line")
    .attr("x1", d => projection([
      d.start_longitude, d.start_latitude
    ])[0])
    .attr("y1", d=> projection([
      d.start_longitude, d.start_latitude
    ])[1])
    .attr("x2", d => projection([
      d.end_longitude, d.end_latitude
    ])[0])
    .attr("y2", d => projection([
      d.end_longitude, d.end_latitude
    ])[1])
    .attr("stroke", "#64748b")
    .attr("stroke-width", d=> routeWidth(d.avg_trips))
    .attr("opacity", 0.45)
    .attr("marker-end", "url(#bike-arrow)");

    // Update station circles
    const circles = stationLayer.selectAll("circle")
    .data(currentStations, d=>d.station_id)
    .join("circle")
    .attr("cx", d=> projection([
      d.longitude, d.latitude
    ])[0])
    .attr("cy", d => projection([
      d.longitude, d.latitude
    ])[1])
    .attr("opacity", 0.85);

    circles.transition()
    .duration(400)
    .attr("r", d=> radius(d.magnitude))
    .attr("fill", d => color(d.direction));

    // Station tooltips
    circles.selectAll("title")
    .data(d => [d])
    .join("title")
    .text(d => `${d.station_name}
    Average Arrivals: ${d.avg_arrivals.toFixed(2)}
    Average Departures: ${d.avg_departures.toFixed(2)}
    Net Change: ${d.net_change.toFixed(2)}
    `);

    // Update time label
    const hour = Math.floor(interval / 2);
    const minute = interval % 2 === 0 ? "00" : "30";

    timeLabel.text(
      `${String(hour).padStart(2,"0")}:${minute}`
    );
    slider.value = String(interval);
  }
  // Animation playback
  let interval = 0;
  let playing = true;

  update(interval);

  const timer = setInterval(() => {
    if (playing){
      interval = (interval + 1) % 48;
      update(interval)
    }
  }, 600);

  // Play and pause
  button.onclick = () => {
    playing = !playing;
    button.textContent = playing ? "Pause" : "Play";
  };

  // Manual Time selection
  slider.oninput = () => {
    playing = false;
    button.textContent = "Play";
    interval = Number(slider.value);
    update(interval);
  };

  invalidation.then(() => clearInterval(timer));
  return container;

})();
display(chart);
return {chart};
};

export default function define(runtime) {
  const main = runtime.module();
  main.builtin("display", (_) => _);
  const files = [
    {name: "station_imbalances.csv", href: "./station_imbalances.csv", mimeType: "text/csv", lastModified: 1797819586508, size: 1798684},
    {name: "station_flows.csv", href: "./station_flows.csv", mimeType: "text/csv", lastModified: 1797820356699, size: 106798}
  ];
  main.builtin("FileAttachment", runtime.fileAttachments(files));
  main.define("cell 3", ["md"], _3);
  main.define("cell 11", ["md"], _11);
  main.define("cell 16", ["md"], _16);
  main.define("cell 4", [], _4);
  main.define("d3", ["cell 4"], (_) => _.d3);
  main.define("cell 5", ["FileAttachment"], _5);
  main.define("stations", ["cell 5"], (_) => _.stations);
  main.define("cell 6", ["FileAttachment"], _6);
  main.define("routes", ["cell 6"], (_) => _.routes);
  main.define("cell 7", ["d3"], _7);
  main.define("nyc", ["cell 7"], (_) => _.nyc);
  main.define("cell 8", ["d3","stations","routes","nyc","invalidation","display"], _8);
  main.define("chart", ["cell 8"], (_) => _.chart);
  return main;
}
