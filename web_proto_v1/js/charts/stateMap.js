/**
 * stateMap.js — "Where": hospitalisations per 100,000 people by state (BITRE ÷
 * ABS), for one road user, shaded with that road user's 5-step ramp, plus a
 * linked line chart of the chosen states vs Australia.
 *
 * v4 (wireframe v4 pages 09–10, teacher's feedback): a factory, one instance
 * per chapter:  create({ group: "Pedestrian", key: "ped" })  with its own keys
 *   state.map_<key>_view  "map" | "bars"
 *   state.map_<key>_sel   up to MAX_STATES states, e.g. ["NT", "Vic"]
 *   state.map_<key>_focus the state drawn dark and thick in the trend
 *  - Click (or Space) adds / removes a state, in the map AND in the ranking;
 *    Enter = only this state. Each chosen state is a removable chip above the
 *    chart, with "Clear all". A 5th state is refused with a message.
 *  - The trend: chosen states in grey, the focus state in the road user's
 *    colour and thick, Australia dashed: no new colour per state.
 *  - Map ↔ ranking by the Map | Ranking chips (and Back / Esc); the morph from
 *    v2 is kept: each state is ONE <g>, the outline fades while a box the size
 *    of the state grows into its bar.
 *  - Vic label sits in the sea on a leader line (it was cut off inside).
 *  - Take-away names the highest state × the Australian rate; table = all
 *    states + Australia.
 *
 * Interface: create(cfg) → { init(el, data), update(state) }.  el = the
 * [data-viz] wrapper with [data-part=map|legend|detail|detail-title|takeaway|
 * back|howto|chips|note].
 *
 * GenAI acknowledgement: v1 drafted by Quang with Claude; v2 and v4 written
 * with Claude (Anthropic) from wireframes 09/09b (v2) and 09/10 (v4).
 * Reviewed by the team; see GENAI_LOG.md.
 */
/* global d3 */
import { STATE_TILES, STATE_NAMES, SHORT, MAX_STATES, palette } from "../constants.js";
import { createSvg, showTooltip, hideTooltip, emit, fmt, fmt1, pct } from "../utils.js";
import { announce, describeSvg, dataTable, roving, hasFocus, tipPoint } from "../a11y.js";

/** Counting changes that break a state's series (References → "About the data"). */
const BREAKS = { Vic: { at: 2011.5, label: "Vic counting change (2012)" }, NSW: { at: 2016.5, label: "NSW counting change (2017)" } };
/** Arrow-key order on the map = reading order of the tile grid (row by row). */
const MAP_ORDER = Object.keys(STATE_TILES).sort((a, b) =>
  STATE_TILES[a][1] - STATE_TILES[b][1] || STATE_TILES[a][0] - STATE_TILES[b][0]);
const H = 360;
const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function create({ group, key }) {
  const K = { view: `map_${key}_view`, sel: `map_${key}_sel`, focus: `map_${key}_focus` };
  const who = SHORT[group].toLowerCase();
  let root, mapFig, mapHost, legendHost, detailHost, detailTitle, takeaway, backBtn, howto, chips, rows, geo, st;
  let svg, gStates, gBars, gAct, built = "", lastView = "", last = "";
  let keyState = null;     // the state that has keyboard focus (kept across redraws)
  let geom = {};
  let cur = null;          // the last state object seen by update()
  let brushRect, dragY0 = 0, barRow = () => ({ y0: 0, y1: 0 });

  function init(el, d) {
    root = el;
    mapHost = el.querySelector('[data-part="map"]');
    mapFig = mapHost.closest("figure");
    legendHost = el.querySelector('[data-part="legend"]');
    detailHost = el.querySelector('[data-part="detail"]');
    detailTitle = el.querySelector('[data-part="detail-title"]');
    takeaway = el.querySelector('[data-part="takeaway"]');
    backBtn = el.querySelector('[data-part="back"]');
    howto = el.querySelector('[data-part="howto"]');
    chips = el.querySelector('[data-part="chips"]');
    rows = d.stateYear.filter((r) => r.road_user === group);
    geo = d.states && d.states.features?.length ? d.states : null;
    st = stats();
    backBtn.addEventListener("click", () => emit(root, { [K.view]: "map" }));
    chips.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.clear !== undefined) { emit(root, { [K.sel]: [], [K.focus]: null }); announce("All states removed. The trend shows Australia only."); return; }
      if (b.dataset.remove) toggle(b.dataset.remove);
    });
  }

  function update(state) {
    const sel = state[K.sel], view = state[K.view], focus = state[K.focus];
    const sig = `${state.width}|${sel.join(",")}|${focus}|${view}|${state.theme}|${state.cvd}`;
    if (sig === last) return;
    last = sig;
    cur = state;
    const P = palette(state.theme, state.cvd);
    const viewChanged = lastView && lastView !== view;
    drawChips(sel, focus);
    drawMap(state, P);
    drawDetail(sel, focus, P);
    if (viewChanged) {
      announce(view === "bars"
        ? `Ranking view. ${st.ranked.map((d, i) => `${i + 1}. ${STATE_NAMES[d.state]} ${fmt1(d.rate)}`).join("; ")}. Australia ${fmt1(st.ausRate)}.`
        : `Map view. ${takeaway.textContent}`);
    }
    lastView = view;
  }

  function stats() {
    const byState = d3.rollups(rows, (v) => ({
      hosp: d3.sum(v, (d) => d.hosp), pop: d3.sum(v, (d) => d.total),
      years: v.map((d) => ({ year: d.year, rate: d.rate })).sort((a, b) => a.year - b.year),
    }), (d) => d.state).map(([s, x]) => ({ state: s, ...x, rate: (x.hosp / x.pop) * 1e5 }))
      .sort((a, b) => MAP_ORDER.indexOf(a.state) - MAP_ORDER.indexOf(b.state));
    const ranked = [...byState].sort((a, b) => b.rate - a.rate);
    ranked.forEach((d, i) => { d.rank = i + 1; });
    const aus = d3.rollups(rows, (v) => (d3.sum(v, (d) => d.hosp) / d3.sum(v, (d) => d.total)) * 1e5, (d) => d.year)
      .map(([year, rate]) => ({ year, rate })).sort((a, b) => a.year - b.year);
    const ausRate = (d3.sum(rows, (d) => d.hosp) / d3.sum(rows, (d) => d.total)) * 1e5;
    return { byState, ranked, aus, ausRate, hosp: d3.sum(rows, (d) => d.hosp) };
  }

  /* ---------------- selection ---------------- */
  /** Add or remove one state (click / Space / chip ×). */
  function toggle(code) {
    const sel = cur[K.sel];
    if (sel.includes(code)) {
      const next = sel.filter((s) => s !== code);
      const focus = cur[K.focus] === code ? (next.at(-1) ?? null) : cur[K.focus];
      emit(root, { [K.sel]: next, [K.focus]: focus });
      announce(`${STATE_NAMES[code]} removed. ${next.length} of ${MAX_STATES} states chosen.`);
    } else if (sel.length >= MAX_STATES) {
      const msg = `Up to ${MAX_STATES} states: remove one first.`;
      chips.querySelector(".chips-msg").textContent = msg;
      announce(msg);
    } else {
      const d = st.byState.find((s) => s.state === code);
      emit(root, { [K.sel]: [...sel, code], [K.focus]: code });
      announce(`${STATE_NAMES[code]} added: ${fmt1(d.rate)} per 100,000, rank ${d.rank} of 8; Australia ${fmt1(st.ausRate)}. ${sel.length + 1} of ${MAX_STATES} states chosen.`);
    }
  }
  /** Drag over the ranking: the states whose rows the drag covers become the
   *  chosen states (highest first, at most MAX_STATES). */
  function dragSelect(a, b) {
    const hit = st.ranked.filter((d) => { const r = barRow(d); return r.y1 > a && r.y0 < b; });
    if (!hit.length) return;
    const kept = hit.slice(0, MAX_STATES).map((d) => d.state);
    emit(root, { [K.sel]: kept, [K.focus]: kept[0] });
    announce(hit.length > MAX_STATES
      ? `Up to ${MAX_STATES} states: kept ${kept.join(", ")}.`
      : `Chosen: ${kept.map((c) => STATE_NAMES[c]).join(", ")}.`);
    if (hit.length > MAX_STATES) setTimeout(() => { chips.querySelector(".chips-msg").textContent = `Up to ${MAX_STATES} states: kept ${kept.join(", ")}.`; }, 0);
  }

  /** Enter: only this state. */
  function only(code) {
    const d = st.byState.find((s) => s.state === code);
    emit(root, { [K.sel]: [code], [K.focus]: code });
    announce(`Only ${STATE_NAMES[code]}: ${fmt1(d.rate)} per 100,000, rank ${d.rank} of 8; Australia ${fmt1(st.ausRate)}.`);
  }

  function drawChips(sel, focus) {
    chips.innerHTML = `<span class="chips-label">Chosen (${sel.length} of ${MAX_STATES}):</span>
      ${sel.map((s) => `<button type="button" class="chip sel-chip${s === focus ? " is-active" : ""}" data-remove="${s}" aria-label="Remove ${STATE_NAMES[s]}">${s} <span aria-hidden="true">×</span></button>`).join("")}
      ${sel.length ? '<button type="button" class="chip-clear" data-clear>Clear all</button>' : '<span class="chips-hint">none: click a state to add it</span>'}
      <span class="chips-msg" role="status"></span>`;
  }

  /* ---------------- map / ranking ---------------- */
  function drawMap(state, P) {
    const { byState, ranked, ausRate, hosp } = st;
    const sel = state[K.sel], view = state[K.view];
    const refocus = hasFocus(mapHost);
    const W = Math.max(320, mapHost.clientWidth);
    const buildKey = `${W}|${state.theme}|${state.cvd}`;
    const rebuild = buildKey !== built;
    const animate = !rebuild && !reduce();
    const T = (ms) => d3.transition().duration(animate ? ms : 0).ease(d3.easeCubicInOut);

    const ramp = P.ramp[group];
    // 5 equal classes from the lowest to the highest state, so every colour is used
    const color = d3.scaleQuantize().domain(d3.extent(byState, (d) => d.rate)).range(ramp);
    const onFill = (v) => (ramp.indexOf(color(v)) >= 3 ? "#FFFFFF" : "#1F2328");
    const hi = ranked[0];
    // v5 (feedback 3.2): per person AND by number, because the two answers differ
    const byCount = [...byState].sort((a, b) => b.hosp - a.hosp);
    const share = (d) => pct(d.hosp / hosp);
    takeaway.textContent = `Highest per person: ${STATE_NAMES[hi.state]} (${fmt1(hi.rate)} per 100,000, ${(hi.rate / ausRate).toFixed(1)}× the Australian rate of ${fmt1(ausRate)}). By number, ${byCount[0].state} (${share(byCount[0])}) and ${byCount[1].state} (${share(byCount[1])}) have the most ${group === "Pedal cyclist" ? "cyclist" : group.toLowerCase()} hospitalisations${byCount[0].state === "NSW" && byCount[1].state === "Vic" ? ", because most people live there" : ""}.`;

    if (rebuild) {
      built = buildKey;
      geom = mapGeometry(W, geo);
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
        const v = geom.Vic.label.leader;
        gAct.append("line").attr("class", "vic-leader").attr("x1", v[0]).attr("y1", v[1]).attr("x2", v[2]).attr("y2", v[3])
          .attr("stroke", P.ink).attr("stroke-width", 1);
        gAct.append("circle").attr("cx", v[2]).attr("cy", v[3]).attr("r", 2).attr("fill", P.ink);
      }
      const tiles = gStates.selectAll(".tile").data(byState, (d) => d.state).join("g").attr("class", "tile");
      tiles.append("path").attr("class", "shape").attr("d", (d) => geom[d.state].shape);
      tiles.append("rect").attr("class", "box");
      tiles.append("path").attr("class", "inset-shape").attr("d", (d) => (geom[d.state].inset ? geom[d.state].shape : null));
      tiles.append("text").attr("class", "code").attr("aria-hidden", "true").attr("font-weight", 700).attr("font-size", 13);
      tiles.append("text").attr("class", "val").attr("aria-hidden", "true").attr("font-size", 12);
      gBars.append("line").attr("class", "aus-line").attr("stroke", P.ink).attr("stroke-dasharray", "4 3");
      // v5 (feedback 7.1): drag over the ranking to choose a run of states
      brushRect = svg.append("rect").attr("class", "drag-rect").attr("aria-hidden", "true").attr("pointer-events", "none")
        .attr("fill", P.accent).attr("fill-opacity", 0.18).attr("stroke", P.ink).attr("stroke-dasharray", "4 3").attr("display", "none");
      svg.call(d3.drag()
        .filter((e) => cur[K.view] === "bars" && e.type === "mousedown" && !e.button)
        .clickDistance(6)          // a small wobble is still a click (add / remove one state)
        .container(svg.node())
        .on("start", (e) => { dragY0 = e.y; })
        .on("drag", (e) => {
          const [a, b] = [Math.min(dragY0, e.y), Math.max(dragY0, e.y)];
          brushRect.attr("display", null).attr("x", 4).attr("width", W - 8).attr("y", a).attr("height", b - a);
        })
        .on("end", (e) => {
          brushRect.attr("display", "none");
          const [a, b] = [Math.min(dragY0, e.y), Math.max(dragY0, e.y)];
          if (b - a < 6) return;
          dragSelect(a, b);
        }));
      gBars.append("text").attr("class", "value-label aus-label").attr("text-anchor", "middle");
      gBars.append("g").attr("class", "axis bars-axis");
    }

    const isSel = (d) => sel.includes(d.state);
    const tiles = gStates.selectAll(".tile").data(byState, (d) => d.state);
    tiles.classed("is-selected", isSel)
      .attr("role", "button")
      .attr("aria-pressed", isSel)
      .attr("aria-label", (d) => `${STATE_NAMES[d.state]}: ${fmt1(d.rate)} ${who} hospitalised per 100,000 people per year, rank ${d.rank} of 8${isSel(d) ? ", in the trend" : ""}. Space adds or removes it, Enter shows only this state`)
      .on("pointermove", (event, d) => showTooltip(event, STATE_NAMES[d.state], tipRows(d)))
      .on("pointerleave", hideTooltip)
      .on("click", (_, d) => { keyState = d.state; toggle(d.state); });

    const m = { top: 30, right: 46, bottom: 24, left: 44 };
    const rowH = (H - m.top - m.bottom) / 8, barH = rowH * 0.64;
    const xb = d3.scaleLinear().domain([0, d3.max(byState, (d) => d.rate)]).nice().range([0, W - m.left - m.right]);
    const bar = (d) => ({ x: m.left, y: m.top + (d.rank - 1) * rowH + (rowH - barH) / 2, w: Math.max(2, xb(d.rate)), h: barH });
    barRow = (d) => ({ y0: m.top + (d.rank - 1) * rowH, y1: m.top + d.rank * rowH });

    if (view === "bars") {
      tiles.select(".shape").transition(T(340)).attr("opacity", 0);
      tiles.select(".inset-shape").transition(T(340)).attr("opacity", 0);
      gAct.transition(T(340)).attr("opacity", 0);
      tiles.select(".box").attr("fill", (d) => color(d.rate)).transition(T(750))
        .attr("x", (d) => bar(d).x).attr("y", (d) => bar(d).y).attr("width", (d) => bar(d).w).attr("height", (d) => bar(d).h)
        .attr("rx", 3).attr("opacity", 1)
        .attr("stroke", (d) => (isSel(d) ? P.ink : "none")).attr("stroke-width", (d) => (isSel(d) ? 2.5 : 0)).attr("stroke-dasharray", null);
      tiles.select(".code").text((d) => d.state).attr("fill", P.ink).attr("text-anchor", "end").transition(T(750))
        .attr("x", m.left - 8).attr("y", (d) => bar(d).y + barH / 2).attr("dy", "0.35em").attr("opacity", 1);
      tiles.select(".val").text((d) => fmt1(d.rate)).attr("fill", P.ink).attr("text-anchor", "start")
        .attr("font-weight", (d) => (isSel(d) ? 700 : 400)).transition(T(750))
        .attr("x", (d) => m.left + bar(d).w + 6).attr("y", (d) => bar(d).y + barH / 2).attr("dy", "0.35em").attr("opacity", 1);
      const ax = m.left + xb(ausRate);
      gBars.transition(T(750)).attr("opacity", 1);
      gBars.select(".aus-line").attr("x1", ax).attr("x2", ax).attr("y1", m.top - 6).attr("y2", H - m.bottom);
      gBars.select(".aus-label").attr("x", ax).attr("y", m.top - 12).attr("fill", P.ink).text(`Australia ${fmt1(ausRate)}`);
      gBars.select(".bars-axis").attr("transform", `translate(${m.left},${H - m.bottom})`).call(d3.axisBottom(xb).ticks(5).tickSize(4));
    } else {
      gBars.transition(T(340)).attr("opacity", 0);
      gAct.transition(T(750)).attr("opacity", 1);
      tiles.select(".shape").attr("fill", (d) => color(d.rate)).attr("stroke", (d) => (isSel(d) ? P.ink : P.bg))
        .attr("stroke-width", (d) => (isSel(d) ? 2.5 : 1)).transition(T(750)).attr("opacity", (d) => (geom[d.state].inset ? 0 : 1));
      tiles.select(".inset-shape").attr("fill", (d) => color(d.rate)).transition(T(750)).attr("opacity", 1);
      tiles.select(".box").transition(T(750))
        .attr("x", (d) => geom[d.state].box.x).attr("y", (d) => geom[d.state].box.y)
        .attr("width", (d) => geom[d.state].box.w).attr("height", (d) => geom[d.state].box.h)
        .attr("rx", (d) => (geo ? 6 : 8))
        .attr("fill", (d) => (geo ? (geom[d.state].inset ? P.bg : color(d.rate)) : color(d.rate)))
        .attr("opacity", (d) => (!geo || geom[d.state].inset ? 1 : 0))
        .attr("stroke", (d) => (isSel(d) ? P.ink : geom[d.state].inset ? P.muted : P.bg))
        .attr("stroke-width", (d) => (isSel(d) ? 2.5 : 1)).attr("stroke-dasharray", (d) => (geom[d.state].inset && !isSel(d) ? "3 2" : null));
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
    howto.innerHTML = `<strong>How to use:</strong> click ${view === "bars" ? "bars (or drag over several bars)" : "states"} to add or remove them from the trend (up to ${MAX_STATES}). Keyboard: Tab to the ${view === "bars" ? "ranking" : "map"}, arrow keys move, Space adds or removes, Enter shows only that state${view === "bars" ? "; ← Back to map or Esc returns to the map" : ""}.`;

    describeSvg(svg, view === "bars"
      ? `Ranking of states and territories, ${who} hospitalised per 100,000 people per year, 2011–2021`
      : `Map: ${who} hospitalised per 100,000 people per year by state and territory, 2011–2021`,
    view === "bars"
      ? `Bar chart from highest to lowest: ${ranked.map((d) => `${STATE_NAMES[d.state]} ${fmt1(d.rate)}`).join("; ")}. Australia ${fmt1(ausRate)}.`
      : `${geo ? "Map of Australia" : "Tile map, one square per state"}, darker = higher. ${takeaway.textContent} The ACT is enlarged in a box.`);

    // Keyboard: one Tab stop; map = reading order, ranking = rank order
    const order = view === "bars" ? ranked : byState;
    const nodes = order.map((d) => tiles.filter((t) => t.state === d.state).node());
    const marks = d3.selectAll(nodes);
    const start = Math.max(0, order.findIndex((d) => d.state === (keyState || sel[0] || order[0].state)));
    roving(marks, {
      index: start,
      onMove: (i) => { keyState = order[i].state; },
      onFocus: (d, node) => { showTooltip(tipPoint(node), STATE_NAMES[d.state], tipRows(d)); },
      onSelect: (d) => { keyState = d.state; only(d.state); },
      onToggle: (d) => { keyState = d.state; toggle(d.state); },
    });
    marks.on("keydown.esc", (e) => { if (e.key === "Escape" && view === "bars") { e.preventDefault(); emit(root, { [K.view]: "map" }); } });
    if (refocus) setTimeout(() => nodes[start]?.focus(), 0);

    const [lo0, hi0] = color.domain();
    const cuts = color.thresholds();
    legendHost.innerHTML = `<span>${SHORT[group]} per 100,000:</span>${ramp.map((c, i) =>
      `<span class="ramp-step"><span class="swatch" style="background:${c}"></span>${fmt1(i ? cuts[i - 1] : lo0)}–${fmt1(i < cuts.length ? cuts[i] : hi0)}</span>`).join("")}
      <span>· Australia ${fmt1(ausRate)}</span>${geo && view === "map" ? "<span>· ACT enlarged in the box</span>" : ""}`;

    dataTable(mapFig, `${SHORT[group]} hospitalised per 100,000 people per year, by state, 2011–2021 (highest first)`, [
      { key: "name", label: "State or territory" },
      { key: "rate", label: "Per 100,000 per year", format: fmt1 },
      { key: "hosp", label: "Hospitalisations 2011–21", format: fmt },
    ], [
      ...ranked.map((d) => ({ ...d, name: `${d.rank}. ${STATE_NAMES[d.state]}` })),
      { name: "Australia", rate: ausRate, hosp, isTotal: true },
    ]);
  }

  const tipRows = (d) => [
    ["Per 100,000 per year", fmt1(d.rate)], ["Rank", `${d.rank} of 8`], ["Australia", fmt1(st.ausRate)], ["Hospitalisations 2011–21", fmt(d.hosp)],
  ];

  /* ---------------- linked trend: chosen states vs Australia ---------------- */
  function drawDetail(sel, focus, P) {
    const { byState, aus } = st;
    const chosen = sel.map((c) => byState.find((d) => d.state === c));
    const titleText = chosen.length ? `Chosen states vs Australia, ${who} per 100,000` : `Australia, ${who} per 100,000 (choose a state to compare)`;
    detailTitle.textContent = titleText;
    const narrow = detailHost.clientWidth < 420;
    const margin = { top: 16, right: narrow ? 60 : 110, bottom: 28, left: 40 };
    const { svg: dsvg, g, width, height } = createSvg(detailHost, { height: 300, margin });
    const x = d3.scaleLinear().domain([2011, 2021]).range([0, width]);
    const y = d3.scaleLinear().domain([0, d3.max([...chosen.flatMap((s) => s.years), ...aus], (d) => d.rate)]).nice().range([height, 0]);
    g.append("rect").attr("aria-hidden", "true").attr("x", x(2019.5)).attr("width", x(2021) - x(2019.5)).attr("height", height).attr("fill", P.band);
    g.append("text").attr("aria-hidden", "true").attr("class", "value-label").attr("x", x(2020.25)).attr("y", -4).attr("text-anchor", "middle").text("COVID");
    g.append("g").attr("class", "grid").call(d3.axisLeft(y).ticks(4).tickSize(-width).tickFormat(""));
    g.append("g").attr("class", "axis").attr("transform", `translate(0,${height})`).call(d3.axisBottom(x).ticks(5).tickFormat(d3.format("d")));
    g.append("g").attr("class", "axis").call(d3.axisLeft(y).ticks(4));

    // Series break of the focus state: it changed what counts as a hospitalisation
    const brk = focus && BREAKS[focus];
    if (brk) {
      const bx = x(brk.at);
      g.append("line").attr("aria-hidden", "true")
        .attr("x1", bx).attr("x2", bx).attr("y1", 0).attr("y2", height).attr("stroke", P.ink).attr("stroke-dasharray", "2 3");
      g.append("text").attr("aria-hidden", "true").attr("class", "value-label").attr("x", bx + 4).attr("y", 10).text(brk.label);
    }

    const line = d3.line().x((d) => x(d.year)).y((d) => y(d.rate));
    g.append("path").attr("aria-hidden", "true").attr("d", line(aus)).attr("fill", "none").attr("stroke", P.muted).attr("stroke-width", 2).attr("stroke-dasharray", "5 4");
    // Chosen states: grey; the focus state last (on top), in the road user's colour and thick
    const ordered = [...chosen].sort((a, b) => (a.state === focus) - (b.state === focus));
    ordered.forEach((s) => {
      const f = s.state === focus;
      g.append("path").attr("aria-hidden", "true").attr("d", line(s.years)).attr("fill", "none")
        .attr("stroke", f ? P.group[group] : P.muted).attr("stroke-width", f ? 3.5 : 1.5).attr("opacity", f ? 1 : 0.8);
    });
    // End labels, nudged apart
    const labels = [...chosen.map((s) => ({ t: s.state, y: y(s.years.at(-1).rate), f: s.state === focus })),
      { t: narrow ? "Aus. (dashed)" : "Australia (dashed)", y: y(aus.at(-1).rate), aus: true }].sort((a, b) => a.y - b.y);
    labels.forEach((l, i) => { if (i && l.y - labels[i - 1].y < 14) l.y = labels[i - 1].y + 14; });
    labels.forEach((l) => g.append("text").attr("aria-hidden", "true").attr("class", l.f ? "direct-label" : "value-label")
      .attr("x", width + 6).attr("y", l.y).attr("dy", "0.35em").attr("fill", l.f ? P.group[group] : null).text(l.t));

    describeSvg(dsvg, titleText,
      `Line chart, 2011 to 2021. ${chosen.map((s) => `${STATE_NAMES[s.state]}${s.state === focus ? " (highlighted)" : ""}: ${fmt1(s.years[0].rate)} in ${s.years[0].year}, ${fmt1(s.years.at(-1).rate)} in ${s.years.at(-1).year}, average ${fmt1(s.rate)}`).join("; ")}${chosen.length ? ". " : ""}`
      + `Australia: ${fmt1(aus[0].rate)} in ${aus[0].year}, ${fmt1(aus.at(-1).rate)} in ${aus.at(-1).year}.`
      + `${brk ? ` ${brk.label}: years before and after are not directly comparable.` : ""}`);
  }

  return { init, update };
}

/* ------------------------------------------------------------------ */
/* Geometry of the map view (built once per width)                     */
/* ------------------------------------------------------------------ */
function mapGeometry(W, geo) {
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
    // Vic is small: one line in the sea below-left of the state, joined to it by a
    // leader line, so the number is never cut by the coast or NSW (v4, teacher's feedback)
    const vb = out.Vic.box;
    out.Vic.label = { x: vb.x - 6, y: vb.y + vb.h + 16, anchor: "end", beside: true, one: true,
      leader: [vb.x - 4, vb.y + vb.h + 12, out.Vic.c[0], out.Vic.c[1]] };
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

