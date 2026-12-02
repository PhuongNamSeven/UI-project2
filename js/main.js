var palette = ["#ff7119", "#64a8db", "#10b981", "#eab308", "#a78bfa"]; //color
var tooltip = d3.select("#tooltip"); //pop-up message

function axisNum(v) { return d3.format(".2~s")(v).replace("G", "B"); } // num
function big(v) { return d3.format(".3s")(v).replace("G", "B"); } //num kpi
function shorten(s, n) { return s.length > n ? s.slice(0, n - 1) + "…" : s; } // short name
function bindTip(selection, html) { //info
  selection
    .on("mouseover mousemove", function (event, d) {
      tooltip.html(html(d))
        .style("opacity", 1)
        .style("left", (event.pageX + 12) + "px")
        .style("top", (event.pageY - 28) + "px");
    })
    .on("mouseleave", function () { tooltip.style("opacity", 0); });
}

Promise.all([
  d3.text("data/top_100_youtubers.csv"),
  d3.text("data/avg_view_every_year.csv")
]).then(function (files) {
  var clean = function (t) { return t.replace(/^\uFEFF/, ""); };
  var channels = d3.csvParse(clean(files[0]), d3.autoType);
  var yearly = d3.csvParse(clean(files[1]), d3.autoType);

  channels.forEach(function (d) { if (!d.Category || d.Category === "None") d.Category = "Uncategorized"; });

  drawKPIs(channels);
  drawDonut(channels);
  drawScatter(channels);
  drawCountryBar(channels);
  drawLine(yearly);
  drawIncome(channels);
  drawCategoryByCountry(channels);
});

//animation
function animateNumber(selector, target, format) {
  var el = d3.select(selector);
  el.transition().duration(1200).tween("text", function () {
    var i = d3.interpolateNumber(0, target);
    return function (t) { el.text(format(i(t))); };
  });
}

function drawKPIs(data) {
  var byCategory = d3.rollups(
    data.filter(function (d) { return d.Category !== "Uncategorized"; }),
    function (v) { return d3.sum(v, function (d) { return d.followers; }); },
    function (d) { return d.Category; }
  );
  var topCategory = d3.greatest(byCategory, function (d) { return d[1]; });
  d3.select("#kpi-category").text(topCategory[0]);
  animateNumber("#kpi-category-sub", topCategory[1], function (v) { return big(v) + " followers"; });

  var byCountry = d3.rollups(data, function (v) { return v.length; }, function (d) { return d.Country; });
  var topCountry = d3.greatest(byCountry, function (d) { return d[1]; });
  d3.select("#kpi-country").text(topCountry[0]);
  animateNumber("#kpi-country-sub", topCountry[1], function (v) { return Math.round(v) + " youtubers"; });

  var topChannel = d3.greatest(data, function (d) { return d.followers; });
  d3.select("#kpi-channel").text(topChannel.ChannelName);
  animateNumber("#kpi-channel-sub", topChannel.followers, function (v) { return big(v) + " subscribers"; });
}

d3.selectAll(".nav-link").on("click", function () {
  d3.selectAll(".nav-link").classed("active", false);
  d3.select(this).classed("active", true);
  d3.select("#sidebar").classed("active", false);
});
d3.select("#menuToggle").on("click", function () {
  d3.select("#sidebar").classed("active", !d3.select("#sidebar").classed("active"));
});