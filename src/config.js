/* Everything you will want to edit lives in this file. */

export const FEST = {
  name: "Techfiesta",
  year: "’27",
  /* Start of day one, India time. The countdown reads this. */
  start: "2027-02-18T09:00:00+05:30",
  /* Midnight after the last day. */
  end: "2027-02-21T00:00:00+05:30",
  dates: "18 to 20 February 2027",
  /* Set to false once the dates are final. */
  tentative: true,
};

/* Leave name or phone as null until you have it.
   The site then shows "Number coming soon" in that place.
   Phone format: "+91 98765 43210" */
export const CONTACTS = {
  faculty: [
    { role: "Faculty coordinator", name: null, phone: null },
    { role: "Faculty coordinator", name: null, phone: null },
  ],
  executives: [
    { role: "President", name: "Arindam Gogoi", phone: "+91 69133 47776" },
    { role: "Vice President", name: "Jay Naik", phone: "+91 93744 88770" },
    { role: "Joint Secretary", name: "Jiya Patel", phone: "+91 97270 87653" },
    { role: "Joint Secretary", name: "Amishka Vijay", phone: "+91 89495 88788" },
  ],
  /* From shirpur.nmims.edu/contact-us, checked December 2026. */
  college: [
    { role: "Campus office", phone: "02563 295545" },
    { role: "Campus office, second line", phone: "02563 295546" },
    { role: "Hostel, 24 hours", phone: "+91 88067 59888" },
  ],
  collegeEmail: "shirpur@nmims.edu",
  festEmail: "ambiora2026@gmail.com",
};

export const PLACE = {
  lat: 21.2855,
  lon: 74.8464,
  maps: "https://www.google.com/maps/search/?api=1&query=NMIMS+Shirpur+Campus",
  directions: (from) =>
    `https://www.google.com/maps/dir/?api=1&destination=NMIMS+Shirpur+Campus${from ? `&origin=${encodeURIComponent(from)}` : ""}`,
};

/* The eight other NMIMS campuses, farthest first, in the order you drive past them.
   km and hours: OSRM road routes to the Shirpur gate, rounded.
   Trains: etrain.info timetables, buses: FlixBus and Rome2Rio, all checked December 2026. */
export const CAMPUSES = [
  { name: "Chandigarh", local: "चंदीगड", km: 1215, h: 14, ways: [
    ["Train", "Sachkhand Express 12716, every day", "Ambala Cantt 9:50 am to Jalgaon 5:00 am next day, then 104 km by road"],
    ["Train", "Karnataka Sampark Kranti 22686, twice a week", "Chandigarh 3:35 am to Manmad 3:05 am next day, then 136 km by road"],
  ] },
  { name: "Bengaluru", local: "बेंगळुरू", km: 1110, h: 13.5, ways: [
    ["Train", "Karnataka Express 12627, every day", "KSR Bengaluru 7:20 pm to Jalgaon 4:40 pm next day, then 104 km by road"],
    ["Flight", "Fly to Indore", "Then 215 km down NH-52, under 3 hours"],
  ] },
  { name: "Hyderabad", local: "हैदराबाद", km: 785, h: 9.5, ways: [
    ["Train", "Ajanta Express 17064, every day", "Kacheguda 6:30 pm to Manmad 8:30 am next day, then 136 km by road"],
    ["Flight", "Fly91 to Jalgaon", "Not every day, so check first. Then 112 km by road"],
  ] },
  { name: "Ahmedabad", local: "अहमदाबाद", km: 405, h: 5, ways: [
    ["Train", "Howrah Express 12833, every day", "Ahmedabad 12:25 am to Amalner 9:17 am, then 45 km by road"],
    ["Road", "Drive from Sanand", "About 5 hours without traffic"],
  ] },
  { name: "Mumbai", local: "मुंबई", km: 375, h: 4.5, ways: [
    ["Train", "Khandesh Express 19003, every day but Friday", "Dadar 12:05 am to Nardana 8:33 am, then 19.5 km by road"],
    ["Train", "CSMT Dhule Express 11011, every day", "CSMT 12 noon to Dhule 8:25 pm, then 49 km by road"],
    ["Bus", "FlixBus from Sion", "Stops at the campus gate, about 8½ hours"],
  ] },
  { name: "Navi Mumbai", local: "नवी मुंबई", km: 370, h: 4.5, ways: [
    ["Train", "CSMT Dhule Express 11011, every day", "Board at Thane 12:35 pm, reach Dhule 8:25 pm, then 49 km by road"],
    ["Bus", "FlixBus from Sion", "Stops at the campus gate, about 8½ hours"],
  ] },
  { name: "Indore", local: "इंदूर", km: 215, h: 2.75, ways: [
    ["Bus", "FlixBus from Rau Circle", "Stops at the campus gate, about 4¼ hours"],
    ["Road", "Straight down NH-52", "Through Sendhwa, under 3 hours by car"],
  ] },
  { name: "Dhule", local: "धुळे", km: 50, h: 0.7, ways: [
    ["Bus", "Any Dhule to Shirpur bus on NH-52", "The campus comes before Shirpur town, just after the Tapi bridge"],
    ["Road", "Up NH-52", "About 40 minutes by car"],
  ] },
];

/* Road distances measured to the campus gate with OSRM on OpenStreetMap data. */
export const TRANSPORT = [
  { kind: "Train", spot: "nardana", name: "Nardana", code: "NDN", km: 19.5, min: 18, note: "Nearest station, across the Tapi bridge", from: "Nardana railway station" },
  { kind: "Train", name: "Dhule", code: "DHI", km: 49, min: 41, note: "Up NH-52, across the Tapi bridge", from: "Dhule railway station" },
  { kind: "Train", name: "Jalgaon Junction", code: "JL", km: 104, min: 83, note: "Most long-distance trains stop here", from: "Jalgaon Junction railway station" },
  { kind: "Bus", name: "NMIMS College stop", km: 0.3, min: 1, note: "FlixBus stops in front of the campus road", from: "FlixBus Shirpur NMIMS College" },
  { kind: "Bus", spot: "town", name: "Shirpur town", km: 10, min: 13, note: "South on NH-52", from: "Shirpur bus stand, Maharashtra" },
  { kind: "Flight", name: "Jalgaon", code: "JLG", km: 112, min: 91, note: "Nearest airport, with few flights", from: "Jalgaon Airport" },
  { kind: "Flight", name: "Indore", code: "IDR", km: 215, min: 162, note: "Further, with many more flights", from: "Indore Airport" },
];

export const SOCIALS = [
  { label: "Instagram", href: "https://www.instagram.com/ambioratechfest" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/ambiora-techfest/" },
  { label: "X", href: "https://x.com/ambiora_tech" },
];
