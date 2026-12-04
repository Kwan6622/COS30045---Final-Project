/**
 * season.js — "When": one road user's month-by-month pattern.
 * Each month ÷ the average month (1.0 = typical), 2011–2019 so lockdowns do
 * not distort the shape. Winter (Jun–Aug) shaded.
 *
 * v4 (wireframe v4 pages 06–07): a factory, one instance per chapter:
 *   create({ group: "Pedestrian" })
 * The chapter's road user is drawn in its colour with its marker and a yellow
 * ring on the peak month; the other two focus groups are thin grey dashed
 * context lines with their name, so the reader can compare without the chart
 * turning into a three-colour puzzle. One Tab stop, ← → month by month.
 *
 * GenAI acknowledgement: v1 drafted by Quang with Claude; v2/v4 changes
 * written with Claude (Anthropic) from wireframes 08 (v2) and 06–07 (v4).
 * Reviewed and tested by Cường; see GENAI_LOG.md.
 */
/* global d3 */
import { FOCUS, MONTHS, SHORT, GROUP_SYMBOL, palette } from "../constants.js";
import { createSvg, showTooltip, hideTooltip, fmt } from "../utils.js";
import { announce, describeSvg, dataTable, roving, hasFocus, tipPoint } from "../a11y.js";

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July",
  "August", "September", "October", "November", "December"];
const vs = (v) => d3.format("+.1%")(v).replace("-", "−");
const peak = (rows) => rows.reduce((a, b) => (b.index > a.index ? b : a));
const low = (rows) => rows.reduce((a, b) => (b.index < a.index ? b : a));

export function create({ group }) {
  let fig, host, takeaway, mine, others, last = "", focusIdx = 0;

  function init(el, data) {
    fig = el;
    host = el.querySelector(".chart");
    takeaway = el.querySelector('[data-part="takeaway"]');
    const rowsOf = (g) => data.season.filter((d) => d.group === g).sort((a, b) => a.month - b.month);
    mine = rowsOf(group);
    others = FOCUS.filter((g) => g !== group).map((g) => ({ group: g, rows: rowsOf(g) }));
    focusIdx = peak(mine).month - 1;   // the Tab stop starts on the peak month
  }

  function update(state) {
    const sig = `${state.width}|${state.theme}|${state.cvd}`;
    if (sig === last) return;
    last = sig;
    draw(palette(state.theme, state.cvd));
  }

  /** Peak (a neighbouring month within 1 point is named too) and lowest month, in words. */
  function summary() {
    const p = peak(mine), lo = low(mine);
    const next = [...mine].sort((a, b) => b.index - a.index)[1];
    const two = p.index - next.index < 0.01 && Math.abs(p.month - next.month) === 1;
    const [m1, m2] = [p, next].sort((a, b) => a.month - b.month);
    const when = two
      ? `${MONTH_NAMES[m1.month - 1]} (${vs(m1.index - 1)}) and ${MONTH_NAMES[m2.month - 1]} (${vs(m2.index - 1)})`
      : `${MONTH_NAMES[p.month - 1]} (${vs(p.index - 1)})`;
    return `${SHORT[group]} peak in ${when} vs an average month, and are lowest in ${MONTH_NAMES[lo.month - 1]} (${vs(lo.index - 1)}).`;
  }

  function draw(P) {
    const c = P.group[group];
    const refocus = hasFocus(host);
    const narrow = host.clientWidth < 520;
    const margin = { top: 22, right: narrow ? 12 : 104, bottom: 30, left: 44 };
    const { svg, g, width, height } = createSvg(host, { height: 290, margin });
    const x = d3.scalePoint().domain(d3.range(1, 13)).range([0, width]).padding(0.3);
    const all = [...mine, ...others.flatMap((o) => o.rows)];
    const y = d3.scaleLinear().domain([Math.min(0.7, d3.min(all, (d) => d.index) - 0.02), Math.max(1.25, d3.max(all, (d) => d.index) + 0.02)]).range([height, 0]);
    const sum = summary();
    if (takeaway) takeaway.textContent = sum;

    const step = x.step();
    g.append("rect").attr("aria-hidden", "true").attr("x", x(6) - step / 2).attr("width", step * 3).attr("height", height).attr("fill", P.band);
    g.append("text").attr("aria-hidden", "true").attr("class", "value-label").attr("x", x(7)).attr("y", -8).attr("text-anchor", "middle").text("Winter");
    g.append("g").attr("class", "grid").call(d3.axisLeft(y).ticks(5).tickSize(-width).tickFormat(""));
    g.append("g").attr("class", "axis").attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(x).tickFormat((m) => (narrow ? MONTHS[m - 1][0] : MONTHS[m - 1])));
    g.append("g").attr("class", "axis").call(d3.axisLeft(y).ticks(5).tickFormat((v) => `${v.toFixed(1)}×`));
    g.append("line").attr("aria-hidden", "true").attr("x1", 0).attr("x2", width).attr("y1", y(1)).attr("y2", y(1)).attr("stroke", P.muted);
    g.append("text").attr("aria-hidden", "true").attr("class", "value-label").attr("x", 4).attr("y", y(1) - 5).text("average month");

    // Keyboard / focus layer under the lines: one transparent column per month
    const stops = g.append("g").selectAll(".month-stop").data(mine).join("g")
      .attr("class", "month-stop").attr("role", "img")
      .attr("aria-label", (d) => `${MONTH_NAMES[d.month - 1]}: ${SHORT[group].toLowerCase()} ${d.index.toFixed(2)} times an average month (${fmt(d.hosp)} hospitalisations 2011–19)`);
    stops.append("rect").attr("x", (d) => x(d.month) - step / 2).attr("width", step).attr("height", height).attr("rx", 4);

    const line = d3.line().x((d) => x(d.month)).y((d) => y(d.index)).curve(d3.curveMonotoneX);
    const lines = g.append("g").attr("aria-hidden", "true");
    // Context: the other two road users, grey and dashed, labelled at the end
    others.forEach((o, i) => {
      lines.append("path").attr("d", line(o.rows)).attr("fill", "none").attr("stroke", P.muted).attr("stroke-width", 1.5).attr("stroke-dasharray", "4 4");
      if (!narrow) {
        lines.append("text").attr("class", "value-label").attr("x", width + 8).attr("y", y(o.rows.at(-1).index) + (i ? 7 : -7)).attr("dy", "0.35em").text(SHORT[o.group]);
      }
    });
    // The chapter's road user: colour, marker, solid line
    lines.append("path").attr("d", line(mine)).attr("fill", "none").attr("stroke", c).attr("stroke-width", 3);
    const sym = d3.symbol(d3[GROUP_SYMBOL[group]], 64)();
    lines.selectAll(null).data(mine).join("path").attr("d", sym)
      .attr("transform", (d) => `translate(${x(d.month)},${y(d.index)})`).attr("fill", c).attr("stroke", P.bg).attr("stroke-width", 1.5)
      .attr("pointer-events", "all")
      .on("pointermove", (event, d) => showTooltip(event, `${SHORT[group]}, ${MONTHS[d.month - 1]}`, monthTip(d)))
      .on("pointerleave", hideTooltip);
    lines.append("text").attr("class", "direct-label").attr("fill", c)
      .attr("x", narrow ? 4 : width + 8).attr("y", narrow ? y(d3.max(all, (d) => d.index)) - 4 : y(mine.at(-1).index)).attr("dy", "0.35em")
      .text(narrow ? `${SHORT[group]} (others grey, dashed)` : SHORT[group]);
    const p = peak(mine);
    [[11, P.ink, 1], [9, P.accent, 3]].forEach(([r, col, w]) => lines.append("circle")
      .attr("cx", x(p.month)).attr("cy", y(p.index)).attr("r", r).attr("fill", "none").attr("stroke", col).attr("stroke-width", w));

    function monthTip(d) {
      return [
        [SHORT[group], `${vs(d.index - 1)} (${fmt(d.hosp)})`],
        ...others.map((o) => { const r = o.rows[d.month - 1]; return [SHORT[o.group], vs(r.index - 1)]; }),
      ];
    }

    describeSvg(svg, `${SHORT[group]}: each month compared with an average month, 2011–2019`,
      `Line chart, 1.0 = an average month. ${SHORT[group]} in colour; ${others.map((o) => SHORT[o.group].toLowerCase()).join(" and ")} as grey dashed lines for comparison. ${sum}`);

    roving(stops, {
      index: focusIdx,
      onMove: (i) => { focusIdx = i; },
      onFocus: (d, node) => {
        showTooltip(tipPoint(node), `${MONTH_NAMES[d.month - 1]} vs an average month`, monthTip(d));
        announce(node.getAttribute("aria-label"));
      },
    });
    if (refocus) stops.nodes()[focusIdx].focus();

    dataTable(fig, `Hospitalisations by month compared with an average month, 2011–2019`, [
      { key: "month", label: "Month", format: (m) => MONTH_NAMES[m - 1] },
      { key: "index", label: `${SHORT[group]} (× average)`, format: (v) => v.toFixed(2) },
      { key: "hosp", label: `${SHORT[group]} hospitalisations`, format: fmt },
      ...others.map((o) => ({ key: o.group, label: `${SHORT[o.group]} (× average)`, format: (v) => v.toFixed(2) })),
    ], mine.map((d) => ({ ...d, ...Object.fromEntries(others.map((o) => [o.group, o.rows[d.month - 1].index])) })));
  }

  return { init, update };
}
