# Questionnaires — "Outside the Car" usability test (v5)

Matches **web_proto_v1** (deployed) and **wireframe v5** (`docs/wireframes/web_proto_v5/`):
- Start: "Every 28 minutes" + icons; the 30% target means one every 40 minutes.
- The problem: "It is not getting safer", with a trend chart that switches between change since 2012, number of admissions and per 100,000 people.
- Pedestrians, Cyclists, Motorcyclists, then Summary + roles.
- The separate References page.

**Session order:** **A** before the tasks → **B** after every task in `tasks.md` → **C** + **D** after the last task → **E** debrief interview.

The same questions are in the Google Form built by `google-form/create_form.gs`, for remote or self-run sessions. In a moderated session, use this file and the form only for typing in answers.

Participant code: ______  Round: ☐ 1 ☐ 2  Device: ☐ laptop ☐ phone  Input: ☐ mouse ☐ keyboard only  Theme at start: light

---

## Part A — About you (before the tasks)

We ask these only to describe the group of participants. Skip any you prefer not to answer.

A1. Age group: ☐ 18–24 ☐ 25–39 ☐ 40–64 ☐ 65+ ☐ prefer not to say

A2. How do you usually get around? (tick all that apply) ☐ walk ☐ bicycle / e-bike ☐ motorbike / scooter ☐ car (driver) ☐ car (passenger) ☐ public transport

A3. How often do you read charts or data stories (news graphics, dashboards, reports)?
☐ never ☐ a few times a year ☐ monthly ☐ weekly ☐ daily

A4. How confident are you reading line charts, bar charts and maps?
1 (not at all) ☐ 2 ☐ 3 ☐ 4 ☐ 5 (very)

A5. Do you know what "per 100,000 people" means? ☐ yes ☐ roughly ☐ no

A6. Do you have any difficulty seeing colours (e.g. red–green colour blindness)? ☐ yes ☐ no ☐ not sure ☐ prefer not to say

A7. Have you seen this website before? ☐ yes ☐ no

---

## Part B — After each task

Read out or show after every task in `tasks.md`.

B1. **Overall, how difficult or easy was this task?** (Single Ease Question; Sauro & Dumas, 2009)

| Very difficult |  |  |  |  |  | Very easy |
|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| 1 | 2 | 3 | 4 | 5 | 6 | 7 |

B2. **How confident are you that your answer is correct?**

| Not at all |  |  |  |  |  | Completely |
|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| 1 | 2 | 3 | 4 | 5 | 6 | 7 |

B3. *(Ask only if B1 ≤ 4)* "What made it difficult?"

| Task | Part of the site (wireframe) | ✓ / partial / ✗ | Time | B1 | B2 | B3 notes |
|---|---|---|---|---|---|---|
| 1 Size of the problem | Start (03) |  |  |  |  |  |
| 2 Fastest growth | The problem (04) |  |  |  |  |  |
| 3 Allowing for population | The problem, per 100,000 (04) |  |  |  |  |  |
| 4 How badly hurt | The problem, severity |  |  |  |  |  |
| 5 Risk of dying (75+) | Pedestrians, Who, "Died within 30 days" (06) |  |  |  |  |  |
| 6 Where (rate vs total) | Pedestrians, map (06, 09) |  |  |  |  |  |
| 7 Older pedestrians | Pedestrians, Who (06) |  |  |  |  |  |
| 8 State vs Australia | Map multi-select (09, 10) |  |  |  |  |  |
| 9 What they collided with | Cyclists, How (07) |  |  |  |  |  |
| 10 Time of year | Cyclists + Pedestrians, When |  |  |  |  |  |
| 11 Which riders | Motorcyclists, Who (08) |  |  |  |  |  |
| 12 Go back | Navigation / Summary (11) |  |  |  |  |  |
| 13A Dark mode | Settings |  |  |  |  |  |
| 13B Colour vision | Settings |  |  |  |  |  |
| 14 Where the numbers come from | References (12) |  |  |  |  |  |
| 15 Main message | Overall |  |  |  |  |  |

How to read the two ratings:
- A low B1 with a high B2 means the task was hard but the chart was trusted.
- A high B2 with a wrong answer means the chart is **misleading**: treat it as a severity 3–4 problem.
- Watch tasks 3, 6 and 11 (count vs per 100,000) closely.

---

## Part C — System Usability Scale (SUS)

Brooke (1996). Use the wording as published; "system" means this website.

| # | Statement | Strongly disagree 1 | 2 | 3 | 4 | Strongly agree 5 |
|---|---|:-:|:-:|:-:|:-:|:-:|
| 1 | I think that I would like to use this system frequently. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 2 | I found the system unnecessarily complex. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 3 | I thought the system was easy to use. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 4 | I think that I would need the support of a technical person to be able to use this system. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 5 | I found the various functions in this system were well integrated. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 6 | I thought there was too much inconsistency in this system. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 7 | I would imagine that most people would learn to use this system very quickly. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 8 | I found the system very cumbersome to use. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 9 | I felt very confident using the system. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 10 | I needed to learn a lot of things before I could get going with this system. | ☐ | ☐ | ☐ | ☐ | ☐ |

**Scoring:**
- Odd items: score − 1.
- Even items: 5 − score.
- Add the ten results and multiply by 2.5 to get 0–100.
- 68 is the usual average. Report the mean and range per round, not a grade.

Item 1 ("use frequently") fits a one-off story site poorly. Keep it so the score stays comparable, and mention this in the Design Book.

---

## Part D — About the visualisations and the story

1 = strongly disagree … 5 = strongly agree. Each statement says what it checks and which wireframe v5 page it comes from.

| # | Statement | 1 | 2 | 3 | 4 | 5 | Checks (wireframe page) |
|---|---|:-:|:-:|:-:|:-:|:-:|---|
| V1 | The icons at the start ("1 icon ≈ 1 hospitalisation per day") were easy to understand. | ☐ | ☐ | ☐ | ☐ | ☐ | Unit chart, hook (03) |
| V2 | I understood what each chart was showing without help. | ☐ | ☐ | ☐ | ☐ | ☐ | Encoding, titles, labels (all) |
| V3 | The sentence above each chart told me what to look for. | ☐ | ☐ | ☐ | ☐ | ☐ | Take-away lines (06–08) |
| V4 | Measures like "per 100,000 people" and "change since 2012" were clear to me. | ☐ | ☐ | ☐ | ☐ | ☐ | Data abstraction (04) |
| V5 | Seeing both the number of hospitalisations and the rate per 100,000 helped me judge whether things really got worse. | ☐ | ☐ | ☐ | ☐ | ☐ | Counts + per 100,000 rule (04, v5 rate mode) |
| V6 | I could easily tell pedestrians, cyclists and motorcyclists apart. | ☐ | ☐ | ☐ | ☐ | ☐ | Colour + shape + icon (03, 04, 14) |
| V7 | Having one section for each road user made the story easy to follow. | ☐ | ☐ | ☐ | ☐ | ☐ | Chapter structure (01, 05) |
| V8 | I could always tell which part of the story I was in and how to move to the next part. | ☐ | ☐ | ☐ | ☐ | ☐ | Stepper, arrows (01, 02) |
| V9 | The chart that changed as I scrolled ("The problem") was easy to follow. | ☐ | ☐ | ☐ | ☐ | ☐ | Scrollytelling (04) |
| V10 | When I hovered over a year, the order of the road users in the pop-up matched the chart. | ☐ | ☐ | ☐ | ☐ | ☐ | v5 sorted tooltip (04) |
| V11 | Choosing states on the map and comparing them in the line chart worked as I expected. | ☐ | ☐ | ☐ | ☐ | ☐ | Multi-select, detail (09, 10) |
| V12 | In the "collided with" bars, I could quickly see which part was the biggest. | ☐ | ☐ | ☐ | ☐ | ☐ | v5 dark border on the largest part (07, 08) |
| V13 | There was too much information on the page. | ☐ | ☐ | ☐ | ☐ | ☐ | Load (reverse item) |
| V14 | I trust the numbers on this website, and I could see where they came from. | ☐ | ☐ | ☐ | ☐ | ☐ | Credibility, sources (12) |
| V15 | The "Why might this be?" explanations were backed up by sources, not guesses. | ☐ | ☐ | ☐ | ☐ | ☐ | v5 sourced Why / What (06–08, 12) |
| V16 | After using the site, I know at least one thing I could do to make roads safer for people walking, cycling or riding a motorbike. | ☐ | ☐ | ☐ | ☐ | ☐ | Call to action, roles (11) |
| V17 | The topic was presented in a respectful way. | ☐ | ☐ | ☐ | ☐ | ☐ | Tone (sensitive topic) |

Reverse-score V13 (6 − answer) before taking the mean.

D18. Which chart was **easiest** to understand? ______ (show the stepper as a prompt)

D19. Which chart was **hardest** to understand? ______

D20. Which road-user section told you the most? ☐ Pedestrians ☐ Cyclists ☐ Motorcyclists. Why? ____________________

D21. One thing you would **change**: ____________________________________________

---

## Part E — Debrief interview (5 minutes)

How to interview:
- Use neutral words and allow silences.
- Probe with "Anything else?", "Can you tell me more about that?" and "What is your personal view on that?".
- Write answers down as close to word for word as you can, and read them back at the end if there is time.

E1. In your own words, what was the website about? *(If Task 15 has not covered it.)*
E2. The site opens with "Every 28 minutes…" and later says a 30% cut would make it "every 40 minutes". What did those numbers mean to you?
E3. Did anything in the data surprise you?
E4. Motorcyclist hospitalisations rose 15.5%, but only 3.6% per 100,000 people. Did that difference make sense to you? Did the "Per 100,000 people" view help?
E5. The heading says "It is not getting safer". Did the charts convince you of that? Why or why not?
E6. In the "collided with" charts, what do you think "Other or not recorded" means?
E7. Was there anything you did not believe, or wanted to check? Did you notice the sources and the References page?
E8. Was there a moment you felt lost or unsure what to do next? *(Show a screenshot of that part if needed.)*
E9. On the map, did you try selecting more than one state, or dragging over the bars in the ranking? What did you expect to happen when you clicked a second state?
E10. Did you notice the section bar at the top and the arrows on the side? Did you use them? Why or why not?
E11. Were any words unclear? *(e.g. "hospitalisations", "per 100,000", "change since 2012", "collided with", "no collision", "died within 30 days")*
E12. The motorcyclist section has no month chart. Did it feel as complete as the other two?
E13. Who do you think this website is for? Would you share it with anyone?
E14. Anything else you would like to tell us?

*Do not ask about the participant's own crash experiences.*

---

## Summary table (fill in `results/round-N.md`)

| Participant | Tasks ✓ / 16 | Median B1 | SUS | V-mean (V13 reversed) | Main problems seen |
|---|---|---|---|---|---|
| P1 |  |  |  |  |  |
| … |  |  |  |  |  |
| **Round mean** |  |  |  |  |  |

16 = the task scores in `tasks.md` (Task 13 counts as A and B).

## References

- Brooke, J. (1996). SUS: A "quick and dirty" usability scale. In P. W. Jordan, B. Thomas, B. A. Weerdmeester, & I. L. McClelland (Eds.), *Usability evaluation in industry* (pp. 189–194). Taylor & Francis.
- Sauro, J., & Dumas, J. S. (2009). Comparison of three one-question, post-task usability questionnaires. *Proceedings of the SIGCHI Conference on Human Factors in Computing Systems*, 1599–1608. https://doi.org/10.1145/1518701.1518946

*GenAI acknowledgement: drafted with Claude (Anthropic); reviewed and adapted by the team.*
