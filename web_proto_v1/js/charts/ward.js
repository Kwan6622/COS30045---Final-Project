/**
 * ward.js — Opening: "the ward". One bed icon = one hospital bed filled every
 * day by an injured pedestrian or cyclist (bed days 2011–2021 ÷ 4,018 days).
 * Beds fill in one by one the first time the opening is on screen
 * (state.wardPlayed, set by Scrollama), so the size is felt before it is read.
 *
 * v2 (wireframes 03 + 12): cyclist mattresses are striped, pedestrian ones
 * solid, so the two groups differ without colour; each group of beds is ONE
 * keyboard stop (2 stops, not 120 icons) — focus dims the other group and shows
 * the tooltip; <title>/<desc> and a data table.
 *
 * Interface: init(el, data) + update(state).  el = the .viz figure.
 *
 * GenAI acknowledgement: v1 drafted by Quang with Claude; v2 changes written
 * with Claude (Anthropic) from wireframe 03. Reviewed by the team; see GENAI_LOG.md.
 */
/* global d3 */
import { SHORT, palette } from "../constants.js";
import { wardBeds } from "../data.js";
import { createSvg, showTooltip, hideTooltip, fmt } from "../utils.js";
import { describeSvg, dataTable, roving, hasFocus, tipPoint, announce } from "../a11y.js";

const STRIPED = "Pedal cyclist";
let fig, host, legend, beds, last = "", animated = false, focusIdx = 0;

export function init(el, data) {
  fig = el;
  host = el.querySelector(".chart");
  legend = el.querySelector(".legend");
  beds = wardBeds(data.severity);
}

export function update(state) {
  const sig = `${state.width}|${state.wardPlayed}|${state.theme}|${state.cvd}`;
  if (sig === last) return;
  last = sig;
  draw(state);
}

/** CSS swatch matching the SVG fill: diagonal stripes for cyclists. */
const swatch = (group, P) => (group === STRIPED
  ? `background: repeating-linear-gradient(45deg, ${P.group[group]} 0 3px, ${P.bg} 3px 5px); border-color: ${P.group[group]}`
  : `background: ${P.group[group]}`);

function draw(state) {
  const P = palette(state.theme, state.cvd);
  const refocus = hasFocus(host);
  legend.innerHTML = beds.map((b) => `<span class="legend-item"><span class="swatch" style="${swatch(b.group, P)}"></span>${SHORT[b.group]} (${b.group === STRIPED ? "striped" : "solid"})</span>`).join("");

  const cols = host.clientWidth < 520 ? 12 : 24;
  const rows = Math.ceil(d3.sum(beds, (b) => b.n) / cols);
  const { svg, g, width } = createSvg(host, { height: 8 + rows * 30, margin: { top: 4, right: 0, bottom: 4, left: 0 } });
  const cell = width / cols;
  const w = Math.min(cell - 4, 34);

  // Diagonal stripe pattern for the cyclist mattress (second encoding, not only colour)
  const pid = `stripe-${state.theme}-${state.cvd}`;
  svg.append("defs").append("pattern").attr("id", pid).attr("patternUnits", "userSpaceOnUse")
    .attr("width", 5).attr("height", 5).attr("patternTransform", "rotate(45)")
    .call((p) => {
      p.append("rect").attr("width", 5).attr("height", 5).attr("fill", P.group[STRIPED]);
      p.append("rect").attr("width", 2).attr("height", 5).attr("fill", P.bg);
    });
  const mattress = (d) => (d.group === STRIPED ? `url(#${pid})` : P.group[d.group]);

  // One <g> per road user = one keyboard stop; beds numbered on across both groups
  let start = 0;
  const groups = g.selectAll(".ward-group").data(beds).join("g").attr("class", "ward-group")
    .attr("role", "img")
    .attr("aria-label", (b) => `${SHORT[b.group]}: ${fmt(b.n)} hospital beds filled every day (${fmt(b.bedDays)} days in hospital, 2011–2021)`)
    .each((b) => { b.start = start; start += b.n; });
  const tipRows = (b) => [["Beds filled every day", fmt(b.n)], ["Days in hospital 2011–2021", fmt(b.bedDays)]];

  const bed = groups.selectAll(".bed").data((b) => d3.range(b.n).map((i) => ({ ...b, i: b.start + i }))).join("g")
    .attr("class", `bed${animated ? " is-in" : ""}`)
    .attr("transform", (d) => `translate(${(d.i % cols) * cell},${Math.floor(d.i / cols) * 30})`)
    .on("pointermove", (event, d) => showTooltip(event, SHORT[d.group], tipRows(d)))
    .on("pointerleave", hideTooltip);
  // Bed glyph: mattress + headboard + pillow
  bed.append("rect").attr("x", 0).attr("y", 10).attr("width", w).attr("height", 9).attr("rx", 2)
    .attr("fill", mattress).attr("stroke", (d) => P.group[d.group]).attr("stroke-width", 1);
  bed.append("rect").attr("x", 0).attr("y", 4).attr("width", 3).attr("height", 18).attr("rx", 1).attr("fill", (d) => P.group[d.group]);
  bed.append("rect").attr("x", 5).attr("y", 6).attr("width", 7).attr("height", 4).attr("rx", 1.5).attr("fill", (d) => P.group[d.group]).attr("opacity", 0.6);

  const total = d3.sum(beds, (b) => b.n);
  describeSvg(svg, `${fmt(total)} hospital beds filled every day by people walking or cycling`,
    `${beds.map((b) => `${SHORT[b.group]}: ${fmt(b.n)} beds`).join("; ")}. Pedestrians fill more beds although fewer are admitted, because they stay in hospital longer.`);

  roving(groups, {
    index: focusIdx,
    onMove: (i) => { focusIdx = i; },
    onFocus: (b, node) => {
      groups.attr("opacity", (o) => (o === b ? 1 : 0.25));
      showTooltip(tipPoint(node), SHORT[b.group], tipRows(b));
      announce(node.getAttribute("aria-label"));
    },
  });
  groups.on("blur.dim", () => groups.attr("opacity", 1));
  if (refocus) groups.nodes()[focusIdx].focus();

  dataTable(fig, "Hospital beds filled every day by injured pedestrians and cyclists, Australia 2011–2021", [
    { key: "group", label: "Road user", format: (v) => SHORT[v] },
    { key: "n", label: "Beds filled every day", format: fmt },
    { key: "bedDays", label: "Days in hospital 2011–2021", format: fmt },
  ], beds);

  if (state.wardPlayed && !animated) {
    animated = true;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    bed.each(function (d) {
      if (reduce) this.classList.add("is-in");
      else setTimeout(() => this.classList.add("is-in"), d.i * 18);
    });
  }
}
