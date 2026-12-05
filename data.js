// =====================================================================
//  SHEYENNE PRODUCTION : the only file to edit each month.
//  Amounts received in euros.
//  The YouTube channel stays anonymous on this site ("Faceless Channel").
//  Months: the site shows the month the money was EARNED = month received minus 1.
//  The site shows US dollars: revenueEUR x eurToUsd (ECB monthly average of the
//  month the money was RECEIVED, from https://api.frankfurter.app).
//  status: "live"  -> a building that grows with revenue (green light)
//          "build" -> a construction site with a hammer: progress = % done (number or null), eta = launch date text (or null) (orange light)
//          "idea"  -> a pile of wood: not started, or barely (grey light)
// =====================================================================
window.SP_DATA = {
  currency: "$",
  updated: "August 2026",  // month EARNED (money received in September 2026)
  eurToUsd: 1.1513,        // ECB average of the month RECEIVED, September 2026 (22 days, 1.1355 to 1.1652)

  // HQ page (the cabin on the mountain): goals, shown with live numbers when the site knows them
  goals: {
    subscribersTarget: 400000,      // current count comes from analytics.js (YouTube Studio)
    youtubeMonthlyTarget: 10000,    // compared with the channel's revenue
    saas: "in progress",            // "Launch my apps"
    netWorth: 56400,                // net worth today, in dollars (bank + crypto and NFTs)
    netWorthTarget: 1000000,
    netWorthBy: "2027-12-16",       // deadline
    later: "1M subscribers · $300k a month",
  },

  // lastActive = last day the project was worked on
  // started  = day (or month) the build started ; launched = day it went public (null = not yet / unknown)
  games: [
    // Earned Aug 2026, received Sept 2026
    { name: "Faceless Channel", kind: "YouTube channel", status: "live", revenueEUR: 14415.39, lastActive: "2026-11-30", started: "2024-05", launched: null,
      about: "A faceless YouTube channel. Its name stays secret for now.", url: null },
    // Earned Aug 2026, received Sept 2026
    { name: "Notion Blueprints", kind: "Notion templates", status: "live", revenueEUR: 440.36, lastActive: "2026-11-30", started: "2024-10", launched: null,
      about: "Notion templates sold online.", url: null },
    { name: "Shortyear", kind: "12-week goals app", status: "live", revenueEUR: 0, lastActive: "2026-11-30", started: "2026-09-09", launched: "2026-10-16",
      about: "An app to reach your goals in 12 weeks.", url: "https://shortyear.com", store: "https://play.google.com/store/apps/details?id=com.antidote.twelve" },

    // Unannounced projects: no name until their domain name is bought.
    // build: progress (%) and eta (launch date text) to be given by Sheyenne (null = "??")
    // Shown in BUILDING : the projects whose domain is bought (Oh My Art, Nalu World) + only 2 secret ones (decided by
    // Sheyenne on 4 December 2026, to match her tweet "6 projects started, 3 domains bought, 1 live").
    // The other projects she works on are not on the site.
    { id: "p1", status: "build", domain: null, progress: 85, eta: null, lastActive: "2026-12-02", started: "2026-11-15", },
    { id: "p2", status: "build", domain: null, progress: 15, eta: null, lastActive: "2026-12-02", started: "2026-08-25", },
    { name: "Oh My Art", kind: "Art history app", about: "The stories and secrets behind famous paintings.", url: "https://ohmyart.app",
      status: "build", domain: "ohmyart.app", progress: 85, eta: null, lastActive: "2026-12-02", started: "2026-11-16", },
    { name: "Nalu World", kind: "Travel map app", about: "Your travels on a 3D map of the world.", url: "https://naluworld.com",
      status: "build", domain: "naluworld.com", progress: 50, eta: null, lastActive: "2026-12-02", started: "2026-11-08", },

    // Not started (or barely)
    { id: "p13", status: "idea", domain: null, lastActive: "2026-10-15", started: "2026-10-14", },
    { id: "p14", status: "idea", domain: null, lastActive: null, started: null, next: true, }, // next: true = the "Coming next" card on the HQ page
  ],
};

// Convert euros to dollars (do not edit)
SP_DATA.games.forEach(g => {
  if (typeof g.revenueEUR === "number") g.revenue = Math.round(g.revenueEUR * SP_DATA.eurToUsd * 100) / 100;
});
