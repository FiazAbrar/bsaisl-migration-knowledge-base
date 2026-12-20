# Probash design guide

Probash (প্রবাস) is a free help service from BRAC for Bangladeshis who want to work abroad. People come with one question, often on a cheap Android phone, often worried about being cheated. Every screen has one job: **help them check before they pay.**

> **Two project decisions override this guide (Abrar, 20 Dec 2026):** no phone number on the web page, so no `pb-help` helpline in the top bar (the bot still gives 16135 in a reply when someone is in danger); and English digits everywhere, including amounts and dates (2026, Tk 5,000), not Bangla digits.

**The look in one line:** pink on dark, big rounded Bangla, and one 3D idea taken from the logo: the solid side.

| Open this | For |
|---|---|
| `tokens.css` | Colours, type, space, shape. Change values only here |
| `components.css` | Every component, as plain CSS |
| `components.html` | All components on one page. Copy markup from here |
| `screens/` | `home`, `chat`, `check` (form and result), `guide` (article). Copy layouts from here |
| `logo/` `fonts/` `icons/` | Finished files. Nothing loads from the internet |

## 1. Start a page

```html
<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <meta name="theme-color" content="#211A26">
  <title>এজেন্সি যাচাই: প্রবাস</title>
  <link rel="icon" href="logo/globe.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="logo/apple-touch-icon-180.png">
  <meta property="og:image" content="https://YOUR-SITE/logo/share-1200x630.png">
  <link rel="stylesheet" href="tokens.css">
  <link rel="stylesheet" href="components.css">
</head>
<body class="pb"> ... </body>
</html>
```

## 2. Five rules that make it Probash

1. **Dark only.** The page is `--ground`. There is no light theme and no theme switch.
2. **Pink means "you".** Solid pink is for the thing the person can do next, and for their own messages. Nothing else on the page is solid pink, except one pink band.
3. **The solid side means "press me".** Only the main button (`pb-btn main`) has it. It points down and to the right like the logo, and it sinks when pressed. Never put it on panels, text, images or second buttons.
4. **One main button per view.** If two things look equally important, one of them is wrong.
5. **The helpline is always there.** `pb-help` with a real `tel:16135` link sits in the top bar of every screen.

Everything else stays quiet: no gradients, no glow, no soft shadows, no glass, no background pattern.

## 3. Logo

**The Bangla logo (প্রবাস) is the main one.** The people who use Probash read Bangla first. Use the English logo only where the reader is a partner, donor or foreign office, or where the text around it is English. Never show both side by side as one lockup, and never both on one screen of the product.

| File | Use it for |
|---|---|
| `probash-bn-3d.svg` | The hero on a landing page, splash, posters. Once per page, at least 160 px wide |
| `probash-bn-flat.svg` | Top bar (38 px high), footers, email, partner rows. At least 72 px wide |
| `globe.svg` | Chat avatar, browser tab, and the top bar of a page that already has the 3D logo in its hero. 16 to 48 px |
| `probash-bn-white.svg` `probash-bn-black.svg` | One-colour print, stamps, engraving. White on pink, black on white |
| `probash-bn-3d-2048.png` | Slides and documents that cannot take SVG |
| `probash-en-…` | The same five files in English |
| `app-icon.svg` and PNGs | Home-screen icons, in Bangla. Use the `maskable` ones for Android and iOS |
| `share-1200x630.png` | Link preview on WhatsApp and Facebook |

- Leave clear space around it equal to the width of the globe.
- It sits on `--ground`, `--surface`, white or a plain photo area. On pink, use the white file.
- The arrow is cream, the same as the land in the globe. Never make it orange: it then looks like the Amazon logo. On white letters it is a cut-out.
- Do not redraw, respell, stretch, tilt, outline or animate it. Do not use the arrow by itself. Do not type the name in a font and call it the logo.
- `alt` text is প্রবাস for the Bangla files and Probash for the English ones.

## 4. Colour

| Token | Hex | Meaning |
|---|---|---|
| `--ground` | #15121A | The page |
| `--surface` | #211A26 | Top bar, fields, panels, every second band |
| `--raised` | #2E2434 | Hover, things on a panel, disabled |
| `--line` / `--line-strong` | #46374F / #8A7590 | Dividers / outlines of fields, chips, second buttons |
| `--ink` / `--muted` | #FBEEF5 / #C4B3C0 | Text / help text and captions |
| `--pink` | #E6007E | Fills only, with white text |
| `--pink-side` | #9C0057 | The solid side |
| `--pink-text` | #FF7AB8 | Links, icons and small pink text on dark |
| `--pink-wash` | #3A1029 | Selected, helpline, focus ring |
| `--cream` | #FFF4E0 | Main button on a pink band, toast, keyboard focus outline |
| `--teal` `--teal-text` `--teal-wash` | #0F7C8C #63CBD8 #0E2E36 | Checked against an official source, step done |
| `--orange` `--orange-wash` | #FF8A3D #3A2213 | Take care, not sure, still working |
| `--red` `--red-wash` `--red-fill` | #FF7B7B #43171F #C22F3D | Danger, error, delete |

- **Never set small text in `--pink`.** It is only 4.1:1 on the ground. Use `--pink-text` (7.7:1).
- All the pairs used in `components.css` pass 4.5:1. White on `--pink` is exactly at that line, so text on pink is at least 17 px and never faded.
- Teal, orange and red are promises, not decoration. Use teal only when a named official source really was checked.
- Colour never works alone. A coloured note always has its icon and says it in words.

## 5. Type

Two families, both in `fonts/`, both with Bangla and Latin.

- **Baloo Da 2, 700** for headings and step numbers. The Bangla logo is built on its letter shapes.
- **Hind Siliguri, 400 and 600** for everything else.

| Token | Size | For |
|---|---|---|
| `--t-hero` | 36 to 60 px | One headline on a landing page |
| `--t-1` | 28 to 40 px | Page title, section title |
| `--t-2` | 24 px | Title inside a panel or article |
| `--t-3` | 20 px | Task and step titles, lead text |
| `--t-body` | 17 px | Everything you read |
| `--t-small` | 15 px | Captions and help text. Nothing is smaller |

- Bangla needs tall lines: 1.7 for reading, 1.25 for headings. Do not tighten them, or the vowel signs collide.
- No letter-spacing on Bangla, ever: it breaks joined letters. No italics. No all capitals.
- Left-aligned. Reading width is at most `--read` (680 px).
- One colour per heading. Do not highlight a single word.

## 6. Space, shape and layout

- Space comes from `--s1` to `--s9`. Inside a group 8 to 16, between groups 24 to 32, between sections `pb-band`.
- Corners follow the job: `--r-control` 16 for buttons and fields, `--r-panel` 24 for panels and messages, `--r-pill` for chips and the helpline, `--r-small` 8 for thumbnails.
- Design at 360 px wide first, then 1280. Two columns start at 900 px. Nothing scrolls sideways except a wide table in `pb-scroll`.
- Build sections from type, lines and full-width bands. Do not chop content into rows of identical cards. `pb-tasks` is a list with lines, on purpose.
- Every target is at least 48 px high.

| Page | Shape |
|---|---|
| Landing | Top bar with the globe, Bangla 3D logo, headline beside the ask box, then bands: ground, surface, ground, one pink band, footer |
| Chat | Full height (`pb-chat`): bar, messages that scroll, ask box fixed at the bottom |
| Check | Form on the left, result on the right. On a phone the result comes under the form and takes focus |
| Guide | One reading column: title, date, care note, route, table, source |

## 7. Components

| Class | Use it when | Remember |
|---|---|---|
| `pb-bar` `pb-brand` `pb-nav` | Every screen | Nav hides under 700 px, so link the same pages in the body |
| `pb-help` | Every screen | Always `tel:`. Phones may show just the number |
| `pb-btn main` | The next step | One per view. Add `cream` on a pink band |
| `pb-btn second` / `quiet` / `delete` | Other choices / small actions / removing things | `delete` only inside a confirm dialog |
| `pb-tool` | Icon-only button | Needs an `aria-label` in Bangla. `send` is pink, and disabled until there is text or a file |
| `pb-chip` | Ready-made questions, filters | Short enough for one line at 360 px. At most 3 under a message |
| `pb-ask`, `pb-ask line` | Asking a question: tall on home, one line in chat | Voice and photo come before typing for many users. Keep them visible |
| `pb-file` | A photo is attached | Say what happens to it: পড়া হয়, রাখা হয় না (only if it is true) |
| `pb-you` / `pb-reply` | The person / Probash | Replies have no bubble. Put the answer first, in bold, then the reasons |
| `pb-acts` | Under each reply | শুনুন comes first: some users cannot read the answer |
| `pb-wait` | Work in progress | Name the work: গাইড পড়ছি, ছবি দেখছি. Never just dots |
| `pb-note official / care / danger` | A source / a caution / a risk of losing money or safety | One sentence in bold, one more at most. At most one `danger` per view |
| `pb-source` | Any answer that uses a fact | Name the office, link the page |
| `pb-route` | Steps in a real order | `done` and `now` show progress. `across` makes it horizontal on desktop. Never use it for plain lists |
| `pb-tasks` | 2 to 5 things a person can do | Title says the action, second line says what they need |
| `pb-field` `pb-drop` `pb-tick` | Forms | Label above, help below. Add `bad` and a `why` line for errors. Keep what they typed |
| `pb-result match / unsure / nomatch` | Result of a check | `unsure` is a normal answer. Say what to do next in every case |
| `pb-table` | Costs, documents | Numbers right-aligned with `num`, total in `tfoot` |
| `pb-pink` | Help in an emergency | One band per page, near the end |
| `pb-dialog` `pb-toast` | Confirming / done | Use `<dialog>` with `showModal()`. Toast inside a `role="status"` element, gone after 4 seconds |

**States every screen needs:** empty, working, error, offline, done. An error says what happened and what to do: *ছবিটি পড়া গেল না। আলোতে আবার তুলুন।*

**Icons** are in `icons/` (Lucide, 2 px line, 24 grid). Paste the SVG inline with `class="pb-icon"` and `aria-hidden="true"` so it takes the text colour. Always put words beside an icon, except in `pb-tool`. No emoji.

**Motion** answers a touch or shows work going on. The button sinks in 0.12 s and the wait dot travels. Nothing fades in on scroll. `prefers-reduced-motion` is already handled.

## 8. Words

Bangla first. Write the way a helpful older cousin talks: short, plain, সম্মান দিয়ে (আপনি, never তুমি).

| Write | Not |
|---|---|
| আগে জানুন, তারপর টাকা দিন। | আপনার স্বপ্নের যাত্রা শুরু হোক! |
| যাচাই করুন | সাবমিট |
| শুধু সংখ্যা ও RL লিখুন। যেমন: RL-1234 | ভুল ইনপুট |
| নিশ্চিত হওয়া যায়নি | কোনো ফলাফল পাওয়া যায়নি |
| এই এজেন্সিকে টাকা দেবেন না। | সতর্কতা অবলম্বন করা বাঞ্ছনীয়। |

- A button says what it does, and the next message uses the same word: কপি, then কপি হয়েছে।
- **Digits:** Bangla (২০ ডিসেম্বর ২০২৬, ৳ ৫,০০০) for anything you read. Latin for anything you dial, type or match: 16135, RL-1234, web addresses, file names.
- Use the word people say: ভিসা, এজেন্সি, মেডিকেল, দালাল. Explain an official word the first time: ছাড়পত্র (স্মার্ট কার্ড).
- Never promise a job, a visa or an outcome. Never invent a cost, a rule or an agency. If it is not from a named source, say so.
- Show the date it was last updated on every guide and cost.
- English is allowed for staff screens. Use the same sizes and sentence case.

## 9. Works for everyone, on a cheap phone

- Keyboard focus is a cream outline, already in the CSS. Do not remove it.
- Real `<button>`, `<a>`, `<label>`. Chat replies go in an `aria-live="polite"` area.
- Keep the first load under 400 KB. The fonts are about 250 KB and the 3D logo about 20 KB, so add photos only when they help, at most 100 KB each.
- The 3D web viewer (Three.js) is for showing the logo. Never load it in the product.
- Test with slow 3G, text at 200%, and sunlight: nothing important may be in `--muted`.

## 10. Before you finish

- [ ] Looked at it at 360 px and 1280 px wide. Nothing scrolls sideways or gets cut off.
- [ ] One main button in view. Solid side nowhere else.
- [ ] Helpline in the bar, and it dials.
- [ ] No small text in `--pink`, nothing under 15 px, no new hex codes outside `tokens.css`.
- [ ] Every note has an icon and words. Teal only where a source was checked.
- [ ] Empty, working, error, offline and done states exist.
- [ ] Bangla read aloud sounds like a person. Digits follow the rule.
- [ ] No made-up costs, rules, agencies or quotes. Samples are marked নমুনা.
- [ ] Works with the keyboard alone.

---

The steps, results and costs in `screens/` are samples to show the layout. The programme team must check all facts and Bangla wording before anything goes live.
