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
    "NCC": ["ncc.gov.ng", "verifymydevice.gov.ng"], "BVN / NIBSS": ["nibss-plc.com.ng"], "EFCC": ["efcc.gov.ng"], "Nigeria Customs": ["customs.gov.ng"],
    "SEC Nigeria": ["sec.gov.ng"], "DStv": ["dstv.com"], "GOtv": ["gotvafrica.com"], "FairMoney": ["fairmoney.io"], "Carbon": ["getcarbon.co"],
  };
  const BRAND_WORDS = {
    gtbank: "GTBank", gtco: "GTBank", guaranty: "GTBank", access: "Access Bank", zenith: "Zenith Bank", firstbank: "First Bank", uba: "UBA",
    opay: "Opay", palmpay: "Palmpay", kuda: "Kuda", moniepoint: "Moniepoint", fidelity: "Fidelity Bank", sterling: "Sterling Bank",
    wema: "Wema Bank", stanbic: "Stanbic IBTC", ecobank: "Ecobank", polaris: "Polaris Bank", flutterwave: "Flutterwave", paystack: "Paystack",
    mtn: "MTN", airtel: "Airtel", nimc: "NIN / NIMC", cbn: "CBN", firs: "FIRS", jamb: "JAMB", dhl: "DHL", jumia: "Jumia", paypal: "PayPal", binance: "Binance",
    whatsapp: "WhatsApp", facebook: "Facebook", ncc: "NCC", verifymydevice: "NCC", bvn: "BVN / NIBSS", nibss: "BVN / NIBSS", nin: "NIN / NIMC",
    efcc: "EFCC", dstv: "DStv", gotv: "GOtv", fairmoney: "FairMoney",
  };
  // Short names (uba, mtn, nin...) hide inside ordinary words (cuba, dubai, nine), so they only count as a whole
  // part of the address or joined to a typical bait word (ubabank, mtnpromo, securecbn).
  const BAIT = "bank|ng|nigeria|online|secure|verify|login|support|promo|app|portal|update|kyc|grant|reward|alert|care|help|link|my";
  function brandIn(host) {
    const label = norm(host.replace(/[-_.]/g, ""));
    const words = host.split(/[.-]/).map(norm);
    for (const [k, name] of Object.entries(BRAND_WORDS)) {
      if (k.length > 4) { if (label.includes(k)) return name; continue; }
      const re = new RegExp("^(?:(?:" + BAIT + ")" + k + "|" + k + "(?:" + BAIT + ")?)$");
      if (words.some((w) => re.test(w))) return name;
    }
    return null;
  }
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
    if (/\.apk(?:$|[?#])/i.test(url)) flags.push({ w: 0.6, text: "It downloads an app file (.apk) from outside the Play Store. Such apps can read your texts and empty your bank app." });
    if (/^http:\/\//i.test(url)) flags.push({ w: 0.1, text: "It is not a secure (https) link." });
    if (host.split(".").length >= 5) flags.push({ w: 0.2, text: "The address has too many parts, a trick to hide the real site." });
    if (/@/.test(url.replace(/^https?:\/\//i, "").split("/")[0])) flags.push({ w: 0.5, text: "The link contains an @ sign, a trick to send you to a different site." });

    // Looks like a bank / service but is not their real website.
    const words = host.split(/[.-]/).map(norm);
    let brandHit = brandIn(host);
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
  // Money in the ways Nigerians write it: ₦5,000, N5,000, NGN 5000, 5k, 50k, $200, 100 USDT.
  const MONEY = String.raw`(?:(?:₦|\$|#|\bngn|\bn|\busdt?)\s?\d[\d,]*(?:\.\d+)?\s?(?:k|m|million)?\b|\b\d[\d,]*(?:\.\d+)?\s?(?:k|m|million|naira|usdt|dollars?)\b)`;
  const M = (src, flags = "i") => new RegExp(src.replace(/MONEY/g, MONEY), flags);
  const ASK = String.raw`(?:send|share|give|tell|forward|reply(?: with)?|provide|confirm|read|enter|submit|drop|type|update|verify)`;
  const SECRET = String.raw`(?:card\s*pin|atm\s*pin|transaction pin|(?:your|4[\s-]?digit) pin|cvv|cvc|card number|card details|expiry date|bvn|nin number|full card)`;
  const FEEWORD = String.raw`(?:registration|processing|activation|clearance|delivery|shipping|insurance|admin(?:istrative)?|verification|application|training|document(?:ation)?|release|unlock|withdrawal|upfront|advance|commitment|starter|kit|interview|medical|screening|uniform|aptitude|test portal|sponsorship|inspection|recovery|booking|upgrade|tax|vat|transfer charges?)`;

  const R = (id, w, re, reason, tag, onClean) => ({ id, w, re, reason, tag, onClean });
  const RULES = [
    // onClean: matched against the text with warnings like "never share your PIN" taken out.
    R("otp", 0.7, M(String.raw`\b(?:otp|one[\s-]?time (?:pass(?:word|code)|pin)|verification code|token code|security code|\d[\s-]?digit code|code (?:we|i) (?:sent|send)|the code (?:sent|we))\b[^.]{0,60}\b${ASK}\b|\b${ASK}\b[^.]{0,60}\b(?:otp|one[\s-]?time|verification code|token code|security code|\d[\s-]?digit code)\b`),
      "It asks you to share a code (OTP or verification code). No real bank, shop or agent ever needs the code sent to your phone.", "code", true),
    R("codemistake", 0.7, /\bcode\b[^.]{0,50}\b(?:by mistake|mistakenly|wrongly)\b|\b(?:by mistake|mistakenly)\b[^.]{0,40}\bcode\b|\bcode (?:don )?enter your (?:phone|line)\b/i,
      "It says a code was sent to you \"by mistake\" and asks for it back. That code is the key to your WhatsApp or bank account.", "code"),
    R("pin", 0.75, M(String.raw`\b${ASK}\b[^.]{0,60}\b${SECRET}|\b${SECRET}[^.]{0,30}\b(?:to (?:receive|claim|activate|unlock|verify)|for verification|so (?:we|i) can)\b`),
      "It asks for private details such as your PIN, CVV, card number, BVN or NIN. Banks do not ask for these by message or call.", "secret", true),
    R("password", 0.6, /\b(password|passcode|login details|log[\s-]?in details|internet banking details)\b[^.]{0,40}\b(send|share|give|confirm|verify|update|enter)|\b(send|share|give|confirm|verify|update|enter)\b[^.]{0,40}\b(password|passcode|login details)\b/i,
      "It asks for your password or login details.", "secret", true),
    R("urgency", 0.25, /\b(urgent(?:ly)?|immediately|within (?:\d+|one|two|24|48) ?(?:hours?|hrs?|mins?|minutes?|days?)|right now|asap|expires? (?:today|soon)|ends today|last chance|final (?:notice|warning)|act now|before it'?s too late|today only|before (?:midnight|friday|tomorrow)|limited slots?|only (?:a )?few (?:left|slots)|sharp sharp|quick quick|now now)\b/i,
      "It pushes you to hurry. Scammers rush you so you do not stop and think.", "pressure"),
    R("threat", 0.4, /\b(accounts? (?:will be|has been|is) (?:blocked|suspended|closed|deactivated|restricted|frozen|disabled|banned)|(?:blocked|suspended|restricted|deactivated) (?:account|sim|line)|sim (?:will be|has been) (?:blocked|barred|deactivated)|will be (?:arrested|prosecuted|jailed|blocked|barred|frozen|banned|disconnected|deactivated)|be arrested|legal action|your line will be|(?:avoid|prevent) (?:disconnection|suspension|blocking)|(?:don|go) block|(?:dem|we|they) go (?:close|block)|has been restricted)\b/i,
      "It threatens to block or close something unless you act. Real banks and networks do not do this over a text link.", "pressure"),
    R("lawthreat", 0.35, /\b(flagged for (?:money laundering|fraud|terrorism|illegal)|(?:investigating|police|efcc|dss) officer\b[^.]{0,40}\b(?:call|contact)|(?:call|contact)\b[^.]{0,40}\b(?:investigating|police|efcc|dss) officer)\b/i,
      "It claims an agency is after you and tells you to call an \"officer\". Police and the EFCC do not settle cases by text and phone payment.", "pressure"),
    R("verify", 0.35, /\b(verify|validate|confirm|update|re-?activate|unlock|secure|restore|complete)\b[^.]{0,30}\b(your |it )?(account|details|bvn|nin|sim|wallet|profile|identity|information|kyc|device|registration)\b|\bupdate am\b|\bincomplete kyc\b/i,
      "It tells you to \"verify\" or \"update\" your account through a link or reply, which is how accounts get stolen.", "phish"),
    R("fee", 0.65, M(String.raw`\b(?:pay|send|deposit|transfer|make (?:a )?payment of)\b[^.]{0,50}\b${FEEWORD}\s*(?:fee|charge|payment|cost|levy)s?\b|\b(?:pay|send|deposit|transfer|register(?:ation)? with)\b[^.]{0,15}MONEY[^.]{0,40}\b${FEEWORD}\b|\b${FEEWORD} (?:fee|charge)s?\b[^.]{0,40}MONEY`),
      "It asks you to pay a fee first before you get money, a job, a parcel or a loan. That is the classic advance-fee scam.", "advance-fee"),
    R("prize", 0.6, M(String.raw`\b(?:(?:you(?:'ve| have)?|has|have|don|don') (?:have )?(?:won|win|been (?:selected|chosen|picked))\b[^.]{0,60}(?:MONEY|prize|promo|draw|lottery|reward|cash|iphone|car\b|giveaway|grant|bonus|gift|airtime|data)|(?:chosen|selected) to (?:receive|get)|lucky (?:winner|draw|customer)|raffle|jackpot|(?:empowerment|cbn|fg|federal government|government|youth|nersi|palliative|business|covid|tradermoni|survival) (?:grant|fund|support|loan)|grant of MONEY|MONEY (?:\w+ )?grant|apply for (?:the |this )?grant|palliative|free (?:\d+\s?gb )?(?:money|data|airtime|iphone|pos|recharge|cash)|claim (?:your )?(?:prize|reward|gift|grant|money)|(?:christmas|xmas|new year|anniversary|festive|sallah|easter|valentine) (?:reward|gift|bonus|promo|giveaway|package|grant|cash)|(?:congratulations|congrats)\b[^.]{0,60}(?:won|win)\b[^.]{0,40}(?:MONEY|prize|promo|reward|cash))`),
      "It says you won or were selected for free money, a grant or a prize you never entered for.", "prize"),
    R("invest", 0.55, M(String.raw`\b(?:double your (?:money|investment)|guaranteed (?:returns?|profit|income)|(?:100|200|300|500)\s?% (?:profit|returns?|roi)|daily (?:returns?|profit|income|roi)|weekly (?:returns?|profit|roi)|risk[\s-]?free|get rich|passive income|roi|forex (?:signal|trading) (?:group|investment)|crypto (?:mining|investment|doubling)|ponzi|invest(?:ment)? (?:platform|plan|package)|binary options|trading bot|(?:invest|put|deposit|contribute|drop|pay in)\s+MONEY[^.]{0,40}\b(?:get|collect|receive|earn|withdraw|cash out)\s+MONEY)`),
      "It promises fast, guaranteed or huge returns on money. Real investments never guarantee profit, and this is how Ponzi schemes recruit.", "investment"),
    R("recruitpeople", 0.3, M(String.raw`\b(?:bring|refer|invite|recruit) (?:\d+|two|three|four|five|ten) (?:people|persons|friends|members|downlines?)\b[^.]{0,40}(?:bonus|earn|get|commission|MONEY)`),
      "It pays you to bring in more people. That is how Ponzi and \"contribution\" schemes spread.", "investment"),
    R("norisk", 0.25, /\b(?:no risk(?: at all)?|e no get risk|zero risk|no loss)\b/i,
      "It swears there is no risk. Every real investment can lose money.", "investment"),
    R("flashcredit", 0.55, /\b(?:wrong(?:ly)? (?:transfer|sent|credit|payment|alert)|mistak(?:en|enly) (?:sen[dt]|transfer(?:red)?|credit(?:ed)?|paid|pay)|sent (?:it|money|₦?\s?\d[\d,]*) (?:to you )?by mistake|refund (?:me|it|back)|please (?:return|send back|reverse)|reversal|(?:send|return|refund) (?:it|am|the money|my money) back)\b/i,
      "It claims money was sent to you by mistake and asks you to send it back. Often there is no real credit, or it is a fake alert.", "fake-alert"),
    R("fakealert", 0.45, /\b(credit alert|credited with|has been credited|you (?:have )?received ₦|transaction alert)\b[\s\S]{0,120}?\b(click|link|http|www|confirm|call|whatsapp|reply|pending|claim|release|unlock)\b/i,
      "A \"credit alert\" that tells you to click, call or reply is fake. A real alert comes from your bank's own short code and needs nothing from you.", "fake-alert"),
    R("pendingalert", 0.45, /\b(?:alert (?:will|go|should|is about to) (?:soon )?(?:drop|come|enter|reflect|show)|(?:will|go|should) reflect (?:soon|within|in|later)|(?:see|check) (?:the|my) (?:receipt|screenshot|slip)|network (?:is slow|dey do anyhow|is bad)[^.]{0,40}alert)\b/i,
      "It says the payment alert \"will drop soon\" or points to a receipt. Fake transfers and edited receipts work this way: nothing ever arrives.", "fake-alert"),
    R("releasegoods", 0.3, /\b(?:release|send|give me) (?:the|my) (?:goods|items?|phone|order|product)\b[^.]{0,30}(?:now|today|quick|hurry|make i|i(?:'m| am) in a hurry)?|\babeg release\b/i,
      "It pushes you to hand over goods before you have checked the money in your own bank app.", "fake-alert"),
    R("job", 0.4, M(String.raw`\b(?:work from home|earn\s+MONEY\s*(?:daily|per day|weekly|every week|a day|every day|per week)|(?:pay|pays) MONEY (?:every|per|a) (?:day|week)|no experience (?:needed|required)|part[\s-]?time (?:job|work)[^.]{0,40}(?:earn|₦)|(?:online|remote) (?:job|task|assistant) (?:opportunity|available)|hiring now[^.]{0,40}(?:whatsapp|telegram)|like (?:and )?(?:subscribe|follow)[^.]{0,40}earn|complete (?:simple )?tasks? (?:and )?(?:earn|get paid)|free visa sponsorship|no ielts|(?:you have been|you've been) shortlisted)`),
      "It offers easy money for little or no work. Fake job offers like this lead to fee requests or stolen details.", "job"),
    R("tasklike", 0.4, /\b(?:get paid|paid|earn money) (?:to|for) (?:like|liking|follow|following|watch|watching|subscrib)|\bliking (?:youtube|tiktok|instagram|facebook) (?:videos?|posts?)\b/i,
      "It pays you to like or watch videos. These \"task\" jobs end with you paying to withdraw or to reach the next level.", "job"),
    R("moveapp", 0.3, /\b(?:contact|chat|message|text|reach|dm|join)\b[^.]{0,40}\b(on |for )?(whatsapp|telegram|signal)\b|\bwa\.me\/|\bt\.me\//i,
      "It wants to take you to WhatsApp or Telegram, away from a place where it can be reported.", "move"),
    R("romance", 0.55, /(?:\b(?:my (?:late )?(?:husband|wife)|i am (?:a )?(?:widow|widower|soldier|army|navy|us army|engineer on (?:an )?oil rig|doctor with)|i be (?:a )?(?:us |american )?(?:soldier|army)|(?:us|american|un) soldier|inheritance|next of kin|unclaimed (?:funds?|fortune)|transfer (?:the )?(?:funds?|sum)|beneficiary of)\b|(?:\$|usd)\s?\d[\d,.]*\s?(?:million|m)\b)/i,
      "It tells a story about a big sum, an inheritance or a faraway person who needs your help. These are advance-fee and romance scams.", "419"),
    R("giftcard", 0.6, /\b(gift ?cards?|itunes card|google play card|steam card|amazon card|vanilla card)\b[^.]{0,60}\b(buy|send|pay|code|scratch)|\b(buy|send|pay)\b[^.]{0,40}\bgift ?cards?\b/i,
      "It asks for gift cards as payment. Only scammers do that.", "giftcard"),
    R("crypto", 0.3, /\b(0x[a-f0-9]{40}|bc1[a-z0-9]{20,}|(?:^|\s)[13][a-km-zA-HJ-NP-Z1-9]{25,34}(?:\s|$)|usdt|trc20|erc20|wallet address|send (?:btc|bitcoin|eth|usdt))\b/i,
      "It asks for crypto to a wallet address. Crypto payments cannot be reversed.", "crypto"),
    R("simlink", 0.4, /\b(?:nin|sim|line|device|phone)\b[^.]{0,40}\b(?:deadline|expires?|barred|blocked|block|disconnect(?:ed|ion)?|not verified)\b|\b(?:deadline|barred|blocked|block)\b[^.]{0,40}\b(?:nin|sim)\b/i,
      "It uses NIN, SIM or phone-verification deadlines to scare you. You check your phone only at your network's shop, *315# or the NCC's own .gov.ng site.", "phish"),
    R("loanthreat", 0.6, /\b((?:we|i) (?:will|go|shall) (?:send|post|share|expose|broadcast|call)[^.]{0,40}(?:contacts?|friends|family|phone ?book|gallery|photos?|pictures?)|your (?:contacts?|photos?|pictures?) (?:will be|to)|defaulter|say you be (?:thief|fraudster|ole)|loan (?:recovery )?(?:agent|officer)[^.]{0,40}(?:court|police|arrest))\b/i,
      "It threatens to shame you to your contacts or take you to court over a loan. That is how illegal loan apps harass people.", "loan"),
    R("delivery", 0.4, /\b(your (?:parcel|package|shipment|order|delivery)|customs?|courier)\b[^.]{0,80}\b(held|pending|stuck|failed|unpaid|reschedule|fee|pay|confirm|address|clearance)\b/i,
      "It says a parcel is stuck and you must pay or confirm details. This is a common fake delivery message.", "delivery"),
    R("auction", 0.3, /\b(?:customs|police|efcc) auction|seized (?:cars?|vehicles?|goods|toyota|lexus|honda)\b/i,
      "It sells \"seized\" cars or goods from an agency auction. Real auctions are announced on the agency's own website, not by private message.", "advance-fee"),
    R("upgrade", 0.65, /\b(?:upgrade|increase|boost|change) (?:your )?(?:utme |jamb |waec |neco |exam )?(?:score|result|grade)s?\b|\b(?:score|result)s? (?:can|will) be (?:upgraded|increased|changed)|\binsider\b/i,
      "It offers to change an exam score or result for money. Nobody can do this, and JAMB, WAEC and NECO warn about it.", "advance-fee"),
    R("sharelink", 0.5, /\bshare (?:this|the) (?:link|message)\b[^.]{0,40}\b(?:\d+|five|ten) (?:whatsapp )?(?:groups?|contacts?|friends|people)|\bshare (?:it )?(?:with|to) (?:\d+|five|ten) (?:whatsapp )?(?:groups?|contacts?|friends)|\bforward (?:this|it) to (?:\d+|five|ten)\b/i,
      "It makes you share a link with groups to \"activate\" a reward. That spreads the scam and collects numbers; there is no reward.", "phish"),
    R("apkbait", 0.3, /\bopen (?:your|the) (?:card|gift|greeting|surprise)\b|\bdownload (?:this|the|our) (?:app|apk|file)\b/i,
      "It asks you to open a \"card\" or download an app from a link. These links install apps that read your texts and bank codes.", "remote"),
    R("vote", 0.45, /\bvote for (?:my|our) (?:niece|nephew|daughter|son|child|kid|friend|cousin|sister|brother|baby)\b|\bhelp (?:me |us )?vote\b/i,
      "It asks you to \"vote\" through a link. This trick is used to take over WhatsApp accounts.", "phish"),
    R("bait", 0.45, /\b(?:look|see) (?:at )?what (?:someone|somebody|they|people) (?:posted|said|wrote|uploaded) about you|\bis this you in (?:this|the) (?:video|picture|photo)\b/i,
      "It teases you with something \"posted about you\" to make you click. This is a common way to steal accounts.", "phish"),
    R("newnumber", 0.45, /\b(?:this is my new (?:number|line)|my new number is this|na me,? i dey use|it'?s me,? (?:i'?m )?using)\b/i,
      "It says it is someone you know on a new number. Call their old number or ask a question only they can answer before you send anything.", "impersonation"),
    R("phonestory", 0.2, /\b(?:i dey use (?:my )?(?:friend|another|person)(?:'s)? phone|(?:using|on) (?:a|my) friend'?s? phone|my phone (?:fell|got stolen|was stolen|spoil|don spoil|is bad|fell inside|got spoilt|was snatched))\b/i,
      "It explains why the person is on a strange number, a story impostors use.", "impersonation"),
    R("askmoney", 0.2, M(String.raw`\b(?:send|transfer|lend me|borrow me)\b[^.]{0,20}MONEY[^.]{0,30}\b(?:to this (?:account|number)|urgent(?:ly)?|quick|now|asap)\b`),
      "It asks for money to be sent straight away to an account in the message.", "impersonation"),
    R("explainlater", 0.25, /\b(?:i(?:'ll| will| go) explain(?: later| when| everything)?|send (?:it )?to this account|don'?t call,? i'?m in a meeting)\b/i,
      "It asks for money with no explanation, \"I will explain later\". Impostors avoid questions.", "impersonation"),
    R("dear", 0.1, /\b(dear (?:customer|beneficiary|user|sir\/madam|valued customer|account holder|winner|friend|client|subscriber)|dearest|attention beneficiary)\b/i,
      "It does not use your name. Real messages from your bank know who you are.", "generic"),
    R("secret", 0.2, /\b(don'?t (?:tell|inform|let) (?:anyone|anybody|your (?:family|bank|husband|wife))|keep (?:this|it) (?:secret|confidential|private)|between (?:us|you and me))\b/i,
      "It tells you to keep this secret. Scammers do this so nobody can warn you.", "pressure"),
    R("remote", 0.7, /\b(anydesk|teamviewer|quicksupport|remote (?:access|support|control)|install (?:this )?app to (?:verify|claim|receive|reverse))\b/i,
      "It wants you to install a remote-control app. That lets a stranger empty your bank app.", "remote"),
  ];

  // Warnings such as "Never share your PIN or OTP with anyone" contain the same words as a request.
  // They are removed before the code and PIN rules run, so real bank messages are not flagged.
  const WARNINGS = /\b(?:never|do not|don'?t|dont|no (?:go|dey)|we will never|will never)\s+(?:ever\s+)?(?:share|give|send|tell|disclose|reveal|ask(?: you)? for|ask)\b[^.!?\n]*/gi;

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
    if (has("remote")) a.push("Uninstall any remote-control app or app you installed from a link, and call your bank from another phone.");
    if (has("impersonation")) a.push("Call the person on the number you already have for them, or ask something only they would know, before you send money.");
    a.push("Report it to your bank's official line and to the police cybercrime unit. Warn the person who sent it to you if they forwarded it.");
    return a;
  }

  function check(input) {
    const text = String(input || "").slice(0, 4000).trim();
    if (text.length < 3) return { verdict: "empty", score: 0, reasons: [], links: [], advice: [] };
    const reasons = [], tags = new Set();
    let keep = 1; // probability nothing is wrong
    const push = (w, text, tag) => { reasons.push({ w, text }); keep *= 1 - w; if (tag) tags.add(tag); };

    const clean = text.replace(WARNINGS, " ");
    for (const rule of RULES) if (rule.re.test(rule.onClean ? clean : text)) push(rule.w, rule.reason, rule.tag);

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
