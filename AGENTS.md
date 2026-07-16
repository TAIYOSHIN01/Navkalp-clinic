# Navvkalp Physiotherapy Clinic — Agent Instructions

Premium marketing site + booking system for a real physiotherapy clinic in Raipur, India.
Target architecture: Node.js + Express + EJS, vanilla CSS/JS + GSAP ScrollTrigger on the
frontend. No React, no build step, no database server — content in data/clinic.json,
bookings in data/bookings.json, static assets served from public/.

## Skills — load and apply in this priority order

Skills live in `.agents/skills/`. On any conflict, the LOWER number wins:

1. **navvkalp-brand** — project law: brand palette, Cabinet Grotesk/General Sans/Zodiak typography, density
   rules (this client hates empty whitespace — cap section padding at 110px), real assets
   (assets/logo.png, assets/doctor.jpg are the REAL logo and REAL doctor — never replace),
   and the image-consistency rule (every therapist in generated images = Dr. Sushmita,
   matching assets/doctor.jpg).
2. **redesign-existing-projects** — audit-first method for upgrading the existing pages
   without breaking functionality.
3. **high-end-visual-design** — component craft: double-bezel cards, button-in-button CTAs,
   layered shadows, cubic-bezier motion. (Its "massive whitespace" rule is overridden by #1.)
4. **gpt-taste** — GSAP ScrollTrigger choreography: pinning, scrubbing, staggered reveals,
   wide editorial type. (Its Python/randomization workflow does not apply; use its motion
   and layout judgment only.)
5. **ui-ux-pro-max** — searchable design database (84 styles, 192 palettes, 74 font pairings,
   98 UX guidelines, 16 GSAP presets). Query it before design decisions:
   `python .agents/skills/ui-ux-pro-max/scripts/search.py "<query>" --domain <ux|style|typography|color|gsap>`
   (try `py -3` if `python` is not found). Its accessibility, touch-target, and performance
   rules (priority 1–3) apply in full; its font/palette suggestions are overridden by
   navvkalp-brand's locked typography and palette.
6. **canvas-design** — visual art direction judgment: composition, hierarchy, craft. Use its
   design philosophy when art-directing sections and imagery (ignore its PNG/PDF output focus).
7. **color-expert** — calibrate every tint, wash, gradient, and contrast decision; verify
   accessible pairings within the locked navvkalp-brand palette.
8. **full-output-enforcement** — always output complete files; no placeholders, no truncation.

## Hard rules

- All clinic facts are real and immutable (doctor credentials, address, hours, phone
  +91 96766 71005, the six services). Never invent testimonials, pricing, or team members.
- Purple/indigo gradients, glassmorphism-on-white, Inter/Roboto/Arial, and identical
  3-column card grids are banned.
- The app must run with exactly `npm install` + `npm start` on http://localhost:3000
  (deps: express, ejs, express-session only). Frontend libraries via CDN links.
- No content hardcoded in templates — all copy renders from data/clinic.json.
- Server must never crash on bad input or a missing/corrupt JSON file (recreate defaults).
- Keep /* ===== NN. SECTION ===== */ banner comments in the EJS templates and styles.css in sync.
