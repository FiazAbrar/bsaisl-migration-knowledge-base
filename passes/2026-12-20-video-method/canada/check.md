# Check of the Canada video-method rewrite

12 OK, 3 MINOR, 0 ERROR; error rate 0/15

How I checked: for each item I found the sentence in `countries/canada/doc.md`, read its cited rows in `countries/canada/facts.csv`, and read the transcript about a minute either side of the cited second (`countries/canada/sources/yt-*.md`). I also read the matching rows of `claims.csv` (person, kind, gain, when, counts) and compared the passage with `doc-before.md`. The official citation (S04) was checked against the saved ESDC page, and the Prothom Alo citation (S06) against the saved article. For S01 I listed every count with `python3 tools/video_counts.py --list` (ca-workers, ca-students, ca-toronto-newcomers, ca-toronto-nowork) and checked each person against the transcripts. I also read the whole Deepto News transcript (WVe6Wx13Rvw). Every transcript I needed was there.

Verdicts: OK; MINOR (wording or precision, no wrong fact); ERROR (wrong count, wrong fact, wrong kind or seller label, a fee or rule from a transcript alone, or a true detail lost).

---

**S01 MINOR.** The counts are right. ca-workers = 2: Sayem (CA0028, CjB6RMRUD08 2:37 "Canada eshe amake job ta manage korte hoyeche") and Masud (CA0022, BEnbYRE0huk 11:11). ca-students = 3: Zuhayr (Winnipeg), Raisa Rezwana (Toronto) and the Bonjour Bangla student (Montreal). ca-toronto-newcomers = 6, and I checked each against WVe6Wx13Rvw:
- 0:47, came 13 January
- 2:07, came 3 March
- 3:06–3:14, three months in, no work
- 4:27–4:42, from Barishal, seven months in, came from Dubai
- 4:54–5:11, four months in, odd jobs, no permanent job
- 6:47–6:53, from Munshiganj, four months in, no work permit

The seven-year resident (4:08–4:17) and the reporter are rightly left out. Nobody is missing: the other people in Canada in claims.csv (Raisa's friend, the Montreal student's wife, presenters whose status isn't said) are second-hand or don't tell their own case. The 24 March 2024 date is said at 0:50, so it is not the May 2024 upload date.
- Problem: "tell their own story of working or studying in Canada" doesn't fit the newcomers. Most of them have no work, and one (2:07) gives only his arrival date.
- Fix: "Those who tell their own story in Canada are two men on work permits, Sayem in Edmonton and Masud, a builder in Vancouver; three students, in Winnipeg, Toronto and Montreal; and six newcomers filmed by Deepto News on a Toronto street in March 2024." No counts.tsv change: the phrases still match.

**S02 OK.** DLRn4223gWk 6:14: "লিংকের মধ্যে দেখা যাইতেছে সে এলএমআই জব লেটার, তারপরে আপনার পাসপোর্টের ভিসা, স্টিকার ভিসা". At 5:35 he says the visa was edited onto the page ("ফলস মানে ইডিট করেছে একটা ভিসা লাগায়"). The row is CA0051, `own`, and the label `sells (customer)` is backed by "অ্যাপয়েন্টমেন্ট নিয়ে এসেছেন" (2:40). The old text had "a job letter"; "LMIA job letter" is closer to what he said. "Before that" holds: the seller call was recorded in the presenter's office (CA0056), after these events.
- Not used, and not in the old text either: he paid Tk 50,000 to 65,000 once the link was shown (5:57–6:01, CA0052). This is worth adding: "He paid Tk 65,000 once the link was shown [YT0016]." That needs a fact row for 5:57.

**S03 OK.** DLRn4223gWk 24:38: "হয়তো 10-15 মিনিট তার সময় লেগেছে, ওখানে গিয়ে একটা বায়োমেট্রিক ইন্ট্রাকশন এপ্লাই করে". Just before that he says giving biometrics makes people think the visa is done ("বায়োমেট্রিক দিলেই সাধারণ মানুষ মনে করে যে আমার ভিসা হয়ে গেছে"). The rewrite fixes the old "anyone can get the letter online in minutes", which he never said. CA0061 is `opinion`, `sells`, and the sentence tells it as his view. His seller label ("sells paid appointments for advice and services", WV0017) is two paragraphs up in the same block. July 2025 is the time of the call, which was recorded for the video. The sentence states no fee. See the side notes for facts.csv YT0022.

**S04 OK.** `esdc-low-wage-requirements.md` line 40: "a full-time position, which means that it has to be for a minimum of 30 hours of work per week". Sayem's CAD 20 an hour is below the CAD 37 line, so the low-wage rule applies to him. The cut of "so don't count on 40" (our advice) is right.

**S05 OK.** CjB6RMRUD08 28:01–28:12: "আমি তিন বছর ওয়েট করতে পারব না। আমার ইমিডিয়েটলি কানাডায় ঢুকতে হবে ... এইটাই আছিল আমার জীবনের একটা বড় ভুল। ... তিন বছর লাগুক, কষ্ট করে তিন বছর থাকেন দেশে". The sentence tells it as his own judgement ("he calls").

**S06 MINOR.** `pa-2026-11-08-n3r73ex50k.md` line 43: "এই আয় দৈনন্দিন খরচে কিছুটা সহায়তা করতে পারে, কিন্তু টিউশনের মতো বড় অঙ্ক মেটানোর জন্য যথেষ্ট নয়" (this income can help somewhat with daily costs, but isn't enough for large sums like tuition). The writer is Dr Md Ramim Tanvir Rahman, a postdoctoral researcher at the Ottawa Hospital Research Institute (line 58).
- Problem: "covers daily costs at most" suggests the pay can cover daily costs. He says only that it "helps somewhat" with them.
- Fix: "Part-time pay can help a little with daily costs but is not enough for tuition, a Canada-based researcher wrote in Prothom Alo (November 2026) [XC0159]."

**S07 OK.** y-VwOAOrkAE 0:56: "tumi chuti nite paro kinte tahole ki tumi tomar ei shifte taka paba na" (you can take leave, but then you won't be paid for this shift). The row is CA0139, `own`, and the injury happened "last week" (0:11), so about May 2025.
- Not used, and not in the old text: he bandaged the hand and worked the roughly five hours left so as not to lose the shift's pay (0:45–1:05). Optional addition: "so he bandaged it and worked the five hours left".

**S08 OK.** y-VwOAOrkAE 8:46: "Montreal er emon kono restaurant nai je amra in person jay nai" (there's no restaurant in Montreal we didn't go to in person). At 9:08: "ora kokhoni ashole job e dake na" (they never call). At 8:34 and 9:11 he explains this by the lack of a strong reference. The own part is CA0148, and the general line is told as "in his view", so the opinion is marked as opinion. "Almost every" fairly softens his "no restaurant we didn't go to".

**S09 MINOR.** y-VwOAOrkAE 10:07: "পার্ট টাইম জবে অন এরাউন্ড পার মান্থ ১২০০ থেকে ১৪০০ র মতো কানাডিয়ান ডলার". CAD 1,300 is the middle of that range, and "our guess" is marked.
- Problem: the figure is not on the same basis as the bad case. Raisa's CAD 1,350 is after tax: lp6akxoAtvc 13:04, "আফটার ট্যাক্স ইউ উইল গেট মে বি 14 এন্ড হাফ ডলার", times 96 hours. The Montreal student doesn't say whether his range is before or after tax. Right after it (10:19) he says tax is very high, which points to before tax. The two cases set the two figures side by side as if they were alike.
- Fix: "You find work after two months (our guess) and earn CAD 1,300 a month, the middle of the Montreal student's estimate; he doesn't say whether that is before or after tax [YT0037]."

**S10 OK.** lp6akxoAtvc 11:07 and 11:22: "নয় মাস প্লাস ... মোর দেন 300 জবের জন্য এপ্লাই করেছে ... নয় মাস পরেও কিন্তু ওর এখন পর্যন্ত কোথাও কোনো জব হয়নি". At 13:18: "1350 থেকে 1400 ডলার", after tax at 24 hours a week. CA0118 is `saw` (a close friend), and the sentence attributes it to "Raisa's friend". CAD 1,350 is the bottom of her range. The scenario is labelled as our sum.

**S11 OK.** WVe6Wx13Rvw 2:07: "আমি মার্চের ৩ তারিখে।" At 2:11 the reporter says "মাস খানেক হয় নাই" (not even a month). The row is CA0152, `own`, and it gives him his place among the six. See the side notes on what he says next.

**S12 OK.** CjB6RMRUD08 2:39–2:52: "আমার এক বাঙালি ভাই ... Bangladesh e chef hishebe chilen ... online e interview diyei kintu work permit manage korechen ... PR o peye gessen". CA0027 is `heard`, and the sentence says that Sayem told it and the chef didn't. Nothing from the old text is lost ("a chef who was interviewed online").

**S13 OK.** WVe6Wx13Rvw 3:06: "থ্রি মান্থ হলো". At 3:14–3:21: "এখানে দালালের অভাব নাই ... নতুন কেউ আসলেই ... আপনারে বলবো আমেরিকাত পাঠাই দিমু". CA0084 is `opinion`, and "warned" fits. The year is the interview's (24 March, said at 0:50), not the May 2024 upload. The old text's "a man newly come" is now more exact ("three months in Toronto").

**S14 MINOR.** f-qJWjowQhI 9:13: "কানাডার সেনেকা কলেজ থেকে অফার লেটার পেলেও টিউশন ফি না দেওয়ায় বাতিল হয়ে যায় সেটি।" At 9:19 the college confirmed it by email.
- Problem: "because the tuition was never paid" reads as if the student failed to pay. The report says the firm took the tuition from students and never paid it to the college (8:20–8:29: "টিউশন ফি বাবদ শিক্ষার্থীদের কাছ থেকে টাকা নেওয়া হলেও সেই টাকা জমা দেওয়া হয়নি সংশ্লিষ্ট কলেজে। করা হয় আত্মসাৎ। যার ফলে বাতিল হয়ে যায় অফার লেটার।"). That is the trick a reader needs to understand.
- Fix: "The firm took students' tuition and never paid it to the colleges, Taalash reported; Seneca College confirmed by email that one student's offer letter was cancelled because the tuition never reached it [WV0020, WV0019]." This needs a new fact row, WV0020, for f-qJWjowQhI 8:20, quote "টিউশন ফি বাবদ শিক্ষার্থীদের কাছ থেকে টাকা নেওয়া হলেও সেই টাকা জমা দেওয়া হয়নি সংশ্লিষ্ট কলেজে।". St Clair College's confirmation (9:23) can be added in the same sentence.

**S15 OK.** f-qJWjowQhI 12:23: "সব মিলিয়ে সাড়ে 12 লাখ টাকা নেয় বিএসবি গ্লোবাল নেটওয়ার্ক". At 12:39–12:47: "বিএসবির চাপে সুদের উপর 2 লাখ টাকা ধার ... সুদে আসলে এখন 6 লাখ ... 5 লাখ টাকা পরিশোধ করলেও 1 লাখ টাকার জন্য গত 4 ডিসেম্বর আশুলিয়া থানা পুলিশ ধরে নিয়ে যায়". Every sum is right, and the story's year (December 2024) matches the upload on 28 December 2024.
- Not used, and true: the father's name is Babul Hossain, the firm's office is in Gulshan, and BSB's cheque to him bounced (13:08, CA0106). Optional addition: "and a cheque the firm gave him bounced". It shows that a firm's refund cheque is no guarantee.

---

## Side notes (outside the sample)

- **Wrong currency in the Toronto paragraph (line 154, WV0007, CA0080).** The doc says "paid USD 500 a month". The man says "৫০০ ডলার" (1:14) in Toronto, where dollars mean Canadian dollars. Fix: "CAD 500". Make the same change in the WV0007 claim and the CA0080 claim.
- **The Barishal man may also have no steady work (ca-toronto-nowork).** The line "টুকটাক কাজ করি বাইরে তে" (4:47, odd jobs) most likely belongs to him, and CA0086 itself says he "does odd jobs". Newcomer 5 is counted in ca-toronto-nowork for odd jobs with no permanent job; the Barishal man isn't. Either tag CA0086 with ca-toronto-nowork and make the text "Four of them", or say why odd jobs count for one man and not the other. Speaker cuts aren't marked, so it isn't certain whose line it is; the README already notes this.
- **Asylum hints.** "None said what visa he had" is literally true. But newcomer 2 speaks of the lawyer the government assigns to "every refugee here", with Bangladeshis paying lawyers extra (2:44–2:58, CA0083b). Newcomer 3 says "লাইক আপনি সাইলেম করলেন, সাইলেম করার পরে স্টেপ বাই স্টেপ আপনার সবকিছু দিবে" (3:50: once you claim asylum, they give you everything step by step). Consider: "none said what visa he had, though two spoke of asylum claims as the road people around them were on [WV00xx]".
- **facts.csv YT0022.** The claim text still says "anyone can make a fingerprint letter online in 10 to 15 minutes". claims.csv (CA0061) corrected this and the doc is right, but the claim text should read: "The adviser says the seller probably spent 10 to 15 minutes applying for a biometric instruction letter, so giving fingerprints proves nothing about a visa (July 2025)."
- **Kamal Hossain alias.** `people-aliases.csv` still needs `kamal-hossain,kamal-hossain-driver`, as the README says.
