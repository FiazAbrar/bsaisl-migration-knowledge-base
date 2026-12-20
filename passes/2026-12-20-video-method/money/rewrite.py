"""Apply the video-method rewrites to global/money/doc.md (each old text must occur exactly once)."""
import os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
DOC = os.path.join(ROOT, "global", "money", "doc.md")
R = []
def r(old, new): R.append((old, new))

# Three sums, item 2
r("""An electrician from Pabna, about twenty years in Saudi Arabia, says: don't come on a loan thinking you will pay the instalments from there. It can be six months or a year before you can pay anything (Kebria RJ, January 2026) [HM0015].""",
  """An electrician from Pabna who went to Saudi Arabia in 2002 and worked there about twenty years says in January 2026: don't come on a loan thinking you will pay the instalments from there; in his view it can be six months or a year before you can pay anything (Kebria RJ) [HM0013, HM0015].""")
# Three sums, item 3
r("""When the electrician went in 2002, his family had sold a bigha for Tk 60,000 and borrowed the rest [HM0013]. For years he could send almost nothing. His parents and sister went two or three days at a time without food, and nobody told him until he came home [HM0014].""",
  """When the electrician went in 2002, the visa and journey cost Tk 1.4 lakh; his family sold a bigha for Tk 60,000 and borrowed the rest at interest and from an NGO [HM0013]. For his first two to two and a half years he washed stairs and cars in Saudis' houses, SR 50 a month for one car [MV0001, MV0002]. His parents and sister went two or three days at a time without food, and nobody told him until he came home four years later [HM0014]. By then he had paid off the loans and got a few plots back [MV0003].""")
# PKB
r("""A man who wanted to go to Saudi Arabia says that he was asked for Tk 12,000 and a government officer's cheques first (News Flash 71, May 2025) [HM0006, HM0007].""",
  """A man who wanted Tk 3 lakh from PKB to go to Saudi Arabia said angrily on News Flash 71 in May 2025 that Tk 12,000 was asked before the loan was paid, and a government officer's signature and three blank cheques, though he knows no officer [HM0006, HM0007].""")
r("""An engineer who works at PKB showed ten loan files that the bank had cancelled in one day, because the guarantors' bank statements were false. One borrower said an agency had promised all ten of them the loan and prepared the papers (RIFAT OVI - Life Talks, October 2025) [HM0008, HM0009]. The borrower signs for a false paper, not the agency. Go to the branch yourself [HM0010].""",
  """Mohammad Rifatul Islam, an assistant engineer at PKB, showed ten loan files that the bank had cancelled in one day, because the guarantors' bank statements were false. One borrower told him that an agency had promised all ten of them the loan and prepared the papers (RIFAT OVI - Life Talks, October 2025) [MV0025, HM0008, HM0009]. The bank had a borrower sign that the statement he gave was false, not the agency [MV0026]. Come to the bank on your own feet, not through a broker, he says [HM0010].""")
# Land against money: Fulbaria
r("""A man from Fulbaria, Mymensingh, did it for a job abroad and lost about Tk 18 lakh in eight months (Amin Agro, July 2026) [HM0016].""",
  """Abdullah Al Noman of Borbila, Fulbaria, Mymensingh, paid for going abroad with money from home: land given against money, some savings and a savings plan. He came back after eight months about Tk 18 lakh down. He told it in July 2026 on Amin Agro, a farm channel that filmed the quail farm where he now raises and sells quail chicks [MV0027, MV0028, MV0029, MV0030, HM0016].""")
# Instalment: Traveler Mijan
r("""A man who lost what he had earned in South Korea, and then his shop, owes Tk 20 lakh. He earns Tk 500 to 1,000 a day on foot, and the day he was filmed he had just paid Tk 7,000 into the bank. He was afraid of a court case if he didn't pay Tk 20,000 that month (Traveler Mijan, September 2026) [HM0024].""",
  """Hafiz lost what he had sent home from South Korea, and then, over twelve and a half years, a cosmetics business that took his land and gold; in September 2026 he owed about Tk 20 lakh [MV0031, MV0005, MV0006]. He walks 15 to 20 km a day for Tk 500 to 1,000. The day Traveler Mijan filmed him he had just paid Tk 7,000 into the bank, and he was afraid of a court case if he didn't pay Tk 20,000 that month [MV0008, MV0009, MV0007, HM0024].""")
# False app
r("""A man in Riyadh put his money into an app that copied TapTap Send. The screen showed Tk 10.9 lakh, and he can't get it. A man from the next village tells how it went (hasan tech probashi, June 2025) [HM0034]:""",
  """A man in Riyadh put his money into an app that copied TapTap Send. The screen showed about Tk 10.9 lakh, and he could not move it. The presenter of hasan tech probashi, who makes videos on sending money home, told the story in June 2025 from what the man, who comes from his own area, told him and the screenshot he gave him [HM0034]:""")
r("""What to take from it:

- **A small sum that arrives proves nothing.** It is the bait.
- **Money that needs more money to be set free is gone.** Stop there.""",
  """What his case shows:

- **The first small sums arrived.** That is what made him put in more [HM0035, HM0037].
- **Once his money stuck, he was told to put in more to free it.** None of it came out [HM0037].""")
r("""Never read out a code that comes by SMS. A family lost Tk 1.5 lakh when someone took over their son's imo account in Italy and asked them for money in his name (News24, June 2021) [HM0039].""",
  """Never read out a code that comes by SMS, the police's cyber crime unit says. Mohammad Mansur Ali, whose son is in Italy, sent Tk 1.5 lakh to five numbers after someone took over his son's imo account (News24, June 2021) [MV0033, MV0034, HM0039].""")
# Land
r("""Land is what most people trust, and it can pay. A man who worked in South Korea bought land near Boalmari, Faridpur, in 2010-11 at Tk 8,000 a decimal. It is now worth Tk 50,000 to one lakh (Khamar BD, November 2026) [HM0051]. But somebody must guard it.""",
  """Land can pay. Sohel, of Mora village near Boalmari, Faridpur, who went to South Korea in 2008, bought land there in 2010-11 at Tk 8,000 a decimal; the presenter of Khamar BD, a farm channel, said in November 2026 that it is now worth Tk 50,000 to one lakh a decimal [MV0011, HM0051]. The same man lost Tk 1.65 crore on a farm run by hired men while he was away (see Who holds the money at home) [MV0013]. His own advice: run a business from abroad only if your own family can control it; otherwise buy land, come home, and then decide [MV0018].""")
# Who holds the money
r("""Nearly everyone who lost his money in these stories lost it to someone he loved. They all say the same thing: it was never written down, and it was all in somebody else's name.""",
  """We found four people on video who told how they lost money they had sent or put into something at home. All four had put it in other hands: a father, mother and sister; a wife; a man hired to run the family's shop; men hired to run a farm. Two of the four had sent it through a bank, and neither has it back.""")
r("""- **Father, mother and sister.** A man from Bhola, 17 years in the Gulf, says he sent about Tk 5.5 crore to their three accounts. He built a large house there. In 2026 he married and asked for one bhori of the 15 bhori of gold he had bought. The quarrel began with that. Now he can't enter the house, and he has spent two days in custody in a case for Tk 16 lakh (Prothom News and Star News, October 2026) [HM0017, HM0018, HM0019, HM0052]. This is his side: the family did not answer the reporters.""",
  """- **Father, mother and sister.** Mosharraf Hossain of Lalmohan, Bhola, about nine years in Oman and eight in Kuwait, says he sent about Tk 5.5 crore through banks to their three accounts [MV0019, MV0020, HM0017]. He built a large house there. On leave from 31 July 2026 he married and asked for one bhori of the 15 bhori of gold he had bought. The quarrel began with that [MV0022, HM0018]. Now he can't enter the house, and he has spent two days in custody in a case for Tk 16 lakh (Prothom News and Star News, October 2026) [HM0019, HM0052]. This is his side: when local reporters went to the house for the family's side, family members set on them, Prothom News reports [MV0023].""")
r("""- **The manager.** A man who worked in South Korea from 2009 to 2013 sent Tk 70 lakh. Most of it went to the manager of the family's shop, month after month. When he came home the goods and the cash were gone. He doesn't blame his father, "an honest man" (Traveler Mijan, September 2026) [HM0021].
- **A brother's children.** A man he worked with sent his father about Tk 1 crore. The father built a two-storey house and wrote it over to them [HM0022].
- **A wife's account.** A man from Sirajganj, eight years in Malaysia,""",
  """- **The shop manager.** Hafiz, who worked in South Korea from 2009 to 2013, sent about Tk 70 lakh. Tk 30 lakh went to his father, who had a stroke in 2011. The rest went to the manager of the family's shop, Tk 40 lakh in two years. When he came home the goods and the cash were gone. He doesn't blame his father, "an honest man" (Traveler Mijan, September 2026) [MV0031, MV0004, HM0021].
- **The farm manager.** Sohel started a dairy farm at home in 2019, from South Korea, and men he hired ran it; the manager was Ashraful, from Khulna [MV0012, MV0017]. He says it lost Tk 1.65 crore in six years, to December 2025 [MV0013]. A cow bought for Tk 1.75 to 2 lakh was put down as Tk 3 lakh; a cow sold for Tk 2.5 lakh was shown to him as Tk 1.5 lakh; and from each Tk 1 lakh of feed the man in charge took Tk 6,000 to 8,000 (Khamar BD, November 2026) [MV0014, MV0015, MV0016].
- **A brother's children.** A colleague of Hafiz's sent his father about Tk 1 crore. The father built a two-storey house and wrote it over to the brother's children, Hafiz says [HM0022].
- **A wife's account.** Alim, from Sirajganj, eight years in Malaysia, [MV0032]""")
r("""Wives lose it the same way, when a husband or a father keeps their pay (guide For women going abroad to work, Keep the pay in your own name). So this isn't about who is good or bad. It is about one person having all of it.""",
  """Wives lose it the same way, when a husband or a father keeps their pay (guide For women going abroad to work, Keep the pay in your own name).""")
r("""**Two who arranged it well** (they wrote under these videos in October and November 2026)""",
  """**Two who say they arranged it well** (viewers who wrote under these videos, about October and November 2026)""")
r("""2. **The same sum home every month.** A man abroad who makes videos says: if you can send Tk 20,000, send Tk 20,000 every month and say that this is all. The house learns to live on it. If you send Tk 50,000, Tk 50,000 goes (Arif Jahan, June 2020) [HM0031]. Send it to the person who runs the kitchen: what the house needs, and no more [HM0028].
3. **Save on pay day, before you send** [HM0032]. The man back from South Korea says: keep a quarter of it for yourself, until you die, and touch it for nobody. "However good a person is, never give anybody all of it" [HM0023].
4. **Tell them that you save, and why.** If you send everything, nobody will believe you later when you say you have nothing [HM0033]. If you hide the savings, they find out, and then nothing you say is believed.""",
  """2. **The same sum home every month.** Arif Jahan, a Bangladeshi abroad who makes videos on saving, says: if you can send Tk 20,000, send Tk 20,000 every month and say that this is all. The house learns to live on it. If you send Tk 50,000, Tk 50,000 goes (June 2020) [HM0031]. Send your wife what the family's upkeep needs and keep the rest, a lawyer says (see point 5) [HM0028].
3. **Save on pay day, before you send,** Arif Jahan says [HM0032]. Hafiz, back from South Korea, says: keep at least a quarter for yourself and don't touch it until you die. "However good a person is, never give anybody all of it" [MV0010, HM0023].
4. **Tell them that you save, and why.** If you send everything, nobody will believe you later when you say you have nothing, Arif Jahan says [HM0033].""")
r("""Pay the seller straight into his own bank account, not through a relative, and keep every slip, a Dhaka lawyer says (Bangladesh Legal Support Program, July 2022) [HM0029, HM0030].""",
  """Pay the seller straight into his own bank account, not through a relative, and keep every slip, says Advocate Mohammad Zakir Hossain, who runs the channel Bangladesh Legal Support Program and asks viewers with such cases to contact him (July 2022) [MV0024, HM0029, HM0030].""")
r("""**If it has already gone wrong.** Money given to a wife is seen as upkeep of the family, the same lawyer says, so a court gives little of it back [HM0027].""",
  """**If it has already gone wrong.** Money given to a wife is seen as upkeep of the family, the same lawyer says, so a court gives little of it back [HM0027]. Alim's case against his wife was dismissed (see A wife's account, above) [HM0084].""")
r("""If they refuse, collect the papers first, then go to legal aid, before you go to the house. In Sirajganj the quarrel ended in blows and then in a dowry case against the man, which was later found false, he says [HM0054, HM0085]. In Bhola the cases came first: he found two when he came home on leave, went to jail, and was beaten when he came to the house after that, he says [HM0019, HM0055, HM0082].""",
  """If they refuse, collect the papers first, then go to legal aid, before you go to the house. For Alim the quarrel ended in blows and then in a dowry case against him, which was later found false, he says [HM0054, HM0085]. For Mosharraf the cases came first: he found two when he came home on leave, went to jail, and was beaten when he came to the house after that, he says [HM0019, HM0055, HM0082].""")
r("""> - Which families agreed about the money before he left, and what did they agree? We found many who wish they had, and only a few who did.""",
  """> - Which families agreed about the money before he left, and what did they agree? We found four people on video who lost it, and only two viewers, in comments, who say they arranged it well.
> - Is money a husband sends to his wife's account treated in court as the family's upkeep, as one lawyer says [HM0027]? A lawyer should confirm.""")
# Pension
r("""A man in Saudi Arabia who makes videos calls it a risk and asks people to do the sum. Pay Tk 5,000 a month for 30 years and you have put in Tk 18 lakh. At about Tk 65,000 a month, the first 27 months only give you back your own money, and it all begins many years from now (Tareq im tv, April 2026) [HM0050].""",
  """The presenter of Tareq im tv, a Bangladeshi in Saudi Arabia who makes videos for workers there, calls it a risk and asks people to do the sum. Pay Tk 5,000 a month for 30 years and you have put in Tk 18 lakh. At about Tk 65,000 a month, his round figure for the Authority's Tk 62,330, the first 27 months only give you back your own money, and it all begins many years from now (April 2026) [HM0050, OM0064].""")

text = open(DOC, encoding="utf-8").read()
bad = 0
for old, new in R:
    c = text.count(old)
    if c != 1:
        print("COUNT", c, "for:", old[:90]); bad += 1
        continue
    text = text.replace(old, new)
if bad:
    sys.exit("not applied")
open(DOC, "w", encoding="utf-8").write(text)
print("applied", len(R))
r("""eight years in Malaysia, [MV0032] put everything and the savings plans in his wife's name.""", """eight years in Malaysia, put everything and the savings plans in his wife's name [MV0032, HM0025].""")  # applied after the first run
