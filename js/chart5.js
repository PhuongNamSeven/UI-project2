function drawIncome(data) {
  var top5 = data.slice(0, 5);
  var quarters = ["Income q1", "Income q2", "Income q3", "Income q4"];
  var quarterNames = ["Q1", "Q2", "Q3", "Q4"];
  var qColors = ["#ff7119", "#64a8db", "#10b981", "#eab308"];

  var W = 600, H = 420;
  var margin = { top: 20, right: 30, bottom: 55, left: 150 };
  var w = W - margin.left - margin.right;
  var h = H - margin.top - margin.bottom;

  var svg = d3.select("#chart5").append("svg").attr("viewBox", "0 0 " + W + " " + H);
  var g = svg.append("g").attr("transform", "translate(" + margin.left + "," + margin.top + ")");

  var y0 = d3.scaleBand().domain(top5.map(function (d) { return d.ChannelName; })).range([0, h]).padding(0.2);
  var y1 = d3.scaleBand().domain(quarters).range([0, y0.bandwidth()]).padding(0.08);
  var x = d3.scaleLinear()
    .domain([0, d3.max(top5, function (d) { return d3.max(quarters, function (q) { return d[q]; }); })])
    .nice().range([0, w]);
  var color = d3.scaleOrdinal().domain(quarters).range(qColors);

  g.append("g").attr("transform", "translate(0," + h + ")").call(d3.axisBottom(x).ticks(6).tickFormat(axisNum));
  g.append("g").call(d3.axisLeft(y0).tickFormat(function (s) { return shorten(s, 18); }));

  g.append("text").attr("x", w / 2).attr("y", h + 44).attr("text-anchor", "middle").text("Quarterly income");
  g.append("text").attr("transform", "rotate(-90)").attr("x", -h / 2).attr("y", -136).attr("text-anchor", "middle").text("Channel");

  var groups = g.selectAll(".c5-group")
    .data(top5)
    .join("g")
    .attr("class", "c5-group")
    .attr("transform", function (d) { return "translate(0," + y0(d.ChannelName) + ")"; });

  var bars = groups.selectAll("rect")
    .data(function (d) {
      return quarters.map(function (q, i) {
        return { channel: d.ChannelName, quarter: q, label: quarterNames[i], value: d[q] };
      });
    })
    .join("rect")
    .attr("y", function (d) { return y1(d.quarter); })
    .attr("height", y1.bandwidth())
    .attr("x", 0)
    .attr("width", 0)
    .attr("fill", function (d) { return color(d.quarter); });

  bars.transition()
    .duration(900)
    .delay(function (d, i) { return i * 70; })
    .attr("width", function (d) { return x(d.value); });

  bindTip(bars, function (d) {
    return "<b>" + d.channel + "</b><br>" + d.label + ": " + d3.format(",.2f")(d.value);
  });

  var legend = d3.select("#chart5").append("div").attr("class", "legend-row");
  var items = legend.selectAll("span").data(quarters).join("span");
  items.append("i").style("background", function (q) { return color(q); });
  items.append("span").text(function (q, i) { return quarterNames[i]; });
}