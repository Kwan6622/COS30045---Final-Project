/**
 * age.js — "Who": which ages of one road user are hurt worst.
 * Vertical bars (ordered categories, zero baseline). The age group(s) the
 * chapter is about use the full road-user colour + a yellow marker; other ages
 * use a lighter step of the same colour, outlined in the full colour (the
 * light fill alone is under 2:1 against the card).
 * state[`ageMeasure_${key}`]: "los" | "died_rate" | "rate" (per 100,000, ABS
 * population; "≈" where BITRE and ABS age bands do not line up).
 *
 * v4 (wireframe v4 pages 05–08): a factory, one instance per chapter:
 *   create({ group: "Pedestrian", key: "ped", highlight: ["75+"] })
 * so each chapter keeps its own measure and keyboard position.
 *
 * v2 (wireframes 07 + 12): take-away line, <title>/<desc>, one Tab stop that
 * starts on 75+ with ← → between ages, tooltip on focus + announcer, data table.
 *
 * Interface: init(el, data) + update(state).  el = the .viz figure.
 *
 * GenAI acknowledgement: v1 drafted by Quang with Claude; v2 accessibility and
 * take-away changes written with Claude (Anthropic) from wireframe 07
 * ("add take-away line, keyboard focus, announcer and data table to the age
 * bar chart"). Reviewed and tested by Cường; see GENAI_LOG.md.
 */
/* global d3 */
import { AGE_ORDER, SHORT, palette } from "../constants.js";
import { createSvg, showTooltip, hideTooltip, fmt, fmt1 } from "../utils.js";
import { announce, describeSvg, dataTable, roving, hasFocus, tipPoint } from "../a11y.js";

const MEASURES = {
  los: { label: "Average days in hospital", unit: "days", f: (v) => `${fmt1(v)} d`, words: (v) => `${fmt1(v)} days` },
  died_rate: { label: "Died within 30 days (Jan 2011–Jun 2020)", unit: "", f: d3.format(".1%"), words: d3.format(".1%") },
  rate: { label: "Hospitalisations per 100,000 people per year", unit: "", f: fmt1, words: (v) => `${fmt1(v)} per 100,000` },
};
const exact = (d) => d.exact_pop === true || d.exact_pop === "True";
const approx = (k, d) => (k === "rate" && !exact(d) ? "≈" : "");

export function create({ group, key, highlight }) {
  let fig, host, title, takeaway, rows, last = "", lastK = "";
  let focusIdx = AGE_ORDER.indexOf(highlight[0]);   // the Tab stop starts on the highlighted bar
  const stateKey = `ageMeasure_${key}`;

  function init(el, d) {
    fig = el;
    host = el.querySelector(".chart");
    title = el.querySelector(".chart-title");
    takeaway = el.querySelector('[data-part="takeaway"]');
    rows = AGE_ORDER.map((a) => d.age.find((r) => r.group === group && r.age === a));
  }

  function update(state) {
    const k = state[stateKey];
    const sig = `${state.width}|${k}|${state.theme}|${state.cvd}`;
    if (sig === last) return;
    last = sig;
    const chipChanged = lastK !== "" && lastK !== k;
    lastK = k;
    draw(k, palette(state.theme, state.cvd), chipChanged);
  }

  function draw(k, P, chipChanged) {
    const m = MEASURES[k];
    const refocus = hasFocus(host);
    const margin = { top: 28, right: 12, bottom: 34, left: 52 };
    const { svg, g, width, height } = createSvg(host, { height: 300, margin });
    const titleText = `${SHORT[group]}: ${m.label.toLowerCase()}, by age group (2011–2021)`;
    const sum = summary(rows, k);
    title.textContent = titleText;
    takeaway.textContent = sum;
    const hi = (d) => highlight.includes(d.age);

    const x = d3.scaleBand().domain(AGE_ORDER).range([0, width]).padding(0.25);
    const y = d3.scaleLinear().domain([0, d3.max(rows, (d) => d[k])]).nice().range([height, 0]);

    g.append("g").attr("class", "grid").call(d3.axisLeft(y).ticks(5).tickSize(-width).tickFormat(""));
    g.append("g").attr("class", "axis").attr("transform", `translate(0,${height})`).call(d3.axisBottom(x).tickSize(0).tickPadding(8))
      .selectAll("text").style("font-size", x.bandwidth() < 34 ? "10px" : null);   // phones: age labels must not touch
    g.append("g").attr("class", "axis").call(d3.axisLeft(y).ticks(5).tickFormat(k === "died_rate" ? d3.format(".0%") : (v) => v));
    g.append("text").attr("class", "value-label").attr("aria-hidden", "true").attr("x", -margin.left).attr("y", -14).text(m.label);

    const tipRows = (d) => [
      ["Hospitalisations", fmt(d.hosp)], ["Avg days in hospital", fmt1(d.los)],
      ["Died within 30 days", `${d3.format(".1%")(d.died_rate)} (${fmt(d.died)})`],
      [`Per 100,000 / yr${exact(d) ? "" : " ≈"}`, fmt1(d.rate)],
    ];
    const label = (d) => `${SHORT[group]}, age ${d.age}: ${approx(k, d)}${m.words(d[k])}`;

    const t = d3.transition().duration(matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 500);
    const bars = g.selectAll(".bar").data(rows).join("rect").attr("class", "bar")
      .attr("x", (d) => x(d.age)).attr("width", x.bandwidth()).attr("rx", 3)
      .attr("fill", (d) => (hi(d) ? P.group[group] : P.soft[group]))
      .attr("stroke", P.group[group]).attr("stroke-width", (d) => (hi(d) ? 0 : 1.5))
      .attr("role", "img").attr("aria-label", label)
      .attr("y", height).attr("height", 0)
      .on("pointermove", (event, d) => showTooltip(event, `${SHORT[group]}, age ${d.age}`, tipRows(d)))
      .on("pointerleave", hideTooltip);
    bars.transition(t).attr("y", (d) => y(d[k])).attr("height", (d) => height - y(d[k]));

    g.selectAll(".val").data(rows).join("text").attr("class", "value-label").attr("aria-hidden", "true")
      .attr("x", (d) => x(d.age) + x.bandwidth() / 2).attr("y", (d) => y(d[k]) - 6).attr("text-anchor", "middle")
      .attr("fill", P.ink).attr("font-weight", (d) => (hi(d) ? 700 : 400))
      .text((d) => `${approx(k, d)}${m.f(d[k])}`);

    // Yellow annotation marker under the bar(s) the chapter is about (dark edge)
    highlight.forEach((a) => g.append("rect").attr("aria-hidden", "true").attr("x", x(a)).attr("width", x.bandwidth())
      .attr("y", height + 22).attr("height", 5).attr("rx", 1)
      .attr("fill", P.accent).attr("stroke", P.ink).attr("stroke-width", 0.75));

    describeSvg(svg, titleText,
      `Bar chart. ${rows.map((d) => `Age ${d.age}: ${approx(k, d)}${m.words(d[k])}`).join("; ")}. ${sum}`);

    roving(bars, {
      index: focusIdx,
      onMove: (i) => { focusIdx = i; },
      onFocus: (d, node) => {
        showTooltip(tipPoint(node), `${SHORT[group]}, age ${d.age}`, tipRows(d));
        announce(label(d));
      },
    });
    if (refocus) bars.nodes()[focusIdx].focus();

    dataTable(fig, `${SHORT[group]} hospitalised after road crashes, by age group, Australia 2011–2021`, [
      { key: "age", label: "Age group" },
      { key: "hosp", label: "Hospitalisations", format: fmt },
      { key: "los", label: "Avg days in hospital", format: fmt1 },
      { key: "died_rate", label: "Died within 30 days", format: d3.format(".1%") },
      { key: "rate", label: "Per 100,000 per year", format: (v, d) => `${exact(d) ? "" : "≈ "}${fmt1(v)}` },
    ], rows);

    if (chipChanged) announce(`${titleText}. ${sum}`);
  }

  return { init, update };
}

/** The highest bar of the current view, in words (and the runner-up if it is close). */
function summary(rows, k) {
  const m = MEASURES[k];
  const [top, second] = [...rows].sort((a, b) => b[k] - a[k]);
  let s = `Highest: age ${top.age} (${approx(k, top)}${m.words(top[k])})`;
  if (second[k] >= top[k] * 0.95) s += `, with age ${second.age} close behind (${approx(k, second)}${m.words(second[k])})`;
  return `${s}.`;
}
