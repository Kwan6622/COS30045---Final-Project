/**
 * severity.js — Ch2a: how badly each road user is hurt.
 * Cleveland dot plot, sorted by state.sevMeasure, zero baseline, reference
 * line at the all-road-user average (computed from every road user, including
 * the small "other" group that is not drawn).
 *
 * v2 (wireframes 05 + 12): the same marker shapes as Chapter 1 instead of
 * plain dots; one keyboard stop, ↑ ↓ move row by row (the whole row is the
 * focus area); <title>/<desc> re-announced when a chip changes; data table
 * with all three measures and both shares.
 *
 * Interface: init(el, data) + update(state).  el = the .viz figure.
 *
 * GenAI acknowledgement: v1 drafted by Quang with Claude; v2 changes written
 * with Claude (Anthropic) from wireframe 05. Reviewed by the team; see GENAI_LOG.md.
 */
/* global d3 */
import { GROUPS, FOCUS, GROUP_DASH, GROUP_SYMBOL, SHORT, palette } from "../constants.js";
import { createSvg, showTooltip, hideTooltip, fmt, fmt1 } from "../utils.js";
import { announce, describeSvg, dataTable, roving, hasFocus, tipPoint } from "../a11y.js";

const MEASURES = {
  los: { label: "Average days in hospital", f: (v) => `${fmt1(v)} days` },
  died_rate: { label: "Died within 30 days", f: d3.format(".1%") },
  ratio: { label: "Share of hospital beds ÷ share of patients", f: (v) => `${d3.format(".2f")(v)}×` },
};
const pct0 = d3.format(".0%");

let fig, host, takeaway, rows, avg, last = "", lastK = "", focusIdx = 0;

export function init(el, data) {
  fig = el;
  host = el.querySelector(".chart");
  takeaway = el.querySelector('[data-part="takeaway"]');
  const all = data.severity;
  rows = all.filter((d) => GROUPS.includes(d.group)).map((d) => ({ ...d, ratio: d.share_bed / d.share_hosp }));
  const tot = { hosp: d3.sum(all, (d) => d.hosp), bed: d3.sum(all, (d) => d.bed), died: d3.sum(all, (d) => d.died) };
  avg = { los: tot.bed / tot.hosp, died_rate: tot.died / (tot.hosp + tot.died), ratio: 1 };
}

export function update(state) {
  const sig = `${state.width}|${state.sevMeasure}|${state.theme}|${state.cvd}`;
  if (sig === last) return;
  last = sig;
  const changed = lastK && lastK !== state.sevMeasure;
  lastK = state.sevMeasure;
  draw(state.sevMeasure, palette(state.theme, state.cvd), changed);
}

function summary(sorted, k) {
  const m = MEASURES[k];
  const [top] = sorted, bottom = sorted.at(-1);
  return `Highest: ${SHORT[top.group].toLowerCase()} (${m.f(top[k])}); lowest: ${SHORT[bottom.group].toLowerCase()} (${m.f(bottom[k])}).`;
}

function draw(k, P, changed) {
  const GROUP_COLOR = P.group;
  const m = MEASURES[k];
  const refocus = hasFocus(host);
  const margin = { top: 18, right: 72, bottom: 34, left: 120 };
  const { svg, g, width, height } = createSvg(host, { height: 250, margin });
  const sorted = [...rows].sort((a, b) => b[k] - a[k]);
  const sum = summary(sorted, k);
  if (takeaway) takeaway.textContent = sum;
  const x = d3.scaleLinear().domain([0, d3.max(sorted, (d) => d[k]) * 1.08]).nice().range([0, width]);
  const y = d3.scaleBand().domain(sorted.map((d) => d.group)).range([0, height]).padding(0.5);

  g.append("g").attr("class", "grid").attr("transform", `translate(0,${height})`).call(d3.axisBottom(x).ticks(5).tickSize(-height).tickFormat(""));
  g.append("g").attr("class", "axis").attr("transform", `translate(0,${height})`).call(d3.axisBottom(x).ticks(5).tickFormat(k === "died_rate" ? d3.format(".1%") : (v) => v));
  g.append("g").attr("class", "axis").call(d3.axisLeft(y).tickFormat((d) => SHORT[d]).tickSize(0).tickPadding(26));

  const ref = g.append("g").attr("class", "annotation").attr("aria-hidden", "true");
  ref.append("line").attr("x1", x(avg[k])).attr("x2", x(avg[k])).attr("y1", -6).attr("y2", height);
  ref.append("text").attr("x", x(avg[k]) + 4).attr("y", -6).text(k === "ratio" ? "fair share (1×)" : `all road users ${m.f(avg[k])}`);

  const tipRows = (d) => [
    ["Hospital admissions", fmt(d.hosp)], ["Avg days in hospital", fmt1(d.los)],
    ["Died within 30 days", d3.format(".1%")(d.died_rate)],
    ["Share of admissions", pct0(d.share_hosp)], ["Share of hospital days", pct0(d.share_bed)],
  ];
  const t = d3.transition().duration(matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 500);
  const row = g.selectAll(".row").data(sorted, (d) => d.group).join("g").attr("class", "row")
    .attr("transform", (d) => `translate(0,${y(d.group) + y.bandwidth() / 2})`)
    .attr("role", "img").attr("aria-label", (d) => `${SHORT[d.group]}: ${m.f(d[k])}`)
    .on("pointermove", (event, d) => showTooltip(event, SHORT[d.group], tipRows(d)))
    .on("pointerleave", hideTooltip);
  // The whole row is the hover / focus area
  row.append("rect").attr("class", "row-hit").attr("x", -margin.left + 4).attr("width", width + margin.left - 4)
    .attr("y", -y.step() / 2).attr("height", y.step()).attr("rx", 6).attr("fill", "transparent");
  row.append("line").attr("x1", 0).attr("x2", 0).attr("stroke", (d) => GROUP_COLOR[d.group]).attr("stroke-width", 2)
    .attr("stroke-dasharray", (d) => GROUP_DASH[d.group] || null)
    .transition(t).attr("x2", (d) => x(d[k]));
  row.append("path").attr("d", (d) => d3.symbol(d3[GROUP_SYMBOL[d.group]], FOCUS.includes(d.group) ? 170 : 110)())
    .attr("transform", "translate(0,0)").attr("fill", (d) => GROUP_COLOR[d.group])
    .transition(t).attr("transform", (d) => `translate(${x(d[k])},0)`);
  // The marker also sits next to the group name, so the key does not depend on colour
  row.append("path").attr("aria-hidden", "true").attr("d", (d) => d3.symbol(d3[GROUP_SYMBOL[d.group]], 60)())
    .attr("transform", "translate(-14,0)").attr("fill", (d) => GROUP_COLOR[d.group]);
  row.append("text").attr("class", "value-label").attr("dy", "0.35em").attr("x", 0)
    .attr("fill", P.ink).attr("font-weight", (d) => (FOCUS.includes(d.group) ? 700 : 400))
    .text((d) => m.f(d[k])).transition(t).attr("x", (d) => x(d[k]) + 14);

  describeSvg(svg, `How badly each road user is hurt, 2011–2021: ${m.label.toLowerCase()}`,
    `Dot plot, sorted from highest to lowest. ${sorted.map((d) => `${SHORT[d.group]} ${m.f(d[k])}`).join("; ")}. ${sum}`);

  roving(row, {
    index: focusIdx,
    onMove: (i) => { focusIdx = i; },
    onFocus: (d, node) => { showTooltip(tipPoint(node.querySelector("path")), SHORT[d.group], tipRows(d)); announce(node.getAttribute("aria-label")); },
  });
  if (refocus) row.nodes()[focusIdx].focus();

  dataTable(fig, "How badly pedestrians, cyclists, motorcyclists and car occupants are hurt, Australia 2011–2021", [
    { key: "group", label: "Road user", format: (v) => SHORT[v] },
    { key: "hosp", label: "Admissions", format: fmt },
    { key: "los", label: "Avg days in hospital", format: fmt1 },
    { key: "died_rate", label: "Died within 30 days", format: d3.format(".1%") },
    { key: "share_hosp", label: "Share of admissions", format: pct0 },
    { key: "share_bed", label: "Share of hospital days", format: pct0 },
    { key: "ratio", label: "Beds ÷ patients", format: (v) => `${d3.format(".2f")(v)}×` },
  ], [...rows].sort((a, b) => b.los - a.los));

  if (changed) announce(`${m.label}. ${sum}`);
}
