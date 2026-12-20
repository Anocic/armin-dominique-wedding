# Dominique & Armin – wedding website

Static, multilingual wedding website for the celebration on **14–16 May 2027** in Bilje (near Osijek), Croatia.

- Live: <https://anocic.github.io/armin-dominique-wedding/> (private: `noindex`, only shared by link)
- Languages: Dutch (`/nl/`), Croatian (`/hr/`), Bosnian (`/bs/`), English (`/en/`)
- Built with [Eleventy (11ty)](https://www.11ty.dev/), deployed to GitHub Pages by GitHub Actions

---

## 1. Run it locally

You need **Node.js 22 LTS** (or newer) – download it from <https://nodejs.org>.

```bash
npm install        # once
npm start          # dev server with live reload
```

Open <http://localhost:8080/armin-dominique-wedding/>. Changes to texts, styles or templates reload automatically.

Other commands:

| Command | What it does |
|---|---|
| `npm run build` | Builds the site into `_site/` |
| `npm run check` | Lists missing translations, empty texts and remaining `[TODO]` markers per language |

---

## 2. Editing content

**All visible text lives in `/i18n/`.** Templates never contain text.

| File | Contents |
|---|---|
| `i18n/nl.json` | Dutch – the source language |
| `i18n/en.json` | English – also the fallback when a text is missing in another language |
| `i18n/hr-bs.json` | Croatian, plus a small `"bs"` block at the bottom with only the parts that differ in Bosnian |
| `src/_data/site.json` | Things that are the same in every language: names, dates, addresses, map links, programme **times**, routes, contacts, form settings |

### Text formatting

Texts support a little markdown:

- `**bold**`, `_italic_`, `[link text](https://example.com)` or `[RSVP form](#rsvp)`
- In FAQ answers: a blank line (`\n\n`) starts a new paragraph, lines starting with `- ` become a list
- `[TODO: something]` shows a yellow marker on the site, so missing info is visible. `npm run check` lists them all.

### Common edits

| I want to… | Edit |
|---|---|
| Add programme times | `site.json` → `program` → set `"time": "16:00"` per item. "Times to follow" disappears automatically once a day has times. |
| Rename or add a programme item | Add `{ "key": "speeches", "time": "" }` to the day in `site.json`, then add `"speeches": "…"` under `program.days.dayX.items` in **every** i18n file |
| Change a FAQ answer | `faq.items.<id>.a` in the i18n files. Order: `site.json` → `faqOrder` |
| Add a FAQ question | Add an item with `q` and `a` to each i18n file, add its id to `faqOrder` |
| Change the hero photo | `site.json` → `heroPhoto`, alt text in `hero.photoAlt` |
| Change story photos | `site.json` → `story` (one entry per chapter with its photos; `position` controls the crop, e.g. `"50% 30%"`, `wide: true` keeps a landscape photo landscape), captions in `story.photos` |
| Add a contact person | `site.json` → `contacts` (name, role, which languages); role label in `contact.roles` |
| Show/hide a menu item | `site.json` → `sections` |

### Photos

Put originals in `assets/photos/` (any size – the build creates small AVIF/WebP/JPEG versions automatically). Every photo needs a description (alt text) in each language.

### Bosnian vs Croatian

`hr-bs.json` is written in Croatian. The `"bs"` block at the end overrides **only** what differs in Bosnian (e.g. *svibanj → maj*, *obitelj → porodica*, *tijekom → tokom*, *baka → nana*). Anything not in the `bs` block is taken from the Croatian text. Month names for dates are in `bs.monthNames`.

Please have native speakers proofread both `hr` and `bs` – the translations are a careful first draft.

---

## 3. Adding a language

Example: German (`de`).

1. Copy `i18n/en.json` to `i18n/de.json` and translate every value (keep the keys). Set `langName`, `locale` (`de-DE`), `ogLocale` (`de_DE`), `country` and `links`.
2. In `src/_data/languages.js`, read the file and add it to the list:
   ```js
   const de = read("de.json");
   // …
   { code: "de", t: deepMerge(en, de) },
   ```
3. In `scripts/check-i18n.js`, add `de: flatten(read("de.json"))` to `files`.
4. Run `npm run check` and `npm start`. The page `/de/`, the language switcher, `hreflang` tags and the automatic browser-language redirect pick it up automatically.
5. For a different plural system, add the needed forms to `hero.countdown` (`one`, `few`, `many`, `other` – see [Intl.PluralRules](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules)).

---

## 4. RSVP (Google Forms)

The site has its own styled, translated RSVP form that sends answers to a Google Form. Answers end up in a Google Sheet.

**Set-up (once):**

1. Create a Google Form with these questions. Use **Short answer** or **Paragraph** for all of them (no multiple choice: the site sends fixed values like `yes`/`no`/`maybe`) and make **none** of them required (the site validates):

   | Question (your own wording) | Type | Receives |
   |---|---|---|
   | Names | Paragraph | one name per line |
   | Attending 14 May | Short answer | `yes` / `no` / `maybe` |
   | Attending 15 May | Short answer | `yes` / `no` |
   | Dietary needs | Paragraph | `Name: needs`, one line per person |
   | Email addresses | Paragraph | `Name: email`, one line per person |
   | Travel Zagreb–Osijek | Short answer | `car` / `planeCar` / `public` / `other` / `advice` |
   | Ride sharing | Short answer | `yes` / `no` |
   | Accommodation booked | Short answer | `booked` / `self` / `help` / `notNeeded` |
   | Accommodation address / questions | Paragraph | free text |
   | Accessibility | Paragraph | free text |
   | Message | Paragraph | free text |
   | Language | Short answer | `nl` / `hr` / `bs` / `en` |

2. Settings: no sign-in required, don't collect email addresses.
3. **Form id:** click *Send* → link icon → open the link. The URL looks like `https://docs.google.com/forms/d/e/1FAIpQL…/viewform`. The part between `/e/` and `/viewform` is the form id.
4. **Field ids:** in the form editor, click ⋮ → *Get pre-filled link*, type something in every question, click *Get link* and paste it somewhere. It contains `entry.123456789=…` for each question, in question order.
5. Fill them into `src/_data/site.json`:
   ```json
   "rsvp": {
     "formId": "1FAIpQL…",
     "contactEmail": "your-wedding-address@example.com",
     "fields": { "names": "entry.111", "day14": "entry.222", "day15": "entry.333",
                 "diets": "entry.444", "emails": "entry.445", "travel": "entry.555", "rideshare": "entry.556",
                 "accommodation": "entry.557", "stay": "entry.558", "accessibility": "entry.559",
                 "message": "entry.666", "language": "entry.777" }
   }
   ```
6. In the form, *Responses* → *Link to Sheets*. Submit a test RSVP from the site and check the sheet.

`contactEmail` is shown to guests after they RSVP. It **will be public**, so use a dedicated address (e.g. a new Gmail for the wedding), not a personal one.

> The site posts to Google's form endpoint in the background. Google can't confirm success to the browser (that's how Google Forms works), so always test after changing the form. If you add/remove questions, the `entry.` ids change.

---

## 5. Privacy: what must never be in this repo

The repository is **public** and the site can be opened by anyone with the link (`noindex` only keeps it out of search engines). So:

- **No phone numbers, bank details (IBAN), or personal email addresses** in any file – not in `i18n/`, `site.json`, `content/` or commit messages. GitHub secrets don't help either: anything the site shows ends up in the public HTML.
- Phone numbers: guests already have them via the WhatsApp invite. The site just says "send us a WhatsApp".
- Gift contribution / IBAN: share privately (WhatsApp, or the RSVP confirmation email from Google Forms – that text lives in Google, not in this repo).
- If something private was committed by accident, removing it in a new commit is **not enough** (it stays in git history). Ask for help rewriting history and change the data if possible.

---

## 6. Deploying

Deployment is automatic: every push to `main` runs `.github/workflows/deploy.yml` (translation check → build → publish).

One-time setup in GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

The site lives under `/armin-dominique-wedding/`. If you move to a custom domain, set `origin` and `pathPrefix` (`"/"`) in `src/_data/site.json`.

---

## 7. Project structure

```
i18n/                    all visible text (nl, en, hr-bs)
src/
  _data/site.json        language-neutral data (dates, times, addresses, links, form ids)
  _data/languages.js     builds the 4 languages from i18n/ (incl. bs overrides, English fallback)
  _layouts/base.njk      <head>: noindex, hreflang, Open Graph, fonts
  _includes/             header, footer, sections/*.njk, icons/*.svg
  lang.njk               one template → /nl/ /hr/ /bs/ /en/
  index.njk              root: redirects to saved language → browser language → English
  css/main.css           all styles (colour tokens at the top)
  js/main.js             language memory, mobile menu, countdown, RSVP, fade-ins
  fonts/                 Kaushan Script + Nunito (self-hosted, incl. č ć š ž đ)
assets/photos/           original photos (optimised at build time)
content/, design/, docs/ briefing material (not used by the build)
scripts/check-i18n.js    translation checker
```

### Design

- Colours: `design/palette.json` (also as CSS variables at the top of `main.css`). 60% linen/white, 30% greens, 10% reds. The greens are too light for text, so text and buttons use **Deep Olive `#4A4824`**, **Black Cherry `#5E0D0C`** and **Rich Mahogany `#390102`** (all WCAG AA).
- Fonts: *Kaushan Script* (headings) and *Nunito* (text), both with Croatian characters.
- Animations are subtle and switched off for visitors who prefer reduced motion.
