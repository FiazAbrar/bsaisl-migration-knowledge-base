# Pass 2: cambodia

No paid API. Changed: countries/cambodia/doc.md, facts.csv (PS0001), and in the pass folder claims.csv (K0058), counts.tsv (two phrases), before-after.md (statements made wrong by this pass).

## Details restored

- "Call the company on a number you found yourself, not the one on the paper": line 80, after the demand-letter sentence [YT0021]; and line 268 (A company's name on the papers proves nothing), "Call the company yourself, on a number you found yourself, not the one on the paper" [YT0021].
- "Once you are out, never go back to the broker or his friends, even for a ticket. Go to other people you trust in a public place, and call the embassy or BRAC from there": line 254 (The compound shut), after "Going back to the broker's men..." [YT0008, YT0010, S0198, S0113].
- "Call the embassy before you pay anyone": line 256 (Paid "rescuers") [YT0012, S0198].
- "The family should find his birth certificate, NID and passport copy on the first day": line 257 (No passport) [YT0016, YT0040].
- "If you are safe, don't sign. If you had to, tell the police and BMET at home that you were forced": line 258 (Signing to go home) [YT0023].
- "A typing test is a warning sign": line 265 (The job was "computer"...) [YT0032, VY0003].
- Where the 37-day official sits (CAM-04): line 250, "the official dealing with Cambodia" -> "the official at the Bangladesh Embassy in Bangkok who deals with Cambodia" [PS0001, YT0015]. New fact PS0001: _jJn89636gM 11:27 "উনি হচ্ছে কম্বোডিয়া দূতাবাসকে রিপ্রেজেন্ট করে থাইল্যান্ড দূতাবাস থেকে".

## Sentences fixed

Kind 1 (true detail lost): none beyond the restored items above.

Kind 2 (claim stronger than the source)
- Line 242 (What they paid): "USD 1,000 more on arrival" -> "USD 1,000 more in Cambodia". BZJTe5o0xww 2:03 "কম্বোডিয়া যাইয়া দিছি ১০০০ ডলার" (paid after going, not said to be on arrival).
- Line 240, 242, 271 (count): the brother on the phone to Taalash (K0058, VY0020) was filed `saw`, but he was in Bangladesh telling what happened to his brother at the Cambodian airport (BGzsYL6SzD4 12:44-12:47, "কয়েকজনের সাথে কথা হয় টেলিফোনে ... আমার ভাইয়ের জন্য কেউ ছিল না"). Refiled `heard`, count tags removed. Through video_counts.py: kh-people 12 -> 11, kh-relative 3 -> 2. "We counted 12 ... 9 their own, and 3 a son's or a brother's" -> "11 ... 2"; "For 6 of the 12" -> "6 of the 11"; "Of the 12 people on video" -> "Of the 11"; VY0020 removed from the count sentence's citations. The "Sent back at the airport" bullet stays, already told as his account to Taalash. counts.tsv phrases updated; video_counts.py passes for every kh- count.

Kind 3 (presenter's word as fact or as the person's): none found.

Kind 4 (citation doesn't support its sentence)
- Line 254 (The compound shut): "...then gave them back [YT0007]" -> "[YT0007, YT0008]". YT0007 (3:44) only has the USD 5,000 demand; the passports coming back is in YT0008 (4:07-4:13).

Format: a missing blank line between the "What they paid" paragraph and "If you or someone you know is held there now" (it would have run the bold label into the paragraph), and a double blank line before it, fixed.

Checked and left: the rest of the changed sentences on lines 240-275 against their facts and transcripts (Tofayel, Mamun, 37-day man's Tk 16,320 at 12:34-12:58, Sohag Molla's mother and brother Ibrahim speaking, Nur Hossain's Tk 6 lakh as the reporter's at 0:29, VZ0002's 24 workers). "Some may be" and "We think nothing ... makes this road safe" stay out: our opinions, removed deliberately (before-after.md).

`facts.py cited doc.md | grep -i missing`: only VY0005, whose claim text contains "missing"; no missing citation.

Left open: the pass folder's README.md still says 12 people counted and "Family telling it | 3" with "a brother sent back at the airport" under Sent home; README is outside this pass's change list, so the coordinator should update it.

## Counts

Restored 7. Fixed 3: kind 1: 0, kind 2: 2 (on arrival; the count), kind 3: 0, kind 4: 1.
