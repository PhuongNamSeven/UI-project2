function drawDonut(data) {
  var counts = d3.rollups(data, function (v) { return v.length; }, function (d) { return d.Category; })
    .map(function (d) { return { category: d[0], count: d[1] }; })
    .sort(function (a, b) { return d3.descending(a.count, b.count); });
  var total = d3.sum(counts, function (d) { return d.count; }); // 85 category

  var color = d3.scaleOrdinal() // map category and colors
    .domain(counts.map(function (d) { return d.category; }))
    .range(["#ff7119", "#64a8db", "#10b981", "#eab308", "#a78bfa", "#f472b6", "#14b8a6", "#94a3b8", "#78716c"]);

  // color for 1 channel
  var size = 300; 
  var arc = d3.arc().innerRadius(85).outerRadius(140);
  var pie = d3.pie().sort(null).value(function (d) { return d.count; });

  // svg
  var wrap = d3.select("#chart1").append("div").attr("class", "c1-wrap");
  var svg = wrap.append("svg").attr("viewBox", "0 0 " + size + " " + size);
  var g = svg.append("g").attr("transform", "translate(" + size / 2 + "," + size / 2 + ")");

  //
  var slices = g.selectAll("path")
    .data(pie(counts)) //9 categoies
    .join("path")
    .attr("fill", function (d) { return color(d.data.category); })
    .attr("stroke", "#262626")
    .attr("stroke-width", 2)
    .attr("d", arc);

  //animation
  slices.transition()
    .duration(1000)
    .attrTween("d", function (d) {
      var i = d3.interpolate({ startAngle: d.startAngle, endAngle: d.startAngle }, d);
      return function (t) { return arc(i(t)); };
    });

  var centerName = g.append("text").attr("class", "c1-center-name").attr("text-anchor", "middle").attr("y", -6);
  var centerValue = g.append("text").attr("class", "c1-center-value").attr("text-anchor", "middle").attr("y", 24);

  //legend 
  var legend = wrap.append("div").attr("class", "c1-legend");
  var items = legend.selectAll(".c1-item")
    .data(counts)
    .join("div")
    .attr("class", "c1-item");
  items.append("i").style("background", function (d) { return color(d.category); });
  items.append("span").text(function (d) {
    return d.category + " (" + d.count + ")";
  });

  function reset() {
    slices.transition("hl").duration(150).style("opacity", 1);
    items.style("opacity", 1);
    centerName.text("Total channels");
    centerValue.text(total);
  }

  function highlight(category) {
    var d = counts.find(function (c) { return c.category === category; });
    slices.transition("hl").duration(150)
      .style("opacity", function (s) { return s.data.category === category ? 1 : 0.2; });
    items.style("opacity", function (c) { return c.category === category ? 1 : 0.35; });
    centerName.text(shortName(category));
    centerValue.text(Math.round(d.count / total * 100) + "%");
  }

  // fill name
  function shortName(s) { return s.length > 16 ? s.slice(0, 15) + "…" : s; }

  items.on("mouseenter", function (event, d) { highlight(d.category); })
       .on("mouseleave", reset);
  slices.on("mouseenter", function (event, d) { highlight(d.data.category); })
        .on("mouseleave", reset);
  bindTip(slices, function (d) {
    return "<b>" + d.data.category + "</b><br>" + d.data.count + " channels (" +
      Math.round(d.data.count / total * 100) + "%)";
  });

  reset();
}