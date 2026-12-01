function drawScatter(data) {
  var W = 600, H = 380;
  var margin = { top: 20, right: 25, bottom: 55, left: 70 };
  var w = W - margin.left - margin.right;
  var h = H - margin.top - margin.bottom;

  var svg = d3.select("#chart2").append("svg").attr("viewBox", "0 0 " + W + " " + H);
  var g = svg.append("g").attr("transform", "translate(" + margin.left + "," + margin.top + ")");

  var x = d3.scaleLinear().domain([0, d3.max(data, function (d) { return d.followers; })]).nice().range([0, w]);
  var y = d3.scaleLinear().domain([0, d3.max(data, function (d) { return d.Likes; })]).nice().range([h, 0]);

  g.append("g").attr("transform", "translate(0," + h + ")").call(d3.axisBottom(x).ticks(6).tickFormat(axisNum));
  g.append("g").call(d3.axisLeft(y).ticks(6).tickFormat(axisNum));

  g.append("text").attr("x", w / 2).attr("y", h + 44).attr("text-anchor", "middle").text("Subscribers");
  g.append("text").attr("transform", "rotate(-90)").attr("x", -h / 2).attr("y", -54).attr("text-anchor", "middle").text("Likes");

  var brush = d3.brush().extent([[0, 0], [w, h]]);
  var brushGroup = g.append("g").attr("class", "brush").call(brush);

  var dots = g.selectAll(".c2-dot")
    .data(data)
    .join("circle")
    .attr("class", "c2-dot")
    .attr("cx", function (d) { return x(d.followers); })
    .attr("cy", function (d) { return y(d.Likes); })
    .attr("r", 0);

  dots.transition()
    .duration(700)
    .delay(function (d, i) { return i * 8; })
    .attr("r", 5);

  bindTip(dots, function (d) {
    return "<b>" + d.ChannelName + "</b><br>Subscribers: " + d3.format(",")(d.followers) +
      "<br>Likes: " + d3.format(",.0f")(d.Likes);
  });

  var msg = d3.select("#c2-msg");
  var defaultMsg = "Drag on the chart to select channels.";

  brush.on("start brush end", function (event) {
    var s = event.selection;
    if (!s) {
      dots.classed("sel", false).classed("dim", false);
      msg.text(defaultMsg);
      return;
    }
    var x0 = s[0][0], y0 = s[0][1], x1 = s[1][0], y1 = s[1][1];
    var count = 0;
    dots.each(function (d) {
      var cx = x(d.followers), cy = y(d.Likes);
      var inside = cx >= x0 && cx <= x1 && cy >= y0 && cy <= y1;
      if (inside) count++;
      d3.select(this).classed("sel", inside).classed("dim", !inside);
    });
    msg.text(count + " channel" + (count === 1 ? "" : "s") + " selected.");
  });

  d3.select("#c2-clear").on("click", function () {
    brushGroup.call(brush.move, null);
  });
}