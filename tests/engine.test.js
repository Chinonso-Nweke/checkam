// Run: node tests/engine.test.js
const fs = require("fs");
const path = require("path");
const { check } = require("../public/engine.js");
const { scams, normal } = require("./messages.js");
let fails = 0;
const fail = (m) => { console.log("FAIL " + m); fails++; };
const short = (t) => t.replace(/\s+/g, " ").slice(0, 70);

console.log(`${scams.length} scam messages, ${normal.length} normal messages`);
for (const m of scams) {
  const r = check(m.text);
  const ok = r.verdict !== "nothing";
  if (!ok) fails++;
  console.log((r.verdict === "scam" ? "OK   scam      " : ok ? "OK   suspicious" : "FAIL missed    ") + String(r.score).padStart(3) + "  [" + m.lang + "] " + short(m.text));
}
for (const m of normal) {
  const r = check(m.text);
  const ok = r.verdict === "nothing";
  if (!ok) fails++;
  console.log((ok ? "OK   fine      " : "FAIL flagged   ") + String(r.score).padStart(3) + "  [" + m.lang + "] " + short(m.text) + (ok ? "" : "  -> " + r.reasons[0]));
}

// Balance and coverage of the test set itself.
if (scams.length + normal.length < 120) fail("fewer than 120 test messages");
if (Math.abs(scams.length - normal.length) > 4) fail("scam and normal messages are not about half and half");
for (const [name, set] of [["scam", scams], ["normal", normal]]) if (set.filter((m) => m.lang === "pcm").length < 10) fail(`fewer than 10 Pidgin ${name} messages`);
const texts = [...scams, ...normal].map((m) => m.text);
if (new Set(texts).size !== texts.length) fail("duplicate test messages");

// Most scams should be called a scam outright, not only "suspicious".
const strong = scams.filter((m) => check(m.text).verdict === "scam").length;
console.log(`\n${strong}/${scams.length} flagged as scam outright`);
if (strong < Math.ceil(scams.length * 0.85)) fail("too few strong detections");

// CheckAm never tells anyone a message is "safe".
for (const t of [...texts, "hello", "ok"]) {
  const r = check(t);
  const words = [r.verdict, ...r.reasons, ...r.advice].join(" ");
  if (r.verdict === "safe" || /\bsafe\b/i.test(words)) fail("a result calls a message safe: " + short(t));
}
const appSrc = fs.readFileSync(path.join(__dirname, "../public/app.js"), "utf8");
if (/No scam signs found/.test(appSrc) === false || /That does not prove it is safe/.test(appSrc) === false) fail("app lost its honest 'no signs found' wording");

// Everything stays on the phone: the engine makes no network calls.
const engineSrc = fs.readFileSync(path.join(__dirname, "../public/engine.js"), "utf8");
if (/\b(fetch|XMLHttpRequest|WebSocket|sendBeacon|importScripts)\s*\(|new\s+(XMLHttpRequest|WebSocket|EventSource)\b/.test(engineSrc)) fail("engine.js makes a network call");

// Links
const l = check("Visit https://www.gtbank.com/online");
if (!(l.official.length === 1 && l.links[0].risky === false)) fail("official link");
const d = check("Verify your device at https://verifymydevice.gov.ng");
if (!(d.official.length === 1 && d.official[0].name === "NCC")) fail("real NCC device-check site");
for (const u of ["https://verifymydevice.com.ng", "http://ubabank-secure.xyz", "http://mtnpromo.online", "kuda-kyc.online"]) if (!check(u).links[0].risky) fail("look-alike link not flagged: " + u);
for (const u of ["https://www.dubaitravel.com", "https://cubarestaurant.com", "https://nineteen.ng"]) if (check("Check " + u).links.some((x) => x.risky)) fail("ordinary link flagged as a bank look-alike: " + u);
if (!check("Open https://newyear-card.top/card.apk").reasons.some((x) => /\.apk/.test(x))) fail("apk download link");

const e = check("");
if (e.verdict !== "empty") fail("empty");
console.log(fails ? `\n${fails} FAILED` : "\nALL PASSED");
process.exit(fails ? 1 : 0);
