/**
 * Navvkalp — restrained motion
 * Paste real reviews into NAVV_TESTIMONIALS only (never invent).
 */
(function () {
  "use strict";

  /* ── Real testimonials only. Leave empty until verified quotes exist. ──
     Paste Google / patient reviews here:
     { name: "Full Name", rating: 5, text: "Exact quote", source: "Google" }
  */
  window.NAVV_TESTIMONIALS = [];

  const CONFIG = {
    ease: "power3.out",
    max: 0.9,
    revealY: 20,
    revealDur: 0.75,
    stagger: 0.08,
    counterDur: 0.85,
    heroZoom: 0.9,
  };

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGsap = typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined";
  const cap = (d) => Math.min(d, CONFIG.max);

  if (hasGsap) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.defaults({ ease: CONFIG.ease, duration: cap(0.7) });
  }

  function initHeader() {
    const header = document.querySelector(".site-header");
    if (!header) return;
    const tick = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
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
    toggle.addEventListener("click", () => set(toggle.getAttribute("aria-expanded") !== "true"));
    panel.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => set(false)));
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
        el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      });
    });
  }

  function initScrollProgress() {
    const bar = document.getElementById("scroll-progress");
    if (!bar || reduceMotion) return;
    if (hasGsap) {
      gsap.set(bar, { scaleX: 0, transformOrigin: "left center" });
      gsap.to(bar, {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: document.documentElement,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.25,
        },
      });
      return;
    }
    let ticking = false;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      bar.style.transform = "scaleX(" + Math.min(1, Math.max(0, p)) + ")";
      ticking = false;
    };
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

  function initHeroZoom() {
    const img = document.querySelector(".hero-img");
    if (!img || reduceMotion || !hasGsap) {
      if (img) img.style.transform = "none";
      return;
    }
    gsap.fromTo(
      img,
      { scale: 1.08 },
      {
        scale: 1,
        duration: cap(CONFIG.heroZoom),
        ease: CONFIG.ease,
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
        },
      }
    );
  }

  function initReveals() {
    const items = document.querySelectorAll("[data-reveal]");
    if (!items.length) return;
    if (reduceMotion || !hasGsap) {
      items.forEach((el) => {
        el.style.opacity = "1";
        el.style.transform = "none";
      });
      return;
    }
    document.documentElement.classList.add("js-anim");
    items.forEach((el) => {
      gsap.set(el, { opacity: 0, y: CONFIG.revealY });
      gsap.to(el, {
        opacity: 1,
        y: 0,
        duration: cap(CONFIG.revealDur),
        ease: CONFIG.ease,
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          once: true,
        },
      });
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
      if (reduceMotion || !hasGsap || Number.isNaN(target)) {
        el.textContent = target + suffix;
        return;
      }
      const obj = { v: 0 };
      gsap.to(obj, {
        v: target,
        duration: cap(CONFIG.counterDur),
        ease: "power2.out",
        onUpdate: () => {
          el.textContent = Math.round(obj.v) + suffix;
        },
      });
    };

    if (!hasGsap) {
      nodes.forEach(run);
      return;
    }

    nodes.forEach((el) => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 90%",
        once: true,
        onEnter: () => run(el),
      });
    });
  }

  function initReviews() {
    const root = document.querySelector("[data-reviews-root]");
    const track = document.querySelector("[data-reviews-track]");
    const nav = document.querySelector("[data-reviews-nav]");
    const data = window.NAVV_TESTIMONIALS || [];
    if (!root || !track) return;

    if (!data.length) {
      root.hidden = true;
      return;
    }

    root.hidden = false;
    let index = 0;

    const stars = (n) => "★".repeat(Math.max(0, Math.min(5, n || 0))) + "☆".repeat(Math.max(0, 5 - (n || 0)));

    const render = () => {
      const t = data[index];
      track.innerHTML =
        '<article class="review-card">' +
        '<div class="review-stars" aria-label="' +
        (t.rating || 5) +
        ' out of 5 stars">' +
        stars(t.rating || 5) +
        "</div>" +
        "<p>“" +
        String(t.text || "").replace(/</g, "&lt;") +
        "”</p>" +
        "<cite>" +
        String(t.name || "").replace(/</g, "&lt;") +
        (t.source ? " · " + String(t.source).replace(/</g, "&lt;") : "") +
        "</cite>" +
        "</article>";
    };

    render();

    if (data.length > 1 && nav) {
      nav.hidden = false;
      const prev = nav.querySelector("[data-reviews-prev]");
      const next = nav.querySelector("[data-reviews-next]");
      if (prev)
        prev.addEventListener("click", () => {
          index = (index - 1 + data.length) % data.length;
          render();
        });
      if (next)
        next.addEventListener("click", () => {
          index = (index + 1) % data.length;
          render();
        });
    }
  }

  function boot() {
    initHeader();
    initMobileNav();
    initSmoothAnchors();
    initScrollProgress();
    initHeroZoom();
    initReveals();
    initCounters();
    initReviews();
    if (hasGsap) requestAnimationFrame(() => ScrollTrigger.refresh());
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
