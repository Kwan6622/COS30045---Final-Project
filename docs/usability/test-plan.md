# Usability test plan — "Outside the Car" (Design Book §4.2)

Based on COS30045 W9 *Validation* (Munzner, 2014, ch. 4; Hartson & Pyla, 2018, Part V; Baxter et al., 2015, ch. 3).
The test kit has four files:

| File | Used for |
|---|---|
| `test-plan.md` (this file) | Goals, method, participants, materials, procedure, ethics, consent, what we record |
| [`tasks.md`](tasks.md) | 15 tasks in the user's words, with completion criteria and expected answers |
| [`questionnaires.md`](questionnaires.md) | Pre-test (background), after each task (difficulty), post-test (SUS + visualisation questions), debrief interview |
| [`heuristic-checklist.md`](heuristic-checklist.md) | Team inspection with the Zuk & Carpendale (2006) heuristics, done **before** testing with users |

## 1. What we want to find out

Matched to Munzner's (2014) nested levels, so each finding tells us which level to fix:

| Level | Question | Evidence |
|---|---|---|
| Domain / task | Do readers take away our message (people walking or cycling are hurt badly, cyclist admissions are rising, older pedestrians are hurt worst) and an action? | Task 15 (main message), debrief Q1–Q3 |
| Data / task abstraction | Do the measures make sense to a general reader (change since 2012, per 100,000 people, days in hospital, died within 30 days)? | Tasks 3, 5, 6, 9, 12; post-test V3 |
| Encoding / interaction | Can they read each chart correctly and find the controls without being told how? | Tasks 1–14: success, time, errors, difficulty rating |
| Accessibility | Can they use the site by keyboard, in dark mode, and with the colour-vision preview? | Tasks 13–14, keyboard-only session, heuristic checklist |

Success targets (for discussion in §4.2, not pass/fail): ≥ 80 % task success, median difficulty rating ≥ 5 of 7, SUS ≥ 68 (the usual "above average" line).

## 2. Method

- **Before users:** a quick team inspection with the heuristic checklist: two team members, about 15 minutes, using the "Quick run" in `heuristic-checklist.md` (a cheap way to find problems without using participants' time). Fix anything rated 3–4 before the first participant.
- **With users:** moderated, task-based test with **think-aloud**: the participant says what they are looking at and thinking while they do each task. One rating after each task, then questionnaires and a short interview.
- **Two rounds:** round 1 with the current prototype, fix the problems, then round 2 with the revised site. Record both in `results/round-1.md` and `results/round-2.md` and keep before/after screenshots for the iteration section of the Design Book.
- **Setting:** in person or on a video call with screen sharing; laptop, Chrome or Edge, full-screen window. Run **one session on a phone** each round (responsive layout) and **one keyboard-only session** each round.

## 3. Participants

- **Number:** 5 per round. Five users usually reveal most of the serious problems; it is enough for a student project.
- **Who:** adults (18+) from the target audience, the **general public**: people who walk, cycle or drive, not data-visualisation experts. Aim for a mix of:
  - at least one person who cycles regularly
  - at least one person aged 50+ (the story talks about older pedestrians)
  - at least one person who is not a university student
  - ideally one person with colour-vision deficiency or who uses the keyboard to navigate
- **Not:** team members, or anyone who has seen the site before (round 2 uses new people where possible).
- **Recruitment:** friends, family, classmates from other units; voluntary, no payment.
- **Sensitive topic:** the site is about people hurt in road crashes. Tell people this in the invitation so anyone who has been in a crash or lost someone can decline (see §6).

## 4. Materials

- Laptop with the site running (the deployed site **https://cuongidol26.github.io/COS30045---Final-Project/web_proto_v1/?theme=light**, or locally `python -m http.server 8001 --directory web_proto_v1` and http://localhost:8001/?theme=light). **Clear the saved settings first** (DevTools → Application → Local storage → delete `theme` and `cvd`). The site follows the computer's light / dark setting when nothing is saved, so without `?theme=light` a laptop in dark mode would start the site dark and Task 13A would not work.
- Phone (for the phone session), with the site on the same network or deployed.
- Printed or on-screen: explanatory statement (§7), consent form (§8), task cards (one task per card, from `tasks.md`), questionnaires.
- Recording sheet (§9), stopwatch, optional screen/audio recording **only if** the participant agrees on the consent form.

## 5. Procedure (about 35–40 minutes)

| Step | Time | What the moderator does |
|---|---|---|
| 1. Greet | 2 min | Thank them; explain we are testing **the website, not them**. |
| 2. Consent | 3 min | Give the explanatory statement to keep; consent form to sign; ask about recording. |
| 3. Briefing | 2 min | Read the script below. |
| 4. Background questions | 2 min | `questionnaires.md` Part A. |
| 5. Free look | 3 min | "Please look at the site for up to three minutes as you normally would, and think aloud." Note where they go and what they say. Do not answer questions. |
| 6. Tasks | 15–20 min | Hand over **one task card at a time**. Start the timer when they finish reading. Stop when they give an answer or say they would give up. After each task: difficulty rating (Part B). |
| 7. Post-test questionnaire | 5 min | Part C (SUS) and Part D (visualisation questions). |
| 8. Debrief interview | 5 min | Part E; use probes ("Anything else?", "Can you go over that again?"); allow silences. |
| 9. Thank you | 1 min | Answer questions about the project; remind them how to withdraw their data. |

**Briefing script (read out):**
> "This website tells a story about people who were hurt on Australian roads while walking or cycling. We want to see how easy it is to use and understand. I'll give you some tasks one at a time. Please think aloud: say what you're looking at, what you expect, and anything confusing. There are no wrong answers; if something is hard, that is a problem with the website and it helps us. I can't help you during the tasks, but you can stop or skip a task whenever you like."

**Moderator rules (from the lecture):**
- Neutral words and body language; do not nod at right answers.
- Do not explain the interface or use its terms ("stepper", "chip", "tooltip", "scrollytelling").
- If they are silent for a while: "What are you thinking now?"
- If they are stuck for more than about 2 minutes, or upset: offer to move on.
- Write down what they **do** as well as what they **say**; ask about anything surprising in the debrief.

## 6. Ethics and privacy

| Risk | What we do |
|---|---|
| **Psychological:** the topic (injury, death in hospital, older relatives) could upset someone who has been in a crash or lost someone | Warn in the invitation and the explanatory statement; no task asks about their own experiences; watch for distress and offer to stop; the debrief does not ask about personal crashes. |
| **Feeling tested or judged** | Say the website is being tested, not them; do not show anyone else's results. |
| **Privacy** | Participant codes (P1–P5, round 2: P6–P10) instead of names; consent forms kept separately from results; no names, emails or faces in the repo or Design Book; recordings (if any) only seen by the team named on the form and deleted after marking. |
| **Physical, social, economic, legal** | Low: a short session at a normal desk; no cost to the participant; no data on illegal behaviour is collected. |
| **Pressure to take part** | Voluntary; free to withdraw at any time, during or after the session, without giving a reason. |

Check with the tutor whether this classroom usability test is covered by the unit's ethics arrangements before running it.

## 7. Explanatory statement (participant keeps this)

> **Usability test of "Outside the Car", a data-visualisation website**
> COS30045 Data Visualisation, Swinburne University of Technology. Team DataWerk.
>
> **Purpose.** We are testing whether our website about people hospitalised after road crashes in Australia (2011–2021) is easy to use and understand. We are testing the website, not you.
>
> **What you will do.** Look at the website, complete about 15 short tasks while saying what you think, rate how hard each task was, answer two short questionnaires, and talk with us for a few minutes about the site. It takes **about 40 minutes**.
>
> **Topic warning.** The website shows statistics about injuries and deaths after road crashes. If this topic may upset you, please feel free to decline. You will not be asked about your own experiences.
>
> **What we record.** Your answers, how long tasks take, and our notes. With your permission only, a screen and audio recording. Your name is never stored with your results; you get a code such as P3. Results are used only for our assignment (the Design Book) and are deleted at the end of the unit.
>
> **Your rights.** Taking part is voluntary. You can stop at any time, skip any task or question, and ask us to delete your data afterwards, without giving a reason.
>
> **Questions.** Contact the team: ____________________ (team member name and student email).

## 8. Consent form (team keeps this)

> I have read the explanatory statement and had the chance to ask questions.
> I understand that taking part is voluntary and that I can stop at any time and ask for my data to be deleted.
>
> ☐ I agree to take part in the usability test.
> ☐ I agree to my **screen** being recorded. (optional)
> ☐ I agree to my **voice** being recorded. (optional)
> ☐ I agree that **anonymous quotes** from my comments may appear in the team's report. (optional)
>
> Name: ____________________  Signature: ____________________  Date: ________
> Participant code (team use): ______

## 9. What we record (recording sheet, one per participant)

| Task | Success (✓ / partial / ✗ / skipped) | Time (s) | Errors / wrong paths | Difficulty 1–7 | Confidence 1–7 | Notes and quotes |
|---|---|---|---|---|---|---|
| 1 |  |  |  |  |  |  |
| … |  |  |  |  |  |  |

Also record: device, browser, screen size, whether they used the mouse, arrow keys, side buttons or chapter bar to move around, free-look path, SUS score, and the main problems you saw.

**Severity of each problem found** (Nielsen, 1994): 0 not a problem · 1 cosmetic · 2 minor · 3 major (fix before round 2) · 4 catastrophe (fix now). Put every problem in `findings.md` as: problem → evidence (participants, tasks) → severity → change made → before/after screenshot → link to the PR.

## References

- Baxter, K., Courage, C., & Caine, K. (2015). *Understanding your users: A practical guide to user research methods* (2nd ed.). Morgan Kaufmann.
- Brooke, J. (1996). SUS: A "quick and dirty" usability scale. In P. W. Jordan, B. Thomas, B. A. Weerdmeester, & I. L. McClelland (Eds.), *Usability evaluation in industry* (pp. 189–194). Taylor & Francis.
- Hartson, R., & Pyla, P. S. (2018). *The UX book: Agile UX design for a quality user experience* (2nd ed.). Morgan Kaufmann.
- Munzner, T. (2014). *Visualization analysis and design*. CRC Press.
- Nielsen, J. (1994). *Usability engineering*. Morgan Kaufmann.
- Sauro, J., & Dumas, J. S. (2009). Comparison of three one-question, post-task usability questionnaires. In *Proceedings of the SIGCHI Conference on Human Factors in Computing Systems* (pp. 1599–1608). ACM.
- Zuk, T., Schlesier, L., Neumann, P., Hancock, M. S., & Carpendale, S. (2006). Heuristics for information visualization evaluation. In *Proceedings of the 2006 AVI Workshop on BEyond Time and Errors (BELIV '06)* (pp. 1–6). ACM.

*GenAI acknowledgement: drafted with Claude (Anthropic); reviewed and adapted by the team. Check the references before submission.*
