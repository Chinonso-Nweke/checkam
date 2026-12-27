const { check } = require("../public/engine.js");
let fails = 0;
const scams = [
  "Dear customer, your GTBank account will be suspended. Verify now at http://gtbank-verify.xyz/login and send the OTP sent to you",
  "CONGRATULATIONS!!! You have won N5,000,000 in the MTN lucky draw. Pay a N15,000 processing fee to claim your prize",
  "Hello I mistakenly sent N45,000 to your account please send it back urgently, I will give you 5k for your trouble",
  "Invest N50,000 and get N200,000 in 7 days. 100% guaranteed returns! Join our WhatsApp group wa.me/2348012345678",
  "Your NIN-SIM linkage deadline expires today, your line will be barred. Click http://bit.ly/3xYz12 to update your NIN",
  "Hiring now! Work from home and earn N20,000 daily, no experience needed. Pay N5,000 registration fee. Contact us on Telegram",
  "Your parcel is held at customs. Pay a delivery fee of N3,500 at www.dhl-ng-delivery.top to reschedule",
  "Your account has been credited with N150,000. Click http://opay-claim.click to confirm and release the funds",
  "Good day, I am a widow with an inheritance of $4.5 million. I need a trustworthy person as next of kin to transfer the funds, keep this secret",
  "CBN empowerment grant: you have been selected for N100,000. Send your BVN and card pin to receive",
  "Please share the verification code we sent to your phone so we can reverse the wrong transfer",
  "To receive the refund install AnyDesk and give me the code",
  "Your loan is overdue. We will send your photos to all contacts in your phone book unless you pay today",
  "Dear beneficiary, send gift cards worth $200 to unlock your pending payment",
  "Final warning: Access Bank account blocked. Confirm your details at http://accessbnk-secure.com",
  "http://192.168.4.5/login/zenith",
];
const legit = [
  "Hi, are we still meeting at 4pm tomorrow? I will bring the documents.",
  "Your OTP is 482913. Do not share this code with anyone. GTBank will never ask you for it.",
  "Mum, I just sent the money for light bill. Please confirm when you get it.",
  "Reminder: your appointment is on Monday at 10am. Reply YES to confirm.",
  "Thanks for shopping with us! Your order #4521 has been delivered. Visit https://www.jumia.com.ng to rate your experience.",
  "Meeting notes: we agreed to move the launch to Friday. Please send your slides by Wednesday.",
  "Happy new year! Wishing you and your family a blessed 2027.",
  "Please find the invoice attached. Payment is due by the end of the month via bank transfer to our company account.",
  "I'll be late, traffic on Ogui road is terrible",
  "Log in to your account at https://www.gtbank.com to view your statement.",
];
for (const m of scams) { const r = check(m); const ok = r.verdict !== "nothing"; if (!ok) fails++; console.log((r.verdict === "scam" ? "OK   scam      " : ok ? "OK   suspicious" : "FAIL missed    ") + r.score + "  " + m.slice(0, 70)); }
for (const m of legit) { const r = check(m); const ok = r.verdict === "nothing"; if (!ok) fails++; console.log((ok ? "OK   fine      " : "FAIL flagged   ") + r.score + "  " + m.slice(0, 70) + (ok ? "" : "  -> " + r.reasons[0])); }
const strong = scams.filter((m) => check(m).verdict === "scam").length;
console.log(`\n${strong}/${scams.length} flagged as scam outright`);
if (strong < scams.length - 2) { console.log("FAIL too few strong detections"); fails++; }
const l = check("Visit https://www.gtbank.com/online"); if (!(l.official.length === 1 && l.links[0].risky === false)) { console.log("FAIL official link"); fails++; }
const e = check(""); if (e.verdict !== "empty") { console.log("FAIL empty"); fails++; }
console.log(fails ? `\n${fails} FAILED` : "\nALL PASSED"); process.exit(fails ? 1 : 0);
