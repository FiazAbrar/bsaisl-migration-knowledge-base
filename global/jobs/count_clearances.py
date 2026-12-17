"""Work out the counts of people cleared that this guide uses, and save them as a source.

  cd global/jobs && python3 count_clearances.py

Reads the clearance report as saved on 17 December 2026 (clearances.csv) and our grouping of its job names
(labels.csv), both in passes/2026-12-17-jobs-study/map/. Writes sources/oep-clearances-2026-12-17.txt."""
import collections, csv, os
HERE = os.path.dirname(os.path.abspath(__file__))
MAP = os.path.join(HERE, "../../passes/2026-12-17-jobs-study/map")
read = lambda f: list(csv.DictReader(open(os.path.join(MAP, f), newline="", encoding="utf-8")))
GROUP = {r["label"]: r["group"] for r in read("labels.csv")}
ROWS = [(r["month"], r["country"], r["job_label"], r["sex"], int(r["workers_cleared"])) for r in read("clearances.csv")]
KSA, UAE, PERIOD = "Saudi Arabia", "United Arab Emirates (UAE)", "1 January to 16 December 2026"
NO_TRADE = ["Label does not say the work", "Loading and unloading", "Cleaning", "Warehouse, packing and shelves",
            "Building labour", "Factory work", "Kitchen help (not cook)", "House work (cleaning, cooking, children)"]
# The guide's heading, then our groups in labels.csv that it adds together
PARTS = [("No trade, or any job", NO_TRADE), ("House work", NO_TRADE[-1:]), ("Driving", ["Driving"]),
         ("Farming, gardening and animals", ["Farming and gardening", "Animals and poultry"]), ("Fishing and ships' crew", ["Fishing and ships' crew"]),
         ("Masonry, tiling and plaster", ["Masonry, tiling and plastering"]), ("Sewing and tailoring", ["Sewing and garment factories"]),
         ("Cooking and baking", ["Cooking and baking"]), ("Welding", ["Welding"]), ("Electrical work", ["Electrical work"]),
         ("Plumbing and pipes", ["Plumbing and pipes"]), ("Barbering and hairdressing", ["Barber and beauty"]),
         ("Vehicle repair", ["Vehicle repair"]), ("AC and cooling", ["AC and refrigeration"]),
         ("Phone, electronics and telecom repair", ["Phone, electronics and telecom repair"]),
         ("Caring for old, sick or young people", ["Caring for old, sick or young people"])]


def count(months="2026", country=None, groups=None, label=None, sex=None):
    return sum(n for m, c, j, s, n in ROWS if m.startswith(months) and (not country or c == country)
               and (not groups or GROUP[j] in groups) and (not label or j == label) and (not sex or s == sex))


def top(n, **k):
    t = {c: count(country=c, **k) for c in {r[1] for r in ROWS}}
    return "; ".join(f"{c} {v:,}" for c, v in sorted(t.items(), key=lambda x: (-x[1], x[0]))[:n])


def by_month(months, **k):
    return "; ".join(f"{m} {count(months=m, **k):,}" for m in months)


M26 = [f"2026-{i:02}" for i in range(1, 13)]
to_nov = lambda y: sum(count(months=f"{y}-{i:02}") for i in range(1, 12))
out = [f"""PEOPLE CLEARED TO LEAVE BANGLADESH FOR WORK, BY JOB AND COUNTRY, {PERIOD.upper()}

Source: the government's country clearance report, https://www.oep.gov.bd/reports/country-clearance, read on 17 December 2026.

How these were worked out: the report gives the number cleared for each month, country and job name, for men and women.
We saved it whole and put its job names into plain groups by hand (about 1,650 names), then added up each group. A second
reader grouped 150 of the names again and agreed on 127, which cover 98% of the people in that sample. The script is
global/jobs/count_clearances.py. December is counted to the 16th.

What they can't show: a clearance is permission to leave. It doesn't show that the person flew, what work they found, what
they earned, or how many places are left. The job names are the labels on the government's form, so the real work may
differ, and some names don't say the work at all. People who left without clearance are missing; someone who went twice is
counted twice. Because the groups are ours, the totals by job are approximate. The totals by country are not affected.

TOTALS
All countries and jobs, {PERIOD}: {count():,} people, {count(sex='female'):,} of them recorded as women.
All countries and jobs, January to November: {to_nov(2026):,} in 2026; {to_nov(2025):,} in 2025.
By country, {PERIOD}: {top(8)}.

BY KIND OF WORK, {PERIOD.upper()} (the countries with the most people)"""]
for name, groups in PARTS:
    out.append(f"{name}: {count(groups=groups):,} in all. {top(8, groups=groups)}.")
out.append(f""""No trade, or any job" adds these of our groups: {'; '.join(NO_TRADE)}. So house work is counted there and on its own line.

SINGLE COUNTS
Women cleared for house work in Saudi Arabia, {PERIOD}: {count(country=KSA, groups=NO_TRADE[-1:], sex='female'):,}.
No trade in Jordan, {PERIOD}: {count(country='Jordan', groups=NO_TRADE):,} people, {count(country='Jordan', groups=NO_TRADE, sex='female'):,} of them recorded as women.
Job name "Loading Unloading Labour" in Saudi Arabia, {PERIOD}: {count(country=KSA, label='Loading Unloading Labour'):,}.
Job names "Packaging Worker", "Warehouse Worker" and "Product sorter" in Saudi Arabia, {PERIOD}: {count(country=KSA, label='Packaging Worker'):,}; {count(country=KSA, label='Warehouse Worker'):,}; {count(country=KSA, label='Product sorter'):,}.
Cleaning in Saudi Arabia, {PERIOD}: {count(country=KSA, groups=['Cleaning']):,} in all, {count(country=KSA, groups=['Cleaning'], sex='female'):,} of them recorded as women. Offices and buildings {count(country=KSA, label='Office and Facility Cleaning Worker')+count(country=KSA, label='Office and Facility Cleaner'):,}; streets {count(country=KSA, label='Street Clean Worker'):,}; water tanks {count(country=KSA, label='Water tank cleaning worker'):,}; gardens {count(country=KSA, label='Garden Clean Worker'):,}; hospitals {count(country=KSA, label='Hospital Cleaning Labour'):,}, {count(country=KSA, label='Hospital Cleaning Labour', sex='female'):,} of them recorded as women.
Job names "Factory Worker" and "Machine Operator" in Jordan, {PERIOD}: {count(country='Jordan', label='Factory Worker') + count(country='Jordan', label='Machine Operator'):,}.
Maldives, {PERIOD}, job name that does not say the work (such as "Labour" or "General Labour"): {count(country='Maldives', groups=['Label does not say the work']):,}. Hotel and waiting work {count(country='Maldives', groups=['Waiter, coffee and hotel work']):,}; carpentry {count(country='Maldives', groups=['Carpentry and furniture']):,}; masonry and tiling {count(country='Maldives', groups=['Masonry, tiling and plastering']):,}; cleaning {count(country='Maldives', groups=['Cleaning']):,}; shops {count(country='Maldives', groups=['Shop and sales work']):,}; building labour {count(country='Maldives', groups=['Building labour']):,}.
Job name "Domestic Worker" in Kuwait, November 2026: {count(months='2026-11', country='Kuwait', label='Domestic Worker'):,}.

BY MONTH (2026-12 is 1 to 16 December)
Job names "Packaging Worker", "Warehouse Worker" and "Product sorter" together in Saudi Arabia: {'; '.join(f"{m} {sum(count(months=m, country=KSA, label=j) for j in ('Packaging Worker', 'Warehouse Worker', 'Product sorter')):,}" for m in ['2025-12'] + M26)}.
Cleaning in Saudi Arabia: {by_month(M26, country=KSA, groups=['Cleaning'])}.
Driving in Kuwait: {by_month(M26, country='Kuwait', groups=['Driving'])}.
Driving in Qatar: {by_month(M26, country='Qatar', groups=['Driving'])}.
United Arab Emirates, all jobs: {by_month(M26, country=UAE)}.
Oman, all jobs: {by_month(M26, country='Oman')}.
Malaysia, all jobs: {by_month(M26, country='Malaysia')}.
""")
text = "\n".join(out)
open(os.path.join(HERE, "sources/oep-clearances-2026-12-17.txt"), "w", encoding="utf-8").write(text)
print(text)
