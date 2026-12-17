"""Join the parts in drafts/ into countries/germany/doc.md, in reading order.

  python3 passes/2026-12-17-germany/assemble.py

drafts/0.md holds the title, the opening and the Background; its line {{SIZE}} is replaced by F-numbers.md."""
import os, re, sys
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "drafts"); rd = lambda n: open(os.path.join(D, n), encoding="utf-8").read().strip()
parts = {}
for n in "ABCDEF":
    for block in re.split(r"(?m)^(?=## )", rd(n + ".md")):
        if block.startswith("## "): parts[block.split("\n", 1)[0][3:].strip()] = block.strip()
ORDER = ["Student visa", "Vocational training (Ausbildung)", "Nursing and care work", "Work visa: skilled worker (degree or recognised training)", "Work visa: EU Blue Card",
         "Work visa: IT specialist or experienced worker without a recognised degree", "Recognition partnership: work while Germany recognises your training", "Getting your qualification recognised", "Opportunity Card (Chancenkarte): come to look for a job",
         "Jobs you can't get a visa for, and fake German work visas", "Before you leave Bangladesh: papers every road needs", "Life and work in Germany: your rights", "Bringing your family",
         "Having a child in Germany", "From Italy or another EU country: moving to Germany with long-term EU papers", "Changing visa type", "Settling for good and becoming German", "Other visas: au pair, volunteering, internship, research, marriage, your own business", "Visit visa (Schengen)", "Sending money home",
         "If a worker dies, is hurt or goes home for good", "Asylum", "Irregular routes and staying without papers", "Contacts"]
missing, extra = [o for o in ORDER if o not in parts], [p for p in parts if p not in ORDER]
if missing or extra: sys.exit(f"missing {missing}\nnot placed {extra}")
text = rd("0.md").replace("{{SIZE}}", rd("F-numbers.md")) + "\n\n" + "\n\n".join(parts[o] for o in ORDER) + "\n"
heads = {re.sub(r"^#+ ", "", l).strip() for l in text.split("\n") if l.startswith("#")}
open(os.path.join(D, "../../../countries/germany/doc.md"), "w", encoding="utf-8").write(text)
print(len(text.split()), "words,", len(heads), "headings")
