/**
 * Navvkalp Physiotherapy Clinic — Express server
 * Demo: dynamic content (clinic.json) + bookings (bookings.json)
 */
const path = require("path");
const fs = require("fs");
const express = require("express");
const session = require("express-session");

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "navvkalp2026";
const DATA_DIR = path.join(__dirname, "data");
const CLINIC_FILE = "clinic.json";
const BOOKINGS_FILE = "bookings.json";

/* ===== DEFAULTS (recreate if files missing/corrupt) ===== */
const DEFAULT_BOOKINGS = [];
const DEFAULT_CLINIC = {
  name: "Navvkalp Physiotherapy Clinic",
  shortName: "Navv Kalp",
  tagline: "Healing with Care",
  phone: "+91 96766 71005",
  phoneTel: "+919676671005",
  phoneWhatsApp: "919676671005",
  metaDescription: "Navvkalp Physiotherapy Clinic, Raipur",
  address: {
    line1: "C-41, Gayatri Nagar, Shankar Nagar",
    line2: "Raipur, Chhattisgarh – 492001",
    landmark: "Near Jagannath Mandir",
    full: "C-41, Gayatri Nagar, Shankar Nagar, Raipur – 492001",
  },
  mapsQuery: "C-41 Gayatri Nagar Shankar Nagar Raipur 492001",
  mapsEmbed:
    "https://maps.google.com/maps?q=C-41%20Gayatri%20Nagar%20Shankar%20Nagar%20Raipur%20492001&t=&z=16&ie=UTF8&iwloc=&output=embed",
  hours: [
    {
      label: "Mon–Sat",
      slots: [
        { time: "8:00", period: "AM – 12:30 PM" },
        { time: "9:30", period: "AM – 6:30 PM" },
      ],
      closed: false,
    },
    { label: "Sunday", slots: [], closed: true },
  ],
  hoursSummary: "Mon–Sat · 8:00 AM–12:30 PM & 9:30 AM–6:30 PM · Sunday closed",
  slotConfig: { start: "08:00", end: "18:30", intervalMinutes: 30, closedWeekdays: [0] },
  announcement: { text: "", visible: false },
  hero: {
    kicker: "Raipur · Physiotherapy",
    headlineBefore: "Move again — with a plan that treats body and ",
    headlineEm: "mind",
    image: "/assets/hero.jpg",
    imageAlt: "Clinic care",
  },
  doctor: {
    name: "Dr. Sushmita Dixit",
    credentials: ["MPT Orthopedics", "MS Psychology", "PT"],
    photo: "/assets/doctor.jpg",
    photoAlt: "Dr. Sushmita Dixit",
    messageKicker: "A message from your clinician",
    messageTitleBefore: "Why I treat the person — not only the ",
    messageTitleEm: "pain",
    bio: ["Clinical care at Navvkalp."],
    expertise: [],
  },
  philosophy: { quote: "", paragraphs: [] },
  promises: {
    kicker: "Our promises",
    titleBefore: "What you can rely on in every ",
    titleEm: "session",
    items: [],
  },
  careStandards: [],
  services: [],
  treatments: { kicker: "Find your treatment", titleBefore: "Start with what you’re feeling — not a service ", titleEm: "menu" },
  why: { kicker: "Why choose Navvkalp", titleBefore: "Three reasons patients trust this ", titleEm: "clinic", items: [] },
  techniques: [],
  journey: { kicker: "Your first visit", titleBefore: "A clear path from first contact to guided ", titleEm: "recovery", steps: [] },
  stats: [],
  visit: { kicker: "Visit us", titleBefore: "Come as you are. Leave moving ", titleEm: "better" },
  booking: {
    kicker: "Book an appointment",
    titleBefore: "Reserve a slot that fits your ",
    titleEm: "recovery",
    lead: "Choose a service, date, and time.",
  },
  testimonials: [],
  footer: { copy: "© 2026 Navvkalp Physiotherapy Clinic." },
};

/* ===== DATA HELPERS ===== */
function ensureDataDir() {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  } catch (e) {
    console.error("ensureDataDir", e.message);
  }
}

function readData(file) {
  ensureDataDir();
  const full = path.join(DATA_DIR, file);
  try {
    if (!fs.existsSync(full)) {
      const fallback = file === BOOKINGS_FILE ? DEFAULT_BOOKINGS : DEFAULT_CLINIC;
      writeData(file, fallback);
      return JSON.parse(JSON.stringify(fallback));
    }
    const raw = fs.readFileSync(full, "utf8");
    return JSON.parse(raw);
  } catch (e) {
    console.error("readData failed for", file, e.message);
    const fallback = file === BOOKINGS_FILE ? DEFAULT_BOOKINGS : DEFAULT_CLINIC;
    try {
      writeData(file, fallback);
    } catch (_) {}
    return JSON.parse(JSON.stringify(fallback));
  }
}

function writeData(file, data) {
  ensureDataDir();
  const full = path.join(DATA_DIR, file);
  const tmp = full + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmp, full);
}

function escapeHtml(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeText(str, max) {
  return String(str == null ? "" : str)
    .trim()
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .slice(0, max || 500);
}

/* ===== SLOT HELPERS ===== */
function parseHM(hm) {
  const [h, m] = hm.split(":").map(Number);
  return h * 60 + m;
}

function formatSlot(mins) {
  const h24 = Math.floor(mins / 60);
  const m = mins % 60;
  const period = h24 >= 12 ? "PM" : "AM";
  let h12 = h24 % 12;
  if (h12 === 0) h12 = 12;
  return h12 + ":" + String(m).padStart(2, "0") + " " + period;
}

function generateAllSlots(clinic) {
  const cfg = (clinic && clinic.slotConfig) || {
    start: "08:00",
    end: "18:30",
    intervalMinutes: 30,
  };
  const start = parseHM(cfg.start || "08:00");
  const end = parseHM(cfg.end || "18:30");
  const step = cfg.intervalMinutes || 30;
  const slots = [];
  for (let t = start; t + step <= end; t += step) {
    slots.push(formatSlot(t));
  }
  return slots;
}

function isSunday(dateStr) {
  const d = new Date(dateStr + "T12:00:00");
  return d.getDay() === 0;
}

function isValidDateStr(dateStr) {
  return /^\d{4}-\d{2}-\d{2}$/.test(dateStr) && !Number.isNaN(Date.parse(dateStr + "T12:00:00"));
}

function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return y + "-" + m + "-" + day;
}

function requireAdmin(req, res, next) {
  if (req.session && req.session.admin) return next();
  return res.redirect("/admin/login");
}

/* ===== APP SETUP ===== */
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.use(
  session({
    secret: process.env.SESSION_SECRET || "navvkalp-demo-session-secret",
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 8 * 60 * 60 * 1000 },
  })
);

/* ===== PUBLIC PAGES ===== */

// Homepage — all content from clinic.json
app.get("/", (req, res) => {
  const clinic = readData(CLINIC_FILE);
  res.render("index", { clinic });
});

/* ===== BOOKINGS API ===== */

// Available slots for a date (excludes already booked pending/confirmed)
app.get("/api/slots", (req, res) => {
  try {
    const date = String(req.query.date || "");
    if (!isValidDateStr(date)) {
      return res.status(400).json({ error: "Invalid date" });
    }
    if (isSunday(date)) {
      return res.json({ slots: [], closed: true, message: "Clinic is closed on Sundays" });
    }
    const clinic = readData(CLINIC_FILE);
    const all = generateAllSlots(clinic);
    const bookings = readData(BOOKINGS_FILE);
    const taken = new Set(
      (Array.isArray(bookings) ? bookings : [])
        .filter((b) => b.date === date && b.status !== "cancelled")
        .map((b) => b.slot)
    );
    const slots = all.filter((s) => !taken.has(s));
    res.json({ slots, closed: false });
  } catch (e) {
    console.error("GET /api/slots", e.message);
    res.status(500).json({ error: "Could not load slots" });
  }
});

// Create booking
app.post("/api/bookings", (req, res) => {
  try {
    const name = sanitizeText(req.body.name, 80);
    let phone = sanitizeText(req.body.phone, 15).replace(/\D/g, "");
    if (phone.length === 12 && phone.startsWith("91")) phone = phone.slice(2);
    const service = sanitizeText(req.body.service, 120);
    const date = sanitizeText(req.body.date, 12);
    const slot = sanitizeText(req.body.slot, 20);

    if (!name || name.length < 2) {
      return res.status(400).json({ error: "Please enter your full name." });
    }
    if (!/^\d{10}$/.test(phone)) {
      return res.status(400).json({ error: "Phone must be a 10-digit number." });
    }
    if (!service) {
      return res.status(400).json({ error: "Please select a service." });
    }
    if (!isValidDateStr(date) || date < todayISO()) {
      return res.status(400).json({ error: "Please choose a valid future date." });
    }
    if (isSunday(date)) {
      return res.status(400).json({ error: "Clinic is closed on Sundays." });
    }

    const clinic = readData(CLINIC_FILE);
    const validServices = (clinic.services || []).map((s) => s.title);
    if (validServices.length && !validServices.includes(service)) {
      return res.status(400).json({ error: "Invalid service selected." });
    }

    const allSlots = generateAllSlots(clinic);
    if (!allSlots.includes(slot)) {
      return res.status(400).json({ error: "Invalid time slot." });
    }

    const bookings = Array.isArray(readData(BOOKINGS_FILE)) ? readData(BOOKINGS_FILE) : [];
    const conflict = bookings.some(
      (b) => b.date === date && b.slot === slot && b.status !== "cancelled"
    );
    if (conflict) {
      return res.status(409).json({ error: "That slot is already booked. Please pick another." });
    }

    const booking = {
      id: "bk_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8),
      name,
      phone,
      service,
      date,
      slot,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    bookings.push(booking);
    writeData(BOOKINGS_FILE, bookings);
    console.log("[booking] created", booking.id, booking.name, booking.date, booking.slot);

    const waText = encodeURIComponent(
      "Hi Navvkalp, I booked an appointment:\n" +
        "Name: " +
        name +
        "\nPhone: " +
        phone +
        "\nService: " +
        service +
        "\nDate: " +
        date +
        "\nTime: " +
        slot
    );
    const waLink = "https://wa.me/" + (clinic.phoneWhatsApp || "919676671005") + "?text=" + waText;

    res.json({ ok: true, booking, waLink });
  } catch (e) {
    console.error("POST /api/bookings", e.message);
    res.status(500).json({ error: "Could not save booking. Please try again." });
  }
});

/* ===== ADMIN AUTH ===== */

app.get("/admin/login", (req, res) => {
  if (req.session && req.session.admin) return res.redirect("/admin");
  res.render("admin-login", { error: null });
});

app.post("/admin/login", (req, res) => {
  const password = String(req.body.password || "");
  if (password === ADMIN_PASSWORD) {
    req.session.admin = true;
    console.log("[admin] login success");
    return res.redirect("/admin");
  }
  console.log("[admin] login failed");
  res.status(401).render("admin-login", { error: "Incorrect password." });
});

app.post("/admin/logout", (req, res) => {
  req.session.destroy(() => res.redirect("/admin/login"));
});

/* ===== ADMIN DASHBOARD ===== */

app.get("/admin", requireAdmin, (req, res) => {
  const clinic = readData(CLINIC_FILE);
  const bookings = Array.isArray(readData(BOOKINGS_FILE)) ? readData(BOOKINGS_FILE) : [];
  const sorted = bookings.slice().sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
  const today = todayISO();
  const stats = {
    today: sorted.filter((b) => b.date === today && b.status !== "cancelled").length,
    pending: sorted.filter((b) => b.status === "pending").length,
    total: sorted.length,
  };
  res.render("admin", {
    clinic,
    bookings: sorted,
    stats,
    flash: req.session.flash || null,
    tab: req.query.tab || "bookings",
  });
  req.session.flash = null;
});

// Update booking status
app.post("/admin/bookings/:id/status", requireAdmin, (req, res) => {
  try {
    const id = req.params.id;
    const status = sanitizeText(req.body.status, 20);
    if (!["pending", "confirmed", "cancelled"].includes(status)) {
      req.session.flash = "Invalid status.";
      return res.redirect("/admin?tab=bookings");
    }
    const bookings = Array.isArray(readData(BOOKINGS_FILE)) ? readData(BOOKINGS_FILE) : [];
    const idx = bookings.findIndex((b) => b.id === id);
    if (idx === -1) {
      req.session.flash = "Booking not found.";
      return res.redirect("/admin?tab=bookings");
    }
    bookings[idx].status = status;
    writeData(BOOKINGS_FILE, bookings);
    console.log("[admin] booking", id, "→", status);
    req.session.flash = "Saved ✓ Booking updated.";
    res.redirect("/admin?tab=bookings");
  } catch (e) {
    console.error(e);
    req.session.flash = "Could not update booking.";
    res.redirect("/admin?tab=bookings");
  }
});

// Save content (announcement, contact, services, testimonials)
app.post("/admin/content", requireAdmin, (req, res) => {
  try {
    const clinic = readData(CLINIC_FILE);
    const body = req.body || {};

    clinic.announcement = {
      text: sanitizeText(body.announcementText, 280),
      visible: body.announcementVisible === "on" || body.announcementVisible === "true",
    };

    if (body.phone) {
      clinic.phone = sanitizeText(body.phone, 30);
      const digits = clinic.phone.replace(/\D/g, "");
      clinic.phoneTel = digits.startsWith("91") ? "+" + digits : "+91" + digits.slice(-10);
      clinic.phoneWhatsApp = digits.startsWith("91") ? digits : "91" + digits.slice(-10);
    }
    if (!clinic.address) clinic.address = {};
    if (body.addressLine1) clinic.address.line1 = sanitizeText(body.addressLine1, 120);
    if (body.addressLine2) clinic.address.line2 = sanitizeText(body.addressLine2, 120);
    if (body.landmark) clinic.address.landmark = sanitizeText(body.landmark, 80);
    clinic.address.full =
      (clinic.address.line1 || "") +
      (clinic.address.line2 ? ", " + clinic.address.line2 : "");

    if (body.hoursSummary) clinic.hoursSummary = sanitizeText(body.hoursSummary, 160);

    if (Array.isArray(clinic.services)) {
      clinic.services = clinic.services.map((svc, i) => {
        const title = body["serviceTitle_" + i];
        const description = body["serviceDesc_" + i];
        return Object.assign({}, svc, {
          title: title != null ? sanitizeText(title, 80) : svc.title,
          description: description != null ? sanitizeText(description, 300) : svc.description,
        });
      });
    }

    // testimonials — indexed fields so visibility works without checkbox array gaps
    const count = parseInt(body.tCount, 10) || 0;
    const list = [];
    for (let i = 0; i < count; i++) {
      const name = sanitizeText(body["tName_" + i], 60);
      const text = sanitizeText(body["tText_" + i], 500);
      if (!name && !text) continue;
      list.push({
        name: name || "Patient",
        text,
        rating: Math.min(5, Math.max(1, parseInt(body["tRating_" + i], 10) || 5)),
        visible: body["tVisible_" + i] === "on",
        source: "Clinic",
      });
    }
    const newName = sanitizeText(body.newTestimonialName, 60);
    const newText = sanitizeText(body.newTestimonialText, 500);
    if (newName && newText) {
      list.push({
        name: newName,
        text: newText,
        rating: 5,
        visible: body.newTestimonialVisible === "on",
        source: "Clinic",
      });
    }
    clinic.testimonials = list;

    writeData(CLINIC_FILE, clinic);
    console.log("[admin] content saved");
    req.session.flash = "Saved ✓ Content updated.";
    res.redirect("/admin?tab=content");
  } catch (e) {
    console.error("POST /admin/content", e.message);
    req.session.flash = "Could not save content.";
    res.redirect("/admin?tab=content");
  }
});

/* ===== ERROR HANDLERS ===== */
app.use((req, res) => {
  res.status(404).render("error", {
    code: 404,
    message: "Page not found.",
  });
});

app.use((err, req, res, next) => {
  console.error("[error]", err);
  res.status(500).render("error", {
    code: 500,
    message: "Something went wrong. Please try again.",
  });
});

app.listen(PORT, () => {
  console.log("Navvkalp running → http://localhost:" + PORT);
  console.log("Admin → http://localhost:" + PORT + "/admin  (password: " + ADMIN_PASSWORD + ")");
});
