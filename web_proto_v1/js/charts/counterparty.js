/**
 * counterparty.js — Ch2b: what injured pedestrians and cyclists collided with.
 * 100% stacked bars, one per group. Categories are not road users, so they
 * use neutral greys (palette rule: road-user colours mean "who" only).
 * Wording: "collided with", never "hit by" — no fault is recorded.
 *
 * v2 (wireframes 06 v2b + 12):
 *  - "Heavy vehicle or bus" + "Motorcycle" are merged into "Other vehicle
 *    (truck, bus or motorcycle)" so no part is too thin to see or hover; the
 *    tooltip and the table still list the two original categories.
 *  - Order: Car → Other vehicle → Fixed object → No collision → Other.
 *  - Every part ≥ 5% is labelled inside the bar when it is at least 34 px wide
 *    (with its name when it fits);
 *    a part < 5% gets a callout above the bar and a transparent hover area at
 *    least 24 px wide (WCAG 2.5.8).
 *  - Second encoding besides lightness: Car/van dotted, No collision striped.
 *  - One keyboard stop; ← → move part by part, the same category lights up in
 *    both bars; data table with all 6 original categories.
 *
 * Interface: init(el, data) + update(state).  el = the .viz figure.
 *
 * GenAI acknowledgement: v1 drafted by Quang with Claude; v2 changes written
 * with Claude (Anthropic) from wireframe 06. Reviewed by the team; see GENAI_LOG.md.
 */
/* global d3 */
import { SHORT, palette } from "../constants.js";
import { createSvg, showTooltip, hideTooltip, fmt, pct } from "../utils.js";
import { announce, describeSvg, dataTable, roving, hasFocus, tipPoint } from "../a11y.js";

const CAR = "Car, pick-up truck or van", OTHER_VEH = "Other vehicle (truck, bus or motorcycle)";
const NOCOL = "No collision (e.g. fall)";
const MERGED = ["Heavy vehicle or bus", "Motorcycle"];
const CATS = [CAR, OTHER_VEH, "Fixed object", NOCOL, "Other"];
const SHORT_CAT = { [CAR]: "Car", [OTHER_VEH]: "Other vehicle", "Fixed object": "Fixed object", [NOCOL]: "No collision", Other: "Other" };
const GREY = { [CAR]: 0, [OTHER_VEH]: 3, "Fixed object": 4, [NOCOL]: 1, Other: 5 };   // index into P.cat
const PATTERN = { [CAR]: "dots", [NOCOL]: "stripes" };
const p1 = d3.format(".1%");

let fig, host, legend, groups, raw, P, last = "", focusIdx = 0;

export function init(el, data) {
  fig = el;
  host = el.querySelector(".chart");
  legend = el.querySelector(".legend");
  raw = data.counterparty;
  groups = ["Pedestrian", "Pedal cyclist"].map((grp) => {
    const get = (c) => raw.find((d) => d.group === grp && d.cp === c) || { hosp: 0, share: 0 };
    let x0 = 0;
    return { group: grp, segs: CATS.map((c) => {
      const parts = c === OTHER_VEH ? MERGED.map((m) => ({ cat: m, ...get(m) })) : null;
      const r = parts ? { hosp: d3.sum(parts, (p) => p.hosp), share: d3.sum(parts, (p) => p.share) } : get(c);
      const s = { group: grp, cat: c, hosp: r.hosp, share: r.share, x0, parts };
      x0 += r.share;
      return s;
    }).filter((s) => s.share > 0) };
  });
}

export function update(state) {
  const sig = `${state.width}|${state.theme}|${state.cvd}`;
  if (sig === last) return;
  last = sig;
  P = palette(state.theme, state.cvd);
  draw(state);
}

const fill = (c) => (PATTERN[c] ? `url(#cp-${PATTERN[c]})` : P.cat[GREY[c]]);
const ink = (c) => (GREY[c] <= 1 ? P.onStrong : P.ink);
/** CSS swatch with the same second encoding as the bar. */
function swatchCss(c) {
  const base = P.cat[GREY[c]], on = ink(c);
  if (PATTERN[c] === "dots") return `background:${base} radial-gradient(${on} 1.2px, transparent 1.4px) 0 0/5px 5px`;
  if (PATTERN[c] === "stripes") return `background:repeating-linear-gradient(45deg, ${base} 0 3px, ${on} 3px 4px)`;
  return `background:${base}`;
}
const tipRows = (d) => [
  ["Hospital admissions", fmt(d.hosp)], ["Share", p1(d.share)],
  ...(d.parts ? d.parts.map((p) => [`↳ ${p.cat}`, `${p1(p.share)} (${fmt(p.hosp)})`]) : []),
];

function draw(state) {
  const refocus = hasFocus(host);
  legend.innerHTML = CATS.map((c) => `<span class="legend-item"><span class="swatch" style="${swatchCss(c)}"></span>${c}</span>`).join("");

  const margin = { top: 34, right: 8, bottom: 28, left: 92 };
  const { svg, g, width, height } = createSvg(host, { height: 220, margin });
  const x = d3.scaleLinear().range([0, width]);
  const y = d3.scaleBand().domain(groups.map((d) => d.group)).range([0, height]).paddingInner(0.45).paddingOuter(0.15);

  // Patterns: dots for Car/van, diagonal stripes for No collision
  const defs = svg.append("defs");
  const dots = defs.append("pattern").attr("id", "cp-dots").attr("patternUnits", "userSpaceOnUse").attr("width", 6).attr("height", 6);
  dots.append("rect").attr("width", 6).attr("height", 6).attr("fill", P.cat[GREY[CAR]]);
  dots.append("circle").attr("cx", 3).attr("cy", 3).attr("r", 1.1).attr("fill", ink(CAR)).attr("opacity", 0.55);
  const str = defs.append("pattern").attr("id", "cp-stripes").attr("patternUnits", "userSpaceOnUse")
    .attr("width", 6).attr("height", 6).attr("patternTransform", "rotate(45)");
  str.append("rect").attr("width", 6).attr("height", 6).attr("fill", P.cat[GREY[NOCOL]]);
  str.append("rect").attr("width", 1.5).attr("height", 6).attr("fill", ink(NOCOL)).attr("opacity", 0.45);

  g.append("g").attr("class", "axis").attr("transform", `translate(0,${height})`).call(d3.axisBottom(x).ticks(5).tickFormat(pct));
  g.append("g").attr("class", "axis").call(d3.axisLeft(y).tickFormat((d) => SHORT[d]).tickSize(0).tickPadding(10));

  const segs = groups.flatMap((d) => d.segs);
  const bars = g.selectAll(".cp").data(groups).join("g").attr("class", "cp").attr("transform", (d) => `translate(0,${y(d.group)})`);
  const seg = bars.selectAll(".seg").data((d) => d.segs).join("g").attr("class", "seg")
    .attr("role", "img")
    .attr("aria-label", (d) => `${SHORT[d.group]}: ${d.cat}, ${p1(d.share)} (${fmt(d.hosp)} admissions)`);
  const highlight = (d) => seg.attr("opacity", (s) => (!d || s.cat === d.cat ? 1 : 0.25));
  seg.append("rect").attr("class", "part")
    .attr("x", (d) => x(d.x0)).attr("width", (d) => Math.max(0, x(d.share) - 1)).attr("height", y.bandwidth())
    .attr("fill", (d) => fill(d.cat));
  // Transparent hover / focus area at least 24 px wide, so a thin part can still be reached
  seg.append("rect").attr("class", "hit")
    .attr("x", (d) => x(d.x0) + x(d.share) / 2 - Math.max(24, x(d.share)) / 2).attr("width", (d) => Math.max(24, x(d.share)))
    .attr("y", (d) => (x(d.share) < 24 ? -26 : 0)).attr("height", (d) => y.bandwidth() + (x(d.share) < 24 ? 26 : 0))
    .attr("fill", "transparent");
  seg.on("pointermove", (event, d) => { highlight(d); showTooltip(event, `${SHORT[d.group]}: ${d.cat}`, tipRows(d)); })
    .on("pointerleave", () => { highlight(null); hideTooltip(); });

  // Labels inside the bar for every part ≥ 5% (with its name when it fits)
  seg.filter((d) => d.share >= 0.05 && x(d.share) >= 34).append("text").attr("aria-hidden", "true")
    .attr("x", (d) => x(d.x0) + 8).attr("y", y.bandwidth() / 2).attr("dy", "0.35em")
    .attr("fill", (d) => ink(d.cat)).attr("font-size", 13).attr("font-weight", 700).attr("pointer-events", "none")
    .attr("paint-order", "stroke").attr("stroke", (d) => (PATTERN[d.cat] ? P.cat[GREY[d.cat]] : "none")).attr("stroke-width", 3)
    .text((d) => `${pct(d.share)}${x(d.share) > 140 ? ` ${SHORT_CAT[d.cat]}` : ""}`);
  // Callout above the bar for a part < 5% (never on the axis)
  const small = seg.filter((d) => d.share < 0.05).append("g").attr("aria-hidden", "true").attr("pointer-events", "none");
  small.append("line").attr("x1", (d) => x(d.x0 + d.share / 2)).attr("x2", (d) => x(d.x0 + d.share / 2))
    .attr("y1", -2).attr("y2", -10).attr("stroke", P.ink);
  small.append("text").attr("class", "value-label").attr("x", (d) => x(d.x0 + d.share / 2)).attr("y", -14)
    .attr("text-anchor", "middle").text((d) => `${p1(d.share)} ${SHORT_CAT[d.cat].toLowerCase()}`);

  describeSvg(svg, "What injured pedestrians and cyclists collided with, 2011–2021",
    `Two 100% stacked bars. ${groups.map((gr) => `${SHORT[gr.group]}: ${gr.segs.map((s) => `${SHORT_CAT[s.cat]} ${pct(s.share)}`).join(", ")}`).join(". ")}.`);

  roving(seg, {
    index: Math.min(focusIdx, segs.length - 1),
    onMove: (i) => { focusIdx = i; },
    onFocus: (d, node) => {
      highlight(d);
      showTooltip(tipPoint(node.querySelector(".part")), `${SHORT[d.group]}: ${d.cat}`, tipRows(d));
      announce(node.getAttribute("aria-label"));
    },
  });
  seg.on("blur.hl", () => highlight(null));
  if (refocus) seg.nodes()[focusIdx].focus();

  // Table: the 6 original categories (merged ones as "of which" rows)
  const rows = groups.flatMap((gr) => gr.segs.flatMap((s) => [
    { name: `${SHORT[gr.group]}: ${s.cat}`, hosp: s.hosp, share: s.share },
    ...(s.parts || []).map((p) => ({ name: `   ↳ of which ${p.cat}`, hosp: p.hosp, share: p.share })),
  ]));
  dataTable(fig, "What injured pedestrians and cyclists collided with, Australia 2011–2021 (share of each group's admissions)", [
    { key: "name", label: "Road user: collided with" },
    { key: "hosp", label: "Admissions", format: fmt },
    { key: "share", label: "Share", format: p1 },
  ], rows);
}
