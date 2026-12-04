# Usability test tasks — "Outside the Car" (v5)

Matches **web_proto_v1** (the deployed site, https://cuongidol26.github.io/COS30045---Final-Project/web_proto_v1/) and **wireframe v5** (`docs/wireframes/web_proto_v5/`): Start → The problem → Pedestrians → Cyclists → Motorcyclists → Summary, plus the References page.

Rules from W9 *Validation*:
- Each task gives the participant a **goal** in **their** words.
- No interface terms and no instructions on how to do it ("click Per 100,000 people" ✗; "once you allow for population growth…" ✓).
- Each task has a clear **completion criterion**, so success can be scored.
- After each task the participant rates difficulty and confidence (`questionnaires.md` Part B).

**Moderator only:** the expected answers were checked against web_proto_v2 on 2–3/12/2026 and against web_proto_v1 in the repo on 4/12/2026 (if the GitHub Pages copy is older, re-check it) (BITRE 2011–2021, ABS population). **If the data or text changes, re-check every answer before testing.**

**Order and scoring:**
- Give the *Task card* text only, one card at a time, in story order: 1, 2, 3, 4, 5, 6 … 15 (Task 5 opens the Pedestrians chapter).
- Tasks 1–11 check reading and using the charts, 12–14 check navigation, settings and sources, and 15 checks the message.
- Scores: ✓ = meets the criterion · partial = right idea but outside the range, or needed a hint · ✗ = wrong or gave up · skipped.
- "Max time" is when to offer to move on; do not show it to the participant.
- The same tasks are in the Google Form (`google-form/create_form.gs`) as multiple-choice questions for remote sessions.

---

## Start

### Task 1: Size of the problem
**Task card:** *In 2019, about how many people walking, cycling or riding a motorbike were admitted to hospital after a road crash on an average day?*

| | |
|---|---|
| Expected answer | **About 52 a day** (51.9; the icons show 7 + 20 + 24 = 51). Accept 48–55. Also "one every 28 minutes". |
| Completion | Gives a number in range |
| Where | Start headline + icon chart (wireframe 03) |
| Tests | Reading a unit chart ("1 icon ≈ 1 hospitalisation per day") |
| Watch for | Counting icons one by one; answering per year (18,939) |
| Max time | 1 min |

## The problem

### Task 2: Fastest growth
**Task card:** *Between 2012 and 2019, which group of road users had the biggest rise in hospital admissions, and about how big was it?*

| | |
|---|---|
| Expected answer | **Cyclists, +29.9%** (accept 25–35%) |
| Completion | Names cyclists **and** gives a value in range |
| Where | Trend chart, "Change since 2012" + step cards (04) |
| Tests | Reading an indexed line chart (2012 = 100) and the change labels |
| Watch for | Using 2021 instead of 2019; reading "130" as 130 people |
| Max time | 2 min |

### Task 3: Allowing for population growth
**Task card:** *Australia's population also grew. Once you allow for that, did motorcyclist hospitalisations rise a lot, rise a little, or fall? And pedestrians?*

| | |
|---|---|
| Expected answer | Motorcyclists: **rose a little, +3.6% per 100,000** (vs +15.5% in number). Pedestrians: **fell, −8.9% per 100,000**. |
| Completion | Both directions right (partial if one) |
| Where | "Per 100,000 people" mode / step card 5 (04, v5) |
| Tests | Finding and understanding the per-person view (data abstraction) |
| Watch for | Answering with the counts (+15.5%, +1.5%); not finding the third chip |
| Max time | 3 min |

### Task 4: How badly hurt
**Task card:** *If a pedestrian and a person in a car are both hurt in a crash, who usually stays in hospital longer, and by how much?*

| | |
|---|---|
| Expected answer | **The pedestrian: 9.2 vs 4.7 days, about twice as long** |
| Completion | Names the pedestrian **and** says "about twice" or gives both values (±0.3) |
| Where | Pedestrians chapter, first number in the stat strip ("9.2 days in hospital on average (car occupants 4.7)"); also the "I drive" role in the Summary |
| Watch for | Answering with the 75+ figure (16.0 days) from the age chart |
| Max time | 2 min |

## Pedestrians

### Task 5: Risk of dying (changed 3/12/2026)
**Task card:** *Among pedestrians, which age group is most likely to die within 30 days?*

| | |
|---|---|
| Expected answer | **75 and over, 6.2%** (about 1 in 16). Next: 65–74, 3.0%. |
| Completion | Names 75+ (✓); a value of 6–6.3% or "1 in 16" is a plus, not required |
| Where | Pedestrian "Who" bar chart, "Died within 30 days" (06) |
| Tests | Finding and switching the measure on the age chart |
| Watch for | Answering from the default "Days in hospital" view (also 75+, so ask "How did you know?" and note which view they used); reading "1 in 16" from the sentence above the chart instead of the chart |
| Max time | 2 min |

Task 5 is in the Pedestrians chapter, so give it after Task 4 (the participant has to scroll into the chapter). The old Task 5 (which road user is least likely to die) was dropped because testers could not answer it from the site.

### Task 6: Where (per person and by number)
**Task card:** *Which state or territory has the highest rate of pedestrian hospitalisations for its population? Which one has the most pedestrian hospitalisations in total?*

| | |
|---|---|
| Expected answer | Rate: **Northern Territory** (23.5 per 100,000, 2.2× Australia). Total: **New South Wales** (35.1%; Victoria 28.4% second). |
| Completion | Both parts right (partial if one) |
| Where | Pedestrian map + take-away line (06, 09; v5 adds the count line) |
| Tests | Colour ramp; telling "per person" from "in total" |
| Watch for | Naming NSW for the first part; reading the take-away instead of the map (note it) |
| Max time | 2 min |

### Task 7: Older pedestrians
**Task card:** *Among pedestrians, which age group stays in hospital the longest, and about how many days?*

| | |
|---|---|
| Expected answer | **75 and over, 16.0 days** (accept 15–17) |
| Completion | Names 75+ **and** a value in range |
| Where | Pedestrian "Who" bar chart (06) |
| Max time | 1 min |

### Task 8: Comparing a state with Australia
**Task card:** *Look at Victoria. From 2011 to 2021, was its pedestrian hospitalisation rate higher or lower than Australia's? Then add New South Wales to the comparison.*

| | |
|---|---|
| Expected answer | **Higher in every year** (e.g. 2019: 12.5 vs 10.4 per 100,000; close in 2012–2014 and 2020). When NSW is added, it is drawn red and thick (the last state picked) and the other chosen states turn grey; Australia is dashed. |
| Completion | Says "higher" (✓); "about the same" = partial; second state added (note separately) |
| Where | Pedestrian map: NT is chosen at the start. Clicking Vic adds it (chips above the chart: "NT × Vic"), clicking NSW adds it too; up to 4 states, × removes one, "Clear all" empties the list. Keyboard: Space adds / removes, Enter shows only that state. Dragging over bars in the Ranking also selects (09, 10) |
| Tests | Discovering that states are clickable and that clicks add, not replace |
| Watch for | Not realising the map is clickable; comparing NT (already chosen) instead of Vic; expecting a click to replace the state; not finding Vic's line once it turns grey |
| Max time | 3 min |

## Cyclists

### Task 9: What they collided with
**Task card:** *When cyclists end up in hospital, what were they most often in a crash with?*

| | |
|---|---|
| Expected answer | **Nothing: no collision, e.g. a fall (44.3%)**. A car, pick-up or van: 21.4%. |
| Completion | Says no collision / a fall / nothing |
| Where | Cyclist "How" stacked bar; dark border on the largest part (07, v5) |
| Watch for | Answering "cars" by assumption; confusing "Other or not recorded" (27.6%) with the answer |
| Max time | 2 min |

### Task 10: Time of year
**Task card:** *In which month are cyclists least often admitted to hospital? And in which month are pedestrians most often admitted?*

| | |
|---|---|
| Expected answer | Cyclists lowest: **July** (−22.9%). Pedestrians highest: **May** (+14.9%; June +14.7% also accepted). |
| Completion | Both parts right (partial if one) |
| Where | Cyclist and pedestrian "When" charts (1.0 = average month) |
| Watch for | Answering with the cyclist peak (March) |
| Max time | 2 min |

## Motorcyclists

### Task 11: Which riders
**Task card:** *Which age group of motorcyclists has the most hospitalisations for its population size?*

| | |
|---|---|
| Expected answer | **17–25** (71.6 per 100,000 a year) |
| Completion | ✓ 17–25; ✗ 40–64 (the largest group **by number**, a sign the per-100,000 view was not used) |
| Where | Motorcyclist "Who" chart, "Per 100,000 people" (08) |
| Max time | 2 min |

## Navigation, settings and sources

### Task 12: Go back to a topic
**Task card (at the Summary):** *You want to look again at the part about cyclists. Go back to it.*

| | |
|---|---|
| Expected | Reaches the Cyclists section |
| Completion | Cyclists heading on screen within 30 s |
| Tests | Stepper at the top, "Revisit chapter" on the Cyclists card, side arrows, ← / → keys, scrolling: **record which one they use** |
| Max time | 1 min |

### Task 13: Reading preferences
**Task card A:** *It is late and the bright screen bothers your eyes. Make the website easier to read in the dark.*
**Task card B:** *A friend has red–green colour blindness. Check what the charts would look like to them.*

| | |
|---|---|
| Expected | A: dark mode. B: Deuteranopia or Protanopia in the colour-vision menu. |
| Completion | Each part within 1 min (score A and B separately) |
| Max time | 1 min each |

### Task 14: Where the numbers come from
**Task card:** *The website gives death rates only up to June 2020. Find out why.*

| | |
|---|---|
| Expected answer | **No deaths were recorded from July 2020 to December 2021, so the team treats that period as missing data** (References page, "Deaths in 2020–2021") |
| Completion | Mentions missing / not recorded data |
| Where | References link in the header → About the data (12, v5) |
| Tests | Finding the References page; trust and transparency |
| Watch for | Guessing "COVID" without finding the note (partial) |
| Max time | 2 min |

## Overall message

### Task 15: Main message and action
**Task card:** *Imagine telling a friend about this website. In one or two sentences, what is it trying to say? Does it suggest anything people should do?*

| | |
|---|---|
| Coding | 1 point for each idea: ① it is not getting safer outside the car ② cyclist hospitalisations rose the most, even per person ③ pedestrians stay in hospital the longest, older pedestrians most of all ④ many injuries involve no collision (cyclists, motorcyclists) ⑤ at least one action on the site (30–40 km/h where people walk, slow down near people on foot, footpaths and safe crossings, leave 1 m when passing a bike, cycling lanes and traffic calming, bright clothing, helmet and bike lights) |
| Completion | ✓ = 3+ points including an action; partial = 1–2 points; ✗ = 0 |
| Max time | 2 min (no looking back at the site) |

---

## Quick answer key (moderator)

| # | Answer |
|---|---|
| 1 | About 52 a day (one every 28 minutes) |
| 2 | Cyclists, +29.9% |
| 3 | Motorcyclists rose a little (+3.6% per 100k); pedestrians fell (−8.9% per 100k) |
| 4 | Pedestrian, 9.2 vs 4.7 days (about twice) |
| 5 | Pedestrians 75+, 6.2% (1 in 16) |
| 6 | NT per person; NSW in total |
| 7 | 75+, 16.0 days |
| 8 | Victoria higher every year; NSW added by dragging over the bars or Space (red dashed line) |
| 9 | No collision, 44.3% |
| 10 | Cyclists lowest July; pedestrians highest May (June close) |
| 11 | 17–25 (not 40–64) |
| 12 | Reaches Cyclists (record the method) |
| 13 | Dark mode; Deuteranopia / Protanopia |
| 14 | Deaths missing Jul 2020–Dec 2021 |
| 15 | Coded 0–5 |

## Notes for the team

- Several take-away lines give the answer (map "Highest for…", the age and month take-aways). That is fine for the story, but ask "How did you know?" and note whether people read the chart or the sentence.
- Tasks 3, 6 and 11 are the **count vs per 100,000** checks. A confident wrong answer there (B2 ≥ 6) is a severity 3–4 problem.
- Keep the order the same for everyone in a round and note it as a limitation (learning effects).

*GenAI acknowledgement: drafted with Claude (Anthropic); reviewed and adapted by the team.*
