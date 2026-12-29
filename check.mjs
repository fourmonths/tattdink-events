// Run "node check.mjs" before every push. It removes ended events, sorts the list and
// stops on anything tattd.ink would refuse. Same rules as shared/events.ts in the site.
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const DAY = 86_400_000;
const STATES = "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA PR RI SC SD TN TX UT VT VA WA WV WI WY".split(" ");
const LIMITS = { name: 100, venue: 100, city: 60, tickets: 200, note: 200, url: 300 };
const KEYS = ["slug", "name", "start", "end", "venue", "city", "state", "hours", "tickets", "note", "url", "checked"];
const OPTIONAL = ["hours", "tickets", "note"];
const isDay = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().startsWith(d);
const upcoming = (e) => Date.parse(e.end) + DAY + 10 * 3_600_000 > Date.now();

const { events } = JSON.parse(readFileSync("events.json", "utf8"));
const problems = [];
const seen = new Set();
const places = new Map();
for (const e of events) {
  const bad = (why) => problems.push(`${e.slug ?? e.name ?? "?"}: ${why}`);
  for (const key of Object.keys(e)) if (!KEYS.includes(key)) bad(`unknown field ${key}`);
  for (const key of KEYS) if (!OPTIONAL.includes(key) && !e[key]) bad(`missing ${key}`);
  for (const [key, max] of Object.entries(LIMITS)) if (e[key] !== undefined && (typeof e[key] !== "string" || !e[key].trim() || e[key].length > max)) bad(`${key} is empty or over ${max} characters`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.slug ?? "") || e.slug.length > 100) bad("slug");
  if (seen.has(e.slug)) bad("listed twice");
  seen.add(e.slug);
  if (!STATES.includes(e.state)) bad("state");
  for (const key of ["start", "end", "checked"]) if (!isDay(e[key] ?? "")) bad(`${key} is not a real date`);
  const days = (Date.parse(e.end) - Date.parse(e.start)) / DAY + 1;
  if (!(days >= 1 && days <= 10)) bad("runs backwards or over 10 days");
  if (Date.parse(e.start) > Date.now() + 730 * DAY) bad("over two years away");
  if (e.hours && (!Array.isArray(e.hours) || e.hours.length !== days || e.hours.some((h) => typeof h !== "string" || !h.trim() || h.length > 40))) bad("hours need one entry a day");
  if (!/^https:\/\/[^\s"'<>]+$/.test(e.url ?? "")) bad("url must start with https://");
  if (/—/.test(JSON.stringify(e))) bad("has an em dash");
  const place = `${e.city}|${e.start}|${e.venue}`.toLowerCase();
  if (places.has(place)) bad(`same place and dates as ${places.get(place)}`);
  places.set(place, e.slug);
}
const kept = events.filter(upcoming);
let before = [];
try { before = JSON.parse(execSync("git show HEAD:events.json", { stdio: ["ignore", "pipe", "ignore"] })).events.filter(upcoming); } catch { /* first version */ }
const gone = before.filter((e) => !kept.some((k) => k.slug === e.slug));
if (gone.length > Math.max(3, before.length / 4)) problems.push(`removes ${gone.length} upcoming events at once, which is probably a mistake`);
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }

kept.sort((a, b) => a.start.localeCompare(b.start) || a.name.localeCompare(b.name));
writeFileSync("events.json", JSON.stringify({ events: kept }, null, 2) + "\n");
console.log(`OK: ${kept.length} upcoming, ${events.length - kept.length} ended and removed.`);
console.log("Added:", kept.filter((k) => !before.some((e) => e.slug === k.slug)).map((e) => e.name).join(", ") || "none");
console.log("Removed:", gone.map((e) => e.name).join(", ") || "none");
