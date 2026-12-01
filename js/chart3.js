function drawCountryBar(data) {
  var counts = d3.rollups(data, function (v) { return v.length; }, function (d) { return d.Country; })
    .map(function (d) { return { country: d[0], count: d[1] }; })
    .sort(function (a, b) { return d3.descending(a.count, b.count); });

  var W = 600, H = 360;
  var margin = { top: 20, right: 20, bottom: 55, left: 55 };
  var w = W - margin.left - margin.right;
  var h = H - margin.top - margin.bottom;

  var svg = d3.select("#chart3").append("svg").attr("viewBox", "0 0 " + W + " " + H);
  var g = svg.append("g").attr("transform", "translate(" + margin.left + "," + margin.top + ")");

  var x = d3.scaleBand().domain(counts.map(function (d) { return d.country; })).range([0, w]).padding(0.2);
  var y = d3.scaleLinear().domain([0, d3.max(counts, function (d) { return d.count; })]).nice().range([h, 0]);

  g.append("g").attr("transform", "translate(0," + h + ")").call(d3.axisBottom(x));
  g.append("g").call(d3.axisLeft(y).ticks(5).tickFormat(d3.format("d")));

  g.append("text").attr("x", w / 2).attr("y", h + 42).attr("text-anchor", "middle").text("Country");
  g.append("text").attr("transform", "rotate(-90)").attr("x", -h / 2).attr("y", -40).attr("text-anchor", "middle").text("Number of youtubers");

  var bars = g.selectAll(".c3-bar")
    .data(counts)
    .join("rect")
    .attr("class", "c3-bar")
    .attr("x", function (d) { return x(d.country); })
    .attr("width", x.bandwidth())
    .attr("y", h)
    .attr("height", 0);

  bars.transition()
    .duration(800)
    .delay(function (d, i) { return i * 50; })
    .attr("y", function (d) { return y(d.count); })
    .attr("height", function (d) { return h - y(d.count); });

  g.selectAll(".c3-value")
    .data(counts)
    .join("text")
    .attr("class", "c3-value")
    .attr("x", function (d) { return x(d.country) + x.bandwidth() / 2; })
    .attr("y", function (d) { return y(d.count) - 5; })
    .attr("text-anchor", "middle")
    .style("opacity", 0)
    .text(function (d) { return d.count; })
    .transition().delay(900).duration(400)
    .style("opacity", 1);

  bindTip(bars, function (d) { return "<b>" + d.country + "</b><br>" + d.count + " youtubers"; });

  d3.selectAll("input[name='c3style']").on("change", function () {
    svg.classed("c3-outline", this.value === "outline");
  });
}