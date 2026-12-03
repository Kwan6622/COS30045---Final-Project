# Heuristic inspection — "Outside the Car" (v5)

Team inspection (W9 *Validation*, "Inspection evaluation"), done **before** the user tests.
- Use the 13 visualisation heuristics of Zuk et al. (2006) from the lecture.
- Each team member checks every chart on their own, then the team merges the results.
- For each problem, record a severity from 0 to 4 (Nielsen, 1994): 0 none · 1 cosmetic · 2 minor · 3 major · 4 catastrophe.
- Compare the site (web_proto_v2) with **wireframe v5** (`docs/wireframes/web_proto_v5/`, page numbers in brackets). A difference from the wireframe is not a problem by itself; record it only if it breaks a heuristic or a rule in section 2.

Charts (codes used below):

| Code | Chart | Where | Wireframe |
|---|---|---|---|
| S | Icon chart: 1 icon ≈ 1 hospitalisation per day, 2019 (footprint / bicycle / helmet) | Start | 03 |
| P | Trend line chart, scrollytelling: change since 2012 \| number of admissions \| per 100,000; tooltip sorted by value with ● ■ ▲ ◆ | The problem | 04 |
| SEV | Severity dot plot: days in hospital \| died within 30 days \| share of beds vs share of patients | The problem | 04 |
| MAP | Choropleth ↔ ranking morph, multi-select (max 4) + linked line chart | Ped 1 · Cyc 3 · Moto 3 | 09, 10 |
| AGE | Age bars: days in hospital \| died within 30 days \| per 100,000 | Ped 2 · Cyc 2 · Moto 2 | 06–08 |
| HOW | "Collided with" bars: focus road user + two thin comparison bars | Ped 3 · Cyc 1 · Moto 4 | 06–08 |
| WHEN | Month chart: focus line + grey dashed context lines | Ped 4 · Cyc 4 | 06, 07 |
| MT | Motorcyclist trend: admissions vs per 100,000 (2012 = 100) | Moto 1 | 08 |
| SS | Stat strips (3 numbers per chapter) | each chapter | 05–08 |
| R | Summary cards + role picker + action panel | Summary | 11 |

## Quick run (2 people, about 15 minutes)

Use this before the first user session when there is no time for the full inspection. Each person takes one half, works alone for 10 minutes, then both spend 5 minutes merging problems into the recording sheet (section 4).

| Person | Charts / pages | Check only these | Minutes |
|---|---|---|---|
| A | S, P, SEV, Pedestrians (MAP, AGE, HOW, WHEN) | H5 (switch the colour-vision menu to Deuteranopia once), H7, H12 (hover + "Show the data as a table" on 2 charts), H13; section 2: hospitalisations not "people", both count and per-100,000 changes, 1 decimal for % and days | 10 |
| B | Cyclists, Motorcyclists, Summary (R), References page | H6, H11 (same chapter anatomy), H13; section 2: "collided with", every Why / What sentence has a citation that opens on the References page; section 3: dark mode, keyboard only (Tab, ← →, Space on a ranking bar), 375 px phone width | 10 |
| Both | Merge, give each problem a severity 0–4 | Severity 3–4 → fix before the first participant | 5 |

Also check, whoever has time: the site opens in light mode with `?theme=light`, and the task answers in `tasks.md` still match the numbers on screen.

## 1. Heuristics with project-specific checks

| # | Heuristic (Zuk et al., 2006) | What to check on our site | Charts |
|---|---|---|---|
| H1 | Ensure the visual variable has sufficient length | The map ramp has 5 classes that can still be told apart, in all three road-user ramps; age bars have room between values; icons per row can be counted at a glance (7 / 20 / 24) | MAP, AGE, S |
| H2 | Don't expect a reading order from colour | Nothing asks readers to rank by hue; order comes from position (ranking view, sorted bars) and lightness (map ramp) | MAP, AGE |
| H3 | Colour perception varies with the size of items | Small icons (≈ 17–26 px) still show their colour; thin comparison bars in HOW (60 % opacity) and the ACT inset are readable; line markers on P and WHEN | S, HOW, MAP, P, WHEN |
| H4 | Local contrast affects colour and grey perception | Grey dashed context lines in WHEN and grey selected-state lines in MAP stay behind the focus line; COVID / winter bands; motorcyclist purple next to cyclist teal; light **and** dark theme | WHEN, MAP, P, MT |
| H5 | Consider people with colour blindness | Run the site's colour-vision preview (deuteranopia, protanopia, tritanopia, achromatopsia) on **every** chart. Check especially cyclist teal vs motorcyclist purple. Road users must also differ by shape (● ■ ▲ ◆), icon, dashing and direct labels | all |
| H6 | Pre-attentive benefits increase with field of view | The focus pops out: focus state darker than the other selected states, yellow rings with a dark edge, highlighted age bars, the focus road user's bar in HOW, the line in focus when others fade (P) | P, MAP, AGE, HOW, WHEN |
| H7 | Quantitative assessment requires position or size variation | Key comparisons use position or length (bars, lines), not colour; the map has the ranking (bar) view for exact comparison; counts and per 100,000 are compared on one 2012 = 100 scale (MT) | all, esp. MAP, MT |
| H8 | Preserve data-to-graphic dimensionality | No 3-D, no area for 1-D values; bars start at zero; one icon = one hospitalisation per day and the rounding (51 icons vs 51.9 a day) is stated; the map uses an equal-area projection | S, AGE, HOW, MAP |
| H9 | Put the most data in the least space | Each chapter has only the charts that tell its own finding (no chart repeated just to fill a slot); no empty slot left where the motorcyclist chapter is short; phone layout keeps charts readable | all |
| H10 | Remove the extraneous (ink) | Light gridlines, no borders or shadows inside plots, direct labels instead of legends where possible | all |
| H11 | Consider Gestalt laws | Every chapter has the same anatomy (intro → stat strip → charts → Why → What can be done); controls sit next to their chart; selection chips sit next to the map; Why and What boxes are paired | all, SS |
| H12 | Provide multiple levels of detail | Overview (hook, stat strip, take-away) → chart → tooltip → data table; map: overview → ranking → several states in the line chart | S, SS, MAP, all tooltips |
| H13 | Integrate text wherever relevant | Each chart title says what it shows and its take-away line gives the answer; annotations on the chart (COVID, NSW 2017, 2012→2019 change); "In 2019, before COVID" under the hook; every growth claim gives both numbers | all |

## 2. Story and wording rules (v3 decisions + v4 fixes)

These come from the decision log, Cường's reply and his review of wireframe v3. Check every label, take-away, tooltip, `<desc>` and data table.

| Check | Where | Pass? | Notes |
|---|---|---|---|
| Count unit is "hospitalisations" (or "admissions"), never "people" | all text | ☐ |  |
| Every growth claim gives **both** the count change and the per 100,000 change (e.g. motorcyclists +15.5 % / +3.6 %) | P, MT, SS, R | ☐ |  |
| Trends compare 2012 with 2019; 2020–21 shaded as COVID | P, MT, MAP line chart | ☐ |  |
| Hook says "Every 28 minutes" and "In 2019, before COVID"; icon key "1 icon ≈ 1 hospitalisation per day" is on the chart | S | ☐ |  |
| Length of stay counts the bed days of patients who died (KNIME: Bed days / Hospitalisations): pedestrians **9.2**, age 75+ **16.0**, cyclists **3.0**, motorcyclists **5.5** days, everywhere (site, Design Book, KNIME) | SS, AGE, R | ☐ |  |
| "collided with", never "hit by" | HOW, tooltips | ☐ |  |
| Every "Why might this be?" and "What can be done" sentence has an in-text citation that links to the References page; none is a guess | each chapter | ☐ |  |
| Each chapter shows only the charts in the chart matrix, in its order (Ped: Where → Who → How → When; Cyc: How → Who → Where → When; Moto: Trend → Who → Where → How, **no When**) | chapters | ☐ |  |
| Age claims say which measure: motorcyclists aged 17–25 have the highest **rate**, but 40–64 has the most admissions; never "young riders are hurt most often" | Moto h2, AGE | ☐ |  |
| The map source names the file actually used: rowanhogan/australian-states (GitHub), from ABS ASGS 2011, not ASGS 2021 | MAP note, References | ☐ |  |
| Death rates that include 2021 are not shown until the 2021 deaths (0 in `group_year`) are checked against BITRE | SS, tooltips, tables | ☐ |  |

## 3. Accessibility checks

| Check | How | Pass? | Notes |
|---|---|---|---|
| Colour-vision simulation of every palette | Site's colour-vision menu, all 4 modes, light and dark | ☐ |  |
| Text / background contrast | WebAIM contrast checker, both themes (target 4.5:1 text, 3:1 graphics). Motorcyclist **#8A2EB8** on white (6.6:1) and **#B36BE0** on dark #1F2328 (4.6:1); car grey relies on dash + label | ☐ |  |
| Keyboard only | Tab through: stepper, References link, theme, colour menu, chart chips, chart marks (← → ↑ ↓), map states, role buttons, Revisit, side arrows; visible focus ring everywhere | ☐ |  |
| Map selection by keyboard | Space adds / removes a state; Enter selects only that state; a 5th state is refused and announced ("Up to 4 states"); Esc returns from the ranking and hides the tooltip | ☐ |  |
| Page arrows after a mouse click | Click a chart mark, then press ← / →: the page moves to the previous / next part | ☐ |  |
| Screen-reader labels | Each chart has `<title>` + `<desc>` with the numbers; chips and roles say pressed / not pressed; selection changes are announced (NVDA or Narrator) | ☐ |  |
| Data tables | Every chart has "Show the data as a table" with a real `<table>`; the trend table follows the chosen measure | ☐ |  |
| Reduced motion | Turn on "reduce motion" in the OS: icons appear at once, the map ↔ ranking morph is instant | ☐ |  |
| Zoom / phone | 200 % browser zoom and a 375 px phone: no sideways scrolling, nothing cut off; stat strips stack; the Vic label and ACT box are readable | ☐ |  |

## 4. Recording sheet (one row per problem)

| ID | Chart | Wireframe page | Heuristic / check | Problem | Severity 0–4 | Found by | Suggested fix | Fixed in (PR) |
|---|---|---|---|---|---|---|---|---|
| I-01 |  |  |  |  |  |  |  |  |
| I-02 |  |  |  |  |  |  |  |  |

Merge duplicates; take the **median** severity when inspectors disagree. Problems with severity 3–4 should be fixed before the user tests. The rest can be compared with what users actually struggle with.

## Reference

- Nielsen, J. (1994). *Usability engineering*. Morgan Kaufmann.
- Zuk, T., Schlesier, L., Neumann, P., Hancock, M. S., & Carpendale, S. (2006). Heuristics for information visualization evaluation. In *Proceedings of the 2006 AVI Workshop on BEyond Time and Errors (BELIV '06)* (pp. 1–6). ACM.

*GenAI acknowledgement: drafted with Claude (Anthropic); reviewed and adapted by the team.*
