/**
 * data.js — loads the CSVs produced by the KNIME workflow and derives every
 * number used in the text, so prose and charts always come from the same data.
 *
 * v4 (after the teacher's feedback): motorcyclists are a third focus group;
 * the hook is "one hospitalisation every N minutes" in 2019 (the last year
 * before COVID); the bed pictogram and its "beds per day" fact are gone.
 * Length of stay = bed days ÷ hospitalisations, bed days INCLUDING patients
 * who died (team decision: 9.2 / 16.0 / 3.0 / 5.5 days).
 *
 * v5 (feedback 2-12): percentages and days to 1 decimal; counterparty shares
 * are recomputed from the counts (the CSV share was rounded twice); death
 * rates come from the KNIME export for Jan 2011–Jun 2020 only, because no
 * deaths are recorded from Jul 2020 to Dec 2021 (missing, not zero).
 *
 * GenAI acknowledgement: drafted with Claude (Anthropic), reviewed by the team.
 */
/* global d3 */
import { DATA, GEO, BASE_YEAR, END_YEAR, HOOK_YEAR, FOCUS } from "./constants.js";
import { fmt, fmt1, pct } from "./utils.js";

/** Load every CSV once. d3.autoType turns numeric strings into numbers. */
export async function loadData() {
  const entries = await Promise.all(
    Object.entries(DATA).map(async ([key, path]) => [key, await d3.csv(path, d3.autoType)]),
  );
  // Optional GeoJSON (chapter maps): a missing file is not an error
  const states = GEO.states ? await d3.json(GEO.states).catch(() => null) : null;
  const data = { ...Object.fromEntries(entries), states };
  // Shares from the counts, not the rounded CSV column (44.4% → 44.3%)
  const totals = d3.rollup(data.counterparty, (v) => d3.sum(v, (d) => d.hosp), (d) => d.group);
  data.counterparty.forEach((d) => { d.share = d.hosp / totals.get(d.group); });
  return data;
}

/** Lookup helpers shared by facts and charts. */
export const sev = (data, g) => data.severity.find((d) => d.group === g);
export const cpShare = (data, g, c) => data.counterparty.find((d) => d.group === g && d.cp === c).share;
export const ageRow = (data, g, a) => data.age.find((d) => d.group === g && d.age === a);
export const seasonIndex = (data, g, m) => data.season.find((d) => d.group === g && d.month === m).index;
export const yearRow = (data, g, y) => data.groupYear.find((d) => d.group === g && d.year === y);

/** Hospitalisations per day in the hook year, per focus group (for the icon chart). */
export function perDay(data) {
  return FOCUS.map((group) => {
    const hosp = yearRow(data, group, HOOK_YEAR).hosp;
    return { group, hosp, perDay: hosp / 365, n: Math.round(hosp / 365), every: (365 * 24 * 60) / hosp };
  });
}

/** Change from BASE_YEAR to END_YEAR, as a share (0.155 = +15.5%). */
export function change(data, g, key = "hosp") {
  return yearRow(data, g, END_YEAR)[key] / yearRow(data, g, BASE_YEAR)[key] - 1;
}
const signed = d3.format("+.1%");
/** A change with its sign (+29.9%, −8.9%): v5 number rule, 1 decimal for everyone. */
export const fmtChange = (v) => signed(v).replace("-", "−");
/** The same without the sign, after a verb ("rose 29.9%"). */
const plain = (v) => pct(Math.abs(v));

/** Every formatted number that appears in the text, keyed by data-fact name. */
export function computeFacts(data) {
  const ped = sev(data, "Pedestrian"), car = sev(data, "Car occupant"), cyc = sev(data, "Pedal cyclist"), moto = sev(data, "Motorcyclist");
  const old = ageRow(data, "Pedestrian", "75+");
  const young = ageRow(data, "Motorcyclist", "17-25");
  const days = perDay(data);
  const hookTotal = d3.sum(days, (d) => d.hosp);
  const minutes = (365 * 24 * 60) / hookTotal;
  const other = sev(data, "Other");
  const popA = yearRow(data, "Pedestrian", BASE_YEAR).pop, popB = yearRow(data, "Pedestrian", END_YEAR).pop;
  const ch = (g) => fmtChange(change(data, g));
  const chRate = (g) => fmtChange(change(data, g, "rate"));
  // Share of a group's hospitalisations (or bed days) in one age band
  const ageShare = (g, a, k) => ageRow(data, g, a)[k] / d3.sum(data.age.filter((d) => d.group === g), (d) => d[k]);
  const cyc19 = yearRow(data, "Pedal cyclist", 2019).hosp, cyc20 = yearRow(data, "Pedal cyclist", 2020).hosp;
  const n = (g) => days.find((d) => d.group === g);
  const motoAusRate = (() => {
    const rows = data.stateYear.filter((d) => d.road_user === "Motorcyclist");
    return (d3.sum(rows, (d) => d.hosp) / d3.sum(rows, (d) => d.total)) * 1e5;
  })();

  return {
    // Start
    hookYear: `${HOOK_YEAR}`,
    hookMinutes: `${Math.round(minutes)}`,
    hookExact: fmt1(minutes),
    hookTotal: fmt(hookTotal),
    hookIcons: fmt(d3.sum(days, (d) => d.n)),
    hookPerDay: fmt1(hookTotal / 365),
    hookTarget: `${Math.round(minutes / 0.7)}`,   // a 30% cut (NRSS target) = one every 40 minutes
    // The problem
    pedChange: ch("Pedestrian"), cycChange: ch("Pedal cyclist"), motoChange: ch("Motorcyclist"), carChange: ch("Car occupant"),
    pedRateChange: chRate("Pedestrian"), cycRateChange: chRate("Pedal cyclist"), motoRateChange: chRate("Motorcyclist"), carRateChange: chRate("Car occupant"),
    popGrowth: plain(popB / popA - 1),
    cycChangeN: plain(change(data, "Pedal cyclist")), cycRateChangeN: plain(change(data, "Pedal cyclist", "rate")),
    pedRateChangeN: plain(change(data, "Pedestrian", "rate")),
    otherShare: pct(other ? other.share_hosp : 0),
    // Pedestrians
    pedLos: fmt1(ped.los), carLos: fmt1(car.los),
    pedBedShare: pct(ped.share_bed), pedHospShare: pct(ped.share_hosp),
    ped2019: fmt(n("Pedestrian").hosp),
    oldLos: fmt1(old.los), oldDied: `1 in ${Math.round(1 / old.died_rate)}`, oldDiedPct: pct(old.died_rate),
    oldRate: fmt1(old.rate), oldShareHosp: pct(ageShare("Pedestrian", "75+", "hosp")), oldShareBed: pct(ageShare("Pedestrian", "75+", "bed")),
    youngPedLos: fmt1(ageRow(data, "Pedestrian", "17-25").los),
    pedDied: pct(ped.died_rate), carDied: pct(car.died_rate),
    pedCar: pct(cpShare(data, "Pedestrian", "Car, pick-up truck or van")),
    pedMay: fmtChange(seasonIndex(data, "Pedestrian", 5) - 1), pedJune: fmtChange(seasonIndex(data, "Pedestrian", 6) - 1),
    // Cyclists
    cycLos: fmt1(cyc.los),
    cycFall: pct(cpShare(data, "Pedal cyclist", "No collision (e.g. fall)")),
    cycCar: pct(cpShare(data, "Pedal cyclist", "Car, pick-up truck or van")),
    cycMarch: fmtChange(seasonIndex(data, "Pedal cyclist", 3) - 1), cycJuly: fmtChange(seasonIndex(data, "Pedal cyclist", 7) - 1),
    cycOther: pct(cpShare(data, "Pedal cyclist", "Other")),
    cyc2019: fmt(cyc19), cyc2020: fmt(cyc20), cycCovid: plain(cyc20 / cyc19 - 1),
    // Motorcyclists
    moto2019: fmt(n("Motorcyclist").hosp), motoPerDay: fmt(n("Motorcyclist").n),
    motoShare: pct(moto.share_hosp), motoLos: fmt1(moto.los),
    motoYoung: fmt1(young.rate), motoYoungX: `${(young.rate / motoAusRate).toFixed(1)}`,
    motoFall: pct(cpShare(data, "Motorcyclist", "No collision (e.g. fall)")),
    motoCar: pct(cpShare(data, "Motorcyclist", "Car, pick-up truck or van")),
  };
}
