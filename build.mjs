import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.dirname(fileURLToPath(import.meta.url));
const content = JSON.parse(
  await readFile(path.join(root, "src/programme.json"), "utf8"),
);
const { festival, days, events, gallery } = content;
const date = (ymd, options) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: festival.timeZone,
    ...options,
  }).format(new Date(ymd + "T12:00:00+05:30"));
const escape = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
function safeLink(value) {
  if (!value) return "";
  const url = new URL(value);
  if (url.protocol !== "https:")
    throw new Error("Use a complete HTTPS link: " + value);
  return escape(url.href);
}
function icon(name, extra = "") {
  return (
    '<svg class="icon ' +
    extra +
    '" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><use href="#i-' +
    name +
    '"/></svg>'
  );
}
const glyphs = {
  ticket:
    '<path d="M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4z"/><path stroke-dasharray="1 3" d="M15 7v10"/>',
  calendar:
    '<rect x="3.5" y="5.5" width="17" height="15" rx="1.5"/><path d="M7.5 3v5m9-5v5m-13 2.5h17m-13 4h3m3 0h3"/>',
  pin: '<path d="M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.2"/>',
  book: '<path d="M12 6.5C9.5 4.5 5.5 4.5 2.8 5v14c3.2-.7 6.6-.2 9.2 1.5 2.6-1.7 6-2.2 9.2-1.5V5c-2.7-.5-6.7-.5-9.2 1.5zm0 0v14"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  left: '<path d="m14 5-7 7 7 7"/>',
  right: '<path d="m10 5 7 7-7 7"/>',
  expand: '<path d="M3.5 8V3.5H8m8 0h4.5V8m0 8v4.5H16m-8 0H3.5V16"/>',
  plus: '<path d="M5 12h14m-7-7v14"/>',
  sun:
    '<circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="2.6"/>' +
    Array.from(
      { length: 12 },
      (_, i) => '<path transform="rotate(' + i * 30 + ' 12 12)" d="M12 1v3"/>',
    ).join(""),
  rosette:
    '<path d="m12 1 2.2 6.4L20 4l-2.9 6.1L23 12l-6 2.2 3.4 5.8-6.2-3-2.2 6-2.2-6L4 20.2l3-6.2L1 12l6.2-2L4 4l6 3.3z"/><circle cx="12" cy="12" r="2"/>',
};
const shape =
  "M17 509V189C35 188 47 176 46 159C70 159 88 144 85 122C111 123 133 108 129 86C151 87 172 73 171 56C194 56 217 41 230 19C243 41 266 56 289 56C288 73 309 87 331 86C327 108 349 123 375 122C372 144 390 159 414 159C413 176 425 188 443 189V509Z";
const artDefs =
  '<path id="arch-shape" d="' +
  shape +
  '"/><clipPath id="arch-cut" clipPathUnits="objectBoundingBox"><path transform="scale(0.00217391304 0.00190839695)" d="' +
  shape +
  '"/></clipPath>' +
  '<g id="pendant" fill="none" stroke="currentColor" stroke-width="1"><path d="M17.5 0v68m-2 1 2-5 2 5-2 5zM17.5 74v5m-10 11c5-3 7-6 10-12 3 6 5 9 10 12zM6 92h23m-21 2 3 17 6.5 6 6.5-6 3-17m-15 0 3 18m8-18-3 18m-9-3h13m-8 7 1.5 5 1.5-5m-1.5 5v10"/><circle cx="17.5" cy="133" r="1.2"/></g>';
const symbols =
  Object.entries(glyphs)
    .map(([id, draw]) => '<g id="i-' + id + '">' + draw + "</g>")
    .join("") + artDefs;
const dayOf = (id) => {
  const day = days.find((d) => d.id === id);
  if (!day) throw new Error("Unknown festival day: " + id);
  return day;
};
const reg = safeLink(festival.registrationUrl);
const dayCards = days
  .map(
    (d) =>
      `<article class="day-card"><a class="day-link" href="#schedule-${d.id}"><div class="day-paint"><img loading="lazy" width="640" height="640" src="assets/${escape(d.art)}" alt="${escape(d.alt)}"></div><div class="day-copy"><p class="eyebrow rub">${date(d.date, { weekday: "long" })} · ${date(d.date, { day: "2-digit", month: "short" })}</p><h3>${escape(d.title)}</h3><p class="day-theme">${escape(d.theme)}</p><p class="day-desc">${escape(d.description)}</p><span class="day-open">${icon("book")} Explore day</span></div></a></article>`,
  )
  .join("");
const eventCards = events
  .map((e) => {
    const d = dayOf(e.day);
    return `<details class="event" id="event-${e.id}"><summary><span class="event-line"><span class="eyebrow rub">${escape(d.title)} · ${escape(e.kind)}</span><span class="event-name">${escape(e.title)}</span></span><span class="plus-minus" aria-hidden="true"></span></summary><div class="event-body"><p>${escape(e.description)}</p><dl><dt>Day</dt><dd>${date(d.date, { day: "numeric", month: "long" })} · ${escape(d.title)}</dd><dt>Time</dt><dd>${escape(e.time || "To be announced")}</dd><dt>Venue</dt><dd>${escape(e.venue || "To be announced")}</dd>${e.fee ? `<dt>Entry fee</dt><dd>${escape(e.fee)}</dd><dt>Register by</dt><dd>${escape(e.deadline)}</dd>` : ""}</dl>${e.participation ? "<p>" + escape(e.participation) + "</p>" : ""}<a class="inline-link" href="${safeLink(e.registrationUrl) || reg || "#registration"}">${e.registrationUrl ? "Register on Unstop" : reg ? "Register" : "Festival registration"}</a></div></details>`;
  })
  .join("");
const competitions = events.filter((event) => event.registrationUrl);
const competitionLinks = competitions
  .map(
    (event) =>
      `<li><a href="${safeLink(event.registrationUrl)}" aria-label="Register for ${escape(event.title)} on Unstop"><strong>${escape(event.title)} · ${escape(event.kind)}</strong><small>${escape(event.fee)} · Unstop</small></a></li>`,
  )
  .join("");
const tabs = days
  .map(
    (d) =>
      `<a class="day-tab" id="tab-${d.id}" href="#schedule-${d.id}" data-day="${d.id}"><span>${date(d.date, { day: "2-digit", month: "short" })}</span>${escape(d.title)}</a>`,
  )
  .join("");
const panels = days
  .map(
    (d) =>
      `<section class="day-panel" id="schedule-${d.id}" aria-labelledby="tab-${d.id}"><p class="panel-theme">${escape(d.theme)}</p><ul class="timeline">${events
        .filter((e) => e.day === d.id)
        .map(
          (e) =>
            `<li><h3>${escape(e.title)}</h3><p>${escape(e.description)}</p>${e.time || e.venue ? '<p class="session-meta">' + escape(e.time || "Time pending") + " · " + escape(e.venue || "Venue pending") + "</p>" : ""}${e.registrationUrl ? `<a class="session-register" href="${safeLink(e.registrationUrl)}">Register for ${escape(e.title)}</a>` : ""}</li>`,
        )
        .join("")}</ul></section>`,
  )
  .join("");
const cards = gallery
  .map(
    (g) =>
      `<figure><a class="plate" href="assets/${g.id}.webp" data-label="${escape(g.title)}"><img loading="lazy" decoding="async" width="410" height="280" src="assets/${g.id}-thumb.webp" alt="${escape(g.alt)}"><span aria-hidden="true">${icon("expand")}</span></a><figcaption>${escape(g.title)}</figcaption></figure>`,
  )
  .join("");
const vals = {
  origin:
    process.env.SITE_ORIGIN ||
    "https://anhad-gcet-literature-fest-2026.flowykookaburra2.chatgpt.site",
  start: festival.start,
  end: festival.end,
  symbols,
  days: dayCards,
  events: eventCards,
  tabs,
  panels,
  gallery: cards,
  competitionLinks: competitionLinks
    ? `<div class="shell"><ul class="competition-links" aria-label="Event registration">${competitionLinks}</ul></div>`
    : "",
  registrationMessage: competitions.length
    ? "Choose your competition to see its rules and register on Unstop. All fees are in Indian rupees."
    : reg
      ? "Registration is open. Use the official form for participation details and sign-up."
      : "Registration details are awaiting confirmation from the organisers. The official sign-up link will appear here when it opens.",
  registrationAction: reg
    ? '<a class="btn dark-filled" href="' +
      reg +
      '">' +
      icon("ticket") +
      " Register now</a>"
    : "",
  calendarClass: reg ? "outlined" : "dark-filled",
  councilUrl: safeLink(festival.councilUrl),
  collegeContactUrl: safeLink(festival.collegeContactUrl),
  socialUrl: safeLink(festival.socialUrl),
  organiserContact: festival.organiserContactUrl
    ? '<a href="' +
      safeLink(festival.organiserContactUrl) +
      '">Festival enquiries</a>'
    : "",
};
vals.registrationTarget = reg || "#registration";
vals.scheduleNote = events.every((event) => event.time && event.venue)
  ? "Choose a day to see its sessions, venues and start times. All times are local to Greater Noida."
  : "Explore each day’s programme. Session times and venues will appear here as the organisers confirm them.";
for (const id of Object.keys(glyphs)) vals[id] = icon(id);
const template = await readFile(path.join(root, "src/page.html"), "utf8");
const page = template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
  if (!(key in vals)) throw new Error("Missing template value: " + key);
  return vals[key];
});
await writeFile(path.join(root, "dist/index.html"), page);
const lastDay = new Date(festival.end + "T00:00:00Z");
lastDay.setUTCDate(lastDay.getUTCDate() + 1);
const compactDate = (value) => value.slice(0, 10).replaceAll("-", "");
const ical = [
  "BEGIN:VCALENDAR",
  "VERSION:2.0",
  "PRODID:-//Anhad//Festival guide//EN",
  "CALSCALE:GREGORIAN",
  "BEGIN:VEVENT",
  "UID:anhad-2026-gcet@anhad-festival",
  "DTSTAMP:20261128T000000Z",
  "DTSTART;VALUE=DATE:" + compactDate(festival.start),
  "DTEND;VALUE=DATE:" + compactDate(lastDay.toISOString()),
  "SUMMARY:Anhad 2026 – Galgotias Literature Fest",
  "LOCATION:" + festival.venue.replaceAll(",", "\\,"),
  "DESCRIPTION:Three days of literature and culture at GCET.",
  "END:VEVENT",
  "END:VCALENDAR",
  "",
];
await writeFile(path.join(root, "dist/anhad-2026.ics"), ical.join("\r\n"));
console.log(
  "Built " +
    days.length +
    " days, " +
    events.length +
    " programme entries and " +
    gallery.length +
    " archive plates.",
);
