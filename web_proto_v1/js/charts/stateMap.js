/**
 * stateMap.js — Ch4b: admissions per 100,000 people by state (BITRE ÷ ABS),
 * shaded with the palette's 5-step ramp for the selected group, plus a linked
 * line chart of the selected state vs Australia.
 * state.mapGroup: "Pedestrian" | "Pedal cyclist"
 * state.mapState: "NT", …     state.mapView: "map" | "bars"
 *
 * v2 (wireframes 09, 09b + 12):
 *  - Map view: real state outlines (equal-area conic projection, so sizes stay
 *    honest) when data/states.geojson is loaded; otherwise an equal-area tile
 *    grid. The ACT (~4×7 px) is enlarged in a box on the right, joined to its
 *    real position by a dashed leader; the box is the ACT's button.
 *  - Ranking view: bars from highest to lowest, zero baseline, dashed
 *    Australia line, selected state outlined in ink.
 *  - Morph: each state is ONE <g> that is kept: its outline fades (0–340 ms)
 *    while a box the size of the state grows into its bar (0–750 ms), so the
 *    eye can follow it. Back / Esc / the Map chip reverse it. Reduced motion:
 *    instant switch.
 *  - One Tab stop; arrow keys move state to state (map: reading order,
 *    ranking: rank order); Enter selects; focus stays on the state after every
 *    redraw; aria-label includes "rank N of 8"; changes are announced.
 *  - Kept from the team's v1 review: min–max legend, series-break markers
 *    (Vic 2012, NSW 2017), "not age-standardised" note, take-away line, table.
 *
 * Interface: init(el, data) + update(state).  el = the .split wrapper with
 * [data-part=map|legend|detail|detail-title|takeaway|back|howto].
 *
 * GenAI acknowledgement: v1 drafted by Quang with Claude; v2 written with
 * Claude (Anthropic) from wireframes 09/09b. Reviewed by the team; see GENAI_LOG.md.
 */
/* global d3 */
import { STATE_TILES, STATE_NAMES, SHORT, palette } from "../constants.js";
import { createSvg, showTooltip, hideTooltip, emit, fmt, fmt1 } from "../utils.js";
import { announce, describeSvg, dataTable, roving, hasFocus, tipPoint } from "../a11y.js";

/** Counting changes that break a state's series (References → "About the data"). */
const BREAKS = { Vic: { at: 2011.5, label: "Vic counting change (2012)" }, NSW: { at: 2016.5, label: "NSW counting change (2017)" } };
/** Arrow-key order on the map = reading order of the tile grid (row by row). */
const MAP_ORDER = Object.keys(STATE_TILES).sort((a, b) =>
  STATE_TILES[a][1] - STATE_TILES[b][1] || STATE_TILES[a][0] - STATE_TILES[b][0]);
const H = 360;
const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

let root, mapFig, mapHost, legendHost, detailHost, detailTitle, takeaway, backBtn, howto, data, geo;
let svg, gStates, gBars, gAct, built = "", lastView = "", last = "", lastPick = "";
let focusState = null;
let geom = {};   // per state: { shape (path d | null), box: {x,y,w,h}, label: {...} }

export function init(el, d) {
  root = el;
  mapHost = el.querySelector('[data-part="map"]');
  mapFig = mapHost.closest("figure");
  legendHost = el.querySelector('[data-part="legend"]');
  detailHost = el.querySelector('[data-part="detail"]');
  detailTitle = el.querySelector('[data-part="detail-title"]');
  takeaway = el.querySelector('[data-part="takeaway"]');
  backBtn = el.querySelector('[data-part="back"]');
  howto = el.querySelector('[data-part="howto"]');
  data = d.stateYear;
  geo = d.states && d.states.features?.length ? d.states : null;
  backBtn.addEventListener("click", () => { focusState = null; emit(root, { mapView: "map" }); });
}

export function update(state) {
  const sig = `${state.width}|${state.mapGroup}|${state.mapState}|${state.mapView}|${state.theme}|${state.cvd}`;
  if (sig === last) return;
  last = sig;
  const s = stats(state.mapGroup);
  const P = palette(state.theme, state.cvd);
  const viewChanged = lastView && lastView !== state.mapView;
  drawMap(state, s, P);
  drawDetail(state, s, P);

  const st = s.byState.find((d) => d.state === state.mapState);
  const pick = `${state.mapGroup}|${state.mapState}`;
  if (viewChanged) {
    announce(state.mapView === "bars"
      ? `Ranking view. ${s.ranked.map((d, i) => `${i + 1}. ${STATE_NAMES[d.state]} ${fmt1(d.rate)}`).join("; ")}. Australia ${fmt1(s.ausRate)}.`
      : `Map view. ${takeaway.textContent}`);
  } else if (lastPick && pick !== lastPick) {
    announce(`${SHORT[state.mapGroup]}, ${STATE_NAMES[st.state]}: ${fmt1(st.rate)} admitted per 100,000 people per year, rank ${st.rank} of 8; Australia ${fmt1(s.ausRate)}. ${takeaway.textContent}`);
  }
  lastPick = pick;
  lastView = state.mapView;
}

function stats(group) {
  const rows = data.filter((d) => d.road_user === group);
  const byState = d3.rollups(rows, (v) => ({
    hosp: d3.sum(v, (d) => d.hosp), pop: d3.sum(v, (d) => d.total),
    years: v.map((d) => ({ year: d.year, rate: d.rate })).sort((a, b) => a.year - b.year),
  }), (d) => d.state).map(([state, s]) => ({ state, ...s, rate: (s.hosp / s.pop) * 1e5 }))
    .sort((a, b) => MAP_ORDER.indexOf(a.state) - MAP_ORDER.indexOf(b.state));
  const ranked = [...byState].sort((a, b) => b.rate - a.rate);
  ranked.forEach((d, i) => { d.rank = i + 1; });
  const aus = d3.rollups(rows, (v) => (d3.sum(v, (d) => d.hosp) / d3.sum(v, (d) => d.total)) * 1e5, (d) => d.year)
    .map(([year, rate]) => ({ year, rate })).sort((a, b) => a.year - b.year);
  const ausRate = (d3.sum(rows, (d) => d.hosp) / d3.sum(rows, (d) => d.total)) * 1e5;
  return { byState, ranked, aus, ausRate, hosp: d3.sum(rows, (d) => d.hosp) };
}

/* ------------------------------------------------------------------ */
/* Geometry of the map view (built once per width)                     */
/* ------------------------------------------------------------------ */
function mapGeometry(W) {
  const out = {};
  if (geo) {
    const inset = { x: W - 86, y: H / 2 - 20, w: 74, h: 84 };
    const proj = d3.geoConicEqualArea().parallels([-18, -36]).rotate([-134, 0])
      .fitExtent([[6, 6], [inset.x - 14, H - 6]], geo);
    const path = d3.geoPath(proj);
    geo.features.forEach((f) => {
      const code = f.properties.code;
      const [[x0, y0], [x1, y1]] = path.bounds(f);
      const [cx, cy] = path.centroid(f);
      out[code] = { shape: path(f), box: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, c: [cx, cy] };
    });
    // ACT: enlarged copy inside the inset box (the box is its button)
    const act = geo.features.find((f) => f.properties.code === "ACT");
    const ip = d3.geoConicEqualArea().parallels([-18, -36]).rotate([-134, 0])
      .fitExtent([[inset.x + 14, inset.y + 30], [inset.x + inset.w - 14, inset.y + inset.h - 8]], act);
    out.ACT = { ...out.ACT, real: out.ACT.shape, realC: out.ACT.c, shape: d3.geoPath(ip)(act), box: inset, inset: true };
    // Label positions: centroid; Tas beside the island; Vic on one line; ACT in its box
    Object.entries(out).forEach(([code, g]) => {
      g.label = { x: g.c[0], y: g.c[1], anchor: "middle", one: code === "Vic" };
    });
    out.Tas.label = { x: out.Tas.box.x + out.Tas.box.w + 6, y: out.Tas.c[1], anchor: "start", beside: true };
    // Vic is small: one line, set below-left of the state (over the sea), so it never sits on NSW
    out.Vic.label = { x: out.Vic.box.x + out.Vic.box.w * 0.35, y: out.Vic.box.y + out.Vic.box.h + 8, anchor: "end", beside: true, one: true };
    out.ACT.label = { x: inset.x + inset.w / 2, y: inset.y + 14, anchor: "middle", inBox: true, one: true };
  } else {
    const size = Math.min((W - 16) / 4, (H - 16) / 4);
    const ox = (W - size * 4) / 2, oy = (H - size * 4) / 2;
    Object.entries(STATE_TILES).forEach(([code, [c, r]]) => {
      const box = { x: ox + c * size + 3, y: oy + r * size + 3, w: size - 6, h: size - 6 };
      out[code] = { shape: null, box, label: { x: box.x + 8, y: box.y + 19, anchor: "start", tile: true } };
    });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Map / ranking                                                       */
/* ------------------------------------------------------------------ */
function drawMap(state, st, P) {
  const { byState, ranked, ausRate, hosp } = st;
  const refocus = hasFocus(mapHost);
  const W = Math.max(320, mapHost.clientWidth);
  const buildKey = `${W}|${state.theme}|${state.cvd}`;
  const rebuild = buildKey !== built;
  const view = state.mapView;
  const animate = !rebuild && !reduce();
  const T = (ms) => d3.transition().duration(animate ? ms : 0).ease(d3.easeCubicInOut);

  const ramp = P.ramp[state.mapGroup];
  // 5 equal classes from the lowest to the highest state, so every colour is used
  const color = d3.scaleQuantize().domain(d3.extent(byState, (d) => d.rate)).range(ramp);
  const onFill = (v) => (ramp.indexOf(color(v)) >= 3 ? "#FFFFFF" : "#1F2328");
  const who = SHORT[state.mapGroup].toLowerCase();
  const [hi, lo] = [ranked[0], ranked.at(-1)];
  takeaway.textContent = `Highest for ${who}: ${STATE_NAMES[hi.state]} (${fmt1(hi.rate)} per 100,000); lowest: ${STATE_NAMES[lo.state]} (${fmt1(lo.rate)}). Australia: ${fmt1(ausRate)}.`;

  if (rebuild) {
    built = buildKey;
    geom = mapGeometry(W);
    d3.select(mapHost).selectAll("svg").remove();
    svg = d3.select(mapHost).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("preserveAspectRatio", "xMidYMid meet");
    gBars = svg.append("g").attr("aria-hidden", "true");
    gAct = svg.append("g").attr("aria-hidden", "true");
    gStates = svg.append("g");
    if (geo) {
      // ACT at its real (tiny) size + dashed leader to the inset box
      const a = geom.ACT;
      gAct.append("path").attr("d", a.real).attr("fill", P.ink);
      gAct.append("line").attr("x1", a.realC[0]).attr("y1", a.realC[1]).attr("x2", a.box.x).attr("y2", a.box.y + a.box.h / 2)
        .attr("stroke", P.ink).attr("stroke-dasharray", "3 3").attr("stroke-width", 1);
    }
    const tiles = gStates.selectAll(".tile").data(byState, (d) => d.state).join("g").attr("class", "tile");
    tiles.append("path").attr("class", "shape").attr("d", (d) => geom[d.state].shape);
    tiles.append("rect").attr("class", "box");
    tiles.append("path").attr("class", "inset-shape").attr("d", (d) => (geom[d.state].inset ? geom[d.state].shape : null));
    tiles.append("text").attr("class", "code").attr("aria-hidden", "true").attr("font-weight", 700).attr("font-size", 13);
    tiles.append("text").attr("class", "val").attr("aria-hidden", "true").attr("font-size", 12);
    // Ranking furniture: Australia line + axis
    gBars.append("line").attr("class", "aus-line").attr("stroke", P.ink).attr("stroke-dasharray", "4 3");
    gBars.append("text").attr("class", "value-label aus-label").attr("text-anchor", "middle");
    gBars.append("g").attr("class", "axis bars-axis");
  }

  const tiles = gStates.selectAll(".tile").data(byState, (d) => d.state);
  tiles.classed("is-selected", (d) => d.state === state.mapState)
    .attr("role", "button")
    .attr("aria-pressed", (d) => d.state === state.mapState)
    .attr("aria-label", (d) => `${STATE_NAMES[d.state]}: ${fmt1(d.rate)} ${who} admitted per 100,000 people per year, rank ${d.rank} of 8${view === "map" ? ". Press Enter to compare all states as a ranking" : ""}`)
    .on("pointermove", (event, d) => showTooltip(event, STATE_NAMES[d.state], tipRows(d, ausRate)))
    .on("pointerleave", hideTooltip)
    .on("click", (_, d) => select(d, view));

  const sel = (d) => d.state === state.mapState;
  // Ranking layout
  const m = { top: 30, right: 46, bottom: 24, left: 44 };
  const rowH = (H - m.top - m.bottom) / 8, barH = rowH * 0.64;
  const xb = d3.scaleLinear().domain([0, d3.max(byState, (d) => d.rate)]).nice().range([0, W - m.left - m.right]);
  const bar = (d) => ({ x: m.left, y: m.top + (d.rank - 1) * rowH + (rowH - barH) / 2, w: Math.max(2, xb(d.rate)), h: barH });

  if (view === "bars") {
    tiles.select(".shape").transition(T(340)).attr("opacity", 0);
    tiles.select(".inset-shape").transition(T(340)).attr("opacity", 0);
    gAct.transition(T(340)).attr("opacity", 0);
    tiles.select(".box").attr("fill", (d) => color(d.rate)).transition(T(750))
      .attr("x", (d) => bar(d).x).attr("y", (d) => bar(d).y).attr("width", (d) => bar(d).w).attr("height", (d) => bar(d).h)
      .attr("rx", 3).attr("opacity", 1)
      .attr("stroke", (d) => (sel(d) ? P.ink : "none")).attr("stroke-width", (d) => (sel(d) ? 2.5 : 0)).attr("stroke-dasharray", null);
    tiles.select(".code").text((d) => d.state).attr("fill", P.ink).attr("text-anchor", "end").transition(T(750))
      .attr("x", m.left - 8).attr("y", (d) => bar(d).y + barH / 2).attr("dy", "0.35em").attr("opacity", 1);
    tiles.select(".val").text((d) => fmt1(d.rate)).attr("fill", P.ink).attr("text-anchor", "start")
      .attr("font-weight", (d) => (sel(d) ? 700 : 400)).transition(T(750))
      .attr("x", (d) => m.left + bar(d).w + 6).attr("y", (d) => bar(d).y + barH / 2).attr("dy", "0.35em").attr("opacity", 1);
    const ax = m.left + xb(ausRate);
    gBars.transition(T(750)).attr("opacity", 1);
    gBars.select(".aus-line").attr("x1", ax).attr("x2", ax).attr("y1", m.top - 6).attr("y2", H - m.bottom);
    gBars.select(".aus-label").attr("x", ax).attr("y", m.top - 12).attr("fill", P.ink).text(`Australia ${fmt1(ausRate)}`);
    gBars.select(".bars-axis").attr("transform", `translate(${m.left},${H - m.bottom})`).call(d3.axisBottom(xb).ticks(5).tickSize(4));
  } else {
    gBars.transition(T(340)).attr("opacity", 0);
    gAct.transition(T(750)).attr("opacity", 1);
    tiles.select(".shape").attr("fill", (d) => color(d.rate)).attr("stroke", (d) => (sel(d) ? P.ink : P.bg))
      .attr("stroke-width", (d) => (sel(d) ? 2.5 : 1)).transition(T(750)).attr("opacity", (d) => (geom[d.state].inset ? 0 : 1));
    tiles.select(".inset-shape").attr("fill", (d) => color(d.rate)).transition(T(750)).attr("opacity", 1);
    tiles.select(".box").transition(T(750))
      .attr("x", (d) => geom[d.state].box.x).attr("y", (d) => geom[d.state].box.y)
      .attr("width", (d) => geom[d.state].box.w).attr("height", (d) => geom[d.state].box.h)
      .attr("rx", (d) => (geo ? 6 : 8))
      // tile grid: the box IS the tile; real map: only the ACT box shows (as a frame)
      .attr("fill", (d) => (geo ? (geom[d.state].inset ? P.bg : color(d.rate)) : color(d.rate)))
      .attr("opacity", (d) => (!geo || geom[d.state].inset ? 1 : 0))
      .attr("stroke", (d) => (sel(d) ? P.ink : geom[d.state].inset ? P.muted : P.bg))
      .attr("stroke-width", (d) => (sel(d) ? 2.5 : 1)).attr("stroke-dasharray", (d) => (geom[d.state].inset && !sel(d) ? "3 2" : null));
    const L = (d) => geom[d.state].label;
    const lfill = (d) => (L(d).beside || L(d).inBox ? P.ink : onFill(d.rate));
    tiles.select(".code").text((d) => (L(d).one ? `${d.state} ${fmt1(d.rate)}` : d.state)).attr("fill", lfill)
      .attr("text-anchor", (d) => L(d).anchor).transition(T(750))
      .attr("x", (d) => L(d).x).attr("y", (d) => L(d).y - (L(d).tile || L(d).one || L(d).beside ? 0 : 6)).attr("dy", "0.35em").attr("opacity", 1);
    tiles.select(".val").text((d) => fmt1(d.rate)).attr("fill", lfill).attr("font-weight", 400)
      .attr("text-anchor", (d) => L(d).anchor).transition(T(750))
      .attr("x", (d) => L(d).x).attr("y", (d) => L(d).y + (L(d).tile ? 20 : L(d).beside ? 15 : 9)).attr("dy", "0.35em")
      .attr("opacity", (d) => (L(d).one ? 0 : 1));
  }

  backBtn.hidden = view !== "bars";
  howto.innerHTML = view === "bars"
    ? "<strong>How to use:</strong> click a bar (or use the arrow keys and Enter) to show its trend; ← Back to map, the Map button or Esc returns to the map."
    : "<strong>How to use:</strong> click a state (or Tab to the map, use the arrow keys and press Enter) to compare all states as a ranking.";

  describeSvg(svg, view === "bars"
    ? `Ranking of states and territories, ${who} admitted per 100,000 people per year, 2011–2021`
    : `Map: ${who} admitted per 100,000 people per year by state and territory, 2011–2021`,
  view === "bars"
    ? `Bar chart from highest to lowest: ${ranked.map((d) => `${STATE_NAMES[d.state]} ${fmt1(d.rate)}`).join("; ")}. Australia ${fmt1(ausRate)}.`
    : `${geo ? "Map of Australia" : "Tile map, one square per state"}, darker = higher. ${takeaway.textContent} The ACT is enlarged in a box.`);

  // Keyboard: one Tab stop; map = reading order, ranking = rank order
  const order = view === "bars" ? ranked : byState;
  const nodes = order.map((d) => tiles.filter((t) => t.state === d.state).node());
  const marks = d3.selectAll(nodes);
  const start = Math.max(0, order.findIndex((d) => d.state === (focusState || state.mapState)));
  roving(marks, {
    index: start,
    onMove: (i) => { focusState = order[i].state; },
    onFocus: (d, node) => { showTooltip(tipPoint(node), STATE_NAMES[d.state], tipRows(d, ausRate)); },
    onSelect: (d) => select(d, view),
  });
  marks.on("keydown.esc", (e) => { if (e.key === "Escape" && view === "bars") { e.preventDefault(); emit(root, { mapView: "map" }); } });
  if (refocus) setTimeout(() => nodes[start]?.focus(), 0);

  const [lo0, hi0] = color.domain();
  const cuts = color.thresholds();
  legendHost.innerHTML = `<span>Per 100,000:</span>${ramp.map((c, i) =>
    `<span class="ramp-step"><span class="swatch" style="background:${c}"></span>${fmt1(i ? cuts[i - 1] : lo0)}–${fmt1(i < cuts.length ? cuts[i] : hi0)}</span>`).join("")}
    <span>· Australia ${fmt1(ausRate)}</span>${geo && view === "map" ? "<span>· ACT enlarged in the box</span>" : ""}`;

  dataTable(mapFig, `${SHORT[state.mapGroup]} admitted to hospital per 100,000 people per year, by state, 2011–2021 (highest first)`, [
    { key: "name", label: "State or territory" },
    { key: "rate", label: "Per 100,000 per year", format: fmt1 },
    { key: "hosp", label: "Admissions 2011–21", format: fmt },
  ], [
    ...ranked.map((d) => ({ ...d, name: `${d.rank}. ${STATE_NAMES[d.state]}` })),
    { name: "Australia", rate: ausRate, hosp, isTotal: true },
  ]);
}

/** Map: select the state AND switch to the ranking. Ranking: only change the trend. */
function select(d, view) {
  focusState = d.state;
  emit(root, view === "map" ? { mapState: d.state, mapView: "bars" } : { mapState: d.state });
}

const tipRows = (d, ausRate) => [
  ["Per 100,000 per year", fmt1(d.rate)], ["Rank", `${d.rank} of 8`], ["Australia", fmt1(ausRate)], ["Admissions 2011–21", fmt(d.hosp)],
];

/* ------------------------------------------------------------------ */
/* Linked trend: selected state vs Australia                           */
/* ------------------------------------------------------------------ */
function drawDetail(state, { byState, aus }, P) {
  const GROUP_COLOR = P.group;
  const s = byState.find((d) => d.state === state.mapState);
  const who = SHORT[state.mapGroup].toLowerCase();
  const titleText = `${STATE_NAMES[s.state]} vs Australia, ${who} per 100,000`;
  detailTitle.textContent = titleText;
  const margin = { top: 16, right: 92, bottom: 28, left: 40 };
  const { svg: dsvg, g, width, height } = createSvg(detailHost, { height: 300, margin });
  const x = d3.scaleLinear().domain([2011, 2021]).range([0, width]);
  const y = d3.scaleLinear().domain([0, d3.max([...s.years, ...aus], (d) => d.rate)]).nice().range([height, 0]);
  g.append("rect").attr("aria-hidden", "true").attr("x", x(2019.5)).attr("width", x(2021) - x(2019.5)).attr("height", height).attr("fill", P.band);
  g.append("text").attr("aria-hidden", "true").attr("class", "value-label").attr("x", x(2020.25)).attr("y", -4).attr("text-anchor", "middle").text("COVID");
  g.append("g").attr("class", "grid").call(d3.axisLeft(y).ticks(4).tickSize(-width).tickFormat(""));
  g.append("g").attr("class", "axis").attr("transform", `translate(0,${height})`).call(d3.axisBottom(x).ticks(5).tickFormat(d3.format("d")));
  g.append("g").attr("class", "axis").call(d3.axisLeft(y).ticks(4));

  // Series break: the state changed what counts as an admission
  const brk = BREAKS[s.state];
  if (brk) {
    const bx = x(brk.at);
    g.append("line").attr("class", "annotation").attr("aria-hidden", "true")
      .attr("x1", bx).attr("x2", bx).attr("y1", 0).attr("y2", height).attr("stroke", P.ink).attr("stroke-dasharray", "2 3");
    g.append("text").attr("aria-hidden", "true").attr("class", "value-label").attr("x", bx + 4).attr("y", 10).text(brk.label);
  }

  const line = d3.line().x((d) => x(d.year)).y((d) => y(d.rate));
  g.append("path").attr("aria-hidden", "true").attr("d", line(aus)).attr("fill", "none").attr("stroke", P.muted).attr("stroke-width", 2).attr("stroke-dasharray", "4 3");
  g.append("path").attr("aria-hidden", "true").attr("d", line(s.years)).attr("fill", "none").attr("stroke", GROUP_COLOR[state.mapGroup]).attr("stroke-width", 3);
  let ys = y(s.years.at(-1).rate), ya = y(aus.at(-1).rate);
  if (Math.abs(ys - ya) < 16) { if (ys <= ya) ya = ys + 16; else ys = ya + 16; }
  g.append("text").attr("aria-hidden", "true").attr("class", "direct-label").attr("x", width + 6).attr("y", ys).attr("dy", "0.35em")
    .attr("fill", GROUP_COLOR[state.mapGroup]).text(`${s.state} (solid)`);
  g.append("text").attr("aria-hidden", "true").attr("class", "value-label").attr("x", width + 6).attr("y", ya).attr("dy", "0.35em").text("Australia (dashed)");

  const first = s.years[0], lastY = s.years.at(-1);
  describeSvg(dsvg, titleText,
    `Line chart, 2011 to 2021. ${STATE_NAMES[s.state]}: ${fmt1(first.rate)} in ${first.year}, ${fmt1(lastY.rate)} in ${lastY.year}; `
    + `average ${fmt1(s.rate)} per 100,000 per year. Australia: ${fmt1(aus[0].rate)} in ${aus[0].year}, ${fmt1(aus.at(-1).rate)} in ${aus.at(-1).year}.`
    + `${brk ? ` ${brk.label}: years before and after are not directly comparable.` : ""}`);
}
