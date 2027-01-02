# CheckAm

Paste a suspicious text, WhatsApp message, email or link and CheckAm tells you if it looks like a scam, and why. Made for Nigeria: fake bank alerts, "wrong transfer", OTP and BVN requests, advance-fee jobs and prizes, investment doubling, fake delivery and NIN/SIM-link messages, illegal loan apps and look-alike bank websites.

- Everything runs on the phone (`public/engine.js`). The message is never sent to a server.
- Installable as an app, works offline, and accepts messages shared from WhatsApp or SMS (Web Share Target).
- Honest by design: it never says a message is "safe", only that it found no scam signs.

## Run / test
```
cd public && python3 -m http.server 3300      # open http://localhost:3300
node tests/engine.test.js                      # 130 messages: 65 scams, 65 normal, 26 in Pidgin
NODE_PATH=$(npm root -g) node tests/ui.test.js # needs the server above and Playwright
```
Deploy: any static host. On Vercel use the `public` folder (see `vercel.json`).
