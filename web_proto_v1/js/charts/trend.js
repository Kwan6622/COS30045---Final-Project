/**
 * trend.js — The problem: hospitalisations per year by road user (scrollytelling).
 * state.trendMode: "index" (2012 = 100, compares growth) | "hosp" (counts) |
 *   "rate" (per 100,000 people, ABS population: corrects for population growth).
 * state.trendFocus: a group the current Scrollama step talks about; other
 * lines fade so the eye follows the text.
 * Annotations: COVID years shaded, NSW 2017 counting change marked, and the
 * 2012→2019 change written at the 2019 point with a yellow annotation ring.
 *
 * v2 (wireframes 04 + 12): a marker shape per road user on every year
 * (● pedestrians ■ cyclists ▲ motorcyclists ◆ car occupants), repeated in the
 * end labels; the 2019 ring has a dark edge (yellow alone is ~1.8:1 on white);
 * one keyboard stop, ← → step year by year with the crosshair + tooltip of all
 * groups; <title>/<desc>; the table (year × group, current scale) sits under
 * the scrolly block, not inside the pinned chart.
 *
 * v4 (wireframe v4 page 04, teacher's feedback): three focus road users
 * (pedestrians, cyclists, motorcyclists) + car occupants as the comparison;
 * the default scale is the count, and every growth claim gives BOTH numbers
 * (count and per 100,000), because counts grow with the population too. The
 * yellow ring + change label is drawn only for the group the current message
 * card talks about (state.trendFocus).
 *
 * Interface: init(el, data) + update(state).  el = the .viz figure.
 *
 * GenAI acknowledgement: v1 drafted by Quang with Claude; v2 changes written
 * with Claude (Anthropic) from wireframe 04. Reviewed by the team; see GENAI_LOG.md.
 */
/* global d3 */
import { GROUPS, FOCUS, GROUP_DASH, GROUP_SYMBOL, GROUP_GLYPH, SHORT, BASE_YEAR, END_YEAR, palette } from "../constants.js";
import { createSvg, showTooltip, hideTooltip, fmt, fmt1 } from "../utils.js";
import { fmtChange } from "../data.js";
import { announce, describeSvg, dataTable, roving, hasFocus, tipPoint } from "../a11y.js";

const MODES = {
  index: { label: "Change since 2012 (2012 = 100)", f: (v) => `${Math.round(v)}` },
  hosp: { label: "Hospitalisations", f: fmt },
  rate: { label: "Hospitalisations per 100,000 people", f: fmt1 },
};
const YEARS = d3.range(2011, 2022);

let host, tableHost, series, last = "", lastMode = "", focusIdx = YEARS.indexOf(END_YEAR);

export function init(el, data) {
  host = el.querySelector(".chart");
  tableHost = document.querySelector('[data-part="trend-table"]');
  series = GROUPS.map((g) => {
    const rows = data.groupYear.filter((d) => d.group === g).sort((a, b) => a.year - b.year);
    const base = rows.find((d) => d.year === BASE_YEAR).hosp;
    return { group: g, rows: rows.map((d) => ({ ...d, index: (d.hosp / base) * 100 })) };
  });
}

export function update(state) {
  const sig = `${state.width}|${state.trendMode}|${state.trendFocus}|${state.theme}|${state.cvd}`;
  if (sig === last) return;
  last = sig;
  draw(state);
  if (lastMode && lastMode !== state.trendMode) announce(`${MODES[state.trendMode].label}. ${summary(state.trendMode)}`);
  lastMode = state.trendMode;
}

const at = (grp, yr) => series.find((s) => s.group === grp).rows.find((d) => d.year === yr);
const change = (grp, key) => fmtChange(at(grp, END_YEAR)[key] / at(grp, BASE_YEAR)[key] - 1, grp);
function summary(key) {
  const k = key === "rate" ? "rate" : "hosp";
  return `${BASE_YEAR} to ${END_YEAR}${key === "rate" ? ", per 100,000 people" : ", hospitalisations"}: cyclists ${change("Pedal cyclist", k)}, motorcyclists ${change("Motorcyclist", k)}, pedestrians ${change("Pedestrian", k)}, car occupants ${change("Car occupant", k)}.`;
}

function draw(state) {
  const P = palette(state.theme, state.cvd);
  const byValue = (yr) => [...GROUPS].sort((a, b) => at(b, yr)[state.trendMode] - at(a, yr)[state.trendMode]);
  const GROUP_COLOR = P.group;
  const key = state.trendMode;
  const m = MODES[key];
  const focus = state.trendFocus;
  const refocus = hasFocus(host);
  const narrow = host.clientWidth < 560;
  const margin = { top: 24, right: narrow ? 16 : 124, bottom: 30, left: 48 };
  // shorter on phones so the pinned chart and its message card both fit on screen
  const { svg, g, width, height } = createSvg(host, { height: narrow ? 300 : 380, margin });
  const all = series.flatMap((s) => s.rows);

  const x = d3.scaleLinear().domain([2011, 2021]).range([0, width]);
  const y = key === "index"
    ? d3.scaleLinear().domain(d3.extent([60, ...all.map((d) => d.index), 160])).nice().range([height, 0])
    : d3.scaleLinear().domain([0, d3.max(all, (d) => d[key])]).nice().range([height, 0]);

  // Context first: COVID band + series break
  g.append("rect").attr("aria-hidden", "true").attr("x", x(2019.5)).attr("width", x(2021) - x(2019.5) + 4).attr("height", height).attr("fill", P.band);
  g.append("text").attr("aria-hidden", "true").attr("class", "value-label").attr("x", x(2020.25)).attr("y", -8).attr("text-anchor", "middle").text("COVID");
  const brk = g.append("g").attr("class", "annotation").attr("aria-hidden", "true");
  brk.append("line").attr("x1", x(2017)).attr("x2", x(2017)).attr("y1", 0).attr("y2", height);
  brk.append("text").attr("x", x(2017) + 4).attr("y", 10).text(narrow ? "NSW rule change" : "NSW counting change (2017)");

  g.append("g").attr("class", "grid").call(d3.axisLeft(y).ticks(5).tickSize(-width).tickFormat(""));
  g.append("g").attr("class", "axis").attr("transform", `translate(0,${height})`).call(d3.axisBottom(x).ticks(narrow ? 5 : 11).tickFormat(d3.format("d")));
  g.append("g").attr("class", "axis").call(d3.axisLeft(y).ticks(5).tickFormat(key === "hosp" ? d3.format("~s") : (d) => d));
  if (key === "index") {
    g.append("line").attr("aria-hidden", "true").attr("x1", 0).attr("x2", width).attr("y1", y(100)).attr("y2", y(100)).attr("stroke", P.muted);
  }

  // Keyboard / focus layer: one transparent column per year (under the lines)
  const step = x(2012) - x(2011);
  const stops = g.append("g").selectAll(".year-stop").data(YEARS).join("g").attr("class", "year-stop month-stop")
    .attr("role", "img")
    .attr("aria-label", (yr) => `${yr}${yr >= 2020 ? " (COVID)" : ""}: ${byValue(yr).map((grp) => `${SHORT[grp]} ${m.f(at(grp, yr)[key])}`).join(", ")}`);
  stops.append("rect").attr("x", (yr) => x(yr) - step / 2).attr("width", step).attr("height", height).attr("rx", 4);

  const dim = (grp) => (focus && grp !== focus ? 0.18 : 1);
  const lines = g.append("g").attr("aria-hidden", "true");
  const line = d3.line().x((d) => x(d.year)).y((d) => y(d[key])).curve(d3.curveMonotoneX);
  const order = [...series].sort((a, b) => FOCUS.includes(a.group) - FOCUS.includes(b.group));
  const marker = (grp, size) => d3.symbol(d3[GROUP_SYMBOL[grp]], size)();
  order.forEach((s) => {
    const c = GROUP_COLOR[s.group];
    const big = FOCUS.includes(s.group);
    lines.append("path").attr("fill", "none").attr("stroke", c).attr("stroke-width", big ? 3 : 2)
      .attr("stroke-dasharray", GROUP_DASH[s.group] || null).attr("opacity", dim(s.group)).attr("d", line(s.rows));
    lines.selectAll(null).data(s.rows).join("path").attr("d", marker(s.group, big ? 46 : 30))
      .attr("transform", (d) => `translate(${x(d.year)},${y(d[key])})`)
      .attr("fill", c).attr("stroke", P.bg).attr("stroke-width", 1).attr("opacity", dim(s.group));
  });

  // 2012 → 2019 change at the 2019 point, for the group the message card is
  // about (yellow ring with a dark edge = annotation, not data). Both numbers.
  (focus ? [focus] : []).forEach((grp) => {
    const b = at(grp, END_YEAR);
    const o = 1;
    const k = key === "rate" ? "rate" : "hosp";
    const other = k === "rate" ? "hosp" : "rate";
    lines.append("circle").attr("cx", x(END_YEAR)).attr("cy", y(b[key])).attr("r", 9)
      .attr("fill", "none").attr("stroke", P.ink).attr("stroke-width", 5).attr("opacity", o);
    lines.append("circle").attr("cx", x(END_YEAR)).attr("cy", y(b[key])).attr("r", 9)
      .attr("fill", "none").attr("stroke", P.accent).attr("stroke-width", 3).attr("opacity", o);
    lines.append("text").attr("class", "direct-label").attr("x", x(END_YEAR) - 12).attr("y", y(b[key]) - 14)
      .attr("text-anchor", "end").attr("fill", GROUP_COLOR[grp]).attr("opacity", o)
      .attr("paint-order", "stroke").attr("stroke", P.bg).attr("stroke-width", 4)
      .text(`${change(grp, k)}${k === "rate" ? " per 100k" : ""} · ${change(grp, other)}${other === "rate" ? " per 100k" : ""} (2012→19)`);
  });

  // Direct labels at the line ends, with the group's marker (no legend needed)
  const ends = series.map((s) => ({ group: s.group, y: y(s.rows.at(-1)[key]) }));
  ends.sort((a, b) => a.y - b.y).forEach((d, i, arr) => { if (i && d.y - arr[i - 1].y < 15) d.y = arr[i - 1].y + 15; });
  const lab = lines.selectAll(".end").data(ends).join("g").attr("class", "end")
    .attr("transform", (d) => `translate(${narrow ? width - 2 : width + 10},${narrow ? d.y - 8 : d.y})`)
    .attr("opacity", (d) => dim(d.group));
  lab.append("path").attr("d", (d) => marker(d.group, 36)).attr("transform", narrow ? "translate(-4,0)" : null)
    .attr("fill", (d) => GROUP_COLOR[d.group]);
  lab.append("text").attr("class", "direct-label").attr("x", narrow ? -12 : 9).attr("dy", "0.35em")
    .attr("text-anchor", narrow ? "end" : "start")
    .attr("fill", (d) => (d.group === "Car occupant" ? P.muted : GROUP_COLOR[d.group]))
    .text((d) => SHORT[d.group]);

  // Crosshair: one hover (or one keyboard stop) shows every group for that year
  const hover = g.append("line").attr("aria-hidden", "true").attr("y1", 0).attr("y2", height).attr("stroke", P.muted).attr("opacity", 0);
  // v5: rows sorted by value (= the order of the lines from top to bottom),
  // each starting with the road user's symbol in its colour
  const yearTip = (yr) => byValue(yr).map((grp) => {
    const r = at(grp, yr);
    return [`<span aria-hidden="true" style="color:${GROUP_COLOR[grp]}">${GROUP_GLYPH[grp]}</span> ${SHORT[grp]}`,
      key === "index" ? `${Math.round(r.index)} (${fmt(r.hosp)})` : m.f(r[key])];
  });
  const showYear = (yr, ev) => {
    hover.attr("x1", x(yr)).attr("x2", x(yr)).attr("opacity", 1);
    showTooltip(ev, `${yr}${yr >= 2020 ? " (COVID)" : ""}`, yearTip(yr));
  };
  g.append("rect").attr("aria-hidden", "true").attr("width", width).attr("height", height).attr("fill", "transparent")
    .on("pointermove", (event) => showYear(Math.round(x.invert(d3.pointer(event)[0])), event))
    .on("pointerleave", () => { hover.attr("opacity", 0); hideTooltip(); });

  describeSvg(svg, `Hospitalisations after road crashes by road user, Australia 2011–2021: ${m.label.toLowerCase()}`,
    `Line chart, four road users. Pedestrians: circles; cyclists: squares; motorcyclists: triangles; car occupants (comparison): diamonds, dashed line. ${summary(key)} COVID years 2020–21 shaded; NSW changed its counting in 2017.`);

  roving(stops, {
    index: focusIdx,
    onMove: (i) => { focusIdx = i; },
    onFocus: (yr, node) => { showYear(yr, tipPoint(node)); announce(node.getAttribute("aria-label")); },
  });
  stops.on("blur.cross", () => hover.attr("opacity", 0));
  if (refocus) stops.nodes()[focusIdx].focus();

  if (tableHost) {
    dataTable(tableHost, `Hospitalisations after road crashes by road user and year, Australia: ${m.label.toLowerCase()}`, [
      { key: "year", label: "Year" },
      ...GROUPS.map((grp) => ({ key: grp, label: SHORT[grp], format: m.f })),
    ], YEARS.map((yr) => ({ year: yr, ...Object.fromEntries(GROUPS.map((grp) => [grp, at(grp, yr)[key]])) })));
  }
}
