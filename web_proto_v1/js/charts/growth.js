/**
 * growth.js — one road user's growth, counted two ways (Motorcyclists card 1).
 * Both lines start at 2012 = 100: hospitalisations (solid) and hospitalisations
 * per 100,000 people (dashed). The gap between them is population growth, so
 * the reader sees why "+15.5%" is not the whole story (wireframe v4 page 08).
 *
 * create({ group }) → { init(el, data), update(state) }: a factory, so any
 * chapter could reuse it.
 * Keyboard: one Tab stop, ← → year by year (both values in the tooltip).
 *
 * GenAI acknowledgement: written with Claude (Anthropic) from wireframe v4
 * page 08. Reviewed and tested by Cường; see GENAI_LOG.md.
 */
/* global d3 */
import { SHORT, BASE_YEAR, END_YEAR, palette } from "../constants.js";
import { fmtChange } from "../data.js";
import { createSvg, showTooltip, hideTooltip, fmt, fmt1 } from "../utils.js";
import { announce, describeSvg, dataTable, roving, hasFocus, tipPoint } from "../a11y.js";

const YEARS = d3.range(2011, 2022);

export function create({ group }) {
  let fig, host, takeaway, rows, last = "", focusIdx = YEARS.indexOf(END_YEAR);

  function init(el, data) {
    fig = el;
    host = el.querySelector(".chart");
    takeaway = el.querySelector('[data-part="takeaway"]');
    const r = data.groupYear.filter((d) => d.group === group).sort((a, b) => a.year - b.year);
    const b = r.find((d) => d.year === BASE_YEAR);
    rows = r.map((d) => ({ ...d, iHosp: (d.hosp / b.hosp) * 100, iRate: (d.rate / b.rate) * 100 }));
  }

  function update(state) {
    const sig = `${state.width}|${state.theme}|${state.cvd}`;
    if (sig === last) return;
    last = sig;
    draw(palette(state.theme, state.cvd));
  }

  function draw(P) {
    const c = P.group[group];
    const refocus = hasFocus(host);
    const narrow = host.clientWidth < 520;
    const margin = { top: 22, right: narrow ? 12 : 118, bottom: 28, left: 40 };
    const { svg, g, width, height } = createSvg(host, { height: 280, margin });
    const at = (y) => rows.find((d) => d.year === y);
    const chH = fmtChange(at(END_YEAR).hosp / at(BASE_YEAR).hosp - 1, group);
    const chR = fmtChange(at(END_YEAR).rate / at(BASE_YEAR).rate - 1, group);
    const sum = `Hospitalisations ${chH} from ${BASE_YEAR} to ${END_YEAR}, but per 100,000 people only ${chR}.`;
    if (takeaway) takeaway.textContent = sum;

    const x = d3.scaleLinear().domain([2011, 2021]).range([0, width]);
    const y = d3.scaleLinear().domain([Math.min(90, d3.min(rows, (d) => Math.min(d.iHosp, d.iRate))), Math.max(120, d3.max(rows, (d) => Math.max(d.iHosp, d.iRate)))]).nice().range([height, 0]);
    g.append("rect").attr("aria-hidden", "true").attr("x", x(2019.5)).attr("width", x(2021) - x(2019.5) + 4).attr("height", height).attr("fill", P.band);
    g.append("text").attr("aria-hidden", "true").attr("class", "value-label").attr("x", x(2020.25)).attr("y", -8).attr("text-anchor", "middle").text("COVID");
    g.append("g").attr("class", "grid").call(d3.axisLeft(y).ticks(5).tickSize(-width).tickFormat(""));
    g.append("g").attr("class", "axis").attr("transform", `translate(0,${height})`).call(d3.axisBottom(x).ticks(narrow ? 5 : 11).tickFormat(d3.format("d")));
    g.append("g").attr("class", "axis").call(d3.axisLeft(y).ticks(5));
    g.append("line").attr("aria-hidden", "true").attr("x1", 0).attr("x2", width).attr("y1", y(100)).attr("y2", y(100)).attr("stroke", P.muted);
    g.append("text").attr("aria-hidden", "true").attr("class", "value-label").attr("x", x(2015)).attr("y", y(100) + 14).attr("text-anchor", "middle").text(`${BASE_YEAR} = 100`);

    const step = x(2012) - x(2011);
    const stops = g.append("g").selectAll(".year-stop").data(YEARS).join("g").attr("class", "year-stop month-stop")
      .attr("role", "img")
      .attr("aria-label", (yr) => { const d = at(yr); return `${yr}${yr >= 2020 ? " (COVID)" : ""}: ${fmt(d.hosp)} hospitalisations (index ${Math.round(d.iHosp)}), ${fmt1(d.rate)} per 100,000 (index ${Math.round(d.iRate)})`; });
    stops.append("rect").attr("x", (yr) => x(yr) - step / 2).attr("width", step).attr("height", height).attr("rx", 4);

    const lines = g.append("g").attr("aria-hidden", "true");
    const mk = (k) => d3.line().x((d) => x(d.year)).y((d) => y(d[k])).curve(d3.curveMonotoneX);
    lines.append("path").attr("d", mk("iHosp")(rows)).attr("fill", "none").attr("stroke", c).attr("stroke-width", 3);
    lines.append("path").attr("d", mk("iRate")(rows)).attr("fill", "none").attr("stroke", c).attr("stroke-width", 2.5).attr("stroke-dasharray", "7 4");
    const sym = d3.symbol(d3.symbolTriangle, 34)();
    lines.selectAll(null).data(rows).join("path").attr("d", sym).attr("transform", (d) => `translate(${x(d.year)},${y(d.iHosp)})`).attr("fill", c).attr("stroke", P.bg);
    // Ring on 2019 (annotation)
    [[11, P.ink, 5], [11, P.accent, 3]].forEach(([r, col, w]) => lines.append("circle")
      .attr("cx", x(END_YEAR)).attr("cy", y(at(END_YEAR).iHosp)).attr("r", r).attr("fill", "none").attr("stroke", col).attr("stroke-width", w));

    // Direct labels at the line ends
    let yh = y(rows.at(-1).iHosp), yr = y(rows.at(-1).iRate);
    if (Math.abs(yh - yr) < 30) { if (yh <= yr) yr = yh + 30; else yh = yr + 30; }
    const lab = (yy, l1, l2, bold) => {
      const t = lines.append("text").attr("class", bold ? "direct-label" : "value-label").attr("fill", bold ? c : null)
        .attr("x", narrow ? width - 4 : width + 8).attr("y", narrow ? yy - 22 : yy - 6).attr("text-anchor", narrow ? "end" : "start");
      t.append("tspan").text(l1);
      t.append("tspan").attr("x", narrow ? width - 4 : width + 8).attr("dy", "1.2em").text(l2);
    };
    lab(yh, "hospitalisations", `${chH} 2012→19`, true);
    lab(yr, "per 100,000 (dashed)", `${chR} 2012→19`, false);

    const hover = g.append("line").attr("aria-hidden", "true").attr("y1", 0).attr("y2", height).attr("stroke", P.muted).attr("opacity", 0);
    const tip = (yr) => { const d = at(yr); return [["Hospitalisations", `${fmt(d.hosp)} (${Math.round(d.iHosp)})`], ["Per 100,000", `${fmt1(d.rate)} (${Math.round(d.iRate)})`]]; };
    const showYear = (yr, ev) => { hover.attr("x1", x(yr)).attr("x2", x(yr)).attr("opacity", 1); showTooltip(ev, `${SHORT[group]}, ${yr} (2012 = 100)`, tip(yr)); };
    g.append("rect").attr("aria-hidden", "true").attr("width", width).attr("height", height).attr("fill", "transparent")
      .on("pointermove", (event) => showYear(Math.max(2011, Math.min(2021, Math.round(x.invert(d3.pointer(event)[0])))), event))
      .on("pointerleave", () => { hover.attr("opacity", 0); hideTooltip(); });

    describeSvg(svg, `${SHORT[group]}: hospitalisations and hospitalisations per 100,000 people, 2012 = 100`,
      `Two lines, both 100 in ${BASE_YEAR}. Solid: hospitalisations. Dashed: per 100,000 people. ${sum} COVID years 2020–21 shaded.`);
    roving(stops, {
      index: focusIdx,
      onMove: (i) => { focusIdx = i; },
      onFocus: (yr, node) => { showYear(yr, tipPoint(node)); announce(node.getAttribute("aria-label")); },
    });
    stops.on("blur.cross", () => hover.attr("opacity", 0));
    if (refocus) stops.nodes()[focusIdx].focus();

    dataTable(fig, `${SHORT[group]} hospitalised after road crashes, Australia, by year`, [
      { key: "year", label: "Year" },
      { key: "hosp", label: "Hospitalisations", format: fmt },
      { key: "iHosp", label: "Index (2012 = 100)", format: (v) => Math.round(v) },
      { key: "rate", label: "Per 100,000", format: fmt1 },
      { key: "iRate", label: "Index (2012 = 100)", format: (v) => Math.round(v) },
    ], rows);
  }

  return { init, update };
}
