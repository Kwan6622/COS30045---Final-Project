# Google Form version of the usability test

`create_form.gs` builds the whole test (`../tasks.md` + `../questionnaires.md`, v5) as a Google Form in your own Google Drive. It also creates a linked response Sheet with an **Answer key** tab. You can't import a file into Google Forms, so a short Apps Script does the building.

## Run it (about 2 minutes)

1. Open https://script.google.com and click **New project**.
2. Delete the sample code, then paste all of `create_form.gs`.
3. At the top, set `SITE_URL` to the address participants should open (the deployed site, e.g. Mercury or GitHub Pages), with `?theme=light` at the end so everyone starts in light mode. A `localhost` address only works for a session on the team's own laptop.
4. Choose `createUsabilityForm` in the function menu and click **Run**.
5. Google asks for permission to manage your Forms and Sheets. Allow it; it is your own script.
6. Open **Execution log**. It prints three links:
   - **Send to participants**: the form link
   - **Edit the form**
   - **Responses sheet**: the answers plus the Answer key tab

Each run makes a **new** form. Delete old copies in Google Drive.

## What is in the form

| Section | Content | Same as |
|---|---|---|
| Start | Consent (choosing "do not want to take part" submits straight away), participant code | test-plan §7–8 |
| Part A | About you, A1–A7 + device | questionnaires A |
| Before you start | Site link, 3-minute free look, first impression | test-plan step 5 |
| Tasks 1–15 | One page per task: the answer (multiple choice + "Other"), difficulty 1–7, confidence 1–7, "what made it difficult" | tasks.md + questionnaires B |
| Part C | SUS as one grid (10 rows × 1–5) | questionnaires C |
| Part D | V1–V17 as one grid + D18–D21 | questionnaires D |
| Part E | 7 written debrief questions | questionnaires E (shortened) |

## Differences from the moderated session

- **Every question is required** (3/12/2026). Part A questions that ask about the participant have a "Prefer not to say" choice, and text boxes ask for "nothing" when there is nothing to add. Participants can still stop at any time by closing the form (unsubmitted answers are not saved), which keeps the right to withdraw from the explanatory statement.

- The tasks are **multiple choice**, so a remote participant can answer alone. Each has an "I could not find this" option or "Other". The moderated version keeps open answers and think-aloud. Report this as a method difference in Design Book §4.2.
- Time on task is not measured. If you need it, use the form's response timestamps per participant, or run the session over a video call.
- Task 15 (main message) is a written answer. Code it 0–5 with the list in `tasks.md`.
- The Answer key tab is only in the Sheet; participants never see it. The form is deliberately **not** a Google Forms quiz, because a quiz would show participants their score and the correct answers.

## Scoring in the Sheet

- **Task success:** compare each task column with the Answer key ("Other" answers are judged by the team: ✓ / partial / ✗).
- **SUS:** odd items score − 1, even items 5 − score, sum × 2.5. First replace "1 Strongly disagree" … "5 Strongly agree" with their numbers (Find and replace). Then use this formula for one row, changing `X`–`AG` to the ten SUS columns in your Sheet (Google names them "System Usability Scale (Brooke, 1996) [I think that …]"):
  `=2.5*((X2-1)+(5-Y2)+(Z2-1)+(5-AA2)+(AB2-1)+(5-AC2)+(AD2-1)+(5-AE2)+(AF2-1)+(5-AG2))`
- **V items:** reverse V13 (6 − answer) before taking the mean.

Put the results in `../results/round-N.md` using the summary table in `../questionnaires.md`.
