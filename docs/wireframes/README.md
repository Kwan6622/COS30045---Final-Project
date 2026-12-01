# Wireframes — "Outside the Car"

Every wireframe of the project, in one place (design evidence for Design Book §3).

| Folder | What it is | Open |
|---|---|---|
| `web_proto_v4/` | **Current.** v3 + Cường's 4 fixes (1/12/2026): length of stay from the KNIME export with deaths included (9.2 / 16.0 / 3.0 / 5.5), motorcyclist h2 says "highest rate", true map source, motorcyclist How (41% no collision) instead of When. | `index.html`, `wireframes.drawio`, `svg/*.svg` |
| `web_proto_v3/` | Previous version. 14 pages after the teacher's feedback, as agreed with Cường: one chapter per road user (pedestrians, cyclists, motorcyclists), counts + per 100,000, map multi-select, source rule, palette + numbers sheet. | `index.html`, `wireframes.drawio`, `svg/*.svg` |
| `web_proto_v2/` | Previous version. 14 pages: story page desktop + phone, every chart (Chapter 4 = pages 09 + 09b), the accessibility layer, and the separate **References page** (page 13). | `index.html` (gallery: filter, download SVG / PNG 2×, copy SVG), `wireframes.drawio` (editable), `svg/*.svg` |
| `web_proto_v1/` | Archive of the first prototype's 11 wireframes (before the review feedback). | `wireframes.drawio`, `svg/*.svg` |
| `antigravity/` | The team's interaction wireframe made in Antigravity (documents v1; its colours are not palette v2). | `wireframes.html` |

## Rebuild

From the repository root:

```bash
python docs/wireframes/web_proto_v4/build_wireframes.py   # reads web_proto_v4/data/ (v3 CSVs + bed/los re-exported from KNIME)
python docs/wireframes/web_proto_v3/build_wireframes.py   # reads web_proto_v3/data/ (copy of the v3 CSVs)
python docs/wireframes/web_proto_v2/build_wireframes.py   # needs web_proto_v2/data/ at the repo root
python docs/wireframes/web_proto_v1/build_wireframes.py
```

Each script reads its prototype's CSVs (`web_proto_vN/data/`), so the numbers in the sketches match the site.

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
