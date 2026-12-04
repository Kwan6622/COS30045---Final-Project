/**
 * icons.js — Start: "Every 28 minutes". One icon ≈ one hospitalisation per day
 * in 2019 (the last year before COVID): a footprint for pedestrians, a bicycle
 * for cyclists, a helmet for motorcyclists. The shape says who it is, so the
 * chart does not depend on colour (W8 s.26). Replaces the v2 bed pictogram
 * (wireframe v4 page 03).
 *
 * Each row is ONE keyboard stop (3 stops, not 51 icons); focus dims the other
 * rows and shows the tooltip. Icons fill in row by row the first time the
 * Start is on screen (state.iconsPlayed), instantly with reduced motion.
 * Rounding is shown honestly: 7 + 20 + 24 = 51 icons for 51.9 a day.
 *
 * Interface: init(el, data) + update(state).  el = the .viz figure.
 *
 * GenAI acknowledgement: written with Claude (Anthropic) from wireframe v4
 * page 03 ("icon chart, one row per road user, one keyboard stop per row").
 * Reviewed and tested by Cường; see GENAI_LOG.md.
 */
/* global d3 */
import { SHORT, HOOK_YEAR, palette } from "../constants.js";
import { perDay } from "../data.js";
import { createSvg, showTooltip, hideTooltip, fmt, fmt1 } from "../utils.js";
import { describeSvg, dataTable, roving, hasFocus, tipPoint, announce } from "../a11y.js";

/** 24 × 24 glyphs, drawn for this project (no icon set, so no licence to cite). */
function glyph(sel, group, c, bg) {
  if (group === "Pedestrian") {            // footprint: sole + four toes
    sel.append("ellipse").attr("cx", 12).attr("cy", 15.5).attr("rx", 5.2).attr("ry", 6.8).attr("fill", c);
    [[6.8, 6.6, 1.7], [9.8, 4.6, 1.9], [13.6, 4.4, 1.9], [16.9, 6.2, 1.6]].forEach(([x, y, r]) =>
      sel.append("circle").attr("cx", x).attr("cy", y).attr("r", r).attr("fill", c));
  } else if (group === "Pedal cyclist") {  // bicycle: two wheels + frame
    sel.append("circle").attr("cx", 5.5).attr("cy", 15.5).attr("r", 4.5).attr("fill", "none").attr("stroke", c).attr("stroke-width", 2);
    sel.append("circle").attr("cx", 18.5).attr("cy", 15.5).attr("r", 4.5).attr("fill", "none").attr("stroke", c).attr("stroke-width", 2);
    sel.append("path").attr("d", "M5.5 15.5 L10 8 L16 8 L18.5 15.5 M10 8 L12 15.5 L16 8 M9 6.5 L11.5 6.5 M16 8 L15 5.5 L17.5 5.5")
      .attr("fill", "none").attr("stroke", c).attr("stroke-width", 2).attr("stroke-linecap", "round").attr("stroke-linejoin", "round");
  } else {                                 // motorcycle helmet: shell + visor
    sel.append("path").attr("d", "M2.5 17.5 C2.5 9.5 7.5 4 13.5 4 C18.5 4 21.5 8 21.5 12.5 L21.5 17.5 C21.5 18.6 20.6 19.5 19.5 19.5 L4.5 19.5 C3.4 19.5 2.5 18.6 2.5 17.5 Z").attr("fill", c);
    sel.append("path").attr("d", "M11.5 9.5 L19.6 9.5 C20.1 9.5 20.4 9.8 20.4 10.3 L20.4 13.2 C20.4 13.7 20.1 14 19.6 14 L12.5 14 C11.9 14 11.5 13.6 11.5 13 Z").attr("fill", bg);
  }
}

let fig, host, rows, last = "", animated = false, focusIdx = 0;

export function init(el, data) {
  fig = el;
  host = el.querySelector(".chart");
  rows = perDay(data);
}

export function update(state) {
  const sig = `${state.width}|${state.iconsPlayed}|${state.theme}|${state.cvd}`;
  if (sig === last) return;
  last = sig;
  draw(state);
}

const tipRows = (r) => [
  [`Hospitalisations ${HOOK_YEAR}`, fmt(r.hosp)], ["Per day", fmt1(r.perDay)], ["One every", `${Math.round(r.every)} minutes`],
];
const label = (r) => `${SHORT[r.group]}: ${fmt(r.n)} icons, ${fmt1(r.perDay)} hospitalisations a day in ${HOOK_YEAR} (${fmt(r.hosp)} in the year), one every ${Math.round(r.every)} minutes`;

function draw(state) {
  const P = palette(state.theme, state.cvd);
  const refocus = hasFocus(host);
  const W = Math.max(320, host.clientWidth);
  const narrow = W < 560;
  const size = narrow ? 22 : 26, gap = narrow ? 4 : 6, cell = size + gap;
  const labelW = narrow ? 0 : 190;
  const perLine = Math.max(6, Math.floor((W - labelW) / cell));
  // Row heights: label on its own line on phones, icons wrap onto several lines
  let y = 0;
  rows.forEach((r) => {
    r.lines = Math.ceil(r.n / perLine);
    r.y = y + (narrow ? 20 : 0);
    y = r.y + r.lines * cell + (narrow ? 14 : 16);
  });
  const { svg, g } = createSvg(host, { height: y + 4, margin: { top: 4, right: 0, bottom: 0, left: 0 } });

  const row = g.selectAll(".icon-row").data(rows).join("g").attr("class", "icon-row")
    .attr("role", "img").attr("aria-label", label)
    .on("pointermove", (event, r) => showTooltip(event, SHORT[r.group], tipRows(r)))
    .on("pointerleave", hideTooltip);
  row.append("rect").attr("class", "row-hit").attr("x", -4).attr("y", (r) => r.y - (narrow ? 22 : 4))
    .attr("width", W + 4).attr("height", (r) => r.lines * cell + (narrow ? 26 : 8)).attr("rx", 6).attr("fill", "transparent");
  row.append("text").attr("class", "direct-label").attr("aria-hidden", "true")
    .attr("x", 0).attr("y", (r) => (narrow ? r.y - 6 : r.y + size / 2)).attr("dy", narrow ? 0 : "0.35em")
    .attr("fill", (r) => P.group[r.group])
    .text((r) => `${SHORT[r.group]} · ${fmt(r.n)} a day`);

  row.each(function (r) {
    const units = d3.select(this).selectAll(".icon-unit").data(d3.range(r.n)).join("g")
      .attr("class", `icon-unit${animated ? " is-in" : ""}`)
      .attr("transform", (i) => `translate(${labelW + (i % perLine) * cell},${r.y + Math.floor(i / perLine) * cell}) scale(${size / 24})`);
    units.each(function () { glyph(d3.select(this), r.group, P.group[r.group], P.bg); });
  });

  const total = d3.sum(rows, (r) => r.n);
  describeSvg(svg, `One icon ≈ one hospitalisation per day, ${HOOK_YEAR}`,
    `Icon chart. ${rows.map((r) => `${SHORT[r.group]}: ${fmt(r.n)} a day`).join("; ")}. ${total} icons; the exact total is ${fmt1(d3.sum(rows, (r) => r.perDay))} a day.`);

  roving(row, {
    index: focusIdx,
    onMove: (i) => { focusIdx = i; },
    onFocus: (r, node) => {
      row.attr("opacity", (o) => (o === r ? 1 : 0.3));
      showTooltip(tipPoint(node.querySelector(".icon-unit:last-of-type") || node), SHORT[r.group], tipRows(r));
      announce(label(r));
    },
  });
  row.on("blur.dim", () => row.attr("opacity", 1));
  if (refocus) row.nodes()[focusIdx].focus();

  const all = { group: "All three", hosp: d3.sum(rows, (r) => r.hosp), perDay: d3.sum(rows, (r) => r.perDay), isTotal: true };
  all.every = (365 * 24 * 60) / all.hosp;
  dataTable(fig, `Hospitalisations of pedestrians, cyclists and motorcyclists after road crashes, Australia ${HOOK_YEAR}`, [
    { key: "group", label: "Road user", format: (v) => SHORT[v] || v },
    { key: "hosp", label: `Hospitalisations ${HOOK_YEAR}`, format: fmt },
    { key: "perDay", label: "Per day", format: fmt1 },
    { key: "every", label: "One every … minutes", format: (v) => fmt1(v) },
  ], [...rows, all]);

  if (state.iconsPlayed && !animated) {
    animated = true;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.each(function (r, k) {
      d3.select(this).selectAll(".icon-unit").each(function (_, i) {
        if (reduce) this.classList.add("is-in");
        else setTimeout(() => this.classList.add("is-in"), k * 450 + i * 25);
      });
    });
  }
}

