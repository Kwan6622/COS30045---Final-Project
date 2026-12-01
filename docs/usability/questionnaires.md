# Questionnaires — "Outside the Car" usability test (v4)

Matches **wireframe v4** (`docs/wireframes/web_proto_v4/`): Start ("Every 28 minutes" + icons) → The problem (trend: counts | per 100,000 | change) → Pedestrians → Cyclists → Motorcyclists → Summary + roles, plus the separate References page.

Order in the session: **A** before the tasks → **B** after every task → **C** + **D** after the last task → **E** debrief interview.
Participant code: ______  Round: ☐ 1 ☐ 2  Device: ☐ laptop ☐ phone  Input: ☐ mouse ☐ keyboard only  Theme at start: light

---

## Part A — About you (before the tasks)

We ask these only to describe the group of participants. Skip any you prefer not to answer.

A1. Age group: ☐ 18–24 ☐ 25–39 ☐ 40–64 ☐ 65+

A2. How do you usually get around? (tick all that apply) ☐ walk ☐ bicycle / e-bike ☐ motorbike / scooter ☐ car (driver) ☐ car (passenger) ☐ public transport

A3. How often do you read charts or data stories (news graphics, dashboards, reports)?
☐ never ☐ a few times a year ☐ monthly ☐ weekly ☐ daily

A4. How confident are you reading charts such as line charts, bar charts and maps?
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

One row per task, numbered as in `tasks.md`. The *Part of the site* column helps group the results by chapter.

| Task | Part of the site | B1 | B2 | B3 notes |
|---|---|---|---|---|
|  | Start |  |  |  |
|  | The problem |  |  |  |
|  | The problem |  |  |  |
|  | Pedestrians |  |  |  |
|  | Pedestrians |  |  |  |
|  | Cyclists |  |  |  |
|  | Cyclists |  |  |  |
|  | Motorcyclists |  |  |  |
|  | Chapter map (multi-select) |  |  |  |
|  | Summary / roles |  |  |  |
|  | Navigation |  |  |  |
|  | Settings (dark / colour vision) |  |  |  |
|  | References |  |  |  |
|  | Overall message |  |  |  |

A low B1 with a high B2 means the task was hard but the chart was trusted. A high B2 with a wrong answer means the chart is **misleading**: treat that as a severity 3–4 problem. Pay special attention to the count vs per 100,000 tasks, where a confident wrong answer means the two numbers are not clear enough.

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
- Odd items (1, 3, 5, 7, 9): score − 1.
- Even items (2, 4, 6, 8, 10): 5 − score.
- Add the ten results and multiply by 2.5 → 0–100.
- 68 is the commonly used average. Report the mean and range per round, not a grade.

Item 1 ("use frequently") fits a one-off story site poorly. Keep it, so the score stays comparable, but mention this in the Design Book.

---

## Part D — About the visualisations and the story

1 = strongly disagree … 5 = strongly agree. Each statement is linked to what it checks and the wireframe page it comes from.

| # | Statement | 1 | 2 | 3 | 4 | 5 | Checks (wireframe page) |
|---|---|:-:|:-:|:-:|:-:|:-:|---|
| V1 | The icons at the start ("1 icon ≈ 1 hospitalisation per day") were easy to understand. | ☐ | ☐ | ☐ | ☐ | ☐ | Unit chart, hook (03) |
| V2 | I understood what each chart was showing without help. | ☐ | ☐ | ☐ | ☐ | ☐ | Encoding, titles, labels (all) |
| V3 | The sentence above each chart told me what to look for. | ☐ | ☐ | ☐ | ☐ | ☐ | Take-away lines (05–08) |
| V4 | Measures like "per 100,000 people" and "change since 2012" were clear to me. | ☐ | ☐ | ☐ | ☐ | ☐ | Data abstraction (04) |
| V5 | Seeing both the number of hospitalisations and the rate per 100,000 helped me judge whether things really got worse. | ☐ | ☐ | ☐ | ☐ | ☐ | Counts + per 100,000 rule (04, 08) |
| V6 | I could easily tell pedestrians, cyclists and motorcyclists apart. | ☐ | ☐ | ☐ | ☐ | ☐ | Colour + shape + icon (03, 04, 14) |
| V7 | Having one chapter for each road user made the story easy to follow. | ☐ | ☐ | ☐ | ☐ | ☐ | Chapter structure (01, 05) |
| V8 | I could always tell which part of the story I was in and how to move to the next part. | ☐ | ☐ | ☐ | ☐ | ☐ | Stepper, arrows (01, 02) |
| V9 | The chart that changed as I scrolled ("The problem") was easy to follow. | ☐ | ☐ | ☐ | ☐ | ☐ | Scrollytelling (04) |
| V10 | Choosing states on the map and comparing them in the line chart worked as I expected. | ☐ | ☐ | ☐ | ☐ | ☐ | Multi-select, detail (09, 10) |
| V11 | There was too much information on the page. | ☐ | ☐ | ☐ | ☐ | ☐ | Load (reverse item) |
| V12 | I trust the numbers on this website, and I could see where they came from. | ☐ | ☐ | ☐ | ☐ | ☐ | Credibility, sources (12) |
| V13 | The "Why might this be?" explanations were backed up, not guesses. | ☐ | ☐ | ☐ | ☐ | ☐ | Source rule (05, 12) |
| V14 | After using the site, I know at least one thing I could do to make roads safer for people walking, cycling or riding a motorbike. | ☐ | ☐ | ☐ | ☐ | ☐ | Call to action, roles (11) |
| V15 | The topic was presented in a respectful way. | ☐ | ☐ | ☐ | ☐ | ☐ | Tone (sensitive topic) |

Score V11 in reverse (6 − answer) before taking the mean.

D16. Which chart was **easiest** to understand? ______  Which was **hardest**? ______ (show the stepper as a prompt)

D17. Which road-user chapter told you the most? ☐ Pedestrians ☐ Cyclists ☐ Motorcyclists. Why? ____________________

D18. One thing you would **change**: ____________________________________________

---

## Part E — Debrief interview (5 minutes)

Use neutral words, allow silences, and use probes: "Anything else?", "Can you tell me more about that?", "What is your personal view on that?". Write down answers as close to word for word as you can, and read your notes back to the participant at the end if there is time.

E1. In your own words, what was the website about? *(If not already covered by the last task.)*
E2. The site opens with "Every 28 minutes…". What did that mean to you? Did you notice it was for 2019, before COVID?
E3. Was there anything that surprised you in the data?
E4. Motorcyclist hospitalisations went up 15.5 %, but only 3.6 % per 100,000 people. Did that difference make sense to you? *(Ask only if they reached the Problem section.)*
E5. Was there anything you did not believe, or wanted to check? Did you notice where the numbers came from (the References page)?
E6. Was there a moment you felt lost or unsure what to do next? *(Prompt with a screenshot of that part if needed.)*
E7. On the map, did you try selecting more than one state? What did you expect to happen? *(Note if they found the 4-state limit.)*
E8. Did you notice the chapter bar at the top and the arrows on the side? Did you use them? Why or why not?
E9. Were any words or terms unclear? *(e.g. "hospitalisations", "per 100,000", "change since 2012", "collided with", "no collision")*
E10. Did the motorcyclist chapter feel as complete as the other two? *(It has no month chart; checks whether readers miss it.)*
E11. Who do you think this website is for? Would you share it with anyone?
E12. If you could change one thing, what would it be?
E13. Anything else you would like to tell us?

*Do not ask about the participant's own crash experiences.*

---

## Summary table (fill in `results/round-N.md`)

| Participant | Tasks ✓ / N | Median B1 | SUS | V-mean (V11 reversed) | Main problems seen |
|---|---|---|---|---|---|
| P1 |  |  |  |  |  |
| … |  |  |  |  |  |
| **Round mean** |  |  |  |  |  |

N = the number of task scores in `tasks.md` (a task with parts A and B counts as two).

*GenAI acknowledgement: drafted with Claude (Anthropic); reviewed and adapted by the team.*
