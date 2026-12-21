import "./style.css";
import { FEST, CONTACTS, PLACE, TRANSPORT, CAMPUSES, SOCIALS } from "./config.js";
import routes from "./routes.json";
import local from "./local.json";

const $ = (s, el = document) => el.querySelector(s);
const el = (tag, attrs = {}, ...kids) => { const n = document.createElement(tag); for (const k in attrs) attrs[k] != null && n.setAttribute(k, attrs[k]); n.append(...kids.filter((k) => k != null)); return n; };
const NS = "http://www.w3.org/2000/svg";
const svg = (tag, attrs = {}, text) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (text != null) n.textContent = text; return n; };
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ── countdown ─────────────────────────────── */
const IST = 5.5 * 36e5, START = Date.parse(FEST.start), END = Date.parse(FEST.end);
const two = (n) => String(n).padStart(2, "0");
function countdown() {
  const now = Date.now(), s = Math.max(0, Math.ceil((START - now) / 1000));
  if (now >= END) return { head: "That was it", big: "", small: "", say: "Techfiesta is over for this year" };
  if (!s) return { head: "On right now", big: "NOW", small: "", say: "Techfiesta is on" };
  const d = Math.floor(s / 86400), t = `${two(Math.floor(s / 3600) % 24)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`;
  return { head: "Coming soon", big: d ? String(d) : "", unit: d === 1 ? "DAY" : "DAYS", small: t, say: `${d} days ${t}` };
}
/* The name climbs a little every day through the last 120 days */
const risen = () => Math.min(1, Math.max(0.3, 1 - (START - Date.now()) / 864e5 / 120));
$("#dates").textContent = FEST.dates + (FEST.tentative ? " (tentative)" : "");

$("#ics").onclick = () => {
  const d = (s) => new Date(Date.parse(s) + IST).toISOString().slice(0, 10).replace(/-/g, "");
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Techfiesta//EN", "BEGIN:VEVENT", "UID:techfiesta-2027", `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`, `DTSTART;VALUE=DATE:${d(FEST.start)}`, `DTEND;VALUE=DATE:${d(FEST.end)}`, `SUMMARY:${FEST.name} ${FEST.year}${FEST.tentative ? " (tentative dates)" : ""}`, "LOCATION:NMIMS Shirpur Campus\\, Shirpur\\, Maharashtra 425405", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const u = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); el("a", { href: u, download: "techfiesta.ics" }).click(); setTimeout(() => URL.revokeObjectURL(u), 2000);
};

/* ── state shared by the stones, board and map ─ */
let here = routes.cities.find((c) => c.n === "Mumbai");
let road = null;

/* ── campus cards, one per sign on the road ── */
const LAST = CAMPUSES.length + 2, drive = $(".drive"), body = document.body;
drive.style.setProperty("--steps", LAST);
const inWords = (h) => { const m = Math.round(h * 60); return m < 60 ? `${m} minutes` : `${Math.floor(h)}${{ 0.25: "¼", 0.5: "½", 0.75: "¾" }[h % 1] || ""} hours`; };
const toStep = (k) => scrollTo({ top: drive.offsetTop + (drive.offsetHeight - innerHeight) * k / LAST, behavior: still ? "auto" : "smooth" });
$("#picks").append(...CAMPUSES.map((c, i) => { const b = el("button", { type: "button" }, el("span", {}, c.name), el("span", {}, `${c.km.toLocaleString("en-IN")} km`)); b.onclick = () => toStep(i + 2); return el("li", {}, b); }));
$("#cards").append(...CAMPUSES.map((c, i) => {
  const back = el("button", { class: "back", type: "button" }, "All campuses"); back.onclick = () => toStep(1);
  return el("section", { class: "card", "data-step": i + 2, "aria-label": `From NMIMS ${c.name}` },
    el("h2", {}, `From ${c.name}`), el("p", {}, `${c.km.toLocaleString("en-IN")} km by road, about ${inWords(c.h)} by car`),
    el("ul", { class: "ways" }, ...c.ways.map(([k, a, b]) => el("li", {}, el("span", { class: "kind" }, k), el("b", {}, a), el("span", {}, b)))),
    el("div", { class: "card-foot" }, el("a", { href: PLACE.directions(`NMIMS ${c.name}`), target: "_blank", rel: "noreferrer" }, "Open directions"), back));
}));
$("#finale-dates").textContent = $("#dates").textContent;
const stepped = [...document.querySelectorAll("[data-step]")];
let goal = 0, at = 0;
function hud() {
  body.classList.toggle("driving", at > 0.4);
  for (const n of stepped) { const k = +n.dataset.step; n.classList.toggle("on", k === LAST ? at > LAST - 0.45 : Math.abs(at - k) < 0.42 && Math.abs(goal - at) < 0.8); }
}
function onScroll() { goal = Math.min(1, Math.max(0, (scrollY - drive.offsetTop) / (drive.offsetHeight - innerHeight))) * LAST; wake(); }

/* ── the scene: it draws when the clock ticks or something moves ── */
let last = "";
function second() {
  const c = countdown(); if (c.say === last) return; last = c.say;
  $("#head").textContent = c.head; $("#clock").textContent = c.say;
  road?.clock(c); if (!document.hidden && at < 1.2) road?.render();
}
second(); setInterval(second, 250);

/* Hold to peek: every beat covers half of what is left, so it never quite arrives */
let held = 0, lift = 0, intro = still ? 1 : 0, px = 0, py = 0, tx = 0, ty = 0, loop = 0, before = 0;
const note = $("#peek-note"), peek = $("#peek"), BEAT = 1.1;
const HINT = note.textContent;
const LINES = ["Halfway up", "Then half of what is left", "Then half of that", "There is always another half", "That is the paradox. The rest comes in February"];
function frame(t) {
  const gap = Math.min(0.3, (t - before) / 1000 || 0.016), dt = Math.min(0.05, gap); before = t;
  intro = Math.min(1, intro + dt / 2.6);
  if (held) lift = 1 - (1 - lift) * 0.5 ** (dt / BEAT); else lift = still ? 0 : Math.max(0, lift - (lift * 1.6 + 0.02) * dt);
  px += (tx - px) * 0.08; py += (ty - py) * 0.08;
  if (held) note.textContent = LINES[Math.min(LINES.length - 1, Math.floor((t - held) / 1000 / BEAT))];
  at = still || Math.abs(goal - at) < 0.001 ? goal : at + (goal - at) * (1 - 0.0008 ** gap); hud();
  road?.set({ at, rise: risen(), lift: Math.max(lift, at / LAST), intro: 1 - (1 - intro) ** 3, px, py }); road?.render();
  loop = at !== goal || held || lift > 0 || intro < 1 || Math.abs(tx - px) + Math.abs(ty - py) > 0.004 ? requestAnimationFrame(frame) : 0;
}
const wake = () => { if (!loop) { before = performance.now(); loop = requestAnimationFrame(frame); } };
const press = () => { if (held) return; held = performance.now(); document.body.classList.add("peeking"); wake(); };
const release = () => { if (!held) return; held = 0; document.body.classList.remove("peeking"); setTimeout(() => held || (note.textContent = HINT), 1800); };
peek.onpointerdown = (e) => { if (e.button) return; peek.setPointerCapture(e.pointerId); press(); };
peek.onpointerup = peek.onpointercancel = peek.onblur = release;
peek.oncontextmenu = (e) => e.preventDefault();
peek.onkeydown = (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); press(); } };
peek.onkeyup = release;
addEventListener("resize", () => { road?.resize(); onScroll(); });
addEventListener("scroll", onScroll, { passive: true });
if (!still && matchMedia("(hover: hover)").matches) $(".stage").addEventListener("pointermove", (e) => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; wake(); });

Promise.all([document.fonts.load("700 60px Mukta", "शिरपूर"), document.fonts.load("800 60px 'Overpass Variable'", "TECHFIESTA 0"), import("./road.js")])
  .then(([, , m]) => {
    road = m.createRoad($("#road"), { day: FEST.dates.split(" ")[0], month: new Date(START + IST).toLocaleDateString("en-IN", { month: "long", timeZone: "UTC" }), signs: CAMPUSES });
    if (import.meta.env.DEV) window.__road = road;
    road.clock(countdown()); road.set({ at, rise: risen(), lift: at / LAST, intro, px, py }); road.render(); document.body.classList.add("lit"); wake();
  })
  .catch((e) => { document.body.classList.add("flat"); console.error("3D road unavailable, the page still works without it", e); });

/* ── campus ────────────────────────────────── */
$("#open-maps").href = PLACE.maps;
$("#copy").onclick = async (e) => {
  const t = $(".gantry address").innerText.replace(/\n/g, ", ");
  try { await navigator.clipboard.writeText(`NMIMS Shirpur, ${t}`); e.target.textContent = "Copied"; } catch { e.target.textContent = "Press and hold the address"; }
  setTimeout(() => (e.target.textContent = "Copy address"), 1800);
};

/* ── distance board and map ────────────────── */
const { proj, campus, cities } = routes, map = $("#india"), list = $("#cities"), input = $("#city");
const my = (la) => Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360)) * 180 / Math.PI;
const toXY = (lon, lat) => [(lon - proj.x0) * proj.s, (proj.y0 - my(lat)) * proj.s];
const toLL = (x, y) => [x / proj.s + proj.x0, (Math.atan(Math.exp((proj.y0 - y / proj.s) * Math.PI / 180)) * 360 / Math.PI) - 90];
const crow = (a, b) => { const R = Math.PI / 180, h = Math.sin((b.lat - a.lat) * R / 2) ** 2 + Math.cos(a.lat * R) * Math.cos(b.lat * R) * Math.sin((b.lon - a.lon) * R / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
const hours = (h) => h < 1 ? `${Math.round(h * 60 / 5) * 5} minutes` : `${Number.isInteger(Math.round(h * 2) / 2) ? Math.round(h) : `${Math.floor(Math.round(h * 2) / 2)}½`} hours`;
const ALIAS = { Bengaluru: "bangalore", "Chhatrapati Sambhajinagar": "aurangabad", Mysuru: "mysore", Panaji: "goa", Vadodara: "baroda", Hubballi: "hubli", Visakhapatnam: "vizag", Kochi: "cochin", Delhi: "new delhi ncr noida gurgaon", Mumbai: "bombay", Pune: "poona" };
const MAJOR = { Mumbai: "end -10 6", Indore: "end -12 -4", Bengaluru: "start 8 26", Hyderabad: "start 12 6", Chandigarh: "start 12 6", Delhi: "start 12 6", Kolkata: "end 0 -14" };
const MID = { Ahmedabad: "end -10 -4", Nagpur: "start 10 -8", Pune: "end -12 8", Jaipur: "end -10 4", Chennai: "start 10 6", Lucknow: "start 12 8", Kochi: "start 12 6", Amritsar: "start 12 4", Bhopal: "start 10 -8", Surat: "end -10 6", Patna: "start 0 -14" };

map.setAttribute("viewBox", "60 40 760 985"); map.setAttribute("preserveAspectRatio", "xMidYMid meet");
map.append(svg("rect", { x: 0, y: 0, width: 840, height: 1040, fill: "transparent" }));
for (const c of cities) map.append(svg("path", { class: "r", d: c.d }));
const pick = svg("path", { class: "pick" }), pin = svg("g"); map.append(pick);
for (const c of cities) {
  const spot = (MAJOR[c.n] || MID[c.n] || (c.x > 700 ? "end -10 6" : "start 10 -8")).split(" ");
  const g = svg("g", { class: `city${MAJOR[c.n] ? "" : MID[c.n] ? " mid" : " minor"}`, transform: `translate(${c.x} ${c.y})` });
  g.append(svg("circle", { r: 16, fill: "transparent" }), svg("circle", { class: "dot", r: 4.5 }), svg("text", { "text-anchor": spot[0], x: spot[1], y: spot[2] }, c.n));
  g.addEventListener("click", (e) => { e.stopPropagation(); choose(c); }); c.g = g; map.append(g);
}
const hub = svg("g", { class: "hub", transform: `translate(${campus.x} ${campus.y})` });
hub.append(svg("path", { d: "M-11 10V-5a11 11 0 0 1 22 0v15z", fill: "#f6f6f1" }), svg("path", { d: "M-11-3v-2a11 11 0 0 1 22 0v2z", fill: "#ffc20e" }), svg("text", { x: 20, y: -10 }, "Shirpur"));
map.append(pin, hub);
map.addEventListener("click", (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(map.getScreenCTM().inverse()); const [lon, lat] = toLL(p.x, p.y); guess(lat, lon, "Your pin"); });

/* No routing service is called for pins: straight line × how much the nearest known road bends. */
function guess(lat, lon, n) {
  const me = { lat, lon }, line = crow(me, PLACE);
  const near = cities.map((c) => [crow(me, c), c]).sort((a, b) => a[0] - b[0])[0][1];
  if (line > 30 && crow(me, near) > 300) return ($("#route-note").textContent = "No road from there. Drop the pin closer to a city");
  const bend = line < 30 ? 1.3 : near.km / crow(near, PLACE), km = Math.max(1, Math.round(line * bend));
  const [x, y] = toXY(lon, lat);
  choose({ n, lat, lon, km, h: km * near.h / near.km, x, y, d: `M${x} ${y}L${campus.x} ${campus.y}`, near, approx: true });
}

let raf = 0, shown = here.km;
function roll(to) {
  cancelAnimationFrame(raf); const from = shown, t0 = performance.now(), out = $("#stone-km");
  const put = (v) => { shown = v; out.textContent = Math.round(v); out.style.fontSize = v >= 1000 ? "54px" : ""; };
  if (still || document.hidden) return put(to);
  const f = (t) => { const k = Math.min(1, (t - t0) / 700), q = 1 - (1 - k) ** 4; put(from + (to - from) * q); if (k < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f);
}
function choose(c, quiet) {
  here = c;
  for (const o of cities) o.g.classList.toggle("on", o === c);
  pick.setAttribute("d", c.d); pick.classList.toggle("guess", !!c.approx);
  if (!c.approx && !still && !quiet) { const n = pick.getTotalLength(); pick.animate([{ strokeDasharray: `${n}`, strokeDashoffset: n }, { strokeDasharray: `${n}`, strokeDashoffset: 0 }], { duration: 900, easing: "cubic-bezier(.65,0,.35,1)" }); }
  pin.replaceChildren(); if (c.approx) pin.append(svg("circle", { cx: c.x, cy: c.y, r: 9, fill: "#ffc20e" }));
  $("#r-name").textContent = c.n;
  $("#r-detail").textContent = `${c.approx ? "Roughly" : "About"} ${hours(c.h)} by car`;
  $("#r-link").href = PLACE.directions(c.approx ? `${c.lat.toFixed(4)},${c.lon.toFixed(4)}` : `${c.n}, India`);
  $("#route-note").textContent = c.approx ? `Estimate, from the straight line and how roads run near ${c.near.n}` : "";
  roll(c.km);
  if (!quiet) { input.value = c.approx ? "" : c.n; }
  board("");
  showPicked();
}
function showPicked() { const li = [...list.children].find((n) => n.city === here); list.scrollTop = li ? li.offsetTop - list.offsetTop - 88 : 0; }
let active = -1;
function board(q) {
  if (q !== null) {
    const s = q.trim().toLowerCase(), hits = cities.filter((c) => !s || c.n.toLowerCase().includes(s) || ALIAS[c.n]?.includes(s));
    list.replaceChildren(...hits.map((c, i) => { const li = el("li", { role: "option", id: `c${i}` }, el("span", {}, c.n), el("span", {}, String(c.km))); li.city = c; li.onclick = () => choose(c); return li; }));
    if (!hits.length) list.append(el("li", { class: "none" }, "Not on the board. Drop a pin on the map instead"));
    active = -1; input.removeAttribute("aria-activedescendant");
  }
  for (const li of list.children) if (li.city) li.setAttribute("aria-selected", li.city === here);
}
input.oninput = () => { board(input.value); list.scrollTop = 0; };
input.onfocus = () => input.select();
input.onkeydown = (e) => {
  const li = [...list.children].filter((n) => n.city); if (!li.length) return;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); active = (active + (e.key === "ArrowDown" ? 1 : -1) + li.length) % li.length; li.forEach((n, i) => n.classList.toggle("active", i === active)); const n = li[active]; list.scrollTop = n.offsetTop - list.offsetTop - list.clientHeight / 2; input.setAttribute("aria-activedescendant", n.id); }
  if (e.key === "Enter") { e.preventDefault(); choose((li[active] || li[0]).city); }
};
$("#locate").onclick = () => {
  const note = $("#route-note"); note.textContent = "Finding you";
  if (!navigator.geolocation) return (note.textContent = "This browser cannot share a location. Pick a city instead");
  navigator.geolocation.getCurrentPosition((p) => guess(p.coords.latitude, p.coords.longitude, "Where you are"), () => (note.textContent = "Location is switched off. Pick a city or drop a pin"), { timeout: 10000 });
};
choose(here, true);

/* ── last stretch ──────────────────────────── */
{
  const m = $("#local"), [cx, cy] = local.campus, [gx, gy] = local.gate, [tx, ty] = local.town;
  m.setAttribute("viewBox", `0 0 ${local.w} ${local.h}`); m.setAttribute("preserveAspectRatio", "xMidYMid slice");
  const path = (d, a) => m.append(svg("path", { d, fill: "none", "stroke-linejoin": "round", "stroke-linecap": "round", ...a }));
  path(local.river, { stroke: "#8fb9c9", "stroke-width": 5 }); path(local.water, { fill: "#8fb9c9", "fill-rule": "evenodd" });
  path(local.street, { stroke: "#f6f6f1", "stroke-width": 1.8 }); path(local.main, { stroke: "#f6f6f1", "stroke-width": 5 });
  path(local.nh, { stroke: "#17191b", "stroke-width": 13 }); path(local.nh, { stroke: "#ffc20e", "stroke-width": 8 });
  path(local.buildings, { fill: "#b92c1d" });
  const t = (x, y, s, a = {}) => m.append(svg("text", { x, y, ...a }, s));
  const s = svg("g", { transform: `translate(${gx} ${gy}) scale(2.3)` }); s.append(svg("path", { d: "M-11 0v-15a11 11 0 0 1 22 0V0z", fill: "#f6f6f1", stroke: "#17191b", "stroke-width": 1.2 }), svg("path", { d: "M-11-13v-2a11 11 0 0 1 22 0v2z", fill: "#ffc20e", stroke: "#17191b", "stroke-width": 1.2 })); m.append(s);
  t(gx - 38, gy - 18, "NMIMS Shirpur", { "text-anchor": "end" }); t(tx - 40, ty - 62, "Shirpur town", { "text-anchor": "middle" });
  t(664, 560, "NH-52"); t(560, 806, "Tapi", { class: "onriver" }); t(gx + 22, 880, "To Nardana and Dhule");
}
$("#stops").append(...TRANSPORT.map((s) => el("li", {}, el("span", { class: "kind" }, s.kind), el("h3", {}, s.name, s.code ? el("span", {}, ` ${s.code}`) : null), el("span", { class: "km" }, String(s.km), el("small", {}, " km")), el("p", {}, `${s.note}. ${s.min >= 60 ? `${Math.floor(s.min / 60)} h ${s.min % 60} min` : `${s.min} min`}`), el("a", { href: PLACE.directions(s.from), target: "_blank", rel: "noreferrer", "aria-label": `Directions from ${s.name}` }, "Directions"))));

/* ── contacts ──────────────────────────────── */
const tel = (p) => "tel:" + p.replace(/[^\d+]/g, "");
const person = (c) => el("li", {}, el("p", { class: "role" }, c.role), c.name ? el("p", { class: "who" }, c.name) : null, c.phone ? el("a", { class: "num", href: tel(c.phone) }, c.phone) : el("p", { class: "soon" }, "Number coming soon"));
for (const k of ["faculty", "executives", "college"]) $(`#c-${k}`).append(...CONTACTS[k].map(person));
$("#c-college").append(el("li", {}, el("p", { class: "role" }, "Email"), el("a", { class: "mail", href: `mailto:${CONTACTS.collegeEmail}` }, CONTACTS.collegeEmail)));
$("#c-faculty").append(el("li", {}, el("p", { class: "role" }, "Until then, write to the festival"), el("a", { class: "mail", href: `mailto:${CONTACTS.festEmail}` }, CONTACTS.festEmail)));
$("#socials").append(...SOCIALS.map((s) => el("a", { href: s.href, target: "_blank", rel: "noreferrer" }, s.label)));

/* Two-tone truck horn, only when pressed */
let ac;
$("#horn").onclick = () => {
  ac ||= new AudioContext(); ac.resume(); const truck = $(".truck"), t = ac.currentTime, out = ac.createGain(), lp = ac.createBiquadFilter();
  lp.type = "lowpass"; lp.frequency.value = 1700; lp.connect(out); out.connect(ac.destination);
  out.gain.setValueAtTime(0, t); for (const [a, b] of [[0, 0.16], [0.24, 0.75]]) { out.gain.linearRampToValueAtTime(0.13, t + a + 0.02); out.gain.setValueAtTime(0.13, t + b); out.gain.linearRampToValueAtTime(0, t + b + 0.06); out.gain.setValueAtTime(0, t + b + 0.061); }
  for (const f of [311, 370, 466]) { const o = ac.createOscillator(); o.type = "sawtooth"; o.frequency.value = f; o.connect(lp); o.start(t); o.stop(t + 1); }
  truck.classList.add("honk"); setTimeout(() => truck.classList.remove("honk"), 820);
};

onScroll();
