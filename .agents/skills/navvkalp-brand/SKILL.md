---
name: navvkalp-brand
description: Project-specific design law for the Navvkalp Physiotherapy Clinic website. Overrides all other design skills where they conflict. Defines the brand palette, typography system, density rules, real assets, and image-consistency requirements for Dr. Sushmita.
---

# Navvkalp Brand Law (HIGHEST PRIORITY — overrides every other skill on conflict)

This is a vanilla HTML/CSS/JS project (index.html, styles.css, script.js) using GSAP + ScrollTrigger.
No Tailwind, no React, no build step. When other skills give Tailwind class recipes, translate the
intent into plain CSS with custom properties.

## 1. Density override (critical)

The client HATES empty AI whitespace. Where `high-end-visual-design` says "massive whitespace,
py-24 to py-40, breathe heavily" — IGNORE IT. This site must feel RICH and editorial:
- Section vertical padding: 72–110px desktop, 48–64px mobile. Never more.
- Fill space with meaning: overlapping elements, background typography, oversized faint numerals,
  marquee strips, decorative SVG motifs (dotted spine curve, green open-hands arc, golden leaping
  figure — all echoed from the logo).
- Sections must interlock (elements bleeding across section boundaries), never sit in isolated boxes.
- Adjacent sections never share a background: rotate --paper (#F7F9F8), soft blue wash (#EEF4FA),
  soft green wash (#F1F7EC), and dark ink (#10202B).

## 2. Typography (whole-site system — do not fall back to Clash/Satoshi)

Load from Fontshare (free for commercial use):
`<link href="https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@400,500,700,800&f[]=general-sans@400,500,600&f[]=zodiak@400,500&display=swap" rel="stylesheet">`

- Display: "Cabinet Grotesk" 700/800 for h1/h2, 500 for h3. Hero h1: clamp(2.9rem, 6.6vw, 5.4rem),
  line-height 0.95, letter-spacing -0.03em. Section h2: clamp(2.2rem, 4.4vw, 3.35rem).
- Body/UI: "General Sans" 400/500/600, 1.0625rem/1.7, max-width 62ch, color #3A4A54 on light grounds.
- Editorial accent: "Zodiak" 400 for names, taglines, em phrases, photo captions.
- Accent words inside headlines: wrap one meaningful word per headline in a span colored
  --green-500 or --amber-500. Kickers above every h2: General Sans 600, 0.75rem, uppercase,
  letter-spacing 0.18em, preceded by a 24px accent rule.
- Style ::selection (blue background, white text). Never use Inter, Roboto, Clash Display, Satoshi,
  or Google Fonts generic pairs.

## 3. Brand palette + premium combinations (never change the hues; use ONLY these pairings)

--blue-700:#1565C0  --blue-500:#1E88E5  --green-500:#7CB342  --amber-500:#F9A825
--ink:#0D1B26  --ink-soft:#16283A  --paper:#F7F9F8  --cream:#FAF8F3
--text-on-dark:#EDF3F0  --text-muted-dark:#9FB3BC  --text-body:#3A4A54

Every section uses exactly ONE of these four named combos — never mix them:
- **MIDNIGHT (hero, care-standards, footer):** ground --ink, headings --text-on-dark, body
  --text-muted-dark, accent word in --green-500 brightened to #8FCA57 for contrast, amber only
  as 1px rules/thin underlines. Feels expensive; this is the site's signature.
- **PAPER (default light):** ground --paper, headings --ink, body --text-body, accent --blue-700.
- **CREAM (doctor message, philosophy):** ground --cream, headings --ink, body --text-body,
  accent --green-500 (darkened to #5E8F2E on light for 4.5:1). Warmth = trust sections.
- **WASH (one section max):** ground #EEF4FA, otherwise same as PAPER.
Amber total budget: ≤5% of the page. Gradients only blue-700→blue-500 or blue→green, subtle,
never purple/indigo. Verify every text/ground pair at 4.5:1 with color-expert.

## 3b. Typographic hierarchy law — what is big, what is small, what gets highlighted

Scale ladder (use these FIVE levels only; no in-between sizes):
- **Display** — clamp(2.9rem,6.6vw,5.4rem), Cabinet Grotesk 700, lh 0.95. ONE per page: the hero headline.
- **H2** — clamp(2.2rem,4.4vw,3.35rem), Cabinet Grotesk 700. One per section.
- **H3/card titles** — 1.35rem, Cabinet Grotesk 500.
- **Body** — 1.0625rem/1.7 General Sans 400, max 62ch. Lead paragraph of a section may be 1.2rem.
- **Micro** — 0.75rem General Sans 600 uppercase tracking 0.18em: kickers, labels, captions, footer meta.

Highlighting rules — highlight MEANING, not decoration:
- Per headline, emphasize AT MOST one phrase. Only these qualify: patient outcomes ("pain-free",
  "move again", "healing"), care words ("care", "gentler"), or the differentiator ("body and
  mind"). NEVER highlight filler ("the", "our", "welcome to"), the clinic name, or generic verbs.
- Emphasis on dark = --green-500 (#8FCA57); on light = --blue-700. Alternative: amber thin
  underline (border-bottom 3px) under the key phrase — pick ONE method per headline, never both.
- Numbers are heroes: 17+, 6, timings render in Cabinet Grotesk 1.5–2× surrounding text with the
  unit/label in Micro style beside them. Never bury a number in body text at body size.
- Names: "Dr. Sushmita Dixit" always Zodiak 400; credentials (MPT, MS) always Micro style pills
  or small caps — credentials are metadata, never headline-sized.
- Body paragraphs contain ZERO color highlights; use General Sans 600 (semibold) sparingly, max one
  bolded phrase per paragraph, only for facts a skimmer must catch (hours, "home visits
  available", the address).
- Per section, exactly one element may be visually loud. If the headline is huge, images stay
  calm; if an image dominates, the headline shrinks to H2 low end. Two shouting elements = fail.

## 4. Real assets (never overwrite, never replace with placeholders)

- assets/logo.png — REAL clinic logo, vertical lockup on white. Nav: height 52px, width auto.
  Footer: height ~80px. No fake SVG logos.
- assets/doctor.jpg — REAL portrait of Dr. Sushmita Dixit (long dark hair, white coat over navy
  scrubs, bright clinic). object-fit: cover, object-position: top center. Clean photo only:
  soft rounded corners + soft depth shadow. NO colored rings, offset frames, corner L-borders,
  or palette swatches around the hero image (reads cheap vs award sites).

## 5. Image consistency law

Every generated image showing a therapist MUST depict the same person as assets/doctor.jpg —
use it as the identity/style reference for generation: same face, same long dark hair, white coat
over navy scrubs, same bright white-blue clinic environment, natural daylight, shallow depth of
field, photorealistic, no text or watermarks. Patients vary; the doctor never does.

## 6. Content is law

All clinic facts (Dr. Sushmita Dixit PT — MPT Orthopedics, MS Psychology; C-41 Gayatri Nagar,
Shankar Nagar, Raipur, near Jagannath Mandir; 17+ years; Mon–Sat 8:00 AM–6:30 PM, Sunday closed;
the six services; WhatsApp +91 96766 71005) are real and immutable. No lorem ipsum, no invented
testimonials, no invented pricing.

## 7. Performance & control

- Animate only transform/opacity; respect prefers-reduced-motion; IntersectionObserver or
  ScrollTrigger, never raw scroll listeners.
- Keep the file structure flat (index.html, styles.css, script.js) with big /* ===== NN. SECTION
  ===== */ banner comments in both HTML and CSS. All tokens in one :root block.
- Never output truncated code or "rest stays the same" — full files only.
