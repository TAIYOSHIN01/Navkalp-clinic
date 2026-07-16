/**
 * Navvkalp motion — content ALWAYS visible; scrollytelling enhances.
 *
 * Rules:
 * 1. Never leave text/cards at opacity 0 permanently
 * 2. Hero: horizontal pin + snap (scrollytelling)
 * 3. Sections: pin + hold while scrolling; soft cascade on enter
 * 4. If GSAP missing: page still fully readable
 */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGsap = typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined";

  if (hasGsap) {
    try {
      gsap.registerPlugin(ScrollTrigger);
      gsap.defaults({ ease: "power2.out", duration: 0.65 });
    } catch (e) {
      console.warn("GSAP init failed", e);
    }
  }

  /* ---------- utils ---------- */
  function showAllContent(opts) {
    const killTrack = opts && opts.killTrack;
    document
      .querySelectorAll("[data-pin-el], [data-story-el], [data-reveal]")
      .forEach((el) => {
        el.style.opacity = "1";
        el.style.visibility = "visible";
        /* Do not clear transform on story-track children incorrectly */
        if (!el.closest || !el.closest("#story-track")) {
          /* keep horizontal track free; only clear y/opacity on copy */
        }
        el.style.opacity = "1";
        el.style.visibility = "visible";
      });
    /* Never force story-track transform unless motion fully failed */
    if (killTrack) {
      const track = document.getElementById("story-track");
      if (track) track.style.transform = "none";
    }
  }

  /* ---------- header / nav ---------- */
  function initHeader() {
    const header = document.querySelector(".site-header");
    if (!header) return;
    header.classList.add("is-floating");
    const tick = () => {
      header.classList.add("is-floating");
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    tick();
    window.addEventListener("scroll", tick, { passive: true });
  }

  function initMobileNav() {
    const toggle = document.querySelector(".nav-toggle");
    const panel = document.getElementById("mobile-nav");
    if (!toggle || !panel) return;
    const set = (open) => {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      panel.hidden = !open;
      document.body.style.overflow = open ? "hidden" : "";
    };
    toggle.addEventListener("click", () =>
      set(toggle.getAttribute("aria-expanded") !== "true")
    );
    panel.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => set(false))
    );
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") set(false);
    });
  }

  function initSmoothAnchors() {
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", (e) => {
        const id = link.getAttribute("href");
        if (!id || id === "#") return;
        const el = document.querySelector(id);
        if (!el) return;
        e.preventDefault();
        el.scrollIntoView({
          behavior: reduceMotion ? "auto" : "smooth",
          block: "start",
        });
      });
    });
  }

  function initScrollProgress() {
    const bar = document.getElementById("scroll-progress");
    if (!bar || reduceMotion) return;
    let ticking = false;
    const update = () => {
      const max =
        document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      bar.style.transform = "scaleX(" + Math.min(1, Math.max(0, p)) + ")";
      ticking = false;
    };
    bar.style.transformOrigin = "left center";
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    update();
  }

  /**
   * HERO SCROLLYTELLING — timeline with HOLD on every page
   * So slide 2 (middle) fully stops, not skipped.
   *
   *   [panel0 HOLD] → slide → [panel1 HOLD] → slide → [panel2 HOLD]
   * Snap uses labelsDirectional → lands only on full pages.
   */
  function initStoryScroll() {
    const pin = document.querySelector(".story-pin");
    const track = document.getElementById("story-track");
    const panels = Array.from(document.querySelectorAll(".story-panel"));
    const fill = document.getElementById("story-progress-fill");
    const dots = Array.from(document.querySelectorAll("[data-story-dot]"));
    if (!pin || !track || panels.length < 2) return;

    const n = panels.length;
    /* Hold longer than move so each page (incl. #2) feels like a stop */
    const HOLD = 1.15;
    const MOVE = 0.85;
    const totalUnits = n * HOLD + (n - 1) * MOVE;

    const setActive = (index) => {
      const i = Math.max(0, Math.min(n - 1, index));
      dots.forEach((d, di) => d.classList.toggle("is-active", di === i));
      panels.forEach((p, pi) => p.classList.toggle("is-active", pi === i));
    };

    setActive(0);

    document.querySelectorAll("[data-story-el]").forEach((el) => {
      el.style.opacity = "1";
      el.style.transform = "none";
    });

    if (reduceMotion || !hasGsap) return;

    let storyST = null;
    /* Progress (0–1) at the start of each panel’s HOLD */
    const labelProgress = [];
    {
      let c = 0;
      for (let i = 0; i < n; i++) {
        labelProgress.push(c / totalUnits);
        c += HOLD;
        if (i < n - 1) c += MOVE;
      }
    }

    const scrollToPanel = (index) => {
      if (!storyST) return;
      const i = Math.max(0, Math.min(n - 1, index));
      const p = labelProgress[i] != null ? labelProgress[i] : i / (n - 1);
      const t = storyST.start + (storyST.end - storyST.start) * p;
      window.scrollTo({
        top: t,
        behavior: reduceMotion ? "auto" : "smooth",
      });
    };

    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        const i = parseInt(dot.getAttribute("data-story-dot"), 10);
        if (!Number.isNaN(i)) scrollToPanel(i);
      });
    });

    try {
      gsap.set(track, { x: 0, force3D: true });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: pin,
          start: "top top",
          /* Enough scroll distance so holds are real stops */
          end: () => "+=" + Math.round(window.innerHeight * totalUnits * 0.72),
          pin: true,
          scrub: 0.75,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          fastScrollEnd: false,
          preventOverlaps: true,
          snap: {
            /* Snap ONLY to panel labels — middle slide cannot be skipped */
            snapTo: "labelsDirectional",
            duration: { min: 0.4, max: 0.8 },
            delay: 0.05,
            ease: "power2.inOut",
            inertia: false,
          },
          onUpdate: (self) => {
            if (fill) {
              gsap.set(fill, {
                scaleX: self.progress,
                transformOrigin: "left center",
              });
            }
            /* Active panel = nearest label progress */
            let best = 0;
            let bestD = Infinity;
            labelProgress.forEach((lp, i) => {
              const d = Math.abs(self.progress - lp);
              if (d < bestD) {
                bestD = d;
                best = i;
              }
            });
            /* While moving between labels, stay on the page we left until halfway */
            for (let i = 0; i < n - 1; i++) {
              const a = labelProgress[i];
              const b = labelProgress[i + 1];
              if (self.progress >= a && self.progress < b) {
                best = self.progress < (a + b) / 2 ? i : i + 1;
              }
            }
            setActive(best);
          },
          onRefresh: (self) => {
            storyST = self;
          },
        },
      });

      /*
        Build: label panel0 → HOLD → move to 1 → label panel1 → HOLD → move to 2 → …
        Labels sit AT THE START of each hold so snap lands on a full stop.
      */
      for (let i = 0; i < n; i++) {
        tl.addLabel("panel" + i);
        /* HOLD — track frozen; user must keep scrolling to leave this page */
        tl.to({}, { duration: HOLD });

        if (i < n - 1) {
          const next = i + 1;
          const bgNext = panels[next].querySelector(".story-bg-img");

          tl.to(track, {
            x: () => -window.innerWidth * next,
            duration: MOVE,
            force3D: true,
          });

          if (bgNext) {
            tl.fromTo(
              bgNext,
              { scale: 1.05 },
              { scale: 1, duration: MOVE, ease: "none" },
              "<"
            );
          }
        }
      }

      storyST = tl.scrollTrigger;
      setActive(0);

      /* Soft first-panel entrance — does not block readability */
      const firstEls = panels[0].querySelectorAll("[data-story-el]");
      if (firstEls.length) {
        gsap.from(firstEls, {
          y: 12,
          opacity: 0.5,
          duration: 0.65,
          stagger: 0.09,
          ease: "power2.out",
          clearProps: "transform,opacity",
          onComplete: () => {
            firstEls.forEach((el) => {
              el.style.opacity = "1";
              el.style.transform = "none";
            });
          },
        });
      }

      window.addEventListener(
        "resize",
        () => {
          clearTimeout(window.__navvResize);
          window.__navvResize = setTimeout(() => {
            try {
              ScrollTrigger.refresh();
            } catch (_) {}
          }, 120);
        },
        { passive: true }
      );
    } catch (e) {
      console.warn("Story scrollytelling failed", e);
      track.style.transform = "none";
      showAllContent({ killTrack: true });
    }
  }

  /**
   * SECTION FADE-IN (fixed)
   * Bugs came from scrubbing opacity while pinned (reversed / stuck mid-fade).
   * Now: one clean cascade per section when it enters — once, no reverse.
   * Short sections also get a light pin-hold for scrollytelling without touching opacity.
   */
  function initSectionPins() {
    const sections = Array.from(
      document.querySelectorAll("[data-pin-section]")
    );
    if (!sections.length) return;

    /* Baseline: always readable if motion fails */
    document.querySelectorAll("[data-pin-el]").forEach((el) => {
      el.style.opacity = "1";
      el.style.transform = "none";
      el.style.visibility = "visible";
    });

    if (reduceMotion || !hasGsap) return;

    sections.forEach((section) => {
      const items = Array.from(section.querySelectorAll("[data-pin-el]"));
      if (!items.length) return;

      const id = section.id || "";
      const isTall =
        section.hasAttribute("data-pin-tall") ||
        id === "treatments" ||
        id === "why";
      const isForm = id === "booking";

      const finish = () => {
        items.forEach((el) => {
          gsap.set(el, { clearProps: "opacity,transform,visibility" });
          el.style.opacity = "1";
          el.style.transform = "none";
          el.style.visibility = "visible";
        });
      };

      try {
        /*
          Light pin-hold for short sections only (scrollytelling stop).
          Opacity is NOT scrubbed here — that was the bug.
        */
        if (!isTall && !isForm) {
          ScrollTrigger.create({
            trigger: section,
            start: "top top",
            end: "+=65%",
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          });
        }

        /* One-by-one fade — plays once when section enters, never reverses */
        gsap.set(items, { opacity: 0, y: 22, force3D: true });

        ScrollTrigger.create({
          trigger: section,
          start: "top 82%",
          once: true,
          onEnter: () => {
            gsap.to(items, {
              opacity: 1,
              y: 0,
              duration: 0.65,
              stagger: 0.11,
              ease: "power2.out",
              force3D: true,
              overwrite: true,
              onComplete: finish,
            });
          },
        });

        /* Safety: if user lands past the section (deep link / fast scroll) */
        ScrollTrigger.create({
          trigger: section,
          start: "top 90%",
          end: "bottom top",
          onEnter: () => {
            /* if still invisible after a moment, force show */
            setTimeout(() => {
              const stuck = items.some(
                (el) => parseFloat(getComputedStyle(el).opacity) < 0.15
              );
              if (stuck) finish();
            }, 1200);
          },
        });
      } catch (err) {
        console.warn("Section fade failed", id, err);
        finish();
      }
    });
  }

  function initReveals() {
    const items = Array.from(
      document.querySelectorAll("[data-reveal]")
    ).filter((el) => !el.closest("[data-pin-section]"));
    if (!items.length) return;

    items.forEach((el) => {
      el.style.opacity = "1";
      el.style.transform = "none";
    });

    if (reduceMotion || !hasGsap) return;

    items.forEach((el) => {
      gsap.fromTo(
        el,
        { y: 16, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            once: true,
          },
        }
      );
    });
  }

  function initCounters() {
    const nodes = document.querySelectorAll(".stat-num[data-count]");
    if (!nodes.length) return;

    const run = (el) => {
      if (el.dataset.done === "1") return;
      el.dataset.done = "1";
      const target = parseInt(el.dataset.count || "0", 10);
      const suffix = el.dataset.suffix || "";
      if (reduceMotion || Number.isNaN(target) || !hasGsap) {
        el.textContent = target + suffix;
        return;
      }
      const obj = { v: 0 };
      gsap.to(obj, {
        v: target,
        duration: 0.85,
        ease: "power2.out",
        onUpdate: () => {
          el.textContent = Math.round(obj.v) + suffix;
        },
      });
    };

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            run(entry.target);
            io.unobserve(entry.target);
          });
        },
        { threshold: 0.3 }
      );
      nodes.forEach((el) => io.observe(el));
    } else {
      nodes.forEach(run);
    }
  }

  function initReviews() {
    const cards = document.querySelectorAll("[data-review-index]");
    const nav = document.querySelector("[data-reviews-nav]");
    if (!cards.length) return;
    let index = 0;
    const show = () => {
      cards.forEach((c, i) => {
        c.hidden = i !== index;
      });
    };
    show();
    if (nav && cards.length > 1) {
      const prev = nav.querySelector("[data-reviews-prev]");
      const next = nav.querySelector("[data-reviews-next]");
      if (prev)
        prev.addEventListener("click", () => {
          index = (index - 1 + cards.length) % cards.length;
          show();
        });
      if (next)
        next.addEventListener("click", () => {
          index = (index + 1) % cards.length;
          show();
        });
    }
  }

  function initBooking() {
    const form = document.getElementById("booking-form");
    if (!form) return;
    const dateInput = document.getElementById("book-date");
    const slotSelect = document.getElementById("book-slot");
    const errorEl = document.getElementById("book-error");
    const success = document.getElementById("booking-success");
    const summary = document.getElementById("booking-summary");
    const waLink = document.getElementById("booking-wa");
    const again = document.getElementById("booking-again");
    const dateHint = document.getElementById("book-date-hint");

    const today = new Date();
    const todayStr =
      today.getFullYear() +
      "-" +
      String(today.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(today.getDate()).padStart(2, "0");

    if (dateInput) {
      dateInput.min = todayStr;
      dateInput.addEventListener("change", () => loadSlots(dateInput.value));
      dateInput.addEventListener("input", () => {
        if (!dateInput.value) return;
        const day = new Date(dateInput.value + "T12:00:00").getDay();
        if (day === 0) {
          if (dateHint)
            dateHint.textContent =
              "Sundays are closed — please pick another day.";
          dateInput.setCustomValidity("Clinic closed on Sundays");
        } else {
          if (dateHint) dateHint.textContent = "Sundays closed";
          dateInput.setCustomValidity("");
        }
      });
    }

    async function loadSlots(date) {
      if (!slotSelect || !date) return;
      slotSelect.disabled = true;
      slotSelect.innerHTML = '<option value="">Loading…</option>';
      try {
        const res = await fetch(
          "/api/slots?date=" + encodeURIComponent(date)
        );
        const data = await res.json();
        if (data.closed) {
          slotSelect.innerHTML = '<option value="">Closed Sundays</option>';
          if (dateHint)
            dateHint.textContent = data.message || "Closed on Sundays";
          return;
        }
        const slots = data.slots || [];
        if (!slots.length) {
          slotSelect.innerHTML =
            '<option value="">No slots left this day</option>';
          return;
        }
        slotSelect.innerHTML =
          '<option value="">Select a time</option>' +
          slots
            .map((s) => '<option value="' + s + '">' + s + "</option>")
            .join("");
        slotSelect.disabled = false;
      } catch (e) {
        slotSelect.innerHTML =
          '<option value="">Could not load slots</option>';
      }
    }

    function showError(msg) {
      if (!errorEl) return;
      errorEl.hidden = !msg;
      errorEl.textContent = msg || "";
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      showError("");
      const payload = {
        name: form.name.value.trim(),
        phone: form.phone.value.trim(),
        service: form.service.value,
        date: form.date.value,
        slot: form.slot.value,
      };
      if (!/^\d{10}$/.test(payload.phone)) {
        showError("Phone must be exactly 10 digits.");
        return;
      }
      const submitBtn = document.getElementById("book-submit");
      if (submitBtn) submitBtn.disabled = true;
      try {
        const res = await fetch("/api/bookings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          showError(data.error || "Booking failed.");
          if (submitBtn) submitBtn.disabled = false;
          return;
        }
        form.hidden = true;
        if (success) success.hidden = false;
        if (summary) {
          summary.innerHTML =
            "<strong>" +
            payload.name +
            "</strong> · " +
            payload.service +
            "<br />" +
            payload.date +
            " at " +
            payload.slot +
            "<br />Phone: " +
            payload.phone;
        }
        if (waLink && data.waLink) waLink.href = data.waLink;
      } catch (err) {
        showError("Network error. Please try again.");
      }
      if (submitBtn) submitBtn.disabled = false;
    });

    if (again) {
      again.addEventListener("click", () => {
        if (success) success.hidden = true;
        form.hidden = false;
        form.reset();
        if (dateInput) dateInput.min = todayStr;
        if (slotSelect) {
          slotSelect.disabled = true;
          slotSelect.innerHTML =
            '<option value="">Choose a date first</option>';
        }
        showError("");
      });
    }
  }

  function boot() {
    /* Immediate: everything readable before any animation */
    showAllContent();

    try {
      initHeader();
      initMobileNav();
      initSmoothAnchors();
      initScrollProgress();
      initReviews();
      initBooking();

      if (hasGsap && !reduceMotion) {
        initStoryScroll();
        initSectionPins();
        initReveals();
        initCounters();

        requestAnimationFrame(() => {
          try {
            ScrollTrigger.refresh();
          } catch (_) {}
        });
        setTimeout(() => {
          try {
            ScrollTrigger.refresh();
          } catch (_) {}
        }, 400);
        /* Late safety only for elements still stuck at ~0 (not mid-animation) */
        setTimeout(() => {
          document.querySelectorAll("[data-pin-el]").forEach((el) => {
            const o = parseFloat(getComputedStyle(el).opacity);
            const r = el.getBoundingClientRect();
            const past = r.bottom < window.innerHeight * 0.35;
            if (past && (Number.isNaN(o) || o < 0.12)) {
              el.style.opacity = "1";
              el.style.transform = "none";
            }
          });
        }, 3500);
      }
    } catch (e) {
      console.error("Boot error", e);
      showAllContent({ killTrack: true });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
