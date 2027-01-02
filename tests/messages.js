// Test messages for the CheckAm engine.
// Written for these tests, modelled on patterns reported in Nigeria (see tests/SOURCES.md).
// Phone numbers, account numbers and links are made up. lang: "en" or "pcm" (Nigerian Pidgin).
// kind is only a label to help read failures.

const scams = [
  // ---- original 16 ----
  { lang: "en", kind: "bank phishing", text: "Dear customer, your GTBank account will be suspended. Verify now at http://gtbank-verify.xyz/login and send the OTP sent to you" },
  { lang: "en", kind: "prize", text: "CONGRATULATIONS!!! You have won N5,000,000 in the MTN lucky draw. Pay a N15,000 processing fee to claim your prize" },
  { lang: "en", kind: "wrong transfer", text: "Hello I mistakenly sent N45,000 to your account please send it back urgently, I will give you 5k for your trouble" },
  { lang: "en", kind: "investment", text: "Invest N50,000 and get N200,000 in 7 days. 100% guaranteed returns! Join our WhatsApp group wa.me/2340000000000" },
  { lang: "en", kind: "NIN-SIM", text: "Your NIN-SIM linkage deadline expires today, your line will be barred. Click http://bit.ly/3xYz12 to update your NIN" },
  { lang: "en", kind: "job fee", text: "Hiring now! Work from home and earn N20,000 daily, no experience needed. Pay N5,000 registration fee. Contact us on Telegram" },
  { lang: "en", kind: "delivery", text: "Your parcel is held at customs. Pay a delivery fee of N3,500 at www.dhl-ng-delivery.top to reschedule" },
  { lang: "en", kind: "fake alert", text: "Your account has been credited with N150,000. Click http://opay-claim.click to confirm and release the funds" },
  { lang: "en", kind: "419", text: "Good day, I am a widow with an inheritance of $4.5 million. I need a trustworthy person as next of kin to transfer the funds, keep this secret" },
  { lang: "en", kind: "grant", text: "CBN empowerment grant: you have been selected for N100,000. Send your BVN and card pin to receive" },
  { lang: "en", kind: "code theft", text: "Please share the verification code we sent to your phone so we can reverse the wrong transfer" },
  { lang: "en", kind: "remote app", text: "To receive the refund install AnyDesk and give me the code" },
  { lang: "en", kind: "loan threat", text: "Your loan is overdue. We will send your photos to all contacts in your phone book unless you pay today" },
  { lang: "en", kind: "gift card", text: "Dear beneficiary, send gift cards worth $200 to unlock your pending payment" },
  { lang: "en", kind: "bank phishing", text: "Final warning: Access Bank account blocked. Confirm your details at http://accessbnk-secure.com" },
  { lang: "en", kind: "bare link", text: "http://192.168.4.5/login/zenith" },

  // ---- fake government and network notices ----
  { lang: "en", kind: "fake NCC device check", text: "NCC: Your phone is not verified on the national device register. Verify within 24 hours or it will be blocked: https://verifymydevice.com.ng and pay the N1,500 verification fee" },
  { lang: "en", kind: "fake NCC device check", text: "Dear subscriber, your device registration is incomplete. Complete it now at secure-verifymydevice.ng to avoid disconnection" },
  { lang: "en", kind: "fake CBN notice", text: "Central Bank of Nigeria: all accounts without updated BVN details will be frozen on Friday. Update yours here https://cbn-bvn-portal.online" },
  { lang: "en", kind: "fake EFCC", text: "EFCC: Your account has been flagged for money laundering. Call the investigating officer on 0800 000 0000 immediately or you will be arrested" },
  { lang: "en", kind: "result upgrade", text: "JAMB: Your 2027 UTME score can be upgraded by an insider. Pay N15,000 and your new result will show on the portal in 48 hours" },
  { lang: "en", kind: "customs auction", text: "Nigeria Customs auction: seized Toyota Camry 2015 going for N750,000. Pay N50,000 inspection fee to book your car. Only few left" },

  // ---- year-end giveaways and grants ----
  { lang: "en", kind: "fake promo", text: "Opay Christmas reward: You have been chosen to receive N5,000. Claim before midnight at http://opay-xmas-reward.online" },
  { lang: "en", kind: "fake grant", text: "FG NERSI grant: Nigerians can now apply for N50,000 support. Apply here https://nersi-grant.site and share with 10 groups to activate your payment" },
  { lang: "en", kind: "free data share", text: "Free 10GB data and N5,000 airtime to celebrate our wedding! Enter your number and share this link to 5 WhatsApp groups: http://wedding-gift-data.xyz" },
  { lang: "en", kind: "greeting card app", text: "Happy New Year 2027! You have received a special New Year gift. Open your card: https://newyear-card.top/greeting.apk" },
  { lang: "en", kind: "free POS grant", text: "Hello, you qualify for a free Moniepoint POS and N200,000 business grant. Send your full name, BVN and the OTP we will send you now" },
  { lang: "en", kind: "fake promo", text: "Your WhatsApp number has won $500 in the WhatsApp anniversary promo. Send your account number and name to claim" },
  { lang: "en", kind: "fake subscription", text: "DStv: your subscription ends today. Get 3 months free when you renew now at dstv-promo.site" },

  // ---- jobs ----
  { lang: "en", kind: "fake EFCC job", text: "EFCC Recruitment 2026: Congratulations, you have been shortlisted. Pay N3,354 for your aptitude test portal before Friday to secure your slot" },
  { lang: "en", kind: "fake NNPC job", text: "NNPC recruitment is ongoing, limited slots. Send N25,000 for medical screening and uniform to the HR officer's account" },
  { lang: "en", kind: "visa job", text: "UK care job with FREE visa sponsorship, no IELTS needed. Pay N350,000 for your Certificate of Sponsorship processing this week" },
  { lang: "en", kind: "task job", text: "Get paid to like TikTok videos and earn N30,000 daily. Register with N10,000 to start. Join our Telegram channel" },
  { lang: "en", kind: "task job", text: "Hi, I'm Ada from the recruitment team. Part-time online job available: earn N15k daily liking YouTube videos. Reply YES to start" },
  { lang: "en", kind: "fake pastor", text: "This is Daddy's personal assistant. The pastor wants to pray for you privately. Pay N5,000 prayer registration fee to this account" },

  // ---- banks, wallets and fake alerts ----
  { lang: "en", kind: "KYC phishing", text: "Your Kuda account has been restricted due to incomplete KYC. Update your NIN and BVN here: kuda-kyc.online" },
  { lang: "en", kind: "card phishing", text: "Zenith Bank: Dear customer, your token has expired. Call our agent to reactivate it and provide your card number and expiry date" },
  { lang: "en", kind: "fake reversal", text: "Access Bank: You have a pending reversal of N89,500. Reply with your account number and the OTP sent to your phone to receive it" },
  { lang: "en", kind: "fake alert", text: "Credit Alert! Acct 01***89 has been credited with NGN250,000.00. Kindly call customer care on 0900 000 0000 to release the pending funds" },
  { lang: "en", kind: "fake transfer", text: "I have paid, check your phone. The network is slow so the alert will drop soon. Please release the goods, I am in a hurry" },
  { lang: "en", kind: "fake receipt", text: "See the receipt, I have sent it. My bank says it will reflect within 24 hours. Please send the goods today and don't worry" },
  { lang: "en", kind: "crypto phishing", text: "Binance: Unusual withdrawal detected on your account. If this wasn't you, secure your account at binance-secure-login.com" },
  { lang: "en", kind: "fake loan", text: "Get a loan of N500,000 in 5 minutes with no collateral. Pay N7,500 insurance fee first to release the money" },

  // ---- investment ----
  { lang: "en", kind: "crypto ponzi", text: "CBEX is back! Deposit 100 USDT today and earn 100% ROI in 30 days. Limited slots, join t.me/cbexreturn" },
  { lang: "en", kind: "festive savings", text: "Festive savings: contribute N20,000 now and collect N60,000 on December 24. Bring 3 people and get a bonus" },
  { lang: "en", kind: "recovery scam", text: "We can recover the money you lost to CBEX. Pay a 10% recovery fee upfront and get your funds back in 72 hours" },

  // ---- WhatsApp takeovers and impersonation ----
  { lang: "en", kind: "code theft", text: "Hi dear, I sent a 6 digit code to your phone by mistake, please send it to me, it's urgent" },
  { lang: "en", kind: "fake support", text: "WhatsApp Support: your account will be banned for breaking our terms. Reply with the 6-digit code we sent to keep it" },
  { lang: "en", kind: "vote scam", text: "Please vote for my niece in the kids talent contest, she is in the final. Tap to vote https://vote-kidsstar.online" },
  { lang: "en", kind: "curiosity bait", text: "Look what someone posted about you http://bit.ly/4abcXY" },
  { lang: "en", kind: "new number", text: "Hi mum, this is my new number. My phone fell inside water. Please send N30,000 to this account, I will explain later" },
  { lang: "en", kind: "house inspection", text: "I am the agent for the flat in Lekki. Pay N150,000 inspection fee before you can view it, many people are interested" },

  // ---- Nigerian Pidgin ----
  { lang: "pcm", kind: "bank phishing", text: "Oga, your BVN don block. Click this link make you update am sharp sharp or dem go close your account: http://bvn-update-ng.xyz" },
  { lang: "pcm", kind: "wrong transfer", text: "Bros abeg I mistakenly transfer 20k enter your account, abeg send am back, na my shop money" },
  { lang: "pcm", kind: "job fee", text: "Work wey dey pay 50k every week, no experience needed. Just pay 5k for registration, chat me for WhatsApp" },
  { lang: "pcm", kind: "prize", text: "Congrats! You don win N1,000,000 for Glo promo. Send N10,000 for processing make dem release your money" },
  { lang: "pcm", kind: "loan threat", text: "You never pay your loan. If you no pay today, we go send your picture to all your contacts say you be thief" },
  { lang: "pcm", kind: "code theft", text: "Abeg I send code enter your phone by mistake, help me send am back" },
  { lang: "pcm", kind: "new number", text: "Na me, I dey use my friend phone. Abeg send 15k to this account quick quick, I go explain" },
  { lang: "pcm", kind: "investment", text: "Put 50k, collect 150k for 7 days, e no get risk at all. Na sure banker" },
  { lang: "pcm", kind: "delivery", text: "Your package dey customs. Pay N4,500 clearance make dem release am today" },
  { lang: "pcm", kind: "419", text: "My dear, I be US soldier for Syria. I get $2.5 million wey I wan send come Nigeria, I need your account" },
  { lang: "pcm", kind: "remote app", text: "Download AnyDesk make I help you reverse the money" },
  { lang: "pcm", kind: "NIN-SIM", text: "MTN: Your line go block today if you no link your NIN. Click http://mtn-nin.click" },
  { lang: "pcm", kind: "fake transfer", text: "I don transfer, network dey do anyhow, the alert go soon enter. Abeg release the goods make I dey go" },
];

const normal = [
  // ---- original 10 ----
  { lang: "en", kind: "chat", text: "Hi, are we still meeting at 4pm tomorrow? I will bring the documents." },
  { lang: "en", kind: "real OTP", text: "Your OTP is 482913. Do not share this code with anyone. GTBank will never ask you for it." },
  { lang: "en", kind: "family", text: "Mum, I just sent the money for light bill. Please confirm when you get it." },
  { lang: "en", kind: "reminder", text: "Reminder: your appointment is on Monday at 10am. Reply YES to confirm." },
  { lang: "en", kind: "shop", text: "Thanks for shopping with us! Your order #4521 has been delivered. Visit https://www.jumia.com.ng to rate your experience." },
  { lang: "en", kind: "work", text: "Meeting notes: we agreed to move the launch to Friday. Please send your slides by Wednesday." },
  { lang: "en", kind: "greeting", text: "Happy new year! Wishing you and your family a blessed 2027." },
  { lang: "en", kind: "invoice", text: "Please find the invoice attached. Payment is due by the end of the month via bank transfer to our company account." },
  { lang: "en", kind: "chat", text: "I'll be late, traffic on Ogui road is terrible" },
  { lang: "en", kind: "real bank link", text: "Log in to your account at https://www.gtbank.com to view your statement." },

  // ---- real bank, wallet and network messages ----
  { lang: "en", kind: "debit alert", text: "Acct:01****89 Amt:NGN5,000.00 DR Desc:POS purchase Date:02-Jan-2027 Bal:NGN42,310.50" },
  { lang: "en", kind: "credit alert", text: "Credit Alert: Acct ***4567 credited with NGN20,000.00 from ADAEZE O. Bal: NGN61,200.00" },
  { lang: "en", kind: "real OTP", text: "Your Opay verification code is 384920. It is valid for 5 minutes. Don't share it with anyone." },
  { lang: "en", kind: "bank warning", text: "GTBank: Debit NGN2,500.00 for airtime. Never share your PIN or OTP with anyone." },
  { lang: "en", kind: "bank warning", text: "Do not share your BVN with anyone. Zenith Bank will never ask for it by SMS or phone call." },
  { lang: "en", kind: "bank notice", text: "Your BVN has been linked to your new Kuda account successfully." },
  { lang: "en", kind: "network", text: "MTN: You have successfully subscribed to 1.5GB data plan for N1,000. Valid for 30 days." },
  { lang: "en", kind: "network", text: "Your Glo line has been recharged with N1,000. Enjoy!" },
  { lang: "en", kind: "network", text: "Your NIN has been linked to your MTN line 0803*****12. Thank you." },
  { lang: "en", kind: "wallet", text: "You have received N5,000 from CHIDI OKAFOR. Your Palmpay balance is N12,400." },
  { lang: "en", kind: "subscription", text: "Dear customer, your DStv Compact subscription has been renewed. Thank you for choosing DStv." },
  { lang: "en", kind: "statement", text: "Your account statement for December 2026 is attached. If you did not request this, call the number on the back of your card." },
  { lang: "en", kind: "branch", text: "Hi, this is Tolu from Access Bank Ogui branch. Your debit card is ready for collection. Please come with a valid ID." },
  { lang: "en", kind: "real WhatsApp code", text: "WhatsApp code 482-193. Don't share this code with others." },
  { lang: "en", kind: "loan reminder", text: "Reminder: your FairMoney loan of N20,000 is due on 15 January. Repay in the app to keep your credit score healthy." },
  { lang: "en", kind: "electricity", text: "Your electricity token is 1234-5678-9012-3456-7890. Units: 45.3kWh. Thank you for using our service." },
  { lang: "en", kind: "agency notice", text: "EFCC: We are not recruiting. Ignore any message asking you to pay for EFCC jobs." },

  // ---- good news that uses prize words ----
  { lang: "en", kind: "congrats", text: "Congratulations on your new baby! God bless the family." },
  { lang: "en", kind: "congrats", text: "Congrats on your graduation, we're so proud of you!" },
  { lang: "en", kind: "congrats", text: "Congratulations on your promotion! Drinks on you this Friday." },
  { lang: "en", kind: "admission", text: "Congratulations! You have been admitted to the University of Nigeria, Nsukka. Accept your offer on the JAMB CAPS portal at https://www.jamb.gov.ng" },
  { lang: "en", kind: "real job", text: "Dear applicant, thank you for applying for the Graduate Trainee role. Your interview is on 12 January at our Lagos office. No fee is charged at any stage." },

  // ---- delivery, travel, everyday ----
  { lang: "en", kind: "delivery", text: "Your Jumia order has been shipped and will be delivered on Tuesday. Track it in the Jumia app." },
  { lang: "en", kind: "delivery", text: "GIG Logistics: Your parcel is ready for pickup at our Enugu office. Bring a valid ID." },
  { lang: "en", kind: "delivery", text: "The delivery man called, your parcel is at the gate." },
  { lang: "en", kind: "seller", text: "Please send your address for delivery tomorrow, I will bring the shoes myself." },
  { lang: "en", kind: "travel", text: "Your flight to Abuja is confirmed. Check-in opens 24 hours before departure." },
  { lang: "en", kind: "ride", text: "Your Bolt ride is arriving in 2 minutes. Driver: Emeka, Toyota Corolla." },
  { lang: "en", kind: "work", text: "Hi team, urgent: please submit your timesheets by 5pm today." },
  { lang: "en", kind: "rent", text: "Good evening. Rent is due on 31st January. Kindly pay to the usual account." },
  { lang: "en", kind: "school", text: "Good morning sir, second term school fees is N85,000. Please pay through the school portal." },
  { lang: "en", kind: "church", text: "The church harvest is on Sunday by 9am. Bring your family and a plate of rice for the love feast." },
  { lang: "en", kind: "cooperative", text: "Our cooperative meeting holds on Saturday. Members should bring their passbooks for the monthly contribution." },
  { lang: "en", kind: "buyer", text: "Hello, I saw your ad for the fridge. Is it still available? I can come and pay cash on Saturday." },
  { lang: "en", kind: "bank queue", text: "I am at the bank now but the network is down. I will transfer when it comes back." },
  { lang: "en", kind: "family", text: "Abeg remember to do your NIN-SIM linkage at the MTN office before you travel." },
  { lang: "en", kind: "family", text: "Remember to bring your NIN slip for the registration tomorrow." },
  { lang: "en", kind: "birthday", text: "Happy birthday bro! Long life and prosperity." },
  { lang: "en", kind: "class", text: "Invest in yourself: our free Excel class starts Monday at the community hall." },
  { lang: "en", kind: "charity", text: "Thank you for your donation to the orphanage. God bless you." },
  { lang: "en", kind: "congrats", text: "Congrats, you won the match! Well played." },
  { lang: "en", kind: "friend's phone", text: "I'm using my friend's phone because mine is charging. Call me back on my usual number." },

  // ---- Nigerian Pidgin ----
  { lang: "pcm", kind: "travel", text: "Mama, I don reach Lagos. The driver drive well. I go call you tonight." },
  { lang: "pcm", kind: "chat", text: "Abeg no vex, I no fit come today, rain dey fall for here." },
  { lang: "pcm", kind: "debt", text: "Bros, the money wey I borrow you, I go send am Friday, no vex." },
  { lang: "pcm", kind: "plan", text: "Oya make we meet for junction by 5, bring the charger." },
  { lang: "pcm", kind: "payment", text: "I don send the 10k, check your account make you confirm." },
  { lang: "pcm", kind: "payment", text: "Abeg send me your account number make I pay you for the generator repair." },
  { lang: "pcm", kind: "food", text: "Abeg wetin you wan chop tonight? I dey market." },
  { lang: "pcm", kind: "mechanic", text: "Oga, mechanic say the car go ready tomorrow, na 35k for everything." },
  { lang: "pcm", kind: "church", text: "Make una no forget say meeting na 4pm for church." },
  { lang: "pcm", kind: "thanks", text: "I don reach house. Thank you for the rice, my people go enjoy am." },
  { lang: "pcm", kind: "light", text: "Abeg help me check if NEPA bring light for your side." },
  { lang: "pcm", kind: "football", text: "Na who win the match yesterday? Chelsea dey try o." },
  { lang: "pcm", kind: "airtime", text: "Abeg buy me recharge card of 500 when you dey come." },
];

module.exports = { scams, normal };
