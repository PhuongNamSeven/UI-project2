function drawLine(yearly) {
  var names = yearly.columns.slice(1);
  var series = names.map(function (n) {
    return {
      name: n,
      values: yearly.map(function (d) { return { name: n, year: d.Year, value: d[n] }; })
    };
  });

  var W = 600, H = 380;
  var margin = { top: 20, right: 25, bottom: 55, left: 70 };
  var w = W - margin.left - margin.right;
  var h = H - margin.top - margin.bottom;

  var svg = d3.select("#chart4").append("svg").attr("viewBox", "0 0 " + W + " " + H);
  svg.append("defs").append("clipPath").attr("id", "clip4")
    .append("rect").attr("width", w).attr("height", h);
  var g = svg.append("g").attr("transform", "translate(" + margin.left + "," + margin.top + ")");

  var x = d3.scaleLinear().domain(d3.extent(yearly, function (d) { return d.Year; })).range([0, w]);
  var y = d3.scaleLinear()
    .domain([0, d3.max(series, function (s) { return d3.max(s.values, function (v) { return v.value; }); })])
    .nice().range([h, 0]);
  var color = d3.scaleOrdinal().domain(names).range(palette);
  var zx = x;

  var gx = g.append("g").attr("transform", "translate(0," + h + ")");
  g.append("g").call(d3.axisLeft(y).ticks(5).tickFormat(axisNum));
  function drawXAxis(scale) {
    gx.call(d3.axisBottom(scale)
      .tickValues(scale.ticks(6).filter(Number.isInteger))
      .tickFormat(d3.format("d")));
  }
  drawXAxis(x);

  g.append("text").attr("x", w / 2).attr("y", h + 44).attr("text-anchor", "middle").text("Year");
  g.append("text").attr("transform", "rotate(-90)").attr("x", -h / 2).attr("y", -54).attr("text-anchor", "middle").text("Average views");

  g.append("rect").attr("width", w).attr("height", h).style("fill", "none").style("pointer-events", "all");

  var line = d3.line()
    .x(function (d) { return zx(d.year); })
    .y(function (d) { return y(d.value); });

  var plot = g.append("g").attr("clip-path", "url(#clip4)");
  var groups = plot.selectAll(".c4-series").data(series).join("g").attr("class", "c4-series");

  var paths = groups.append("path")
    .attr("class", "c4-line")
    .attr("stroke-width", 2.5)
    .attr("stroke", function (s) { return color(s.name); })
    .attr("d", function (s) { return line(s.values); });

  paths.each(function () {
    var len = this.getTotalLength();
    d3.select(this)
      .attr("stroke-dasharray", len + " " + len)
      .attr("stroke-dashoffset", len)
      .transition().duration(1500)
      .attr("stroke-dashoffset", 0)
      .on("end", function () { d3.select(this).attr("stroke-dasharray", null); });
  });

  var dots = groups.selectAll("circle")
    .data(function (s) { return s.values; })
    .join("circle")
    .attr("r", 4.5)
    .attr("fill", function (d) { return color(d.name); })
    .attr("cx", function (d) { return zx(d.year); })
    .attr("cy", function (d) { return y(d.value); })
    .style("opacity", 0);

  dots.transition().delay(1500).duration(400).style("opacity", 1);

  bindTip(dots, function (d) {
    return "<b>" + d.name + "</b><br>" + d.year + ": " + d3.format(",")(d.value) + " views";
  });

  var zoom = d3.zoom()
    .scaleExtent([1, 6])
    .extent([[0, 0], [w, h]])
    .translateExtent([[0, 0], [w, h]])
    .filter(function (event) {
      if (event.type === "wheel") return event.ctrlKey;
      return !event.button;
    })
    .on("zoom", function (event) {
      zx = event.transform.rescaleX(x);
      drawXAxis(zx);
      paths.attr("d", function (s) { return line(s.values); });
      dots.attr("cx", function (d) { return zx(d.year); });
    });

  g.call(zoom);

  d3.select("#c4-in").on("click", function () { g.transition().duration(300).call(zoom.scaleBy, 1.6); });
  d3.select("#c4-out").on("click", function () { g.transition().duration(300).call(zoom.scaleBy, 1 / 1.6); });
  d3.select("#c4-reset").on("click", function () { g.transition().duration(300).call(zoom.transform, d3.zoomIdentity); });

  var legend = d3.select("#chart4").append("div").attr("class", "legend-row");
  var items = legend.selectAll("span").data(names).join("span").style("cursor", "default");
  items.append("i").style("background", function (n) { return color(n); });
  items.append("span").text(function (n) { return n; });

  items.on("mouseenter", function (event, n) {
    groups.transition("hl").duration(150).style("opacity", function (s) { return s.name === n ? 1 : 0.15; });
    items.style("opacity", function (m) { return m === n ? 1 : 0.4; });
  }).on("mouseleave", function () {
    groups.transition("hl").duration(150).style("opacity", 1);
    items.style("opacity", 1);
  });
}