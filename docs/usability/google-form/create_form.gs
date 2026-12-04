/**
 * create_form.gs — builds the "Outside the Car" usability test (v5) as a Google Form,
 * with a linked response Sheet and an "Answer key" tab.
 *
 * Source of truth: docs/usability/tasks.md + questionnaires.md (web_proto_v1 deployed, wireframe v5).
 * If a task or answer changes there, change it here too and run the script again
 * (each run makes a NEW form; delete old ones in Google Drive).
 *
 * How to run: see README.md in this folder (script.google.com → paste → Run createUsabilityForm).
 *
 * GenAI acknowledgement: drafted with Claude (Anthropic); reviewed and adapted by the team.
 */

// Paste the address participants should open (e.g. the deployed site on Mercury or GitHub Pages).
const SITE_URL = 'https://cuongidol26.github.io/COS30045---Final-Project/web_proto_v1/?theme=light';
const FORM_TITLE = 'Outside the Car: usability test (v5)';

const SEQ = ['Very difficult', 'Very easy'];          // B1, 1-7 (Sauro & Dumas, 2009)
const CONF = ['Not at all confident', 'Completely confident'];   // B2, 1-7
const AGREE5 = ['1 Strongly disagree', '2', '3', '4', '5 Strongly agree'];

/**
 * Tasks in story order (tasks.md). Each question:
 *  type 'mc' (one answer, with "Other"), 'check' (tick all), 'text' (paragraph).
 *  correct = the expected choice, copied to the Answer key tab (not shown to participants).
 */
const TASKS = [
  { id: 1, part: 'Start', title: 'Size of the problem', qs: [
    { type: 'mc', text: 'In 2019, about how many people walking, cycling or riding a motorbike were admitted to hospital after a road crash on an average day?',
      choices: ['About 5', 'About 25', 'About 52', 'About 120'], correct: 'About 52' }] },
  { id: 2, part: 'The problem', title: 'Fastest growth', qs: [
    { type: 'mc', text: 'Between 2012 and 2019, which group of road users had the biggest rise in hospital admissions, and about how big was it?',
      choices: ['Pedestrians, about +2%', 'Cyclists, about +30%', 'Motorcyclists, about +15%', 'People in cars, about +17%'], correct: 'Cyclists, about +30%' }] },
  { id: 3, part: 'The problem', title: 'Allowing for population growth', qs: [
    { type: 'mc', text: 'Australia\'s population also grew. Once you allow for that, what happened to MOTORCYCLIST hospitalisations from 2012 to 2019?',
      choices: ['Rose a lot (about +15%)', 'Rose a little (about +4%)', 'Fell (about -9%)', 'I could not find this'], correct: 'Rose a little (about +4%)' },
    { type: 'mc', text: 'And PEDESTRIAN hospitalisations, once you allow for population growth?',
      choices: ['Rose (about +2%)', 'Stayed exactly the same', 'Fell (about -9%)', 'I could not find this'], correct: 'Fell (about -9%)' }] },
  { id: 4, part: 'Pedestrians', title: 'How badly hurt', qs: [
    { type: 'mc', text: 'If a pedestrian and a person in a car are both hurt in a crash, who usually stays in hospital longer, and by how much?',
      choices: ['The person in the car, about twice as long', 'About the same', 'The pedestrian, about twice as long', 'The pedestrian, about ten times as long'],
      correct: 'The pedestrian, about twice as long' }] },
  { id: 5, part: 'Pedestrians', title: 'Risk of dying', qs: [
    { type: 'mc', text: 'Among pedestrians, which age group is most likely to die within 30 days?',
      choices: ['17-25, about 1.5%', '40-64, about 1.8%', '65-74, about 3%', '75 and over, about 6%'],
      correct: '75 and over, about 6%' }] },
  { id: 6, part: 'Pedestrians', title: 'Where', qs: [
    { type: 'mc', text: 'Which state or territory has the highest rate of pedestrian hospitalisations FOR ITS POPULATION?',
      choices: ['New South Wales', 'Victoria', 'Northern Territory', 'Australian Capital Territory'], correct: 'Northern Territory' },
    { type: 'mc', text: 'Which one has the most pedestrian hospitalisations IN TOTAL?',
      choices: ['New South Wales', 'Victoria', 'Queensland', 'Northern Territory'], correct: 'New South Wales' }] },
  { id: 7, part: 'Pedestrians', title: 'Older pedestrians', qs: [
    { type: 'mc', text: 'Among pedestrians, which age group stays in hospital the longest, and about how many days?',
      choices: ['17-25, about 5 days', '40-64, about 9 days', '65-74, about 12 days', '75 and over, about 16 days'], correct: '75 and over, about 16 days' }] },
  { id: 8, part: 'Pedestrians', title: 'Comparing a state with Australia', qs: [
    { type: 'mc', text: 'Look at Victoria. From 2011 to 2021, was its pedestrian hospitalisation rate higher or lower than Australia\'s?',
      choices: ['Higher in every year', 'Lower in every year', 'About the same', 'Higher in some years, lower in others'], correct: 'Higher in every year' },
    { type: 'mc', text: 'Now try to add New South Wales to the comparison. What happened?',
      choices: ['Both states were shown together', 'New South Wales replaced Victoria', 'Nothing happened', 'I did not try'],
      correct: 'Both states were shown together' },
    { type: 'check', text: 'How did you try to add it? (tick all you tried)',
      choices: ['Clicked a state on the map', 'Clicked a bar in the ranking', 'Dragged over bars in the ranking', 'Used the keyboard (Space)'] }] },
  { id: 9, part: 'Cyclists', title: 'What they collided with', qs: [
    { type: 'mc', text: 'When cyclists end up in hospital, what were they most often in a crash with?',
      choices: ['A car, pick-up truck or van', 'Nothing: no collision, such as a fall', 'A truck or bus', 'Another cyclist'],
      correct: 'Nothing: no collision, such as a fall' }] },
  { id: 10, part: 'Cyclists and pedestrians', title: 'Time of year', qs: [
    { type: 'mc', text: 'In which month are CYCLISTS least often admitted to hospital?',
      choices: ['January', 'March', 'July', 'December'], correct: 'July' },
    { type: 'mc', text: 'In which month are PEDESTRIANS most often admitted to hospital?',
      choices: ['January', 'March', 'May', 'October'], correct: 'May' }] },
  { id: 11, part: 'Motorcyclists', title: 'Which riders', qs: [
    { type: 'mc', text: 'Which age group of motorcyclists has the most hospitalisations FOR ITS POPULATION SIZE?',
      choices: ['8-16', '17-25', '40-64', '75 and over'], correct: '17-25' }] },
  { id: 12, part: 'Navigation', title: 'Go back to a topic', qs: [
    { type: 'mc', text: 'Go to the Summary at the end, then go back to the part about cyclists. Did you get there?',
      choices: ['Yes, quickly', 'Yes, but it took a while', 'No'], correct: 'Yes, quickly' },
    { type: 'check', text: 'How did you go back? (tick all you used)',
      choices: ['The section names at the top', 'A "Revisit" button', 'The arrow buttons on the side', 'The arrow keys on the keyboard', 'I scrolled up'] }] },
  { id: 13, part: 'Settings', title: 'Reading preferences', qs: [
    { type: 'mc', text: 'It is late and the bright screen bothers your eyes. Make the website easier to read in the dark. Did you manage?',
      choices: ['Yes', 'No', 'I was not sure how'], correct: 'Yes' },
    { type: 'mc', text: 'A friend has red-green colour blindness. Check what the charts would look like to them. Which option did you choose?',
      choices: ['Deuteranopia or Protanopia (red-green)', 'Tritanopia (blue-yellow)', 'Achromatopsia (no colour)', 'I could not find it'],
      correct: 'Deuteranopia or Protanopia (red-green)' }] },
  { id: 14, part: 'Sources', title: 'Where the numbers come from', qs: [
    { type: 'mc', text: 'The website gives death rates only up to June 2020. Find out why. What is the reason?',
      choices: ['Nobody died after June 2020', 'No deaths were recorded from July 2020, so that period is treated as missing data',
        'The team removed COVID years on purpose', 'I could not find out'],
      correct: 'No deaths were recorded from July 2020, so that period is treated as missing data' }] },
  { id: 15, part: 'Overall', title: 'Main message', noRating: true, qs: [
    { type: 'text', text: 'Without looking back at the site: imagine telling a friend about this website. In one or two sentences, what is it trying to say? Does it suggest anything people should do?' }] },
];

const SUS = [
  'I think that I would like to use this system frequently.',
  'I found the system unnecessarily complex.',
  'I thought the system was easy to use.',
  'I think that I would need the support of a technical person to be able to use this system.',
  'I found the various functions in this system were well integrated.',
  'I thought there was too much inconsistency in this system.',
  'I would imagine that most people would learn to use this system very quickly.',
  'I found the system very cumbersome to use.',
  'I felt very confident using the system.',
  'I needed to learn a lot of things before I could get going with this system.',
];

const VIS = [
  'V1. The icons at the start ("1 icon = 1 hospitalisation per day") were easy to understand.',
  'V2. I understood what each chart was showing without help.',
  'V3. The sentence above each chart told me what to look for.',
  'V4. Measures like "per 100,000 people" and "change since 2012" were clear to me.',
  'V5. Seeing both the number of hospitalisations and the rate per 100,000 helped me judge whether things really got worse.',
  'V6. I could easily tell pedestrians, cyclists and motorcyclists apart.',
  'V7. Having one section for each road user made the story easy to follow.',
  'V8. I could always tell which part of the story I was in and how to move to the next part.',
  'V9. The chart that changed as I scrolled ("The problem") was easy to follow.',
  'V10. When I hovered over a year, the order of the road users in the pop-up matched the chart.',
  'V11. Choosing states on the map and comparing them in the line chart worked as I expected.',
  'V12. In the "collided with" bars, I could quickly see which part was the biggest.',
  'V13. There was too much information on the page.',
  'V14. I trust the numbers on this website, and I could see where they came from.',
  'V15. The "Why might this be?" explanations were backed up by sources, not guesses.',
  'V16. After using the site, I know at least one thing I could do to make roads safer for people walking, cycling or riding a motorbike.',
  'V17. The topic was presented in a respectful way.',
];

function createUsabilityForm() {
  const form = FormApp.create(FORM_TITLE);
  form.setDescription(
    'Thank you for helping us test "Outside the Car", a data story about people walking, cycling and riding ' +
    'motorbikes who were hospitalised after road crashes in Australia (2011-2021). We are testing the WEBSITE, not you. ' +
    'It takes about 30-40 minutes. The topic includes injuries and deaths from road crashes; you can stop at any time.\n\n' +
    'Team DataWerk, COS30045 Data Visualisation, Swinburne University of Technology (Vietnam).');
  form.setCollectEmail(false);
  form.setProgressBar(true);
  form.setAllowResponseEdits(false);
  form.setShowLinkToRespondAgain(false);
  form.setConfirmationMessage('Thank you! Your answers help us improve the website.');

  // ---- Consent ----
  const consent = form.addMultipleChoiceItem()
    .setTitle('Consent')
    .setHelpText('Taking part is voluntary. We do not collect your name or email. Answers are used only for our unit ' +
      'COS30045 (usability section of the Design Book) and are deleted at the end of the unit. You can stop at any time; ' +
      'unsubmitted answers are not saved.')
    .setRequired(true);
  consent.setChoices([
    consent.createChoice('I have read this and agree to take part', FormApp.PageNavigationType.CONTINUE),
    consent.createChoice('I do not want to take part', FormApp.PageNavigationType.SUBMIT),
  ]);
  form.addTextItem().setTitle('Participant code (given by the team, e.g. P3)').setRequired(true);

  // ---- Part A: about you ----
  form.addPageBreakItem().setTitle('Part A: About you')
    .setHelpText('Only used to describe the group of participants. Every question is required; choose "Prefer not to say" where you prefer not to answer.');
  mc(form, 'A1. Age group', ['18-24', '25-39', '40-64', '65+', 'Prefer not to say'], true);
  form.addCheckboxItem().setTitle('A2. How do you usually get around? (tick all that apply)')
    .setChoiceValues(['Walk', 'Bicycle / e-bike', 'Motorbike / scooter', 'Car (driver)', 'Car (passenger)', 'Public transport']).setRequired(true);
  mc(form, 'A3. How often do you read charts or data stories (news graphics, dashboards, reports)?',
    ['Never', 'A few times a year', 'Monthly', 'Weekly', 'Daily', 'Prefer not to say'], true);
  form.addScaleItem().setTitle('A4. How confident are you reading line charts, bar charts and maps?')
    .setBounds(1, 5).setLabels('Not at all', 'Very').setRequired(true);
  mc(form, 'A5. Do you know what "per 100,000 people" means?', ['Yes', 'Roughly', 'No', 'Prefer not to say'], true);
  mc(form, 'A6. Do you have any difficulty seeing colours (e.g. red-green colour blindness)?',
    ['Yes', 'No', 'Not sure', 'Prefer not to say'], true);
  mc(form, 'A7. Have you seen this website before?', ['Yes', 'No', 'Prefer not to say'], true);
  form.addMultipleChoiceItem().setTitle('Device you are using now')
    .setChoiceValues(['Laptop / desktop', 'Tablet', 'Phone']).setRequired(true);

  // ---- Before the tasks ----
  form.addPageBreakItem().setTitle('Before you start')
    .setHelpText('Open the website in a NEW TAB and keep this form open beside it:\n' + SITE_URL + '\n\n' +
      'First, look around the site for about 3 minutes as you normally would. Then come back and do the tasks one by one. ' +
      'Use the website to answer; there are no trick questions. If you cannot find an answer, choose "I could not find this" ' +
      'or "Other" and say what happened.');
  form.addParagraphTextItem().setTitle('First impression: what do you think the website is about? (one sentence)').setRequired(true);

  // ---- Tasks ----
  TASKS.forEach((t) => {
    form.addPageBreakItem().setTitle(`Task ${t.id} of ${TASKS.length}: ${t.title}`).setHelpText(`Part of the site: ${t.part}`);
    t.qs.forEach((q) => {
      if (q.type === 'mc') mc(form, q.text, q.choices, true, true);
      else if (q.type === 'check') form.addCheckboxItem().setTitle(q.text).setChoiceValues(q.choices).showOtherOption(true).setRequired(true);
      else form.addParagraphTextItem().setTitle(q.text).setRequired(true);
    });
    if (t.noRating) return;
    form.addScaleItem().setTitle(`Task ${t.id}: overall, how difficult or easy was this task?`)
      .setBounds(1, 7).setLabels(SEQ[0], SEQ[1]).setRequired(true);
    form.addScaleItem().setTitle(`Task ${t.id}: how confident are you that your answer is correct?`)
      .setBounds(1, 7).setLabels(CONF[0], CONF[1]).setRequired(true);
    form.addParagraphTextItem().setTitle(`Task ${t.id}: what, if anything, made it difficult? (write "nothing" if it was easy)`).setRequired(true);
  });

  // ---- Part C: SUS ----
  form.addPageBreakItem().setTitle('Part C: Using the website')
    .setHelpText('"System" means this website. Choose how much you agree with each statement.');
  form.addGridItem().setTitle('System Usability Scale (Brooke, 1996)')
    .setRows(SUS).setColumns(AGREE5).setRequired(true);

  // ---- Part D: visualisations and story ----
  form.addPageBreakItem().setTitle('Part D: The charts and the story');
  form.addGridItem().setTitle('How much do you agree?')
    .setRows(VIS).setColumns(AGREE5).setRequired(true);
  form.addTextItem().setTitle('D18. Which chart was the EASIEST to understand?').setRequired(true);
  form.addTextItem().setTitle('D19. Which chart was the HARDEST to understand?').setRequired(true);
  const d20 = form.addMultipleChoiceItem().setTitle('D20. Which road-user section told you the most?')
    .setChoiceValues(['Pedestrians', 'Cyclists', 'Motorcyclists']);
  d20.setRequired(true);
  form.addParagraphTextItem().setTitle('Why?').setRequired(true);
  form.addParagraphTextItem().setTitle('D21. One thing you would change:').setRequired(true);

  // ---- Part E: a few debrief questions (written version) ----
  form.addPageBreakItem().setTitle('Part E: A few last questions')
    .setHelpText('A short answer is fine. If you have nothing to add, write "nothing".');
  [
    'E1. Motorcyclist hospitalisations rose 15.5%, but only 3.6% per 100,000 people. Did that difference make sense to you?',
    'E2. The heading says "It is not getting safer". Did the charts convince you of that? Why or why not?',
    'E3. In the "collided with" charts, what do you think "Other or not recorded" means?',
    'E4. Was there a moment you felt lost or unsure what to do next?',
    'E5. Were any words unclear? (e.g. "per 100,000", "change since 2012", "collided with", "died within 30 days")',
    'E6. Who do you think this website is for? Would you share it with anyone?',
    'E7. Anything else you would like to tell us?',
  ].forEach((q) => form.addParagraphTextItem().setTitle(q).setRequired(true));

  // ---- Responses go to a Sheet, with an answer key tab for the team ----
  const ss = SpreadsheetApp.create(`${FORM_TITLE} (responses)`);
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
  const key = ss.insertSheet('Answer key');
  const rows = [['Task', 'Question', 'Expected answer']];
  TASKS.forEach((t) => t.qs.forEach((q) => rows.push([t.id, q.text, q.correct || '(coded by the team, see tasks.md)'])));
  rows.push(['', '', '']);
  rows.push(['SUS', 'Odd items: score - 1; even items: 5 - score; sum x 2.5 = 0-100 (68 = average)', '']);
  rows.push(['V13', 'Reverse-score (6 - answer) before taking the V mean', '']);
  key.getRange(1, 1, rows.length, 3).setValues(rows);
  key.getRange(1, 1, 1, 3).setFontWeight('bold');
  key.setColumnWidth(2, 560);
  key.setColumnWidth(3, 360);

  Logger.log('Send to participants: ' + form.getPublishedUrl());
  Logger.log('Edit the form:        ' + form.getEditUrl());
  Logger.log('Responses sheet:      ' + ss.getUrl());
}

/** One-answer question; with withOther the participant can write what happened instead. */
function mc(form, title, choices, required, withOther) {
  const item = form.addMultipleChoiceItem().setTitle(title).setChoiceValues(choices).setRequired(!!required);
  if (withOther) item.showOtherOption(true);
  return item;
}
