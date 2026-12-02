function drawCategoryByCountry(data) {
  var countries = Array.from(new Set(data.map(function (d) { return d.Country; }))).sort();

  d3.select("#c6-list").selectAll("option").data(countries).join("option").attr("value", function (c) { return c; });
  d3.select("#c6-select").selectAll("option").data(countries).join("option")
    .attr("value", function (c) { return c; }).text(function (c) { return c; });

  var W = 600, H = 360;
  var margin = { top: 20, right: 40, bottom: 55, left: 130 };
  var w = W - margin.left - margin.right;
  var h = H - margin.top - margin.bottom;

  var svg = d3.select("#chart6").append("svg").attr("viewBox", "0 0 " + W + " " + H);
  var g = svg.append("g").attr("transform", "translate(" + margin.left + "," + margin.top + ")");

  var x = d3.scaleLinear().range([0, w]);
  var y = d3.scaleBand().range([0, h]).padding(0.25);

  var gx = g.append("g").attr("transform", "translate(0," + h + ")");
  var gy = g.append("g");

  g.append("text").attr("x", w / 2).attr("y", h + 44).attr("text-anchor", "middle").text("Number of channels");
  g.append("text").attr("transform", "rotate(-90)").attr("x", -h / 2).attr("y", -116).attr("text-anchor", "middle").text("Category");

  function update(country) {
    var rows = d3.rollups(
        data.filter(function (d) { return d.Country === country; }),
        function (v) { return v.length; },
        function (d) { return d.Category; }
      )
      .map(function (d) { return { category: d[0], count: d[1] }; })
      .sort(function (a, b) { return d3.descending(a.count, b.count); });

    x.domain([0, d3.max(rows, function (d) { return d.count; })]).nice();
    y.domain(rows.map(function (d) { return d.category; }));

    d3.select("#chart6-title").text("Number of channels by category in " + country);

    gx.transition().duration(700).call(d3.axisBottom(x).tickValues(x.ticks(5).filter(Number.isInteger)).tickFormat(d3.format("d")));
    gy.transition().duration(700).call(d3.axisLeft(y).tickFormat(function (s) { return shorten(s, 16); }));

    var bars = g.selectAll(".c6-bar")
      .data(rows, function (d) { return d.category; })
      .join(
        function (enter) {
          return enter.append("rect").attr("class", "c6-bar")
            .attr("x", 0).attr("width", 0)
            .attr("y", function (d) { return y(d.category); })
            .attr("height", y.bandwidth());
        },
        function (upd) { return upd; },
        function (exit) { return exit.transition().duration(400).attr("width", 0).remove(); }
      );

    bars.transition().duration(700)
      .attr("y", function (d) { return y(d.category); })
      .attr("height", y.bandwidth())
      .attr("width", function (d) { return x(d.count); });

    bindTip(bars, function (d) { return "<b>" + d.category + "</b><br>" + d.count + " channels in " + country; });

    var labels = g.selectAll(".c6-value")
      .data(rows, function (d) { return d.category; })
      .join(
        function (enter) {
          return enter.append("text").attr("class", "c6-value")
            .attr("x", 0).attr("dx", 6).style("opacity", 0)
            .attr("y", function (d) { return y(d.category) + y.bandwidth() / 2 + 4; });
        },
        function (upd) { return upd; },
        function (exit) { return exit.remove(); }
      );

    labels.text(function (d) { return d.count; })
      .transition().duration(700)
      .attr("x", function (d) { return x(d.count); })
      .attr("y", function (d) { return y(d.category) + y.bandwidth() / 2 + 4; })
      .style("opacity", 1);

    d3.select("#c6-input").property("value", country);
    d3.select("#c6-select").property("value", country);
  }

  var msg = d3.select("#c6-msg");

  function tryCountry(text) {
    var code = text.trim().toUpperCase();
    if (countries.indexOf(code) >= 0) {
      msg.text("");
      update(code);
    } else if (code.length > 0) {
      msg.text("No channels found for \"" + code + "\".");
    }
  }

  d3.select("#c6-input")
    .on("focus", function () { this.select(); })
    .on("input", function () { if (this.value.length === 2) tryCountry(this.value); })
    .on("change", function () { tryCountry(this.value); });

  d3.select("#c6-select").on("change", function () { tryCountry(this.value); });

  update("IN");
}