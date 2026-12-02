/**
 * sources.js — every source cited on the page, in APA 7 style.
 * Inline citations are written as <cite-ref data-ref="who">…</cite-ref> markers
 * in index.html; main.js turns them into "(WHO, 2026)" buttons with a tooltip,
 * and the References step lists everything below.
 *
 * Only sources that a team member has opened and checked belong here.
 * Checked on 24 Nov 2026 (quotes in Design Book notes).
 */
export const SOURCES = {
  // ---------- Data ----------
  bitre: {
    short: "BITRE, 2023a", group: "Data",
    apa: "Bureau of Infrastructure and Transport Research Economics. (2023a). <em>Hospitalised injury</em> [Data set]. Australian Government.",
    url: "https://www.bitre.gov.au/publications/ongoing/hospitalised-injury",
  },
  bitreDict: {
    // TODO(team): confirm the data dictionary's exact title and URL (v5 claims list: "check URL").
    short: "BITRE, 2023b", group: "Data",
    apa: "Bureau of Infrastructure and Transport Research Economics. (2023b). <em>Hospitalised injury: Data dictionary</em>. Australian Government.",
    url: "https://www.bitre.gov.au/publications/ongoing/hospitalised-injury",
  },
  abs: {
    short: "ABS, 2026", group: "Data",
    apa: "Australian Bureau of Statistics. (2026). <em>Regional population by age and sex, 2025</em> [Data set]. ABS.",
    url: "https://www.abs.gov.au/",
  },
  absGeo: {
    // The outlines on the site are the generalised copy at
    // github.com/rowanhogan/australian-states (derived from ABS ASGS 2011
    // states), as written in wireframe v4 page 09. TODO(team): open both links
    // before the final submission; swap to ASGS 2021 (Edition 3) only if that
    // file is downloaded and used.
    short: "ABS, 2011", group: "Data",
    apa: "Australian Bureau of Statistics. (2011). <em>Australian Statistical Geography Standard (ASGS): Volume 1 – Main structure and greater capital city statistical areas, July 2011</em> (Cat. no. 1270.0.55.001) [State and territory digital boundaries]. ABS. Generalised copy used: github.com/rowanhogan/australian-states.",
    url: "https://www.abs.gov.au/ausstats/abs@.nsf/mf/1270.0.55.001",
  },
  // ---------- Evidence for actions ----------
  // v5: checked by the team on 2/12 (Mantilla & Burtt pp. 8, 9, 14 + the Leaf & Preusser 1999 passage quoted by Cường; Burtt et al. p. 5)
  mantilla: {
    short: "Mantilla & Burtt, 2016", group: "Evidence for actions",
    apa: "Mantilla, J., &amp; Burtt, D. (2016). <em>Safe road design for older pedestrians</em> (Version 1.1). Victoria Walks.",
    url: "https://www.victoriawalks.org.au/Assets/Files/Final_SRDOP_V1.1_low_res.pdf",
  },
  burtt: {
    short: "Burtt et al., 2025", group: "Evidence for actions",
    apa: "Burtt, D., Eady, J., Glenn, E., Rossiter, B., &amp; Oulton, G. (2025). <em>Safer speeds on local streets: Evidence summary</em>. Victoria Walks.",
    url: "https://www.victoriawalks.org.au/Assets/Files/3.%20Vic%20Walks%20Safer%20Speed%20Evidence.pdf",
  },
  who: {
    short: "WHO, 2026", group: "Evidence for actions",
    apa: "World Health Organization. (2026, July 20). <em>Road traffic injuries</em> [Fact sheet].",
    url: "https://www.who.int/news-room/fact-sheets/detail/road-traffic-injuries",
  },
  hussain: {
    short: "Hussain et al., 2019", group: "Evidence for actions",
    apa: "Hussain, Q., Feng, H., Grzebieta, R., Brijs, T., &amp; Olivier, J. (2019). The relationship between impact speed and the probability of pedestrian fatality during a vehicle-pedestrian crash: A systematic review and meta-analysis. <em>Accident Analysis &amp; Prevention, 129</em>, 241–249.",
    url: "https://doi.org/10.1016/j.aap.2019.05.033",
  },
  nrss: {
    short: "NRSS, 2021", group: "Evidence for actions",
    apa: "Australian Government. (2021). <em>National Road Safety Strategy 2021–30</em>. Infrastructure and Transport Ministers.",
    url: "https://www.roadsafety.gov.au/nrss",
  },
  nswPassing: {
    short: "NSW Government, n.d.-a", group: "Evidence for actions",
    apa: "NSW Government. (n.d.-a). <em>Sharing the road with bicycle riders</em>. Retrieved November 24, 2026.",
    url: "https://www.nsw.gov.au/driving-boating-and-transport/roads-safety-and-rules/sharing-road-overtaking-and-merging/sharing-roads-bicycles",
  },
  nswBike: {
    short: "NSW Government, n.d.-b", group: "Evidence for actions",
    apa: "NSW Government. (n.d.-b). <em>Special road rules for bicycle riders</em>. Retrieved November 24, 2026.",
    url: "https://www.nsw.gov.au/driving-boating-and-transport/roads-safety-and-rules/bicycle-safety-and-rules/road-rules-for-bicycle-riders/special-road-rules-for-bicycle-riders",
  },
  vic65: {
    short: "Transport Victoria, n.d.", group: "Evidence for actions",
    apa: "Transport Victoria. (n.d.). <em>Pedestrians over 65</em>. Victoria State Government. Retrieved November 24, 2026.",
    url: "https://transport.vic.gov.au/road-and-active-transport/active-transport/pedestrians-and-walking/pedestrians-over-65",
  },
};
