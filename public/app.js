(() => {
  const app = document.getElementById("app");
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const SHIELD = '<svg viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#0b1b2b"/><path d="M256 64 120 116v114c0 96 58 170 136 206 78-36 136-110 136-206V116z" fill="#2dd4a0"/><path d="M180 262l54 54 100-112" fill="none" stroke="#0b1b2b" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const TITLE = { scam: "Very likely a scam", suspicious: "Looks suspicious", nothing: "No scam signs found" };
  const EXAMPLES = [
    ["Fake bank alert", "Dear customer, your GTBank account will be suspended. Verify now at http://gtbank-verify.xyz/login and send the OTP sent to you"],
    ["Prize message", "CONGRATULATIONS!!! You have won N5,000,000 in the MTN lucky draw. Pay a N15,000 processing fee to claim your prize"],
    ["Wrong transfer", "Hello I mistakenly sent N45,000 to your account please send it back urgently, I will give you 5k for your trouble"],
    ["Job offer", "Hiring now! Work from home and earn N20,000 daily, no experience needed. Pay N5,000 registration fee. Contact us on Telegram"],
    ["A normal message", "Hi, are we still meeting at 4pm tomorrow? I will bring the documents."],
  ];
  const GUIDE = [
    ["Fake bank alerts and \"wrong transfer\"", "A message says money entered your account, then someone begs you to send it back. Often there is no real credit, or the \"alert\" is fake. Check your balance only in your own bank app, and never refund a stranger."],
    ["OTP and PIN requests", "Your bank, network or any shop never needs the code sent to your phone, your PIN, CVV or BVN. Anyone asking is trying to empty your account, even if they sound polite or know your name."],
    ["Pay a fee to get money, a job or a prize", "Real jobs, loans and prizes do not charge registration, processing, clearance or delivery fees. If you must pay first, it is a scam."],
    ["Investment that doubles your money", "Guaranteed profit, daily returns and \"double your money\" are the signs of a Ponzi scheme. They pay early members with new members' money until it collapses."],
    ["Fake delivery and customs messages", "A message says your parcel is stuck and you must pay a small fee on a link. The link steals your card. Use the courier's own app or website."],
    ["NIN and SIM deadlines", "Scammers use deadlines to scare you into clicking. Link your NIN only at your network's official shop or official app."],
    ["Loan apps that threaten you", "Some illegal loan apps copy your contacts and send shame messages to them. Do not pay a harasser. Report them."],
    ["Romance and inheritance stories", "A stranger with a big sum, an inheritance or an emergency who needs your help is running a long con. They ask for fees, gift cards or crypto."],
    ["Remote-control apps", "No bank or agent needs you to install AnyDesk or TeamViewer. That gives them full control of your phone and bank app."],
  ];
  const store = {
    get() { try { return JSON.parse(localStorage.getItem("ca_hist") || "[]"); } catch { return []; } },
    add(text, r) { const h = this.get().filter((x) => x.t !== text); h.unshift({ t: text.slice(0, 1000), v: r.verdict, s: r.score, at: Date.now() }); localStorage.setItem("ca_hist", JSON.stringify(h.slice(0, 20))); },
    clear() { localStorage.removeItem("ca_hist"); },
  };
  function toast(m) { const t = document.createElement("div"); t.className = "toast"; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); }

  function shell(view, body) {
    app.innerHTML = `<header><div class="logo">${SHIELD}CheckAm</div><nav>
      <a href="#/" class="${view === "check" ? "on" : ""}">Check</a><a href="#/guide" class="${view === "guide" ? "on" : ""}">Guide</a><a href="#/history" class="${view === "history" ? "on" : ""}">History</a></nav></header>${body}
      <footer class="muted small">Your message stays on your phone. CheckAm checks for warning signs, so no result is a guarantee. When in doubt, call your bank on the number on your card.</footer>`;
  }

  function resultHtml(r) {
    if (r.verdict === "empty") return "";
    const links = r.links.length ? `<div class="card"><h2>Links in the message</h2>${r.links.map((l) => `<div class="link">${esc(l.url)}<br>${l.official ? `<b class="ok">Real ${esc(l.official)} website</b>` : l.risky ? '<b class="bad">Not a trusted website</b>' : '<span class="muted">Unknown website. Be careful.</span>'}</div>`).join("")}</div>` : "";
    const why = r.reasons.length ? `<div class="card"><h2>Why</h2><ul class="list">${r.reasons.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : "";
    const todo = r.advice.length ? `<div class="card"><h2>What to do</h2><ul class="list todo">${r.advice.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : "";
    const sub = r.verdict === "nothing" ? "We found none of the usual scam signs. That does not prove it is safe. If it asks for money or codes, stop and check another way." : "Do not follow its instructions.";
    return `<div class="verdict ${r.verdict}"><p class="big">${TITLE[r.verdict]}</p><div class="small">${esc(sub)}</div>
      <div class="meter" aria-label="Scam risk ${r.score} percent"><i style="width:${Math.max(4, r.score)}%"></i></div><div class="small muted" style="margin-top:6px">Scam risk: ${r.score}%</div></div>
      ${why}${links}${todo}
      <div class="row"><button id="share">${r.verdict === "nothing" ? "Share CheckAm" : "Warn a friend"}</button><button class="ghost" id="again">Check another</button></div>`;
  }

  function viewCheck(prefill) {
    shell("check", `<h1>Is it a scam? Check am.</h1><p class="muted" style="margin-top:0">Paste the text, WhatsApp message, email or link you are unsure about.</p>
      <div class="card"><textarea id="t" placeholder="Paste the message here…" maxlength="4000"></textarea>
        <div class="row" style="margin:10px 0 12px"><button class="ghost" id="paste">Paste from clipboard</button><button class="ghost" id="clear">Clear</button></div>
        <button class="primary" id="go">Check this message</button>
        <div class="chips">${EXAMPLES.map((e, i) => `<span class="chip" data-ex="${i}">${esc(e[0])}</span>`).join("")}</div></div>
      <div id="out"></div>`);
    const t = $("#t");
    let last = null;
    const run = () => {
      const text = t.value.trim();
      if (text.length < 3) { toast("Paste a message first"); return; }
      last = CheckAm.check(text);
      store.add(text, last);
      $("#out").innerHTML = resultHtml(last);
      $("#out").scrollIntoView({ behavior: "smooth", block: "start" });
      const sh = $("#share"), ag = $("#again");
      if (ag) ag.onclick = () => { t.value = ""; $("#out").innerHTML = ""; t.focus(); window.scrollTo(0, 0); };
      if (sh) sh.onclick = async () => {
        const url = location.origin;
        const msg = last.verdict === "nothing" ? `Not sure about a message? Check am on CheckAm: ${url}`
          : `⚠️ Warning: I checked a message on CheckAm and it looks like a SCAM (risk ${last.score}%). Do not click links, send codes or pay anything. Check yours free: ${url}`;
        if (navigator.share) { try { await navigator.share({ text: msg }); } catch {} }
        else { try { await navigator.clipboard.writeText(msg); toast("Copied. Paste it in WhatsApp."); } catch { toast(msg); } }
      };
    };
    $("#go").onclick = run;
    $("#clear").onclick = () => { t.value = ""; $("#out").innerHTML = ""; t.focus(); };
    $("#paste").onclick = async () => { try { t.value = await navigator.clipboard.readText(); run(); } catch { toast("Long-press the box and tap Paste"); } };
    document.querySelectorAll("[data-ex]").forEach((c) => (c.onclick = () => { t.value = EXAMPLES[c.dataset.ex][1]; run(); }));
    if (prefill) { t.value = prefill; run(); }
  }

  function viewGuide() {
    shell("guide", `<h1>Common scams in Nigeria</h1><p class="muted" style="margin-top:0">Know these and you will spot most of them.</p>
      <div class="card">${GUIDE.map((g) => `<details><summary>${esc(g[0])}</summary><p>${esc(g[1])}</p></details>`).join("")}</div>
      <div class="card"><h2>Golden rules</h2><ul class="list todo"><li>Nobody real asks for your OTP, PIN, CVV or password.</li><li>You never pay to receive money, a job or a prize.</li><li>Rushing you is a trick. Stop, then check another way.</li><li>If money lands from a stranger, check your own bank app and do not send it back.</li></ul></div>`);
  }

  function viewHistory() {
    const h = store.get();
    shell("history", `<h1>Recent checks</h1><p class="muted" style="margin-top:0">Saved only on this phone.</p>
      <div class="card">${h.length ? h.map((x, i) => `<div class="item" data-i="${i}"><span>${esc(x.t.slice(0, 90))}${x.t.length > 90 ? "…" : ""}</span><span class="pill ${x.v}">${x.v === "scam" ? "SCAM" : x.v === "suspicious" ? "SUSPICIOUS" : "OK"}</span></div>`).join("") : '<p class="muted">Nothing yet. Check a message and it shows up here.</p>'}</div>
      ${h.length ? '<button class="ghost" id="wipe">Delete history</button>' : ""}`);
    document.querySelectorAll(".item").forEach((el) => (el.onclick = () => { location.hash = "#/"; setTimeout(() => viewCheck(h[el.dataset.i].t), 0); }));
    const w = $("#wipe"); if (w) w.onclick = () => { store.clear(); viewHistory(); };
  }

  function route() {
    const h = location.hash || "#/";
    if (h === "#/guide") return viewGuide();
    if (h === "#/history") return viewHistory();
    // A message shared from WhatsApp or SMS arrives as ?text=...
    const q = new URLSearchParams(location.search);
    const shared = [q.get("title"), q.get("text"), q.get("url")].filter(Boolean).join("\n").trim();
    if (shared) { history.replaceState(null, "", location.pathname + "#/"); return viewCheck(shared); }
    viewCheck();
  }
  window.addEventListener("hashchange", route);
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) === false && "serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
  if (matchMedia("(prefers-color-scheme: light)").matches) document.documentElement.dataset.theme = "light";
  route();
})();
