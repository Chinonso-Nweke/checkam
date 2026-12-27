// CheckAm scam engine. Runs on the phone: the message is never sent anywhere.
// Works in the browser (window.CheckAm) and in Node (require) so it can be tested.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CheckAm = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // ---------- links ----------
  // Real sites of common Nigerian banks and services. Anything that only LOOKS like these is a warning.
  const OFFICIAL = {
    "GTBank": ["gtbank.com", "gtco.com"], "Access Bank": ["accessbankplc.com", "accessbank.com"], "Zenith Bank": ["zenithbank.com"],
    "First Bank": ["firstbanknigeria.com", "firstbank.com.ng"], "UBA": ["ubagroup.com"], "Opay": ["opay.com", "opayweb.com"],
    "Palmpay": ["palmpay.com"], "Kuda": ["kuda.com"], "Moniepoint": ["moniepoint.com"], "Fidelity Bank": ["fidelitybank.ng"],
    "Sterling Bank": ["sterling.ng"], "Wema Bank": ["wemabank.com"], "Union Bank": ["unionbankng.com"], "Stanbic IBTC": ["stanbicibtcbank.com"],
    "Ecobank": ["ecobank.com"], "Polaris Bank": ["polarisbanklimited.com"], "Flutterwave": ["flutterwave.com"], "Paystack": ["paystack.com"],
    "MTN": ["mtn.ng", "mtn.com"], "Airtel": ["airtel.com.ng", "airtel.com"], "Glo": ["gloworld.com"], "NIN / NIMC": ["nimc.gov.ng"],
    "CBN": ["cbn.gov.ng"], "FIRS": ["firs.gov.ng"], "JAMB": ["jamb.gov.ng"], "DHL": ["dhl.com"], "Jumia": ["jumia.com.ng"],
    "WhatsApp": ["whatsapp.com"], "Facebook": ["facebook.com"], "Google": ["google.com"], "PayPal": ["paypal.com"], "Binance": ["binance.com"],
  };
  const BRAND_WORDS = {
    gtbank: "GTBank", gtco: "GTBank", guaranty: "GTBank", access: "Access Bank", zenith: "Zenith Bank", firstbank: "First Bank", uba: "UBA",
    opay: "Opay", palmpay: "Palmpay", kuda: "Kuda", moniepoint: "Moniepoint", fidelity: "Fidelity Bank", sterling: "Sterling Bank",
    wema: "Wema Bank", stanbic: "Stanbic IBTC", ecobank: "Ecobank", polaris: "Polaris Bank", flutterwave: "Flutterwave", paystack: "Paystack",
    mtn: "MTN", airtel: "Airtel", nimc: "NIN / NIMC", cbn: "CBN", firs: "FIRS", jamb: "JAMB", dhl: "DHL", jumia: "Jumia", paypal: "PayPal", binance: "Binance",
    whatsapp: "WhatsApp", facebook: "Facebook",
  };
  const SHORTENERS = ["bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd", "buff.ly", "cutt.ly", "rb.gy", "shorturl.at", "tiny.cc", "s.id", "t.ly", "rebrand.ly", "wa.link"];
  const BAD_TLDS = ["xyz", "top", "click", "club", "buzz", "icu", "cyou", "monster", "site", "online", "live", "work", "rest", "link", "support", "vip", "shop", "cfd", "sbs", "tk", "ml", "ga", "cf", "gq"];
  const TRUSTED_TLD_SUFFIX = ["com.ng", "gov.ng", "edu.ng", "org.ng", "ng"];

  function hostOf(u) {
    try { return new URL(/^[a-z]+:\/\//i.test(u) ? u : "http://" + u).hostname.toLowerCase().replace(/\.$/, ""); } catch { return ""; }
  }
  function registrable(host) {
    const p = host.split(".");
    if (p.length <= 2) return host;
    const last2 = p.slice(-2).join(".");
    if (["com.ng", "gov.ng", "edu.ng", "org.ng", "co.uk", "com.gh", "co.za"].includes(last2)) return p.slice(-3).join(".");
    return last2;
  }
  function lev(a, b) {
    const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[n];
  }
  const norm = (s) => s.replace(/0/g, "o").replace(/1/g, "l").replace(/3/g, "e").replace(/5/g, "s").replace(/\$/g, "s");

  function extractUrls(text) {
    const out = new Set();
    const re = /\b((?:https?:\/\/|www\.)[^\s<>"')]+|(?:[a-z0-9-]+\.)+(?:com|ng|net|org|info|xyz|top|click|club|buzz|icu|site|online|live|work|link|vip|shop|co|io|me|ly|gl|app|support|cfd|sbs|tk|ml|ga|cf|gq|cyou|monster|rest)(?:\/[^\s<>"')]*)?)/gi;
    let m;
    while ((m = re.exec(text))) {
      const u = m[1].replace(/[.,;:!?]+$/, "");
      if (/^[\w.+-]+@/.test(u)) continue; // an email address, not a link
      out.add(u);
    }
    return [...out].slice(0, 8);
  }

  function checkLink(url) {
    const flags = [];
    const host = hostOf(url);
    if (!host) return { url, host: "", flags };
    const reg = registrable(host);
    const tld = host.split(".").pop();
    let official = null;
    for (const [name, list] of Object.entries(OFFICIAL)) if (list.some((d) => reg === d || host === d || host.endsWith("." + d))) official = name;
    if (official) return { url, host, official, flags };

    if (SHORTENERS.includes(reg)) flags.push({ w: 0.3, text: `It is a shortened link (${reg}), so you cannot see where it really goes.` });
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) flags.push({ w: 0.6, text: "It uses a number address instead of a website name." });
    if (host.includes("xn--")) flags.push({ w: 0.5, text: "The address uses disguised special characters to imitate another site." });
    if (BAD_TLDS.includes(tld) && !TRUSTED_TLD_SUFFIX.some((s) => host.endsWith("." + s))) flags.push({ w: 0.25, text: `The ending .${tld} is cheap and very common on scam sites.` });
    if (/^http:\/\//i.test(url)) flags.push({ w: 0.1, text: "It is not a secure (https) link." });
    if (host.split(".").length >= 5) flags.push({ w: 0.2, text: "The address has too many parts, a trick to hide the real site." });
    if (/@/.test(url.replace(/^https?:\/\//i, "").split("/")[0])) flags.push({ w: 0.5, text: "The link contains an @ sign, a trick to send you to a different site." });

    // Looks like a bank / service but is not their real website.
    const label = norm(host.replace(/[-_.]/g, ""));
    const words = host.split(/[.-]/).map(norm);
    let brandHit = null;
    for (const [k, name] of Object.entries(BRAND_WORDS)) {
      if (label.includes(k)) { brandHit = name; break; }
    }
    if (!brandHit) {
      // near-miss spellings such as gtbamk, zenithbnk
      for (const [name, list] of Object.entries(OFFICIAL)) for (const d of list) {
        const base = norm(d.split(".")[0]);
        for (const w of words) if (w.length >= 5 && w !== base && lev(w, base) <= 1) brandHit = name;
      }
    }
    if (brandHit) flags.push({ w: 0.75, text: `The address pretends to be ${brandHit}, but ${reg} is not their real website.` });
    return { url, host, official: null, flags };
  }

  // ---------- message patterns ----------
  const R = (id, w, re, reason, tag) => ({ id, w, re, reason, tag });
  const RULES = [
    R("otp", 0.7, /\b(otp|one[\s-]?time (?:pass(?:word|code)|pin)|verification code|token code|security code|6[\s-]?digit code)\b[^.]{0,60}\b(send|share|give|tell|forward|reply|provide|confirm|read)|\b(send|share|give|tell|forward|reply|provide|confirm|read)\b[^.]{0,60}\b(otp|one[\s-]?time|verification code|token code|security code)\b/i,
      "It asks you to share a code (OTP or verification code). No real bank, shop or agent ever needs the code sent to your phone.", "code"),
    R("pin", 0.75, /\b(card\s*pin|atm\s*pin|your pin|transaction pin|cvv|cvc|card number|expiry date|bvn|nin number|full card)\b/i,
      "It asks for private details such as your PIN, CVV, card number, BVN or NIN. Banks do not ask for these by message or call.", "secret"),
    R("password", 0.6, /\b(password|passcode|login details|log[\s-]?in details|internet banking details)\b[^.]{0,40}\b(send|share|give|confirm|verify|update|enter)|\b(send|share|give|confirm|verify|update|enter)\b[^.]{0,40}\b(password|passcode|login details)\b/i,
      "It asks for your password or login details.", "secret"),
    R("urgency", 0.25, /\b(urgent(?:ly)?|immediately|within (?:\d+|one|two|24|48) ?(?:hours?|hrs?|mins?|minutes?|days?)|right now|asap|expires? (?:today|soon)|last chance|final (?:notice|warning)|act now|before it'?s too late|today only)\b/i,
      "It pushes you to hurry. Scammers rush you so you do not stop and think.", "pressure"),
    R("threat", 0.4, /\b(account (?:will be|has been|is) (?:blocked|suspended|closed|deactivated|restricted|frozen|disabled)|(?:blocked|suspended|restricted|deactivated) (?:account|sim|line)|sim (?:will be|has been) (?:blocked|barred|deactivated)|(?:will be|be) (?:arrested|prosecuted|jailed|blocked|barred)|legal action|your line will be)\b/i,
      "It threatens to block or close something unless you act. Real banks and networks do not do this over a text link.", "pressure"),
    R("verify", 0.35, /\b(verify|validate|confirm|update|re-?activate|unlock|secure|restore)\b[^.]{0,30}\b(your )?(account|details|bvn|nin|sim|wallet|profile|identity|information)\b/i,
      "It tells you to \"verify\" or \"update\" your account through a link or reply, which is how accounts get stolen.", "phish"),
    R("fee", 0.65, /\b(pay|send|deposit|transfer|make (?:a )?payment of)\b[^.]{0,50}\b(registration|processing|activation|clearance|delivery|shipping|insurance|admin(?:istrative)?|verification|application|training|document(?:ation)?|release|unlock|withdrawal|upfront|advance|commitment|starter|kit|interview|medical|uniform)\s*(fee|charge|payment|cost|kit|levy)?\b|\b(registration|processing|activation|clearance|delivery|insurance|application|training|interview|medical|uniform) (?:fee|charge)s?\b[^.]{0,40}\b(₦|n\s?\d|ngn|\d{3,})/i,
      "It asks you to pay a fee first before you get money, a job, a parcel or a loan. That is the classic advance-fee scam.", "advance-fee"),
    R("prize", 0.6, /\b(you(?:'ve| have)? (?:have )?(?:won|been (?:selected|chosen|picked))|congratulations|winner|lucky (?:winner|draw|customer)|raffle|jackpot|grant|empowerment|palliative|cbn (?:grant|support|loan)|free (?:money|data|airtime|iphone)|claim (?:your )?(?:prize|reward|gift|grant))\b/i,
      "It says you won or were selected for free money, a grant or a prize you never entered for.", "prize"),
    R("invest", 0.55, /\b(double your (?:money|investment)|guaranteed (?:returns?|profit|income)|(?:100|200|300|500)\s?% (?:profit|returns?|roi)|daily (?:returns?|profit|income|roi)|weekly (?:returns?|profit|roi)|risk[\s-]?free|get rich|passive income|roi|forex (?:signal|trading) (?:group|investment)|crypto (?:mining|investment|doubling)|ponzi|invest(?:ment)? (?:platform|plan|package)|binary options|trading bot)\b/i,
      "It promises fast, guaranteed or huge returns on money. Real investments never guarantee profit, and this is how Ponzi schemes recruit.", "investment"),
    R("flashcredit", 0.55, /\b(?:wrong(?:ly)? (?:transfer|sent|credit|payment|alert)|mistak(?:en|enly) (?:sent|transferred|credited|paid)|sent (?:it|money|₦?\s?\d[\d,]*) (?:to you )?by mistake|refund (?:me|it|back)|please (?:return|send back|reverse)|reversal)\b/i,
      "It claims money was sent to you by mistake and asks you to send it back. Often there is no real credit, or it is a fake alert.", "fake-alert"),
    R("fakealert", 0.45, /\b(credit alert|credited with|has been credited|you (?:have )?received ₦|transaction alert)\b[^.]{0,80}\b(click|link|http|www|confirm|call|whatsapp|reply|pending|claim|release|unlock)\b/i,
      "A \"credit alert\" that tells you to click, call or reply is fake. A real alert comes from your bank's own short code and needs nothing from you.", "fake-alert"),
    R("job", 0.4, /\b(work from home|earn ₦?\s?\d[\d,]*(?:k)?\s*(?:daily|per day|weekly|a day|every day)|no experience (?:needed|required)|part[\s-]?time (?:job|work)[^.]{0,40}(?:earn|₦)|(?:online|remote) (?:job|task|assistant) (?:opportunity|available)|hiring now[^.]{0,40}(?:whatsapp|telegram)|like (?:and )?(?:subscribe|follow)[^.]{0,40}earn|complete (?:simple )?tasks? (?:and )?(?:earn|get paid))\b/i,
      "It offers easy money for little or no work. Fake job offers like this lead to fee requests or stolen details.", "job"),
    R("moveapp", 0.3, /\b(?:contact|chat|message|text|reach|dm|join)\b[^.]{0,40}\b(on )?(whatsapp|telegram|signal)\b|\bwa\.me\/|\bt\.me\//i,
      "It wants to take you to WhatsApp or Telegram, away from a place where it can be reported.", "move"),
    R("romance", 0.55, /\b(my (?:late )?(?:husband|wife)|i am (?:a )?(?:widow|widower|soldier|army|navy|us army|engineer on (?:an )?oil rig|doctor with)|inheritance|next of kin|unclaimed (?:funds?|fortune)|transfer (?:the )?(?:funds?|sum|\$)|(?:\$|usd)\s?\d[\d,.]*\s?(?:million|m)\b|beneficiary of)\b/i,
      "It tells a story about a big sum, an inheritance or a faraway person who needs your help. These are advance-fee and romance scams.", "419"),
    R("giftcard", 0.6, /\b(gift ?cards?|itunes card|google play card|steam card|amazon card|vanilla card)\b[^.]{0,60}\b(buy|send|pay|code|scratch)|\b(buy|send|pay)\b[^.]{0,40}\bgift ?cards?\b/i,
      "It asks for gift cards as payment. Only scammers do that.", "giftcard"),
    R("crypto", 0.3, /\b(0x[a-f0-9]{40}|bc1[a-z0-9]{20,}|(?:^|\s)[13][a-km-zA-HJ-NP-Z1-9]{25,34}(?:\s|$)|usdt|trc20|erc20|wallet address|send (?:btc|bitcoin|eth|usdt))\b/i,
      "It asks for crypto to a wallet address. Crypto payments cannot be reversed.", "crypto"),
    R("simlink", 0.4, /\b(nin[\s-]?(?:sim )?link(?:age|ing)?|link your (?:nin|sim)|sim (?:registration|re-?registration|swap)|(?:nin|sim) (?:deadline|expires?|will be (?:barred|blocked)))\b/i,
      "It uses NIN or SIM-linking deadlines to scare you. Linking is done only at your network's official shops and app.", "phish"),
    R("loanthreat", 0.6, /\b(we will (?:send|post|share|expose|call)[^.]{0,40}(?:contacts?|friends|family|phone ?book|gallery|photos?)|your (?:contacts?|photos?) (?:will be|to)|defaulter|loan (?:recovery )?(?:agent|officer)[^.]{0,40}(?:court|police|arrest))\b/i,
      "It threatens to shame you to your contacts or take you to court over a loan. That is how illegal loan apps harass people.", "loan"),
    R("delivery", 0.4, /\b(your (?:parcel|package|shipment|order|delivery)|customs?|courier)\b[^.]{0,80}\b(held|pending|stuck|failed|unpaid|reschedule|fee|pay|confirm|address)\b/i,
      "It says a parcel is stuck and you must pay or confirm details. This is a common fake delivery message.", "delivery"),
    R("dear", 0.1, /\b(dear (?:customer|beneficiary|user|sir\/madam|valued customer|account holder|winner|friend|client)|dearest|attention beneficiary)\b/i,
      "It does not use your name. Real messages from your bank know who you are.", "generic"),
    R("secret", 0.2, /\b(don'?t (?:tell|inform|let) (?:anyone|anybody|your (?:family|bank|husband|wife))|keep (?:this|it) (?:secret|confidential|private)|between (?:us|you and me))\b/i,
      "It tells you to keep this secret. Scammers do this so nobody can warn you.", "pressure"),
    R("remote", 0.7, /\b(anydesk|teamviewer|quicksupport|remote (?:access|support|control)|install (?:this )?app to (?:verify|claim|receive|reverse))\b/i,
      "It wants you to install a remote-control app. That lets a stranger empty your bank app.", "remote"),
  ];

  // Safe-looking things that reduce suspicion a little only when there is nothing else wrong.
  const CALM = /\b(do not share (?:your )?(?:otp|pin|password)|never share|if you did not (?:request|initiate)|call the number (?:at the back|on the back) of your card)\b/i;

  function advice(tags) {
    const a = [];
    const has = (...t) => t.some((x) => tags.has(x));
    a.push("Do not click any link, call any number in the message, or reply.");
    if (has("code", "secret")) a.push("If you already shared a code or PIN, call your bank now using the number on the back of your card and ask them to block it.");
    if (has("advance-fee", "job", "prize", "419")) a.push("Never pay money to receive money, a job or a prize.");
    if (has("investment")) a.push("Check any investment company with the SEC Nigeria before putting in money. If it guarantees profit, walk away.");
    if (has("fake-alert")) a.push("Check your balance in your own bank app, not from a message. Never send money back to a stranger. If it was real, your bank can reverse it.");
    if (has("phish")) a.push("If you worry about the account, open the bank's own app or type its website yourself.");
    if (has("loan")) a.push("Do not pay a harasser. Report the loan app to your bank and to the police.");
    if (has("remote")) a.push("Uninstall any remote-control app and call your bank from another phone.");
    a.push("Report it to your bank's official line and to the police cybercrime unit. Warn the person who sent it to you if they forwarded it.");
    return a;
  }

  function check(input) {
    const text = String(input || "").slice(0, 4000).trim();
    if (text.length < 3) return { verdict: "empty", score: 0, reasons: [], links: [], advice: [] };
    const reasons = [], tags = new Set();
    let keep = 1; // probability nothing is wrong
    const push = (w, text, tag) => { reasons.push({ w, text }); keep *= 1 - w; if (tag) tags.add(tag); };

    for (const rule of RULES) if (rule.re.test(text)) push(rule.w, rule.reason, rule.tag);

    const urls = extractUrls(text);
    const links = urls.map(checkLink);
    for (const l of links) for (const f of l.flags) { reasons.push({ w: f.w, text: f.text + " (" + l.host + ")" }); keep *= 1 - f.w; tags.add("phish"); }
    const official = links.filter((l) => l.official);

    // Many capital letters and exclamation marks.
    const letters = text.replace(/[^A-Za-z]/g, "");
    if (letters.length > 25 && letters.replace(/[^A-Z]/g, "").length / letters.length > 0.6) push(0.12, "It is written mostly in capital letters, which is how many scam texts look.", "pressure");
    if ((text.match(/!/g) || []).length >= 4) push(0.08, "It has lots of exclamation marks.", "pressure");

    // A phone number from abroad claiming to be local, or a plain number request.
    if (/\+(?!234)\d{8,}/.test(text) && /(bank|gtb|access|zenith|uba|first ?bank|opay|palmpay|nin|cbn)/i.test(text)) push(0.3, "It gives a foreign phone number while talking about a Nigerian bank or agency.", "phish");

    let score = 1 - keep;
    // A message that only warns people not to share codes, with no other signs, is likely genuine.
    if (CALM.test(text) && reasons.length <= 1 && !links.some((l) => l.flags.length)) score = Math.min(score, 0.2);
    // A bank's real link on its own is fine, but a real link inside a message that also asks for secrets is still bad.
    score = Math.min(0.99, score);

    const verdict = score >= 0.6 ? "scam" : score >= 0.3 ? "suspicious" : "nothing";
    reasons.sort((a, b) => b.w - a.w);
    const nothing = verdict === "nothing";
    return {
      verdict, score: Math.round(score * 100),
      reasons: reasons.map((r) => r.text),
      links: links.map((l) => ({ url: l.url, host: l.host, official: l.official || null, risky: l.flags.length > 0 })),
      official: official.map((l) => ({ host: l.host, name: l.official })),
      advice: nothing ? [] : advice(tags),
    };
  }

  return { check, checkLink, extractUrls };
});
