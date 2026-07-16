# FOLLOW-UP PROMPT — CONVERT THE NAVVKALP SITE TO A NODE.JS APP

You already built the Navvkalp Physiotherapy Clinic website (index.html, styles.css, script.js).
Now convert it into a full Node.js web application. This is a client demo: the point is to show
that content and bookings are DYNAMIC — the site changes without touching code.

# RULE #1 — DO NOT REDESIGN

The visual design, layout, copy, animations, and images stay EXACTLY as they are. You are
changing the plumbing, not the house. If the rendered page looks even slightly different from
the static version (other than the new features listed below), you have failed the task.

# TARGET ARCHITECTURE (no build step, no React, no database server)

- Node.js + Express + EJS templates. Plain JavaScript, CommonJS requires.
- All data lives in JSON files (read/written with `fs`) — zero database installation:

```
navvkalp/
├── server.js              ← all routes, heavily commented, grouped by feature
├── package.json           ← "start": "node server.js"; deps: express, ejs, express-session only
├── data/
│   ├── clinic.json        ← ALL site content (see below)
│   └── bookings.json      ← appointment bookings (starts as [])
├── views/
│   ├── index.ejs          ← the existing index.html converted to EJS
│   ├── admin-login.ejs
│   └── admin.ejs          ← admin dashboard
└── public/
    ├── styles.css         ← existing file, unchanged
    ├── script.js          ← existing file, unchanged
    └── assets/            ← logo.png, doctor.jpg, generated images
```

# STEP 1 — MOVE ALL CONTENT INTO data/clinic.json

Extract every piece of text content from the HTML into `clinic.json` with this shape:
`{ name, tagline, phone, address, mapsQuery, hours: [...], announcement: { text, visible },
doctor: { name, credentials, bio, expertise: [...] }, philosophy: { quote, paragraphs: [...] },
services: [ { id, number, title, description, image } ], techniques: [...],
stats: [...], careStandards: [...], testimonials: [ { name, text, visible } ] }`

`index.ejs` renders 100% from this file. Loop over services, techniques, hours, testimonials
with EJS `forEach` — no content may remain hardcoded in the template. Changing clinic.json and
refreshing the page must change the site. That is the core of the demo.

# STEP 2 — APPOINTMENT BOOKING SYSTEM

Add ONE new section to the page, "Book an Appointment", placed between "Visit Us" and the
footer, styled to match the existing design system (same tokens, fonts, section header style):

- Form fields: Full name, Phone (10-digit validation), Service (dropdown populated from
  clinic.json services), Preferred date (date input, min = today, Sundays disabled with a
  friendly message), Time slot (dropdown of 30-min slots generated from the clinic's real
  hours: 8:00–12:30 and 9:30–18:30 merged sensibly into 8:00 AM–6:30 PM).
- Already-booked slots for the chosen date are removed from the dropdown
  (fetch from `GET /api/slots?date=YYYY-MM-DD`).
- Submit via fetch to `POST /api/bookings` — no page reload. Server validates everything
  again (never trust the client), rejects double-bookings, saves to bookings.json with
  `{ id, name, phone, service, date, slot, status: "pending", createdAt }`.
- Success state: inline confirmation card with a summary + a WhatsApp deep link
  ("Confirm on WhatsApp") prefilled with the booking details. Failure: inline error, form
  data preserved. Keep the existing WhatsApp CTAs everywhere else untouched.

# STEP 3 — ADMIN DASHBOARD at /admin

Simple session auth: `POST /admin/login` checks a password stored in server.js as
`const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "navvkalp2026"`. All /admin routes
redirect to login if not authenticated. This is a demo — no user accounts needed.

Dashboard (clean, functional, using the same fonts/colors — it doesn't need the marketing
animations):
1. **Bookings tab** — table of all bookings, newest first: name, phone (as tel: link), service,
   date, slot, status. Buttons: Confirm / Cancel (POST, update status in bookings.json).
   Status shown as colored pills (pending amber, confirmed green, cancelled gray).
   A small stat row on top: today's bookings, pending count, total.
2. **Content tab** — forms that edit clinic.json live:
   - Announcement banner: text + visible toggle (renders as a slim bar above the nav on the
     public site when visible — THE money shot of the demo: type text, save, refresh, it's live)
   - Hours, phone, address
   - Each service's title + description
   - Testimonials: add / edit / hide (public site shows visible ones in a simple section
     matching the design; if none visible, section doesn't render)
   Every save writes to clinic.json and redirects back with a "Saved ✓" flash message.

# STEP 4 — SERVER QUALITY BAR

- `express.json()` + `express.urlencoded()`, `express.static("public")`
- All JSON file access through two helpers: `readData(file)` / `writeData(file, data)` with
  try/catch — a corrupt or missing file must never crash the server (recreate defaults instead)
- Validate and sanitize all inputs server-side; escape user text rendered into HTML
- 404 handler and error handler that render a simple styled message
- Log each booking and admin change to the console
- Comments: every route gets a one-line comment; big section banners in server.js like
  `/* ===== BOOKINGS API ===== */` so I can find anything fast

# STEP 5 — RUN INSTRUCTIONS

At the end of your response print exactly how to run it:
```
npm install
npm start        → http://localhost:3000
Admin panel      → http://localhost:3000/admin   (password: navvkalp2026)
```

# FINAL CHECK BEFORE YOU OUTPUT

1. Rendered homepage is visually identical to the static version + new booking section.
2. Zero content hardcoded in index.ejs — everything comes from clinic.json.
3. Booking a slot twice for the same date/time is impossible.
4. Editing the announcement in /admin changes the public homepage on refresh.
5. Server never crashes on bad input, missing file, or wrong password.
Then output ALL files complete — no "rest of the code stays the same" shortcuts, no
truncation. Every file printed in full.
