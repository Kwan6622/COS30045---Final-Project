# Wireframes — "Outside the Car"

Every wireframe of the project, in one place (design evidence for Design Book §3).

| Folder | What it is | Open |
|---|---|---|
| `web_proto_v5/` | **Current.** v4 + feedback 2-12 (2/12/2026) and the pedestrian sources: numbers to 1 decimal, "It is not getting safer" + per-100,000 trend mode, sourced Why / What in every chapter, deaths Jul 2020-Dec 2021 treated as missing. | `index.html`, `wireframes.drawio`, `svg/*.svg` |
| `web_proto_v4/` | Previous version. v3 + Cường's 4 fixes (1/12/2026): length of stay from the KNIME export with deaths included (9.2 / 16.0 / 3.0 / 5.5), motorcyclist h2 says "highest rate", true map source, motorcyclist How (41% no collision) instead of When. | `index.html`, `wireframes.drawio`, `svg/*.svg` |
| `web_proto_v3/` | Previous version. 14 pages after the teacher's feedback, as agreed with Cường: one chapter per road user (pedestrians, cyclists, motorcyclists), counts + per 100,000, map multi-select, source rule, palette + numbers sheet. | `index.html`, `wireframes.drawio`, `svg/*.svg` |
| `web_proto_v2/` | Previous version. 14 pages: story page desktop + phone, every chart (Chapter 4 = pages 09 + 09b), the accessibility layer, and the separate **References page** (page 13). | `index.html` (gallery: filter, download SVG / PNG 2×, copy SVG), `wireframes.drawio` (editable), `svg/*.svg` |
| `web_proto_v1/` | Archive of the first prototype's 11 wireframes (before the review feedback). | `wireframes.drawio`, `svg/*.svg` |
| `antigravity/` | The team's interaction wireframe made in Antigravity (documents v1; its colours are not palette v2). | `wireframes.html` |

## Rebuild

From the repository root:

```bash
python docs/wireframes/web_proto_v5/build_wireframes.py   # reads web_proto_v5/data/ (v4 CSVs + died / died_rate for Jan 2011-Jun 2020)
python docs/wireframes/web_proto_v4/build_wireframes.py   # reads web_proto_v4/data/ (v3 CSVs + bed/los re-exported from KNIME)
python docs/wireframes/web_proto_v3/build_wireframes.py   # reads web_proto_v3/data/ (copy of the v3 CSVs)
python docs/wireframes/web_proto_v2/build_wireframes.py   # needs web_proto_v2/data/ at the repo root
python docs/wireframes/web_proto_v1/build_wireframes.py
```

Each script reads its prototype's CSVs (`web_proto_vN/data/`), so the numbers in the sketches match the site.

## What changed in v5 (feedback 2-12 + "ref for pedes", 2/12/2026)

1. **Number rule** (every page): percentages and days to 1 decimal, counts as whole numbers. Counterparty shares are computed from the counts (the CSV share was rounded twice: 44.4% → **44.3%**).
2. **03 Start:** the target made concrete: 30% fewer = one hospitalisation every **40** minutes instead of every 28 (NRSS, 2021).
3. **04 The problem:** h2 "It is not getting safer" + lede; every message card gives count AND per 100,000; new card 5 = `trendMode: rate` (per 100,000, population +11.4%); tooltip sorted by value; year brush sketched as "only if time" (else Design Book §5).
4. **06 Pedestrians:** Where adds the count view (NSW 35.1%, Vic 28.4%); Who = 75+: 20.6 per 100,000, 16.0 days, 12.8% of cases but 22.4% of days; Why / What: first drafted from the pedestrian ref file, then replaced by the team's two checked sources (Mantilla & Burtt, 2016; Burtt et al., 2025), see the update below. "Hit" reworded (Who = "75+ highest rate, longest stay"); Austroads (2021) dropped (wrong title).
5. **07 Cyclists:** h2 "rose 29.9% since 2012, and 44.3% involved no collision at all"; Vic 33.1 vs NSW 23.1 per 100,000; Why = COVID 2020 (+14.1%, 7,302 → 8,332) + road design (WHO, 2026); Ahmed et al. (2010) on hold (4.3); "Other" → "Other or not recorded"; ink border on the largest part of the bar.
6. **08 Motorcyclists:** Qld second (44.7, 1.3×, 26.2% of cases); What = roads with adequate facilities + correct helmet use (WHO, 2026); the Austroads (2022) + de Rome et al. (2011) swap (5.2) is on hold.
7. **09 / 10 Map:** take-away adds the 2 largest states by count; the ranking brush is built in the site.
8. **11 Summary:** motorcyclist card "+15.5% hospitalisations, but +3.6% per 100,000; highest rate at 17-25; 41.1% no collision"; rider actions = the same two WHO actions.
9. **12 / 14 References + numbers:** deaths Jul 2020-Dec 2021 are missing (not 0), so death rates use Jan 2011-Jun 2020 (ped 2.2%, car 0.6%, 75+ 6.2%); BITRE data set = 2023a, data dictionary = 2023b; the claims list marks which sources still need a page check.

### v5 update after the team's decisions on feedback 2-12 (2/12/2026)

Approved: number rule (0), 1.1, 2.1-2.5, 2.7, 3.1, 3.2, 4.1, 4.2, 4.4, 4.5, 5.1, 5.3, 6.1, 6.3, 9.1.

- **04 The problem:** the chart is now drawn in **Change since 2012** mode with the Cyclists card active, because cards 2-4 (cyclists, motorcyclists, pedestrians) all use that mode. Each line's change label for 2012-19 also gives the per-100,000 change, e.g. "+29.9% · +16.6% /100k". The tooltip is sorted by value, and each row starts with its road-user symbol (● ■ ▲ ◆) in that group's colour.
- **Not built:** 2.6 (year brush on the line chart) is listed in Design Book §5. 7.1 (selecting a run of states by dragging over the ranking bars) is already in web_proto_v2, so page 10 marks it as built.
- **Pedestrian sources (team check, 2/12):** the Age reason and the 30 km/h action now use only the team's two sources. Mantilla & Burtt (2016) covers "frailer, more seriously hurt even at low speed, slower to recover" (p. 8), "30 km/h is the optimal urban limit" (p. 9) and "design streets with a lot of walking for 30 km/h, narrower roads, tighter corners" (p. 14). Burtt et al. (2025, p. 5) covers "a 70-year-old at 30 km/h ≈ a 20-year-old at 60+ km/h". The 16.0 vs 6.3 days come from BITRE. Beck (2018), Lawrence (2020) and TfNSW (2024) are no longer cited.
- **On hold until the team has read the source** (3.3, 3.4, 4.3, 5.2): the NRMA winter lines (pedestrians), the Ahmed et al. season line (cyclists), and the Austroads + de Rome actions (motorcyclists) are out of pages 06, 07, 08 and 11. The pedestrian Why now uses speed from the team's sources (Mantilla & Burtt, 2016, p. 25, section 1.6, next to Figure 4: "almost five times more likely to die" at 58-72 km/h; Burtt et al., 2025, p. 5), the cyclist Why uses road design (WHO, 2026), and the motorcyclist What keeps the helmet line (WHO, 2026) for now. Page 12 lists these sources as "on hold". 6.2 (how to read the Summary) is not drawn.

## What changed in v4 (Cường's review of v3, 1/12/2026)

1. **Length of stay includes patients who died** (pages 05, 06, 07, 08, 11, 12, 14). `web_proto_v4/data/age.csv` and `severity.csv` now take `bed` / `los` from the KNIME workbook (`DataWerk_COS30045_Workflow.knwf`, AIHW raw sheet): `los = Bed days / Hospitalisations`, 2011-2021, where AIHW "Bed days" already counts the bed days of patients who died. The old CSVs subtracted them (`Died_bed_days`), giving 9.10 / 15.76 / 2.94 / 5.44. New: pedestrians **9.2**, age 75+ **16.0**, cyclists **3.0**, motorcyclists **5.5**, car occupants 4.7. These match KNIME's `los_by_road_user.csv`. The builder now reads LOS from the data and checks it (no more hardcoded `TEAM_LOS`).
2. **08 motorcyclist h2:** "riders aged 17-25 have the highest rate". By count, 40-64 is the largest group (33,479); 17-25 is highest only per 100,000 (71.6).
3. **09 map source:** the line now names the file we really use: GitHub `rowanhogan/australian-states`, derived from ABS ASGS 2011 states, generalised. The `metadata` in `web_proto_v4/data/states.geojson` is corrected too. Swap to ABS ASGS 2021 STE only if that file is downloaded.
4. **Motorcyclists get How, lose When** (pages 01, 05, 08, 11, 14): chapter order Trend → Who → Where → How. "41% no collision" is shown like the cyclists' 44% (26% collided with a car). The April (+10%) month chart is dropped, and the optional dashed slot is gone.

## What changed in v3 (teacher's feedback + Cường's reply, 1/12/2026)

- **01 / 02 Overview:** new flow Start → The problem → Pedestrians → Cyclists → Motorcyclists → Summary; stepper shows each road user's shape; state keys per chapter (`map_<key>_view`, `map_<key>_sel`, `ageMeasure_<key>`).
- **03 Start:** "Every 28 minutes" (2019, before COVID), icons per road user (footprint / bicycle / helmet), "1 icon ≈ 1 hospitalisation per day", 7 + 20 + 24 = 51 icons (51.9 a day, rounding shown).
- **04 The problem:** counts | per 100,000 | change chips; every growth claim gives both numbers (motorcyclists +15.5% / +3.6% per 100k, car +17.2% / +5.2%).
- **05 Chapter anatomy + chart matrix:** same parts in every chapter; only the charts that tell each group's finding, in story order; stat strips; who does what.
- **06 / 07 / 08 Chapters:** pedestrians (Where → Who → How → When), cyclists (How → Who → Where → When), motorcyclists short version (Trend → Who → Where, slot 4 optional).
- **09 / 10 Chapter map:** click / Space toggles up to 4 states, removable chips, detail lines grey with the focus state dark, Vic label on a leader line, brushY = phase 2 (else §5 future improvement).
- **11 Summary:** one card per road user + role picker with the new "rides a motorbike" role.
- **12 References:** working list of claims → source → who; unsourced 'why' lines are deleted; 2021 deaths = 0 flagged.
- **13 Accessibility layer:** Space toggles states; page ← → also after a mouse click.
- **14 Palette + numbers (new):** motorcyclist #8A2EB8 (6.6:1) / dark #B36BE0 (4.6:1); LOS 9.2 / 16.0; writing rules.

## What changed in v2 (page by page)

- **01 / 02 Overview:** Sources is no longer a chapter. The header has a **References** link, the story ends with "References and data notes →", and every page ends with the **project footer** (team DataWerk, both members with GitHub, COS30045, 2026, Swinburne (Vietnam), repository and data links).
- **06 Chapter 2 collision bars:** "Heavy vehicle or bus" + "Motorcycle" merged into "Other vehicle"; every segment ≥ 5% labelled; the 1.0% segment has a callout above the bar and a dashed 24 px hover target; tooltip mock with the breakdown; table preview with "↳ of which" rows; a before/after strip showing why (0.8% and 0.2% slivers).
- **09 Chapter 4 map view:** real state outlines drawn from the site's own `states.geojson` with the same equal-area projection; 5 shading classes; ACT inset box + leader line; label rules (Tas beside the island, Vic on one line); Map | Ranking chips; linked trend; focus ring example.
- **09b Chapter 4 ranking + morph (new):** 3-frame storyboard (click WA → shapes fade while state boxes travel to their bar slots → ranking), the full ranking view (Back button, zero baseline, Australia line, selected + focused bar) and the trend that follows the selected bar; notes give the state patches (`mapState`, `mapView`).
- **11 Summary:** closing message, then the link to the References page and "Back to the start".
- **13 References page (new):** `references.html`: same header, theme and footer as the story; APA list, the 7 data limitations, how the figures were made, links back.
- **03–10, 12:** shapes and patterns as a second encoding, keyboard stops, data tables, take-away lines, teaser prompts, "Redraws on" state keys (see `web_proto_v2/README.md`).
