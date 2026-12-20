# Pass 2: kyrgyzstan

## Details restored

- 24% microcredit interest cap (KYR-12, measured ERROR): doc-before line 233 "Interest at 24% a year is the most a microcredit NGO may charge" was gone. Restored under "The figures, for people who went before it closed", Price item: "Interest at 24% a year is the most a microcredit NGO may charge, the Microcredit Regulatory Authority (MRA), Bangladesh's microcredit regulator, said in January 2024 [PS0001]." Source copied from the Japan guide's saved Daily Star Bangla text (news-554251), logged with `fetch.py --log ... manual`, registered with `facts.py source`; PS0001 quotes "২০১৯ সালে ২৪ শতাংশে নামিয়ে আনা হয়েছে".
- The rest of the "Goes well / Goes badly" worked sum was not restored: its sums rested on our uncited guess (Tk 5,000 a month spending, "with food and room"), and its cited parts (Tk 5 lakh, two or three months unpaid, the Tk 1.7 to 1.85 lakh cost of going home, losing your papers when you change employer) are all still in doc.md.
- before-after.md corrected: it said the worked sum "stayed". It now says the sum was replaced, the guessed sums went and the cap was restored. Two "After" quotes it gave are also updated to match the new text (see kinds 3 and 4).

## Sentences fixed

Kind 2 (claim stronger than the source)
- Line 227: "had been a year in a garment factory" -> "had been in Kyrgyzstan a year and works in a garment factory [YT0023, YT0020]". At Tz0BPBGxU9s 0:49 he says "আমার এক বছর হয় আমি আইছি", which is a year in the country; the garment factory is at 1:22 and 5:05.
- Line 247: the two false dates "went round in groups online" -> only the second (the poster) was posted in groups. At ZPXQf3-9ets 1:13 the first date is only "অনেক হই হাল্লা" (a lot of fuss); 1:38 gives "বিভিন্ন গ্রুপে ... পোস্টার".

Kind 3 (presenter's word told as the person's)
- Line 228 (KYR-06, measured MINOR): dropped '"That's how we work," he says' and VK0007. At qezeO-4KTHA 3:47 "আমরা তো এভাবে কাজ করছি" stands alone between ">>" turn marks, so the speaker can't be confirmed. Now: "... and pay can be cut [YT0016, VK0006]."

Kind 4 (citation doesn't support its sentence)
- Line 226: 'says "we" are not getting the money properly ... [YT0012, VK0002]' -> 'says "our" money is not paid properly and calls it the main trouble [PS0002, YT0012]'. VK0002 at 2:27 may be the presenter's line (measure-B note). The new fact PS0002 quotes the worker's own turn at 0:46, "সমস্যাটা হচ্ছে আমাদের টাকা-পয়সা ঠিক মতো দেয় নাকো".
  - In claims.csv, the kg-workers and kg-workers-unpaid tags moved from VK-C031 to a new row, VK-C048 (PS0002). VK-C031 and VK-C036 got notes.
  - `video_counts.py` still gives kg-workers 3 and kg-workers-unpaid 2, and fails nothing.

Kind 1 (lost detail): the cap above.

Check: `facts.py cited doc.md | grep -i missing` finds no missing id. Its only hit is the word "Missing" inside the text of fact U0149.

restored 1, fixed 4 (kind 1: 0 beyond the restore, kind 2: 2, kind 3: 1, kind 4: 1)
