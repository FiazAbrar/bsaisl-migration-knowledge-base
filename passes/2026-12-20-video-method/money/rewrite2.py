"""Second round on global/money/doc.md: a citation on every new sentence, no "above" or "point 5" references."""
import os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
DOC = os.path.join(ROOT, "global", "money", "doc.md")
R = [
 ("paid for going abroad with money from home: land given against money, some savings and a savings plan. He came back after eight months about Tk 18 lakh down. He told it",
  "paid for going abroad with money from home: land given against money, some savings and a savings plan [MV0027, MV0029, HM0016]. He came back after eight months about Tk 18 lakh down [MV0028]. He told it"),
 ("[MV0027, MV0028, MV0029, MV0030, HM0016].", "[MV0030]."),
 ("He walks 15 to 20 km a day for Tk 500 to 1,000. The day", "He walks 15 to 20 km a day for Tk 500 to 1,000 [MV0008, MV0009]. The day"),
 ("[MV0008, MV0009, MV0007, HM0024].", "[MV0007, HM0024]."),
 ("The screen showed about Tk 10.9 lakh, and he could not move it.", "The screen showed about Tk 10.9 lakh, and he could not move it [HM0034, HM0037]."),
 ("Never read out a code that comes by SMS, the police's cyber crime unit says. Mohammad", "Never read out a code that comes by SMS, the police's cyber crime unit says [HM0039]. Mohammad"),
 ("(News24, June 2021) [MV0033, MV0034, HM0039].", "(News24, June 2021) [MV0033, MV0034]."),
 ("Land can pay. Sohel, of Mora village", "Land can pay: Sohel, of Mora village"),
 ("We found four people on video who told how they lost money they had sent or put into something at home. All four had put it in other hands: a father, mother and sister; a wife; a man hired to run the family's shop; men hired to run a farm. Two of the four had sent it through a bank, and neither has it back.",
  "We found four people on video who told how they lost money they had sent or put into something at home [HM0017, HM0021, HM0025, MV0013]. All four had put it in other hands: a father, mother and sister; a wife; a man hired to run the family's shop; men hired to run a farm [HM0017, HM0021, HM0025, MV0017]. Two of the four had sent it through a bank, and neither has it back [MV0020, HM0026, HM0019, HM0084]."),
 ("He built a large house there. On leave", "He built a large house there [HM0019]. On leave"),
 ("he had bought. The quarrel began with that [MV0022, HM0018].", "he had bought [MV0022, HM0018]. The quarrel began with that [HM0018]."),
 ("sent about Tk 70 lakh. Tk 30 lakh went to his father, who had a stroke in 2011. The rest went to the manager of the family's shop, Tk 40 lakh in two years. When he came home the goods and the cash were gone. He doesn't blame his father, \"an honest man\" (Traveler Mijan, September 2026) [MV0031, MV0004, HM0021].",
  "sent about Tk 70 lakh [MV0031, HM0021]. Tk 30 lakh went to his father, who had a stroke in 2011 [MV0004]. The rest went to the manager of the family's shop, Tk 40 lakh in two years [HM0021]. When he came home the goods and the cash were gone [HM0021]. He doesn't blame his father, \"an honest man\" (Traveler Mijan, September 2026) [MV0004]."),
 ("A colleague of Hafiz's sent his father about Tk 1 crore. The father", "A colleague of Hafiz's sent his father about Tk 1 crore [HM0022]. The father"),
 ("Send your wife what the family's upkeep needs and keep the rest, a lawyer says (see point 5) [HM0028].",
  "Send your wife what the family's upkeep needs and keep the rest, says Advocate Mohammad Zakir Hossain, who runs the channel Bangladesh Legal Support Program and asks viewers with such cases to contact him (July 2022) [MV0024, HM0028]."),
 ("Hafiz, back from South Korea, says: keep at least a quarter for yourself and don't touch it until you die. \"However", "Hafiz, back from South Korea, says: keep at least a quarter for yourself and don't touch it until you die [MV0010]. \"However"),
 ("[MV0010, HM0023].", "[HM0023]."),
 ("and keep every slip, says Advocate Mohammad Zakir Hossain, who runs the channel Bangladesh Legal Support Program and asks viewers with such cases to contact him (July 2022) [MV0024, HM0029, HM0030].",
  "and keep every slip, the same lawyer says [HM0029, HM0030]."),
 ("Alim's case against his wife was dismissed (see A wife's account, above) [HM0084].", "Alim's case against his wife was dismissed [HM0084]."),
 ("We found four people on video who lost it, and only two viewers, in comments, who say they arranged it well.",
  "We found four people on video who lost it, and only two viewers, in comments, who say they arranged it well [HM0056, HM0057]."),
 ("calls it a risk and asks people to do the sum. Pay", "calls it a risk and asks people to do the sum [HM0050]. Pay"),
]
t = open(DOC, encoding="utf-8").read()
for old, new in R:
    c = t.count(old)
    if c != 1:
        sys.exit(f"COUNT {c}: {old[:80]}")
    t = t.replace(old, new)
open(DOC, "w", encoding="utf-8").write(t)
print("applied", len(R))
