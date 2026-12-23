document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  /* =========================================
     NAVBAR
  ========================================= */
  const nav = document.getElementById("siteNav");
  const toggle = document.getElementById("navToggle");
  const menu = document.getElementById("navMenu");
  const mobileQuery = window.matchMedia("(max-width: 991.98px)");

  if (nav && toggle && menu) {
    // Scroll: white navbar (class sirf tab badalti hai jab state badle)
    let scrolled = false;
    let ticking = false;

    const updateScrolled = () => {
      ticking = false;
      const next = window.scrollY > 40;
      if (next === scrolled) return;
      scrolled = next;
      nav.classList.toggle("scrolled", next);
    };

    updateScrolled();
    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(updateScrolled);
      },
      { passive: true },
    );

    // Services submenu (mobile arrow)
    const dropItems = menu.querySelectorAll(".has-dropdown");

    const setDrop = (item, open) => {
      item.classList.toggle("is-open", open);
      item
        .querySelector(".site-nav__arrow")
        ?.setAttribute("aria-expanded", String(open));
    };

    // Menu open/close: open hote hi white navbar, band hote hi wapas
    const setMenu = (open) => {
      menu.classList.toggle("is-open", open);
      nav.classList.toggle("menu-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      if (!open) dropItems.forEach((item) => setDrop(item, false));
    };

    toggle.addEventListener("click", (e) => {
      e.stopPropagation();
      setMenu(!menu.classList.contains("is-open"));
    });

    // Arrow button: submenu open/close
    dropItems.forEach((item) => {
      const arrow = item.querySelector(".site-nav__arrow");
      if (!arrow) return;
      arrow.addEventListener("click", (e) => {
        e.stopPropagation();
        setDrop(item, !item.classList.contains("is-open"));
      });
    });

    // Koi bhi link dabane par menu band
    menu.addEventListener("click", (e) => {
      if (e.target.closest("a")) setMenu(false);
    });

    // Bahar click / Escape / desktop size par band
    document.addEventListener("click", (e) => {
      if (!nav.contains(e.target)) setMenu(false);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setMenu(false);
    });

    mobileQuery.addEventListener("change", (e) => {
      if (!e.matches) setMenu(false);
    });
  }

  /* =========================================
   camera reaload animation INTRO – CAMERA (sirf home page par, har reload par)
========================================= */
  (() => {
    "use strict";

    const root = document.documentElement;
    const intro = document.getElementById("intro");
    if (!intro) return; // baaki pages par intro nahi hai

    const finish = () => {
      if (intro.dataset.done) return;
      intro.dataset.done = "1";
      root.classList.remove("intro-lock");
      intro.remove();
    };

    if (root.classList.contains("skip-intro")) {
      finish();
      return;
    }

    // Zoom itna ki lens ka glass poori screen bhar de
    const iw = window.innerWidth;
    const ih = window.innerHeight;
    const camW = Math.min(iw * 0.86, 640, ih);
    const glassR = (112 * camW) / 800;
    const need = Math.hypot(iw, ih) / 2;
    intro.style.setProperty("--zoom", ((need / glassR) * 1.06).toFixed(2));

    intro.addEventListener("animationend", (e) => {
      if (
        e.animationName === "intro-iris" ||
        e.animationName === "intro-fade"
      ) {
        finish();
      }
    });

    const skip = document.getElementById("introSkip");
    if (skip) {
      skip.addEventListener("click", () => {
        intro.classList.add("is-skipping");
        setTimeout(finish, 550);
      });
    }

    // Failsafe: kuch bhi atke to 15 sec me intro hat jaye
    setTimeout(finish, 15000);
  })();

  /* =========================================
   HERO VIDEO (ek hi video, sab screens par)
========================================= */
  (() => {
    const video = document.querySelector(".hero__video");
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (!video || reduceMotion) return;

    video.muted = true;
    video.playsInline = true;
    video.src = video.dataset.src;
    video.play().catch(() => {});

    // Screen se bahar jaye to pause (smooth scroll, kam CPU)
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) video.play().catch(() => {});
          else video.pause();
        },
        { threshold: 0.05 },
      ).observe(video);
    }
  })();

  /* FEATURED PORTFOLIO – popup slider (no library) */
  (function () {
    var section = document.querySelector(".pg");
    if (!section) return;

    var thumbs = Array.prototype.slice.call(
      section.querySelectorAll(".pg-item img"),
    );
    var popup = section.querySelector(".pg-popup");
    var full = section.querySelector(".pg-full");
    if (!thumbs.length || !popup || !full) return;

    var current = 0;
    var startX = 0;
    var startY = 0;

    function loaded() {
      full.classList.remove("is-loading");
    }

    full.addEventListener("load", loaded);
    full.addEventListener("error", loaded);

    function show(index) {
      // 15 ke baad 1, aur 1 se pehle 15
      current = (index + thumbs.length) % thumbs.length;
      full.classList.add("is-loading");
      full.alt = thumbs[current].alt;
      full.src = thumbs[current].getAttribute("src");

      // agli aur pichli image pehle se load
      [1, -1].forEach(function (step) {
        var i = (current + step + thumbs.length) % thumbs.length;
        new Image().src = thumbs[i].getAttribute("src");
      });
    }

    thumbs.forEach(function (img, index) {
      img.closest(".pg-item").addEventListener("click", function () {
        show(index);
        popup.showModal();
      });
    });

    popup.addEventListener("click", function (e) {
      if (e.target.closest(".pg-prev")) show(current - 1);
      else if (e.target.closest(".pg-next")) show(current + 1);
      else if (e.target.closest(".pg-close") || e.target === popup)
        popup.close();
    });

    // Keyboard arrows (Esc dialog khud handle karta hai)
    popup.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(current - 1);
      if (e.key === "ArrowRight") show(current + 1);
    });

    // Mobile swipe
    popup.addEventListener(
      "touchstart",
      function (e) {
        startX = e.changedTouches[0].clientX;
        startY = e.changedTouches[0].clientY;
      },
      { passive: true },
    );

    popup.addEventListener(
      "touchend",
      function (e) {
        var dx = e.changedTouches[0].clientX - startX;
        var dy = e.changedTouches[0].clientY - startY;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
          show(current + (dx < 0 ? 1 : -1));
        }
      },
      { passive: true },
    );
  })();

  /* =========================================
     FOOTER YEAR
  ========================================= */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* =========================================
   FILMS SLIDER (arrow se scroll, loop, autoplay nahi) beautiful wedding section
========================================= */
  const filmSlider = document.getElementById("filmSlider");

  if (filmSlider) {
    const viewport = filmSlider.querySelector(".film-viewport");
    const track = filmSlider.querySelector(".film-track");
    const prevBtn = filmSlider.querySelector(".film-prev");
    const nextBtn = filmSlider.querySelector(".film-next");

    if (track && track.children.length > 1) {
      const noMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const SPEED = noMotion ? 0 : 500; // animation (ms)
      const EASE = "cubic-bezier(0.4, 0, 0.2, 1)";
      let busy = false;

      /* Ek card ka step = card width + gap */
      const stepSize = () => {
        const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
        return track.firstElementChild.getBoundingClientRect().width + gap;
      };

      /* Animation khatam hone par kaam (transitionend na aaye to timer se) */
      const finish = (fn) => {
        let timer;
        const run = () => {
          track.removeEventListener("transitionend", onEnd);
          clearTimeout(timer);
          fn();
        };
        const onEnd = (e) => {
          if (e.target === track && e.propertyName === "transform") run();
        };
        track.addEventListener("transitionend", onEnd);
        timer = setTimeout(run, SPEED + 120);
      };

      /* Aage: pehla card end me chala jata hai (last ke baad pehla aata hai) */
      const next = () => {
        if (busy) return;
        busy = true;

        track.style.transition = SPEED
          ? `transform ${SPEED}ms ${EASE}`
          : "none";
        track.style.transform = `translate3d(${-stepSize()}px, 0, 0)`;

        finish(() => {
          track.style.transition = "none";
          track.append(track.firstElementChild);
          track.style.transform = "translate3d(0, 0, 0)";
          void track.offsetWidth; // reflow
          busy = false;
        });
      };

      /* Peeche: last card shuru me aata hai */
      const prev = () => {
        if (busy) return;
        busy = true;

        track.style.transition = "none";
        track.prepend(track.lastElementChild);
        track.style.transform = `translate3d(${-stepSize()}px, 0, 0)`;
        void track.offsetWidth; // reflow

        track.style.transition = SPEED
          ? `transform ${SPEED}ms ${EASE}`
          : "none";
        track.style.transform = "translate3d(0, 0, 0)";

        finish(() => {
          busy = false;
        });
      };

      nextBtn.addEventListener("click", next);
      prevBtn.addEventListener("click", prev);

      /* Mobile swipe */
      let startX = 0;
      let startY = 0;

      viewport.addEventListener(
        "touchstart",
        (e) => {
          startX = e.touches[0].clientX;
          startY = e.touches[0].clientY;
        },
        { passive: true },
      );

      viewport.addEventListener(
        "touchend",
        (e) => {
          const dx = e.changedTouches[0].clientX - startX;
          const dy = e.changedTouches[0].clientY - startY;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy))
            (dx < 0 ? next : prev)();
        },
        { passive: true },
      );

      /* Section paas aate hi saari images load (arrow dabane par blank na dikhe) */
      if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
          ([entry]) => {
            if (!entry.isIntersecting) return;
            track.querySelectorAll("img").forEach((img) => {
              img.loading = "eager";
            });
            observer.disconnect();
          },
          { rootMargin: "300px 0px" },
        );

        observer.observe(filmSlider);
      }
    }
  }

  /* =========================================
   WHY CHOOSE US: photo swap (hover / tap / keyboard)
========================================= */
  const wcuPhotos = document.getElementById("wcuPhotos");

  if (wcuPhotos) {
    const isMouse = (e) => e.pointerType === "mouse";
    const toggle = () => wcuPhotos.classList.toggle("is-swapped");

    // Mouse: hover par dusri photo aage, hatane par wapas
    wcuPhotos.addEventListener("pointerenter", (e) => {
      if (isMouse(e)) wcuPhotos.classList.add("is-swapped");
    });

    wcuPhotos.addEventListener("pointerleave", (e) => {
      if (isMouse(e)) wcuPhotos.classList.remove("is-swapped");
    });

    // Touch / pen: tap par photo badalti hai (scroll par nahi)
    wcuPhotos.addEventListener("pointerup", (e) => {
      if (!isMouse(e)) toggle();
    });

    // Keyboard: Enter / Space
    wcuPhotos.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggle();
      }
    });
  }
  /* SERVICES PANELS - alag file, apne aap me complete */
  (() => {
    "use strict";

    const list = document.querySelector(".svc-panels");
    if (!list) return;

    const panels = list.querySelectorAll(".svc-panel");
    if (!panels.length) return;

    const setActive = (panel) => {
      if (panel.classList.contains("is-active")) return;
      panels.forEach((p) => p.classList.toggle("is-active", p === panel));
    };

    const reset = () => setActive(panels[0]);

    panels.forEach((panel) => {
      panel.addEventListener("pointermove", (e) => {
        if (e.pointerType === "mouse") setActive(panel);
      });
      panel.addEventListener("click", () => setActive(panel));
      panel.addEventListener("focusin", (e) => {
        if (e.target.matches(":focus-visible")) setActive(panel);
      });
    });

    list.addEventListener("pointerleave", (e) => {
      if (e.pointerType === "mouse") reset();
    });

    list.addEventListener("focusout", (e) => {
      if (e.relatedTarget && !list.contains(e.relatedTarget)) reset();
    });

    document.addEventListener("click", (e) => {
      if (!list.contains(e.target)) reset();
    });

    reset();
  })();

  /* ---------- Production House video ---------- */
  const phVideo = document.querySelector(".ph-frame video");
  if (phVideo) {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduceMotion) {
      phVideo.removeAttribute("autoplay");
      phVideo.pause();
    } else if ("IntersectionObserver" in window) {
      // Screen se bahar jaye to pause, wapas aaye to play
      new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) phVideo.play().catch(() => {});
          else phVideo.pause();
        },
        { threshold: 0.15 },
      ).observe(phVideo);
    }
  }
  /* =========================================
     TESTIMONIAL SLIDER (infinite, right to left)
  ========================================= */
  const tmSlider = document.getElementById("tmSlider");

  if (tmSlider) {
    const viewport = tmSlider.querySelector(".tm-viewport");
    const track = tmSlider.querySelector(".tm-track");
    const prevBtn = tmSlider.querySelector(".tm-prev");
    const nextBtn = tmSlider.querySelector(".tm-next");
    const slides = Array.from(track.children);
    const total = slides.length;

    if (total > 1) {
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const SPEED = reduceMotion ? 0 : 600; // slide animation (ms)
      const DELAY = 5000; // auto scroll gap (ms)

      /* Clones: [last] [1] [2] [3] [first] */
      const firstClone = slides[0].cloneNode(true);
      const lastClone = slides[total - 1].cloneNode(true);
      [firstClone, lastClone].forEach((clone) => {
        clone.setAttribute("aria-hidden", "true");
        clone.removeAttribute("aria-label");
      });
      track.append(firstClone);
      track.prepend(lastClone);

      let index = 1; // pehla real slide
      let moving = false;
      let timer = null;
      let safety = null;

      /* Auto scroll ke pause flags */
      let visible = !("IntersectionObserver" in window);
      let hovering = false;
      let focused = false;
      let touching = false;

      const render = (animate) => {
        track.style.transition =
          animate && SPEED
            ? `transform ${SPEED}ms cubic-bezier(0.4, 0, 0.2, 1)`
            : "none";
        void track.offsetWidth; // reflow
        track.style.transform = `translate3d(${-index * 100}%, 0, 0)`;
      };

      /* Clone pe pahunch kar bina animation ke asli slide pe jump */
      const settle = () => {
        clearTimeout(safety);
        if (!moving) return;
        if (index > total) index = 1;
        else if (index < 1) index = total;
        render(false);
        moving = false;
      };

      const go = (step) => {
        if (moving) return;
        moving = true;
        index += step;
        render(true);
        safety = setTimeout(settle, SPEED + 120);
      };

      track.addEventListener("transitionend", (e) => {
        if (e.target === track && e.propertyName === "transform") settle();
      });

      /* Auto scroll */
      const canPlay = () =>
        !reduceMotion &&
        visible &&
        !document.hidden &&
        !hovering &&
        !focused &&
        !touching;

      const stop = () => {
        clearTimeout(timer);
        timer = null;
      };

      const play = () => {
        stop();
        if (!canPlay()) return;
        timer = setTimeout(() => {
          go(1);
          play();
        }, DELAY);
      };

      /* Arrows */
      nextBtn.addEventListener("click", () => {
        go(1);
        play();
      });
      prevBtn.addEventListener("click", () => {
        go(-1);
        play();
      });

      /* Mouse hover pe pause */
      tmSlider.addEventListener("pointerenter", (e) => {
        if (e.pointerType === "mouse") {
          hovering = true;
          stop();
        }
      });
      tmSlider.addEventListener("pointerleave", (e) => {
        if (e.pointerType === "mouse") {
          hovering = false;
          play();
        }
      });

      /* Keyboard focus pe pause (mouse click pe nahi) */
      tmSlider.addEventListener("focusin", (e) => {
        if (e.target.matches(":focus-visible")) {
          focused = true;
          stop();
        }
      });
      tmSlider.addEventListener("focusout", () => {
        focused = false;
        play();
      });

      /* Tab hidden: pause */
      document.addEventListener("visibilitychange", () => {
        document.hidden ? stop() : play();
      });

      /* Section screen me aaye tab hi chale; pehli baar sab images load */
      if ("IntersectionObserver" in window) {
        let preloaded = false;

        new IntersectionObserver(
          ([entry]) => {
            visible = entry.isIntersecting;

            if (visible && !preloaded) {
              preloaded = true;
              track.querySelectorAll("img").forEach((img) => {
                img.loading = "eager";
              });
            }

            visible ? play() : stop();
          },
          { rootMargin: "200px 0px", threshold: 0.15 },
        ).observe(tmSlider);
      }

      /* Mobile swipe */
      let startX = 0;
      let startY = 0;

      viewport.addEventListener(
        "touchstart",
        (e) => {
          startX = e.touches[0].clientX;
          startY = e.touches[0].clientY;
          touching = true;
          stop();
        },
        { passive: true },
      );

      viewport.addEventListener(
        "touchend",
        (e) => {
          const dx = e.changedTouches[0].clientX - startX;
          const dy = e.changedTouches[0].clientY - startY;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy))
            go(dx < 0 ? 1 : -1);
          touching = false;
          play();
        },
        { passive: true },
      );

      viewport.addEventListener(
        "touchcancel",
        () => {
          touching = false;
          play();
        },
        { passive: true },
      );

      /* Init */
      render(false);
      play();
    }
  }

  /* =========================================
   FAQ ACCORDION: ek hi khula rahega, smooth open/close
========================================= */
  const faqItems = Array.from(document.querySelectorAll(".faq-item"));

  if (faqItems.length) {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const DURATION = reduceMotion ? 0 : 320; // ms
    const EASE = "cubic-bezier(0.22, 0.61, 0.36, 1)";

    /* Chal rahi animation roko */
    const stop = (item) => {
      if (item._anim) {
        item._anim.cancel();
        item._anim = null;
      }
    };

    /* Height ek value se doosri tak animate karo */
    const play = (item, from, to, done) => {
      if (!DURATION || from === to) {
        if (done) done();
        return;
      }

      item.style.overflow = "hidden";
      const anim = item.animate(
        { height: [`${from}px`, `${to}px`] },
        { duration: DURATION, easing: EASE },
      );
      item._anim = anim;

      anim.onfinish = () => {
        item._anim = null;
        item.style.overflow = "";
        if (done) done();
      };
      anim.oncancel = () => {
        item.style.overflow = "";
      };
    };

    const openItem = (item) => {
      stop(item);
      item._closing = false;
      const from = item.offsetHeight;
      item.open = true;
      const to = item.offsetHeight;
      play(item, from, to);
    };

    const closeItem = (item) => {
      stop(item);
      item._closing = true;
      const from = item.offsetHeight;

      // Band hone par kitni height hogi (sirf question wali)
      item.open = false;
      const to = item.offsetHeight;
      item.open = true;

      play(item, from, to, () => {
        item.open = false;
        item._closing = false;
      });
    };

    faqItems.forEach((item) => {
      const summary = item.querySelector("summary");

      summary.addEventListener("click", (e) => {
        e.preventDefault();

        const isOpen = item.open && !item._closing;

        if (isOpen) {
          closeItem(item);
          return;
        }

        // Baaki sab khule hue band
        faqItems.forEach((other) => {
          if (other !== item && other.open && !other._closing) closeItem(other);
        });

        openItem(item);
      });
    });
  }

  /* =========================================
   PORTFOLIO (categorywise gallery + popup)

   Images ka folder: assets/images/portfolio/

   Har item ke fields:
     t    = naam (optional)
     imgs = images ke naam, extension ke saath (pehli = grid wali cover)
            1 photo -> ["wedding.png"]
            album   -> ["a-1.webp", "a-2.webp", "a-3.webp"]
     ig   = Instagram post ka link (optional)
     v    = video ka Instagram link (ho to VIDEO ban jata hai,
            imgs me sirf cover image ka naam likho)
========================================= */
  (() => {
    "use strict";

    const BASE = "assets/images/portfolio/"; // page subfolder me ho to "../assets/images/portfolio/"
    const PAGE = 12; // ek baar me kitne items dikhen, baaki Load More se

    const DATA = {
      weddings: [
        {
          t: "Aman & Simran",
          imgs: [
            "wedding.webp",
            "aman-simran-2.webp",
            "aman-simran-3.webp",
            "aman-simran-4.webp",
            "aman-simran-5.webp",
            "aman-simran-6.webp",
            "aman-simran-7.webp",
            "aman-simran-8.webp",
            "aman-simran-9.webp",
          ],
          ig: "https://www.instagram.com/p/XXXXXXXXXXX/",
        },
        {
          t: "Riya & Arjun",
          imgs: [
            "wedding2.png",
            "riya-arjun-2.webp",
            "riya-arjun-3.webp",
            "riya-arjun-4.webp",
            "riya-arjun-5.webp",
          ],
        },
        { t: "Sneha & Karan", imgs: ["sneha-karan.webp"] },
        {
          t: "Wedding Reel",
          imgs: ["reel-wedding-01.webp"],
          v: "https://www.instagram.com/reel/XXXXXXXXXXX/",
        },
        // aur items yahin add karo
      ],

      portraits: [
        {
          t: "Family Portrait",
          imgs: [
            "family-1.webp",
            "family-2.webp",
            "family-3.webp",
            "family-4.webp",
          ],
        },
        {
          t: "Maternity Shoot",
          imgs: ["maternity-1.webp", "maternity-2.webp", "maternity-3.webp"],
        },
        { t: "Portrait", imgs: ["portrait-01.webp"] },
      ],

      videography: [
        {
          t: "Cinematic Film",
          imgs: ["wedding.webp"],
          v: "https://www.instagram.com/reel/XXXXXXXXXXX/",
        },
        {
          t: "Drone Shoot",
          imgs: ["drone-01.webp"],
          v: "https://www.instagram.com/reel/XXXXXXXXXXX/",
        },
      ],

      production: [
        {
          t: "Brand Film",
          imgs: ["brand-01.webp"],
          v: "https://www.instagram.com/reel/XXXXXXXXXXX/",
        },
        { t: "Ad Shoot", imgs: ["ad-1.webp", "ad-2.webp", "ad-3.webp"] },
      ],

      events: [
        {
          t: "Corporate Event",
          imgs: ["corporate-1.webp", "corporate-2.webp", "corporate-3.webp"],
        },
        {
          t: "Fashion Show",
          imgs: ["fashion-1.webp", "fashion-2.webp", "fashion-3.webp"],
        },
      ],
    };

    const LABELS = {
      weddings: "Wedding",
      portraits: "Portrait and family",
      videography: "Video",
      production: "Production house",
      events: "Event",
    };

    const filter = document.getElementById("pfFilter");
    const selectBtn = document.getElementById("pfSelect");
    const selectLabel = document.getElementById("pfSelectLabel");
    const tabs = [...document.querySelectorAll(".pf-tab")];
    const grid = document.getElementById("pfGrid");
    const more = document.getElementById("pfMore");
    const empty = document.getElementById("pfEmpty");

    const lb = document.getElementById("lightbox");
    if (!tabs.length || !grid || !lb) return; // baaki pages par kuch nahi hoga

    const lbStage = lb.querySelector(".lb-stage");
    const lbImg = lb.querySelector(".lb-img");
    const lbClose = lb.querySelector(".lb-close");
    const innerPrev = lb.querySelector(".lb-inner--prev");
    const innerNext = lb.querySelector(".lb-inner--next");
    const outerPrev = lb.querySelector(".lb-outer--prev");
    const outerNext = lb.querySelector(".lb-outer--next");
    const lbBars = lb.querySelector(".lb-bars");
    const lbCount = lb.querySelector(".lb-count");
    const lbInsta = lb.querySelector(".lb-insta");
    const lbInstaText = lb.querySelector(".lb-insta-text");

    /* ---------- Helpers ---------- */
    const esc = (s = "") =>
      s.replace(
        /[&<>"']/g,
        (c) =>
          ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
          })[c],
      );

    // video me hamesha 1 (cover), baaki me imgs ki ginti
    const count = (it) => (it.v ? 1 : Math.max(1, (it.imgs || []).length));
    const imgSrc = (it, k = 0) => `${BASE}${(it.imgs || [])[k] || ""}`;

    /* ---------- State ---------- */
    let cat = "weddings";
    let items = [];
    let shown = 0;

    const nameOf = (it) => it.t || LABELS[cat] || "Say Cheese";

    /* ---------- Grid ---------- */
    const cell = (it, i) => {
      const name = esc(nameOf(it));
      const img = `<img src="${imgSrc(it, 0)}" alt="" width="1200" height="1500" decoding="async"${i < 6 ? "" : ' loading="lazy"'}>`;

      let badge = "";
      let label = `Open ${name}`;

      if (it.v) {
        badge =
          '<span class="pf-badge"><i class="bi bi-play-fill" aria-hidden="true"></i></span>';
        label = `Open ${name} video`;
      } else if (count(it) > 1) {
        badge =
          '<span class="pf-badge"><i class="bi bi-images" aria-hidden="true"></i></span>';
        label = `Open ${name} gallery, ${count(it)} photos`;
      }

      return `<button class="pf-item" type="button" data-o="${i}" aria-label="${label}">${img}${badge}</button>`;
    };

    const renderMore = () => {
      const to = Math.min(shown + PAGE, items.length);
      grid.insertAdjacentHTML(
        "beforeend",
        items
          .slice(shown, to)
          .map((it, j) => cell(it, shown + j))
          .join(""),
      );
      shown = to;
      more.hidden = shown >= items.length;

      grid.querySelectorAll("img:not(.is-loaded)").forEach((img) => {
        if (img.complete && img.naturalWidth) img.classList.add("is-loaded");
      });
    };

    grid.addEventListener(
      "load",
      (e) => {
        if (e.target.tagName === "IMG") e.target.classList.add("is-loaded");
      },
      true,
    );

    const setCategory = (key, updateHash = true) => {
      cat = key;
      items = DATA[key] || [];
      shown = 0;

      tabs.forEach((t) => {
        const on = t.dataset.cat === key;
        t.setAttribute("aria-selected", String(on));
        if (on) selectLabel.textContent = t.textContent.trim();
      });

      grid.innerHTML = "";
      empty.hidden = items.length > 0;
      more.hidden = true;
      renderMore();

      if (updateHash) {
        try {
          history.replaceState(null, "", `#${key}`);
        } catch (err) {
          /* file:// */
        }
      }
    };

    /* ---------- Mobile dropdown ---------- */
    const setMenu = (isOpen) => {
      filter.classList.toggle("is-open", isOpen);
      selectBtn.setAttribute("aria-expanded", String(isOpen));
    };

    selectBtn.addEventListener("click", () =>
      setMenu(!filter.classList.contains("is-open")),
    );

    document.addEventListener("click", (e) => {
      if (!filter.contains(e.target)) setMenu(false);
    });

    tabs.forEach((t) =>
      t.addEventListener("click", () => {
        setCategory(t.dataset.cat);
        setMenu(false);
      }),
    );

    more.addEventListener("click", renderMore);

    grid.addEventListener("click", (e) => {
      const btn = e.target.closest("button.pf-item");
      if (btn) openLightbox(Number(btn.dataset.o), btn);
    });

    const fromHash = () => {
      const key = location.hash.slice(1);
      return tabs.some((t) => t.dataset.cat === key) ? key : null;
    };

    window.addEventListener("hashchange", () => {
      const key = fromHash();
      if (key && key !== cat) setCategory(key, false);
    });

    /* ---------- Lightbox ---------- */
    let p = 0; // items me kaun sa item
    let k = 0; // us album ki kaun si photo
    let trigger = null;

    const warm = (it, idx) => {
      const im = new Image();
      im.decoding = "async";
      im.src = imgSrc(it, idx);
    };

    const renderLb = () => {
      const it = items[p];
      const n = count(it);
      const src = imgSrc(it, k);

      if (lbImg.getAttribute("src") !== src) {
        lbStage.classList.add("is-loading");
        lbImg.src = src;
      }
      lbImg.alt = `${nameOf(it)}, photo ${k + 1} of ${n}`;

      // Andar ke arrows (sirf album me)
      const multi = n > 1;
      innerPrev.hidden = !multi;
      innerNext.hidden = !multi;
      innerPrev.disabled = k === 0;
      innerNext.disabled = k === n - 1;

      // Dots (12 tak) ya counter
      lbBars.innerHTML =
        multi && n <= 12
          ? Array.from(
              { length: n },
              (_, i) => `<i${i === k ? ' class="is-on"' : ""}></i>`,
            ).join("")
          : "";
      lbCount.textContent = multi && n > 12 ? `${k + 1} / ${n}` : "";

      // Bahar ke arrows (photo aur video dono items me)
      outerPrev.hidden = items.length < 2;
      outerNext.hidden = items.length < 2;
      outerPrev.disabled = p === 0;
      outerNext.disabled = p === items.length - 1;

      // Instagram button: video = Watch, photo = View
      const link = it.v || it.ig;
      lbInsta.hidden = !link;
      if (link) {
        lbInsta.href = link;
        lbInstaText.textContent = it.v
          ? "Watch on Instagram"
          : "View on Instagram";
      }

      if (
        lb.contains(document.activeElement) &&
        document.activeElement.disabled
      )
        lbClose.focus();
    };

    lbImg.addEventListener("load", () => {
      lbStage.classList.remove("is-loading");

      // Agli / pichli photo chupke se pehle load
      const it = items[p];
      if (!it) return;
      if (k < count(it) - 1) warm(it, k + 1);
      if (k > 0) warm(it, k - 1);
    });

    lbImg.addEventListener("error", () =>
      lbStage.classList.remove("is-loading"),
    );

    const go = (dk) => {
      const nk = k + dk;
      if (nk < 0 || nk >= count(items[p])) return;
      k = nk;
      renderLb();
    };

    const goItem = (dp) => {
      const np = p + dp;
      if (np < 0 || np >= items.length) return;
      p = np;
      k = 0;
      renderLb();
    };

    function openLightbox(pos, from) {
      if (!items[pos]) return;
      p = pos;
      k = 0;
      trigger = from;

      lb.classList.add("is-open");
      lb.setAttribute("aria-hidden", "false");
      document.documentElement.classList.add("lb-open");
      renderLb();
      lbClose.focus({ preventScroll: true });
    }

    const closeLightbox = () => {
      if (!lb.classList.contains("is-open")) return;

      lb.classList.remove("is-open");
      lb.setAttribute("aria-hidden", "true");
      document.documentElement.classList.remove("lb-open");
      if (trigger) trigger.focus({ preventScroll: true });

      setTimeout(() => {
        if (!lb.classList.contains("is-open")) {
          lbImg.removeAttribute("src");
          lbStage.classList.add("is-loading");
        }
      }, 260);
    };

    lbClose.addEventListener("click", closeLightbox);
    lb.addEventListener("click", (e) => {
      if (e.target === lb) closeLightbox();
    });

    innerPrev.addEventListener("click", () => go(-1));
    innerNext.addEventListener("click", () => go(1));
    outerPrev.addEventListener("click", () => goItem(-1));
    outerNext.addEventListener("click", () => goItem(1));

    /* Keyboard: Esc, left/right, Tab popup ke andar hi ghume */
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setMenu(false);
      if (!lb.classList.contains("is-open")) return;

      if (e.key === "Escape") {
        closeLightbox();
      } else if (e.key === "ArrowLeft") {
        go(-1);
      } else if (e.key === "ArrowRight") {
        go(1);
      } else if (e.key === "Tab") {
        const focusable = [
          ...lb.querySelectorAll(
            "button:not([disabled]):not([hidden]), a[href]:not([hidden])",
          ),
        ];
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    /* Mobile swipe: album ki agli / pichli photo */
    let startX = 0;
    let startY = 0;

    lbStage.addEventListener(
      "touchstart",
      (e) => {
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
      },
      { passive: true },
    );

    lbStage.addEventListener(
      "touchend",
      (e) => {
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy))
          go(dx < 0 ? 1 : -1);
      },
      { passive: true },
    );

    /* ---------- Start ---------- */
    setCategory(fromHash() || "weddings", false);
  })();
});

// product and commercial photography page start

/* PRODUCT INTRO – scroll par halka animation (standalone, kisi aur JS me paste mat karna) */
(function () {
  var sec = document.querySelector(".pp-sec");
  if (!sec) return;

  var items = Array.prototype.slice.call(sec.querySelectorAll("[data-reveal]"));
  if (!items.length) return;

  var reduce = false;
  try {
    reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (e) {}

  if (reduce || !("IntersectionObserver" in window)) return; // animation ke bina bhi sab dikhega

  // List items ko ek-ek karke (stagger)
  sec.querySelectorAll(".pp-item").forEach(function (card, i) {
    card.style.setProperty("--pp-d", (i % 3) * 0.08 + "s");
  });

  sec.classList.add("pp-js");

  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("is-in");
          io.unobserve(en.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
  );

  items.forEach(function (el) {
    io.observe(el);
  });
})();

/* =========================================
   SERVICES SHOWCASE (tabs + arrows + swipe + caption + dots)
========================================= */
/* =========================================
     PRODUCT & COMMERCIAL SERVICES (cards + image slider)
  ========================================= */
document.querySelectorAll(".ps-block").forEach((block) => {
  const tabs = [...block.querySelectorAll(".ps-tab")];
  const slides = [...block.querySelectorAll(".ps-slide")];
  const prev = block.querySelector(".ps-arrow--prev");
  const next = block.querySelector(".ps-arrow--next");
  const frame = block.querySelector(".ps-frame");
  const tabList = block.querySelector(".ps-tabs");

  if (!tabs.length || tabs.length !== slides.length) return;

  let current = 0;

  const show = (i, focusTab = false) => {
    current = (i + tabs.length) % tabs.length; // aakhri ke baad pehli

    tabs.forEach((tab, n) => {
      const on = n === current;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
    });

    slides.forEach((slide, n) =>
      slide.classList.toggle("is-active", n === current),
    );

    if (focusTab) tabs[current].focus();
  };

  /* Card click */
  tabs.forEach((tab, i) => tab.addEventListener("click", () => show(i)));

  /* Arrows */
  prev.addEventListener("click", () => show(current - 1));
  next.addEventListener("click", () => show(current + 1));

  /* Keyboard: cards par arrow keys */
  tabList.addEventListener("keydown", (e) => {
    const keys = {
      ArrowRight: current + 1,
      ArrowDown: current + 1,
      ArrowLeft: current - 1,
      ArrowUp: current - 1,
      Home: 0,
      End: tabs.length - 1,
    };

    if (!(e.key in keys)) return;
    e.preventDefault();
    show(keys[e.key], true);
  });

  /* Mobile swipe (image par) */
  let startX = 0;
  let startY = 0;

  frame.addEventListener(
    "touchstart",
    (e) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    },
    { passive: true },
  );

  frame.addEventListener(
    "touchend",
    (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy))
        show(current + (dx < 0 ? 1 : -1));
    },
    { passive: true },
  );

  show(0);
});

/* WHY CHOOSE – section animation (har baar) + infinite slider
   (standalone file: kisi aur JS ke andar paste mat karna) */
(function () {
  var sec = document.querySelector(".wc-sec");
  if (!sec) return;

  var strip = sec.querySelector(".wc-strip");
  var head = sec.querySelector(".wc-head");
  var viewport = sec.querySelector(".wc-viewport");
  var track = sec.querySelector(".wc-frames");
  var prevBtn = sec.querySelector(".wc-arrow--prev");
  var nextBtn = sec.querySelector(".wc-arrow--next");
  var dotsWrap = sec.querySelector(".wc-dots");
  if (!strip || !viewport || !track) return;

  var originals = Array.prototype.slice.call(track.children);
  var N = originals.length;
  if (!N) return;

  var reduce = false;
  try {
    reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (e) {}
  var mq = window.matchMedia("(max-width: 1099.98px)");
  var hasIO = "IntersectionObserver" in window;

  var STAGGER = 0.22; // cards ek-ek karke aane ka gap (sec)
  var AUTO_MS = 3500; // autoscroll gap
  var seen = !hasIO; // cards ka aadha hissa screen par hai
  var clearTimer = null;

  function allFrames() {
    return Array.prototype.slice.call(track.children);
  }

  /* =========================================
     1. ANIMATION: jab cards ka kam se kam aadha hissa dikhe
  ========================================= */
  var slider = false;
  var idx = 0;
  var step = 0;

  function perView() {
    var f = track.children[0];
    if (!f) return 1;
    var gap = parseFloat(getComputedStyle(track).columnGap) || 14;
    return Math.max(
      1,
      Math.round((track.clientWidth + gap) / (f.offsetWidth + gap)),
    );
  }

  function setDelays() {
    var fr = allFrames();
    var p = slider ? perView() : 0;
    fr.forEach(function (f, i) {
      var d;
      if (slider) {
        var rel = i - idx; // sirf dikhne wale cards ko delay
        d = rel >= 0 && rel < p ? rel * STAGGER : 0;
      } else {
        d = i * STAGGER; // desktop: 1, 2, 3, 4, 5
      }
      f.style.setProperty("--wc-d", d + "s");
    });
  }

  function enterCards() {
    seen = true;
    if (!sec.classList.contains("wc-js")) return;
    clearTimeout(clearTimer);
    setDelays();
    sec.classList.add("is-active");
    clearTimer = setTimeout(function () {
      allFrames().forEach(function (f) {
        f.style.setProperty("--wc-d", "0s");
      });
    }, 3200);
  }

  function leaveCards() {
    seen = false;
    clearTimeout(clearTimer);
    sec.classList.remove("is-active"); // agli baar phir animate hoga
  }

  if (hasIO && !reduce) {
    sec.classList.add("wc-js");

    // Cards: 50% dikhne par start, poora bahar jane par reset
    new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting && en.intersectionRatio >= 0.5) enterCards();
          else if (!en.isIntersecting) leaveCards();
        });
      },
      { threshold: [0, 0.5] },
    ).observe(strip);

    // Heading: apne aap
    if (head) {
      new IntersectionObserver(
        function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting && en.intersectionRatio >= 0.4)
              head.classList.add("is-in");
            else if (!en.isIntersecting) head.classList.remove("is-in");
          });
        },
        { threshold: [0, 0.4] },
      ).observe(head);
    }
  } else if (hasIO) {
    // reduce-motion: animation nahi, par autoplay ke liye visibility chahiye
    new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          seen = en.isIntersecting;
        });
      },
      { threshold: 0 },
    ).observe(strip);
  }

  /* =========================================
     2. INFINITE SLIDER (tablet + mobile)
        aage  : right -> left, aakhri ke baad phir pehla (usi direction me)
        peeche: left -> right, pehle se pehle aakhri
  ========================================= */
  var busy = false;
  var paused = false;
  var autoTimer = null;
  var settleTimer = null;
  var resumeTimer = null;

  function realIndex() {
    return (((idx - N) % N) + N) % N;
  }

  function measure() {
    var f = track.children[0];
    if (!f) return;
    var gap = parseFloat(getComputedStyle(track).columnGap) || 14;
    step = f.offsetWidth + gap;
  }

  function setX(animate) {
    track.classList.toggle("no-anim", !animate);
    track.style.transform = "translate3d(" + -idx * step + "px,0,0)";
    if (!animate) void track.offsetWidth; // turant apply
  }

  function buildDots() {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = "";
    for (var i = 0; i < N; i++) {
      var d = document.createElement("button");
      d.type = "button";
      d.className = "wc-dot";
      d.setAttribute("aria-label", "Go to card " + (i + 1));
      (function (n) {
        d.addEventListener("click", function () {
          jumpTo(n);
          restartAuto();
        });
      })(i);
      dotsWrap.appendChild(d);
    }
    updateDots();
  }

  function updateDots() {
    if (!dotsWrap) return;
    var r = realIndex();
    for (var i = 0; i < dotsWrap.children.length; i++) {
      dotsWrap.children[i].classList.toggle("is-on", i === r);
    }
  }

  // Clones: peeche ka ek set + aage ka ek set, taaki hamesha agla/pichla card ready ho
  function enableSlider() {
    if (slider) return;
    slider = true;
    sec.classList.add("wc-slider");

    var before = document.createDocumentFragment();
    var after = document.createDocumentFragment();
    originals.forEach(function (f) {
      var a = f.cloneNode(true);
      a.setAttribute("aria-hidden", "true");
      a.setAttribute("data-clone", "");
      var b = f.cloneNode(true);
      b.setAttribute("aria-hidden", "true");
      b.setAttribute("data-clone", "");
      before.appendChild(a);
      after.appendChild(b);
    });
    track.insertBefore(before, originals[0]);
    track.appendChild(after);

    idx = N;
    measure();
    setX(false);
    buildDots();
    startAuto();
  }

  function disableSlider() {
    if (!slider) return;
    slider = false;
    stopAuto();
    clearTimeout(settleTimer);
    busy = false;
    Array.prototype.slice
      .call(track.querySelectorAll("[data-clone]"))
      .forEach(function (n) {
        n.parentNode.removeChild(n);
      });
    track.style.transform = "";
    track.classList.remove("no-anim");
    sec.classList.remove("wc-slider");
  }

  // Animation ke baad hidden clones me wapas jump (user ko dikhta nahi)
  function settle() {
    if (idx >= 2 * N) idx -= N;
    else if (idx < N) idx += N;
    setX(false);
    busy = false;
    updateDots();
  }

  function go(delta) {
    if (!slider || busy) return;
    busy = true;
    idx += delta;
    setX(!reduce);
    updateDots();
    clearTimeout(settleTimer);
    if (reduce) settle();
    else settleTimer = setTimeout(settle, 620);
  }

  function jumpTo(n) {
    var delta = n - realIndex();
    if (delta) go(delta);
  }

  if (prevBtn)
    prevBtn.addEventListener("click", function () {
      go(-1);
      restartAuto();
    });
  if (nextBtn)
    nextBtn.addEventListener("click", function () {
      go(1);
      restartAuto();
    });

  /* Autoscroll: hamesha aage (right -> left) */
  function startAuto() {
    stopAuto();
    if (reduce || !slider) return;
    autoTimer = setInterval(function () {
      if (!paused && seen && !document.hidden && !busy) go(1);
    }, AUTO_MS);
  }

  function stopAuto() {
    clearInterval(autoTimer);
    autoTimer = null;
  }

  function restartAuto() {
    startAuto();
  }

  function pause() {
    paused = true;
    clearTimeout(resumeTimer);
  }

  function resume(delay) {
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(function () {
      paused = false;
    }, delay || 0);
  }

  viewport.addEventListener("mouseenter", pause);
  viewport.addEventListener("mouseleave", function () {
    resume(0);
  });
  // Sirf keyboard focus par ruke (mouse/touch click ke baad focus se nahi)
  sec.addEventListener("focusin", function (e) {
    if (e.target.matches && e.target.matches(":focus-visible")) pause();
  });
  sec.addEventListener("focusout", function () {
    resume(0);
  });

  /* Swipe / drag */
  var dragging = false;
  var moved = false;
  var startX = 0;
  var dx = 0;

  viewport.addEventListener("pointerdown", function (e) {
    if (!slider || busy) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    dragging = true;
    moved = false;
    startX = e.clientX;
    dx = 0;
    pause();
  });

  viewport.addEventListener("pointermove", function (e) {
    if (!dragging) return;
    dx = e.clientX - startX;
    if (!moved && Math.abs(dx) > 6) {
      moved = true;
      try {
        viewport.setPointerCapture(e.pointerId);
      } catch (err) {}
      track.classList.add("no-anim");
    }
    if (moved)
      track.style.transform = "translate3d(" + (-idx * step + dx) + "px,0,0)";
  });

  function endDrag() {
    if (!dragging) return;
    dragging = false;
    if (moved) {
      if (dx < -50)
        go(1); // left ko swipe = aage
      else if (dx > 50)
        go(-1); // right ko swipe = peeche
      else setX(!reduce); // wapas apni jagah
    }
    resume(3500);
  }

  viewport.addEventListener("pointerup", endDrag);
  viewport.addEventListener("pointercancel", endDrag);

  /* Screen size badle to slider on/off */
  function sync() {
    if (mq.matches) {
      if (slider) {
        measure();
        setX(false);
      } else enableSlider();
    } else {
      disableSlider();
    }
  }

  var rt = null;
  window.addEventListener("resize", function () {
    clearTimeout(rt);
    rt = setTimeout(sync, 150);
  });

  if (mq.addEventListener) mq.addEventListener("change", sync);

  sync();
})();

/* =========================================
   PROCESS: camera snake path
========================================= */
(() => {
  "use strict";

  const sec = document.getElementById("product-process");
  if (!sec || !sec.querySelector(".pj-flow")) return; // baaki pages par kuch nahi

  const flow = document.getElementById("pjFlow");
  const svg = document.getElementById("pjSvg");
  const base = document.getElementById("pjBase");
  const fill = document.getElementById("pjFill");
  const vline = document.getElementById("pjVline");
  const vfill = vline.querySelector("span");
  const cam = document.getElementById("pjCam");
  const steps = [...sec.querySelectorAll(".pj-step")];
  const nodes = steps.map((s) => s.querySelector(".pj-node"));

  const mq = window.matchMedia("(max-width: 991.98px)");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let vertical = false;
  let len = 1;
  let th = [0, 0, 0]; // node kis progress (0-1) par aate hain
  let y0 = 0;
  let yN = 0;
  let cur = 0;
  let started = false;

  sec.classList.add("js");

  /* ---------- Layout ---------- */
  const layout = () => {
    vertical = mq.matches;

    if (!vertical) {
      const W = flow.clientWidth;
      const X = (v) => (v / 1000) * W;
      // nodes: x = 1/6, 3/6, 5/6 | y = 24, 64, 24  (HTML ke --y se match)
      const d =
        `M0,44 C${X(70)},44 ${X(90)},24 ${X(167)},24 ` +
        `C${X(300)},24 ${X(350)},64 ${X(500)},64 ` +
        `C${X(650)},64 ${X(700)},24 ${X(833)},24 ` +
        `C${X(910)},24 ${X(930)},44 ${W},44`;
      svg.setAttribute("viewBox", `0 0 ${W} 88`);
      base.setAttribute("d", d);
      fill.setAttribute("d", d);
      len = base.getTotalLength();
      fill.style.strokeDasharray = len;

      const targets = [X(167), X(500), X(833)];
      th = targets.map((tx) => {
        let l = 0;
        while (l < len && base.getPointAtLength(l).x < tx - 0.5) l += 2;
        return Math.min(l, len) / len;
      });
    } else {
      const top = flow.getBoundingClientRect().top;
      const ys = nodes.map((n) => {
        const r = n.getBoundingClientRect();
        return r.top - top + r.height / 2;
      });
      y0 = ys[0];
      yN = ys[ys.length - 1];
      vline.style.top = `${y0}px`;
      vline.style.height = `${yN - y0}px`;
      th = ys.map((y) => (yN === y0 ? 0 : (y - y0) / (yN - y0)));
    }

    set(cur);
  };

  /* ---------- Camera + line ko progress par rakho ---------- */
  function set(p) {
    cur = p;

    if (!vertical) {
      const pt = base.getPointAtLength(p * len);
      cam.style.transform = `translate(${pt.x - 23}px, ${pt.y - 23}px)`;
      fill.style.strokeDashoffset = len * (1 - p);
    } else {
      const y = y0 + p * (yN - y0);
      const x = vline.offsetLeft + 1;
      cam.style.transform = `translate(${x - 20}px, ${y - 20}px)`;
      vfill.style.height = `${p * (yN - y0)}px`;
    }
  }

  /* ---------- Reveal ---------- */
  const reveal = (i) => steps[i].classList.add("is-in");
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const tween = (from, to, ms) =>
    new Promise((res) => {
      const t0 = performance.now();
      const frame = (now) => {
        const k = Math.min(1, (now - t0) / ms);
        const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        set(from + (to - from) * e);
        if (k < 1) requestAnimationFrame(frame);
        else res();
      };
      requestAnimationFrame(frame);
    });

  const run = async () => {
    cam.classList.add("is-on");
    for (let i = 0; i < steps.length; i += 1) {
      await tween(cur, th[i], i === 0 ? 1100 : 1500);
      reveal(i);
      await sleep(700);
    }
  };

  const showAll = () => {
    steps.forEach((_, i) => reveal(i));
    cam.classList.add("is-on");
    set(th[th.length - 1]);
  };

  /* ---------- Start ---------- */
  layout();

  let t;
  window.addEventListener("resize", () => {
    clearTimeout(t);
    t = setTimeout(layout, 150);
  });

  if (reduce || !("IntersectionObserver" in window)) {
    showAll();
    return;
  }

  const io = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting || started) return;
      started = true;
      io.disconnect();
      layout();
      run();
    },
    { threshold: 0.25 },
  );

  io.observe(sec);
})();

// ******************say cheese camera hero ************************
/* ============ CAMERA HERO ============
   hero normal scroll hota hai
   camera fixed layer: hero se neeche white section me aata hai
   phir dheere zoom -> lens khulta hai -> fixed video
   cursor: sirf right side + top dikhta hai
*/
(() => {
  const wrap = document.getElementById("scHero");
  if (!wrap) return;

  const hero = wrap.querySelector(".sc-hero"),
    shotEl = wrap.querySelector(".sc-shot"),
    box = document.getElementById("scBox"),
    cvs = document.getElementById("scGL"),
    copy = wrap.querySelector(".sc-copy"),
    disc = wrap.querySelector(".sc-disc"),
    reveal = wrap.querySelector(".sc-reveal"),
    video = wrap.querySelector(".sc-video"),
    hint = wrap.querySelector(".sc-hint"),
    cards = [...wrap.querySelectorAll(".sc-card")];
  if (!hero || !shotEl || !box || !cvs) { console.error("scHero elements missing"); return; }

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) { wrap.classList.add("is-static"); return; }

  const gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
  if (!gsap || !ScrollTrigger) { console.error("GSAP load nahi hua"); wrap.classList.add("is-static"); return; }
  gsap.registerPlugin(ScrollTrigger);

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  // in sections me heading ke upar camera aata hai (pehle se jagah banti hai, layout jump nahi hota)
  const stops = ["films", "portfolio", "why-choose-us", "production-house", "testimonials", "faq"]
    .map((id) => document.getElementById(id))
    .filter(Boolean)
    .map((sec) => {
      const el = document.createElement("canvas");
      el.className = "cam-stop";
      el.setAttribute("aria-hidden", "true");
      sec.prepend(el);
      return { el, ctx: el.getContext("2d"), id: sec.id, p: -1, w: 0, h: 0 };
    });

  const smooth = (t) => t * t * (3 - 2 * t);
  const PI = Math.PI, FOV = 28;
  const nav = document.getElementById("siteNav");
  // scroll par cards kis taraf nikalte hain (x, y = camera box ka hissa)
  const FLY = [[-0.14, -0.16], [0.24, -0.16], [0.24, 0.14]];

  async function loadLibs() {
    const V = "0.160.0";
    const sets = [
      [
        `https://esm.sh/three@${V}`,
        `https://esm.sh/three@${V}/examples/jsm/geometries/RoundedBoxGeometry.js`,
        `https://esm.sh/three@${V}/examples/jsm/environments/RoomEnvironment.js`
      ],
      [
        `https://cdn.jsdelivr.net/npm/three@${V}/+esm`,
        `https://cdn.jsdelivr.net/npm/three@${V}/examples/jsm/geometries/RoundedBoxGeometry.js/+esm`,
        `https://cdn.jsdelivr.net/npm/three@${V}/examples/jsm/environments/RoomEnvironment.js/+esm`
      ]
    ];
    for (const [a, b, c] of sets) {
      try {
        const [THREE, rb, re] = await Promise.all([import(a), import(b), import(c)]);
        return { THREE, RoundedBoxGeometry: rb.RoundedBoxGeometry, RoomEnvironment: re.RoomEnvironment };
      } catch (e) { console.warn("CDN fail, next try:", e.message); }
    }
    return null;
  }

  async function start() {
    const libs = await loadLibs();
    if (!libs) { console.error("Three.js load nahi hui"); wrap.classList.add("is-static"); return; }
    const { THREE, RoundedBoxGeometry, RoomEnvironment } = libs;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: cvs, antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch (e) { console.error(e); wrap.classList.add("is-static"); return; }

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 60);

    const key = new THREE.DirectionalLight(0xfff0d8, 2.4); key.position.set(5, 6, 8); scene.add(key);
    const rimL = new THREE.DirectionalLight(0xffb800, 3.2); rimL.position.set(-7, 3, -5); scene.add(rimL);
    const fillL = new THREE.DirectionalLight(0xffffff, 0.8); fillL.position.set(-4, -2, 6); scene.add(fillL);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x2a1d00, 0.35));

    /* ---------- camera model ---------- */
    const aniso = renderer.capabilities.getMaxAnisotropy();
    const canvasTex = (w, h, draw, color = true) => {
      const c = document.createElement("canvas");
      c.width = w; c.height = h;
      draw(c.getContext("2d"), w, h);
      const t = new THREE.CanvasTexture(c);
      if (color) t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = aniso;
      return t;
    };

    const leatherTex = canvasTex(256, 256, (x, w, h) => {
      const id = x.createImageData(w, h);
      for (let i = 0; i < id.data.length; i += 4) {
        const v = 128 + (Math.random() - 0.5) * 120;
        id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255;
      }
      x.putImageData(id, 0, 0);
      x.filter = "blur(1.2px)"; x.drawImage(x.canvas, 0, 0);
    }, false);
    leatherTex.wrapS = leatherTex.wrapT = THREE.RepeatWrapping;
    leatherTex.repeat.set(3, 2);

    const knurl = (n) => {
      const t = canvasTex(64, 4, (x, w, h) => {
        x.fillStyle = "#d0d0d0"; x.fillRect(0, 0, w, h);
        x.fillStyle = "#303030"; for (let i = 0; i < w; i += 8) x.fillRect(i, 0, 3, h);
      }, false);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(n, 1);
      return t;
    };

    const FONT = "Poppins, system-ui, sans-serif";
    const brandTex = canvasTex(1024, 160, (x, w, h) => {
      x.font = "800 104px " + FONT;
      x.textAlign = "center"; x.textBaseline = "middle";
      if ("letterSpacing" in x) x.letterSpacing = "22px";
      x.fillStyle = "#f4f4f4";
      x.fillText("SAY CHEESE", w / 2 + 11, h / 2 + 4);
    });
    const badgeTex = canvasTex(256, 96, (x, w, h) => {
      x.font = "700 54px " + FONT;
      x.textBaseline = "middle";
      x.fillStyle = "#FFB800"; x.beginPath(); x.arc(30, h / 2, 14, 0, PI * 2); x.fill();
      x.fillStyle = "#e8e8e8"; x.fillText("SC·1", 60, h / 2 + 3);
    });
    const ringTex = canvasTex(1024, 1024, (x, w, h) => {
      x.fillStyle = "#0d0d0e"; x.fillRect(0, 0, w, h);
      x.translate(w / 2, h / 2);
      x.strokeStyle = "rgba(255,255,255,.06)";
      for (let r = 380; r < 512; r += 9) { x.beginPath(); x.arc(0, 0, r, 0, PI * 2); x.stroke(); }
      const txt = "SAY CHEESE LENS  ·  50mm  1:1.2  ·  ∅77  ·  ULTRA SHARP  ·  MADE IN MUMBAI  ·  ";
      x.font = "600 34px " + FONT;
      x.textAlign = "center"; x.textBaseline = "middle";
      const R = 446;
      const chars = [...txt];
      const widths = chars.map((ch) => x.measureText(ch).width);
      const total = widths.reduce((a, b) => a + b, 0);
      const extra = (PI * 2 * R - total) / chars.length;
      let ang = 0;
      chars.forEach((ch, i) => {
        const cw = widths[i] + extra;
        ang += cw / 2 / R;
        x.save(); x.rotate(ang);
        x.fillStyle = ch === "·" ? "#FFB800" : "#eaeaea";
        x.fillText(ch, 0, -R);
        x.restore();
        ang += cw / 2 / R;
      });
    });
    ringTex.center.set(0.5, 0.5);

    const M = {
      body: new THREE.MeshPhysicalMaterial({ color: 0x1b1b1d, roughness: 0.62, metalness: 0.05, clearcoat: 0.25, clearcoatRoughness: 0.55, bumpMap: leatherTex, bumpScale: 0.6 }),
      plate: new THREE.MeshStandardMaterial({ color: 0x26262a, roughness: 0.35, metalness: 0.75 }),
      metal: new THREE.MeshStandardMaterial({ color: 0xdadadd, roughness: 0.2, metalness: 1 }),
      yellow: new THREE.MeshPhysicalMaterial({ color: 0xffb800, roughness: 0.28, metalness: 0.1, clearcoat: 0.8 }),
      lensBody: new THREE.MeshPhysicalMaterial({ color: 0x151517, roughness: 0.32, metalness: 0.55, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
      black: new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.9, side: THREE.DoubleSide }),
      iris: new THREE.MeshStandardMaterial({ color: 0x2a2a2c, roughness: 0.45, metalness: 0.7, side: THREE.DoubleSide }),
      glass: new THREE.MeshPhysicalMaterial({
        color: 0x0a1222, roughness: 0.02, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0,
        iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessRange: [180, 620],
        transparent: true, opacity: 0.55, envMapIntensity: 2.4, depthWrite: false
      }),
      ring: new THREE.MeshStandardMaterial({ map: ringTex, roughness: 0.5, metalness: 0.3 }),
      brand: new THREE.MeshBasicMaterial({ map: brandTex, transparent: true, toneMapped: false }),
      badge: new THREE.MeshBasicMaterial({ map: badgeTex, transparent: true, toneMapped: false }),
      flash: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff1c9, emissiveIntensity: 0.4, roughness: 0.15 })
    };
    const rubber = (n) => new THREE.MeshStandardMaterial({ color: 0x121213, roughness: 0.8, bumpMap: knurl(n), bumpScale: 2.5 });

    const rig = new THREE.Group(); scene.add(rig);
    const group = new THREE.Group(); rig.add(group);
    const add = (geo, mat, x = 0, y = 0, z = 0, parent = group) => {
      const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m;
    };

    // body + grip + top plate
    add(new RoundedBoxGeometry(3.4, 2.1, 1.2, 6, 0.22), M.body);
    add(new RoundedBoxGeometry(0.95, 2.04, 1.62, 6, 0.4), M.body, -1.28, -0.01, 0.2);
    add(new RoundedBoxGeometry(3.3, 0.1, 1.12, 2, 0.04), M.plate, 0, 1.04, 0);

    // pentaprism hump
    const sh = new THREE.Shape();
    sh.moveTo(-0.85, 0); sh.lineTo(0.85, 0); sh.lineTo(0.5, 0.62); sh.lineTo(-0.5, 0.62); sh.closePath();
    const humpGeo = new THREE.ExtrudeGeometry(sh, { depth: 1.0, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 4, curveSegments: 4 });
    humpGeo.translate(0, 0, -0.5);
    add(humpGeo, M.plate, 0.15, 1.0, -0.05);
    add(new THREE.PlaneGeometry(1.22, 0.19), M.brand, 0.15, 1.27, 0.535);
    add(new THREE.BoxGeometry(0.55, 0.05, 0.5), M.metal, 0.15, 1.73, -0.05);

    // dials + shutter
    add(new THREE.CylinderGeometry(0.38, 0.38, 0.22, 64), [rubber(10), M.plate, M.plate], 1.12, 1.17, -0.05);
    add(new THREE.SphereGeometry(0.035, 12, 12), M.yellow, 1.12, 1.29, 0.25);
    add(new THREE.CylinderGeometry(0.27, 0.27, 0.14, 48), [rubber(8), M.plate, M.plate], -0.72, 1.13, -0.22);
    add(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 40), M.yellow, -1.3, 1.08, 0.42);
    const collar = add(new THREE.TorusGeometry(0.2, 0.03, 12, 48), M.metal, -1.3, 1.04, 0.42);
    collar.rotation.x = PI / 2;

    // lugs, lamp, badge
    add(new THREE.TorusGeometry(0.11, 0.035, 10, 32), M.metal, 1.75, 0.72, -0.05);
    add(new THREE.TorusGeometry(0.11, 0.035, 10, 32), M.metal, -1.79, 0.72, -0.05);
    add(new THREE.CircleGeometry(0.075, 32), M.flash, -0.66, 0.74, 0.603);
    add(new THREE.TorusGeometry(0.085, 0.014, 8, 32), M.metal, -0.66, 0.74, 0.603);
    add(new THREE.PlaneGeometry(0.5, 0.19), M.badge, 1.32, 0.82, 0.602);

    // lens (+Y pe bana, +Z ki taraf ghumaya)
    const lens = new THREE.Group();
    lens.position.set(0.15, -0.06, 0.6);
    lens.rotation.x = PI / 2;
    group.add(lens);
    add(new THREE.CylinderGeometry(1.0, 1.0, 0.1, 72), M.metal, 0, 0.05, 0, lens);
    add(new THREE.CylinderGeometry(0.94, 0.96, 0.42, 72), M.lensBody, 0, 0.31, 0, lens);
    const yRing = add(new THREE.TorusGeometry(0.95, 0.026, 12, 96), M.yellow, 0, 0.55, 0, lens);
    yRing.rotation.x = PI / 2;
    add(new THREE.CylinderGeometry(0.99, 0.99, 0.5, 128), [rubber(36), M.lensBody, M.lensBody], 0, 0.83, 0, lens);
    add(new THREE.CylinderGeometry(0.96, 0.94, 0.3, 72), M.plate, 0, 1.23, 0, lens);
    add(new THREE.CylinderGeometry(1.0, 0.97, 0.22, 72, 1, true), M.lensBody, 0, 1.49, 0, lens);
    const tr = add(new THREE.RingGeometry(0.74, 1.0, 128, 1), M.ring, 0, 1.602, 0, lens);
    tr.rotation.x = -PI / 2;
    add(new THREE.CylinderGeometry(0.74, 0.74, 0.35, 64, 1, true), M.black, 0, 1.43, 0, lens);
    const floor = add(new THREE.CircleGeometry(0.74, 48), M.black, 0, 1.39, 0, lens);
    floor.rotation.x = -PI / 2;
    const irisM = add(new THREE.RingGeometry(0.17, 0.74, 8, 1), M.iris, 0, 1.4, 0, lens);
    irisM.rotation.x = -PI / 2; irisM.rotation.z = PI / 8;
    [[0.55, 0.012, 1.46], [0.66, 0.016, 1.52]].forEach(([r, tb, y]) => {
      const t = add(new THREE.TorusGeometry(r, tb, 8, 64), M.plate, 0, y, 0, lens);
      t.rotation.x = PI / 2;
    });
    const GR = 1.1, gth = Math.asin(0.74 / GR);
    add(new THREE.SphereGeometry(GR, 64, 24, 0, PI * 2, 0, gth), M.glass, 0, 1.36 - GR * Math.cos(gth), 0, lens);

    // lens glass centre + opening (rig space)
    const GLASS = new THREE.Vector3(0.15, -0.06, 2.1);
    const OPEN_C = new THREE.Vector3(0.15, -0.06, 2.05);
    const OPEN_E = new THREE.Vector3(0.15 + 0.72, -0.06, 2.05);

    /* ---------- layout ---------- */
    let W = 0, H = 0, navH = 0, bw = 600, heroX = 0, heroY = 0, tY = 0;
    let d0 = 20, dT = 20, dMid = 8, zEnd = 4, shotTop = 1000, shotLen = 1000, S1 = 800, stacked = false;

    function layout() {
      const cw = cvs.clientWidth, ch = cvs.clientHeight;
      if (!cw || !ch) return;
      navH = nav ? nav.offsetHeight : 0;
      // canvas 100lvh hai, isliye mobile URL-bar se size nahi badalta
      if (cw !== W || ch !== H) {
        W = cw; H = ch;
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, W < 768 ? 1.5 : 2));
        renderer.setSize(W, H, false);
        camera.aspect = W / H;
        camera.updateProjectionMatrix();
      }
      const sy0 = window.scrollY;
      const br = box.getBoundingClientRect(), th = Math.tan((FOV * PI) / 360);
      heroX = br.left + br.width / 2;
      heroY = br.top + sy0 + br.height * 0.52;      // document coordinates
      bw = br.width;
      box.style.setProperty("--bw", bw + "px");

      // hero camera size
      const ppu0 = (br.width * 0.9) / 3.9;
      d0 = H / (2 * th) / ppu0;

      // neeche white section me size (screen se cut na ho)
      // mobile (text upar, camera neeche): camera poori width leta hai
      stacked = br.top >= copy.getBoundingClientRect().bottom - 1;
      const ppuC = Math.min(((stacked ? 0.95 : 0.84) * W) / 3.9, (0.8 * (H - navH)) / 3.3);
      const ppuT = Math.max(ppu0, Math.min(ppuC, ppu0 * (stacked ? 1.6 : 1.3)));
      dT = H / (2 * th) / ppuT;

      // neeche ki position: camera navbar ke neeche aur screen ke andar rahe
      const up = 1.95 * ppuT, dn = 1.35 * ppuT;
      const lo = navH + up + 12, hi = H - dn - 12;
      tY = lo > hi ? (lo + hi) / 2 : clamp(H * 0.55, lo, hi);

      shotTop = shotEl.getBoundingClientRect().top + sy0;
      shotLen = Math.max(shotEl.offsetHeight - H, 1);
      S1 = Math.max(shotTop - 0.15 * H, 1);          // camera yahan tak neeche aa chuka hota hai

      // zoom 1: poora lens navbar ke neeche fit (opening ~62%)
      const fit = Math.min(W, H - navH) / H;
      dMid = 2.05 + 0.74 / ((stacked ? 0.78 : 0.62) * th * fit);
      // zoom 2: opening poori screen cover
      zEnd = 2.05 + 0.55 / (th * Math.hypot(W / H, 1));
      buildTimeline();
    }

    /* ---------- GSAP timeline: scroll se scrub hoti hai (1 unit = 1px scroll) ---------- */
    const START = { sp: 0, move: 0, zoom: 0, open: 0, fill: 0, calm: 1, text: 0, hintIn: 0, hintOut: 0 };
    const st = { ...START };
    let tl = null, tlKey = "";
    function buildTimeline() {
      const key = [W, H, shotTop, shotLen, heroY, tY].map(Math.round).join();
      if (key === tlKey) return;
      tlKey = key;
      if (tl) { tl.scrollTrigger.kill(); tl.kill(); }
      Object.assign(st, START);

      const total = shotTop + shotLen, at = (p) => shotTop + p * shotLen;
      // mobile: camera text ke saath scroll hota hai, screen par rukne ke baad hi bada hota hai
      const from = stacked ? clamp(heroY - tY, 0, S1 - 1) : 0;
      tl = gsap.timeline({
        defaults: { ease: "sine.inOut" },
        scrollTrigger: { start: 0, end: total, scrub: matchMedia("(pointer: coarse)").matches ? 0.3 : 0.5 }
      });
      const seg = (vars, a, b, ease) => tl.to(st, { ...vars, duration: b - a, ...(ease ? { ease } : {}) }, a);
      seg({ sp: total }, 0, total, "none");
      seg({ move: 1 }, from, S1, "power2.inOut");                  // 1) hero -> neeche
      seg({ hintIn: 1 }, shotTop - 0.6 * H, shotTop - 0.3 * H);
      seg({ hintOut: 1 }, at(0), at(0.06));
      seg({ calm: 0 }, at(0), at(0.25));
      seg({ zoom: 1 }, at(0.02), at(0.46));                        // 2) lens tak zoom
      seg({ open: 1 }, at(0.38), at(0.58));                        // 3) lens khulna
      seg({ fill: 1 }, at(0.46), at(0.80));                        // 4) video poori screen
      seg({ text: 1 }, at(0.80), at(0.90));
      tl.progress(clamp(window.scrollY / total));                  // resize / reload par jump nahi
    }
    layout();
    let rt;
    const relayout = () => { clearTimeout(rt); rt = setTimeout(layout, 120); };
    addEventListener("resize", relayout);
    addEventListener("orientationchange", relayout);
    addEventListener("load", layout);
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(relayout);
      ro.observe(hero); ro.observe(shotEl);
    }

    /* ---------- pointer ---------- */
    let mxp = 0, myp = 0, hasMouse = false, cx = 0, cy = 0;
    addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      hasMouse = true; mxp = e.clientX; myp = e.clientY;
    }, { passive: true });

    /* ---------- state ---------- */
    let camX = 0, camY = 0, last = 0, primed = false;
    const V3 = new THREE.Vector3();
    const pr = (v) => { v.project(camera); return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H]; };

    function render(now) {
      const S = window.scrollY;
      // time-based smoothing: 60Hz, 120Hz aur slow phone sab par same feel
      const dt = Math.min(Math.max(now - last, 0), 100);
      last = now;
      const damp = (ms) => 1 - Math.exp(-dt / ms);
      const sp = st.sp;                                            // GSAP ka smooth scroll

      const e = st.move;
      const p = clamp((sp - shotTop) / shotLen);                   // shot progress
      const zB1 = st.zoom, open = st.open, zB2 = st.fill, calm = st.calm;

      // left text pehle fade ho jata hai, taaki camera text ke upar na aaye
      // (mobile par text fade nahi hota: poora padha ja sakta hai)
      const co = stacked ? 1 : 1 - clamp((sp - 0.08 * H) / (0.42 * H));
      copy.style.opacity = co.toFixed(3);
      copy.style.pointerEvents = co < 0.15 ? "none" : "";

      // camera ki screen position: pehle sirf niche, text hatne ke baad center ki taraf
      const hS = 0.45 * H;
      const eX = ease(clamp((sp - hS) / Math.max(S1 - hS, 1)));
      camX = heroX + (W / 2 - heroX) * eX;
      camY = heroY > tY ? Math.max(heroY - S, tY) : heroY + (tY - heroY) * e;

      // cursor (camera ke relative): right side + top hi dikhte hain
      let tcx, tcy;
      if (hasMouse) {
        tcx = clamp((mxp - camX) / (W * 0.5), -1, 1);
        tcy = clamp((myp - camY) / (H * 0.5), -1, 1);
      } else {
        tcx = Math.sin(now / 1800) * 0.3;
        tcy = Math.cos(now / 2300) * 0.3;
      }
      cx += (tcx - cx) * damp(200);
      cy += (tcy - cy) * damp(200);

      const ry = -0.18 + (cx < 0 ? cx * 0.7 : cx * 0.28);          // left side kam, right side zyada
      const rx = clamp(0.1 + cy * 0.25, 0, 0.35);                  // bottom kabhi nahi, top dikhta hai
      const turn = Math.sin(e * PI) * 0.42;                        // scroll ke saath camera ghumta hai
      rig.rotation.y = (ry - turn) * calm;
      rig.rotation.x = rx * calm;
      rig.position.y = Math.sin(now / 700) * 0.04 * calm;
      ringTex.rotation = p * 2.6;

      const dBase = d0 * Math.pow(dT / d0, e);
      const dist = dBase * Math.pow(dMid / dT, zB1) * Math.pow(zEnd / dMid, zB2);
      camera.position.set(0, 0, dist);
      camera.lookAt(0, 0, 0);
      camera.clearViewOffset();
      camera.updateMatrixWorld();
      rig.updateMatrixWorld(true);

      const [ox, oy] = pr(V3.set(0, 0, 0));
      const [gx, gy] = pr(rig.localToWorld(V3.copy(GLASS)));
      const ax = ox + (gx - ox) * zB1, ay = oy + (gy - oy) * zB1;
      const lx = camX + (W / 2 - camX) * zB1;
      const midY = (H + navH * (1 - zB2)) / 2;                     // navbar ke neeche ka center -> screen center
      const ly = camY + (midY - camY) * zB1;
      camera.setViewOffset(W, H, -(lx - ax), -(ly - ay), W, H);
      camera.updateMatrixWorld();
      rig.updateMatrixWorld(true);

      // lens opening (video yahin se khulta hai)
      const [ccx, ccy] = pr(rig.localToWorld(V3.copy(OPEN_C)));
      const [ex, ey] = pr(rig.localToWorld(V3.copy(OPEN_E)));
      const rOpen = Math.hypot(ex - ccx, ey - ccy);
      const far = Math.hypot(Math.max(ccx, W - ccx), Math.max(ccy, H - ccy));
      const rad = rOpen * open;
      const covered = open >= 0.999 && rOpen >= far;

      reveal.style.visibility = rad > 1 ? "visible" : "hidden";
      reveal.style.clipPath = covered
        ? "circle(" + (Math.hypot(W, H) * 1.1).toFixed(0) + "px at 50% 50%)"
        : "circle(" + rad.toFixed(1) + "px at " + ccx.toFixed(1) + "px " + ccy.toFixed(1) + "px)";
      reveal.style.setProperty("--t", st.text.toFixed(3));

      // video tabhi poora load hota hai jab user scroll shuru kare
      if (!primed && S > 0.1 * H) { primed = true; video.preload = "auto"; }
      if (p > 0.34) { if (video.paused) video.play().catch(() => {}); }
      else if (p < 0.28 && !video.paused) video.pause();

      // cards: camera ke ruk jaane ke baad bahar ki taraf nikal kar fade
      const stick = heroY > tY ? heroY - tY : 0.02 * H;
      const fly = clamp((sp - stick) / (0.32 * H)), fo = smooth(fly);
      const fade = 1 - smooth(clamp((fly - 0.3) / 0.7));
      if (disc) {
        disc.style.opacity = fade.toFixed(3);
        disc.style.transform = "scale(" + (1 - fo * 0.35).toFixed(3) + ")";
      }
      cards.forEach((el, i) => {
        const d = +el.dataset.depth || 1, rot = +el.dataset.rot || 0;
        const bob = Math.sin(now / 900 + i * 2.1) * 4;
        const [fx, fy] = FLY[i] || [0, 0];
        el.style.opacity = fade.toFixed(3);
        el.style.transform =
          "translate(" + (cx * 10 * d + fx * bw * fo).toFixed(1) + "px," + (cy * 8 * d + bob + fy * bw * fo).toFixed(1) + "px) rotate(" +
          (rot * (1 + fo * 1.5) + cx * 1.5 * d).toFixed(2) + "deg)";
      });

      // hint
      hint.style.setProperty("--h", (st.hintIn * (1 - st.hintOut)).toFixed(3));

      document.body.classList.toggle("sc-dark", p > 0.78);

      cvs.style.visibility = covered ? "hidden" : "visible";
      if (!covered) renderer.render(scene, camera);
    }

    /* ---------- baaki sections ka camera: har section me alag scene (GSAP MotionPath + CustomEase) ----------
       films = dolly + film strip | portfolio = drop + prints | why = exploded view
       production = viewfinder + beam | testimonials = orbit | faq = macro lens */
    const stopCam = new THREE.PerspectiveCamera(FOV, 1, 0.05, 60);
    const LAMP = new THREE.Vector3(-0.66, 0.74, 0.62);
    const DARK = "#171717", YEL = "#feb602";
    if (window.MotionPathPlugin) gsap.registerPlugin(window.MotionPathPlugin);
    let glide = "power3.inOut", drop = "bounce.out";
    if (window.CustomEase) {
      gsap.registerPlugin(window.CustomEase);
      glide = window.CustomEase.create("camGlide", "M0,0 C0.6,0 0.1,1 1,1");
      drop = window.CustomEase.create("camDrop", "M0,0 C0.3,0 0.42,0.9 0.5,1 0.58,0.88 0.68,0.88 0.75,1 0.82,0.965 0.88,0.965 1,1");
    }

    // exploded view ke parts (0 = juda hua, 1 = poora khula)
    const bodyParts = group.children.filter((m) => m !== lens).map((m) => {
      const { x, y, z } = m.position;
      const up = y >= 0.95 ? (x === 0 ? 0.28 : 0.62) : 0;
      return { m, y, z, up, out: !up && z > 0.55 ? 0.35 : 0 };
    });
    const lensParts = lens.children.map((m) => ({ m, y: m.position.y }));
    const lensZ = lens.position.z;
    let exNow = 0;
    function explode(k) {
      if (k === exNow) return;
      exNow = k;
      bodyParts.forEach((b) => { b.m.position.y = b.y + b.up * k; b.m.position.z = b.z + b.out * k; });
      lensParts.forEach((l) => { l.m.position.y = l.y * (1 + 0.75 * k); });
      lens.position.z = lensZ + 0.7 * k;
    }

    // page ki apni photos (jo load ho chuki hain) strip / prints me dikhti hain
    const pics = (sel) => [...document.querySelectorAll(sel)];
    const cover = (c, img, x, y, w, h) => {
      if (!img || !img.complete || !img.naturalWidth) { c.fillStyle = "#e9d8ac"; c.fillRect(x, y, w, h); return; }
      const k = Math.max(w / img.naturalWidth, h / img.naturalHeight), sw = w / k, sh = h / k;
      c.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) * 0.3, sw, sh, x, y, w, h);
    };
    const line = (c, color, width, alpha = 1) => { c.strokeStyle = color; c.lineWidth = width; c.globalAlpha = alpha; };

    const SCENES = {
      /* 1) camera ek curve par dolly karta hai, peeche film strip chalti hai */
      films: {
        init: { x: -1, y: 0.5, ry: -4.6, rz: -0.25, strip: 0 },
        build: (tl, a) => tl
          .to(a, { motionPath: window.MotionPathPlugin
            ? { path: [{ x: -1, y: 0.5 }, { x: -0.45, y: -0.35 }, { x: 0.28, y: 0.3 }, { x: 0, y: 0 }], curviness: 1.4 } : undefined,
            ...(window.MotionPathPlugin ? {} : { x: 0, y: 0 }), duration: 0.5, ease: "power2.out" }, 0.02)
          .to(a, { ry: -0.35, rz: 0, duration: 0.52, ease: "power2.out" }, 0.02)
          .to(a, { ry: 0.45, duration: 0.42, ease: "sine.inOut" }, 0.56),
        back(c, w, h, a, p, s) {
          const sh = h * 0.56, fw = sh * 0.62, step = fw + 8, n = Math.ceil(w / step) + 4;
          const off = (p * step * 4.5) % step, first = Math.floor(p * 4.5);
          c.translate(w / 2, h / 2); c.rotate(-0.07);
          c.fillStyle = DARK; c.fillRect(-w, -sh / 2, w * 2, sh);
          for (let i = 0; i < n; i++) {
            const x = -w / 2 - step * 2 + i * step + off;
            cover(c, s.imgs[(((i - first) % s.imgs.length) + s.imgs.length) % s.imgs.length], x, -sh / 2 + 15, fw, sh - 30);
          }
          c.fillStyle = "#fff6dd";
          for (let x = -w - 20 + ((p * step * 4.5) % 16); x < w; x += 16) { c.fillRect(x, -sh / 2 + 4, 8, 7); c.fillRect(x, sh / 2 - 11, 8, 7); }
        }
      },

      /* 2) camera upar se girta hai, flash, aur prints bahar nikalte hain */
      portfolio: {
        init: { y: 5, ry: 0.9, rz: 0.35, fan: 0 },
        build: (tl, a) => tl
          .to(a, { y: 0, duration: 0.36, ease: drop }, 0.06)
          .to(a, { ry: -0.12, rz: 0, duration: 0.34, ease: "power2.out" }, 0.08)
          .to(a, { flash: 1, duration: 0.04 }, 0.42)
          .to(a, { flash: 0, duration: 0.12 }, 0.46)
          .to(a, { fan: 1, duration: 0.26, ease: "back.out(1.5)" }, 0.44)
          .to(a, { ry: 0.3, duration: 0.3, ease: "sine.inOut" }, 0.68),
        back(c, w, h, a, p, s) {
          if (a.fan <= 0) return;
          const pw = h * 0.36, ph = pw * 1.22, reach = Math.min(w * 0.36, h * 1.25);
          [[-1, 0.02, -0.2], [1, 0.02, 0.2], [-0.56, -0.05, -0.09], [0.56, -0.05, 0.09]].forEach(([dx, dy, r], i) => {
            c.save();
            c.translate(w / 2 + dx * reach * a.fan, h * (0.5 + dy + (1 - a.fan) * 0.1));
            c.rotate(r * a.fan); c.scale(0.5 + 0.5 * a.fan, 0.5 + 0.5 * a.fan);
            c.shadowColor = "rgba(0,0,0,.22)"; c.shadowBlur = 14; c.shadowOffsetY = 5;
            c.fillStyle = "#fff"; c.fillRect(-pw / 2, -ph / 2, pw, ph);
            c.shadowColor = "transparent";
            cover(c, s.imgs[i % s.imgs.length], -pw / 2 + 5, -ph / 2 + 5, pw - 10, ph - 24);
            c.restore();
          });
        }
      },

      /* 3) camera ke parts khulte hain aur wapas jud jaate hain */
      "why-choose-us": {
        init: { ry: -0.2, s: 0.55, ex: 0, x: 0 },
        build: (tl, a) => tl
          .to(a, { s: 0.92, ry: 0.95, duration: 0.24, ease: "power2.out" }, 0.04)
          .to(a, { ex: 1, ux: -0.95, duration: 0.24, ease: glide }, 0.2)
          .to(a, { ry: 0.7, duration: 0.2, ease: "none" }, 0.42)
          .to(a, { ex: 0, ux: 0, duration: 0.18, ease: "back.in(1.3)" }, 0.6)
          .to(a, { ring: 1, duration: 0.2, ease: "power2.out" }, 0.77)
          .to(a, { ry: -0.25, s: 1, duration: 0.2, ease: "power2.out" }, 0.76),
        back(c, w, h, a, p) {
          const cx = w / 2, cy = h / 2, R = h * 0.46;
          line(c, DARK, 1, 0.22);
          c.setLineDash([3, 6]);
          c.beginPath(); c.moveTo(cx - Math.min(w * 0.46, h * 1.5), cy); c.lineTo(cx + Math.min(w * 0.46, h * 1.5), cy);
          c.moveTo(cx, 4); c.lineTo(cx, h - 4); c.stroke();
          c.setLineDash([]);
          line(c, YEL, 2.5, 1);
          c.beginPath(); c.arc(cx, cy, R, -PI / 2, -PI / 2 + PI * 2 * clamp(p / 0.7)); c.stroke();
          if (a.ring > 0 && a.ring < 1) { line(c, YEL, 5, 1 - a.ring); c.beginPath(); c.arc(cx, cy, R * (0.8 + 0.8 * a.ring), 0, PI * 2); c.stroke(); }
        }
      },

      /* 4) viewfinder ke andar camera pan karta hai, lens se roshni */
      "production-house": {
        init: { ry: 1.25, s: 0.7, hud: 0, beam: 0 },
        build: (tl, a) => tl
          .to(a, { hud: 1, duration: 0.24, ease: glide }, 0.06)
          .to(a, { s: 0.95, duration: 0.3, ease: "power2.out" }, 0.06)
          .to(a, { beam: 1, duration: 0.14, ease: "power2.out" }, 0.22)
          .to(a, { ry: -0.95, duration: 0.5, ease: "sine.inOut" }, 0.2)
          .to(a, { beam: 0, duration: 0.12 }, 0.7)
          .to(a, { ry: 0, duration: 0.24, ease: "power2.inOut" }, 0.72),
        front(c, w, h, a, p, s, at) {
          if (a.beam > 0.01) {
            const [lx, ly] = at(OPEN_C), dir = Math.sin(a.ry), len = h * 1.5;
            c.globalCompositeOperation = "lighter";
            c.globalAlpha = a.beam * clamp((Math.abs(dir) - 0.3) * 2.6);
            const ex = lx + Math.sign(dir) * len, g = c.createLinearGradient(lx, 0, ex, 0);
            g.addColorStop(0, "rgba(255,214,110,.75)"); g.addColorStop(1, "rgba(255,190,40,0)");
            c.fillStyle = g;
            c.beginPath(); c.moveTo(lx, ly - h * 0.1); c.lineTo(ex, ly - h * 0.5); c.lineTo(ex, ly + h * 0.5); c.lineTo(lx, ly + h * 0.1); c.fill();
            c.globalCompositeOperation = "source-over";
          }
          const hw = Math.min(w * 0.44, h * 1.15) * (1.25 - 0.25 * a.hud), hh = h * 0.46, L = h * 0.13, cx = w / 2, cy = h / 2;
          line(c, "#fff", 2.5, a.hud);
          [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => {
            c.beginPath(); c.moveTo(cx + sx * hw, cy + sy * (hh - L)); c.lineTo(cx + sx * hw, cy + sy * hh); c.lineTo(cx + sx * (hw - L), cy + sy * hh); c.stroke();
          });
          c.font = '600 12px "Poppins",sans-serif'; c.textBaseline = "middle";
          c.fillStyle = "#ff4d4d"; c.beginPath(); c.arc(cx - hw + 16, cy - hh + 16, 5, 0, PI * 2); c.fill();
          c.fillStyle = "#fff"; c.textAlign = "left"; c.fillText("REC", cx - hw + 27, cy - hh + 17);
          const f = Math.round(p * 240), z = (v) => String(v).padStart(2, "0");
          c.textAlign = "right"; c.fillText("00:" + z(Math.floor(f / 24)) + ":" + z(f % 24), cx + hw - 12, cy + hh - 16);
        }
      },

      /* 5) dil camera ke chaaron taraf ghoomte hain, camera poora 360 */
      testimonials: {
        init: { ry: -3.6, s: 0.4, orbit: -2.4, spread: 0 },
        build: (tl, a) => tl
          .to(a, { s: 0.88, spread: 1, duration: 0.34, ease: "back.out(1.4)" }, 0.05)
          .to(a, { ry: -0.2, duration: 0.5, ease: "power2.out" }, 0.05)
          .to(a, { orbit: 3.2, duration: 0.95, ease: "none" }, 0.05)
          .to(a, { ry: 0.35, duration: 0.34, ease: "sine.inOut" }, 0.6),
        hearts(c, w, h, a, front) {
          const rx = Math.min(w * 0.38, h * 0.95) * a.spread, ry = h * 0.2 * a.spread;
          if (!front) {
            line(c, YEL, 1.5, 0.7 * a.spread); c.save(); c.translate(w / 2, h / 2); c.rotate(-0.16);
            c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, PI * 2); c.stroke(); c.restore();
          }
          for (let i = 0; i < 5; i++) {
            const t = a.orbit + (i * PI * 2) / 5, d = Math.sin(t);
            if (d > 0 !== front) continue;
            const k = h * 0.0052 * (0.75 + 0.4 * d) * a.spread;
            c.save(); c.translate(w / 2, h / 2); c.rotate(-0.16); c.translate(Math.cos(t) * rx, d * ry); c.rotate(0.16); c.scale(k, k);
            c.globalAlpha = 1; c.fillStyle = d > 0 ? YEL : "#e5a200";
            c.beginPath(); c.moveTo(0, 9); c.bezierCurveTo(-16, -2, -9, -14, 0, -6); c.bezierCurveTo(9, -14, 16, -2, 0, 9); c.fill();
            c.restore();
          }
        },
        back(c, w, h, a) { this.hearts(c, w, h, a, false); },
        front(c, w, h, a) { this.hearts(c, w, h, a, true); }
      },

      /* 6) macro: lens bahut paas se, phir camera door jaata hai aur "haan" me sir hilata hai */
      faq: {
        init: { s: 3, ry: 0, rx: 0, ring: 0, loupe: 0.3 },
        build: (tl, a) => tl
          .to(a, { loupe: 1, duration: 0.26, ease: "power2.out" }, 0.03)
          .to(a, { ring: 1, duration: 0.6, ease: glide }, 0.05)
          .to(a, { s: 0.9, duration: 0.42, ease: glide }, 0.16)
          .to(a, { rx: 0.27, duration: 0.07, repeat: 3, yoyo: true, ease: "sine.inOut" }, 0.58)
          .to(a, { ry: -0.35, duration: 0.14, ease: "power2.out" }, 0.86),
        back(c, w, h, a) {
          const R = h * 0.47 * a.loupe;
          c.fillStyle = "#fff1cc"; c.beginPath(); c.arc(w / 2, h / 2, R, 0, PI * 2); c.fill();
          c.beginPath(); c.arc(w / 2, h / 2, R, 0, PI * 2); c.clip();     // camera isi gol lens ke andar dikhta hai
        },
        front(c, w, h, a) {
          const R = h * 0.47 * a.loupe;
          line(c, YEL, 4); c.beginPath(); c.arc(w / 2, h / 2, R, 0, PI * 2); c.stroke();
          c.translate(w / 2, h / 2); c.rotate(a.ring * 2.4);
          for (let i = 0; i < 48; i++) {
            const on = i / 48 <= a.ring, big = i % 4 === 0;
            line(c, on ? YEL : DARK, big ? 2.5 : 1.5, on ? 1 : 0.18);
            c.beginPath(); c.moveTo(0, -R + 5); c.lineTo(0, -R + (big ? 14 : 10)); c.stroke();
            c.rotate((PI * 2) / 48);
          }
        }
      }
    };

    stops.forEach((s) => {
      s.scene = SCENES[s.id];
      s.st = { x: 0, y: 0, ux: 0, rx: 0.1, ry: 0, rz: 0, s: 1, ex: 0, ring: 0, flash: 0, ...s.scene.init };
      s.imgs = pics(s.id === "films" ? "#films .film-poster img" : "#portfolio .pg-item img");
      if (s.id === "films") s.imgs = s.imgs.slice(0, 3);
      if (s.id === "portfolio") s.imgs = [...new Map(s.imgs.map((im) => [im.src, im])).values()];
      s.tl = gsap.timeline({ paused: true });
      s.scene.build(s.tl, s.st);
      s.tl.set({}, {}, 1);                                         // timeline ki lambai hamesha 1
    });

    let stopLast = 0;
    function renderStops(now) {
      const k = 1 - Math.exp(-Math.min(Math.max(now - stopLast, 0), 100) / 110);
      stopLast = now;
      const vh = innerHeight;
      for (const s of stops) {
        const r = s.el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh || !r.width) { s.p = -1; continue; }

        const target = clamp((vh - r.top) / (vh - navH + r.height));
        const w = r.width, h = r.height, pr0 = renderer.getPixelRatio();
        const resized = w !== s.w || h !== s.h;
        const next = s.p < 0 ? target : s.p + (target - s.p) * k;
        if (!resized && Math.abs(next - s.p) < 0.0004) continue;   // scroll ruka = koi render nahi (battery bachti hai)
        s.p = next;
        if (resized) { s.w = w; s.h = h; s.el.width = Math.round(w * pr0); s.el.height = Math.round(h * pr0); }
        s.tl.progress(s.p);

        const a = s.st, ppu = h * 0.215 * a.s, half = w / 2 + 2.6 * ppu;
        explode(a.ex);
        rig.position.set((a.x * half) / ppu + a.ux, a.y - 0.2, 0);
        // macro me lens ka center hi beech me rahe
        if (a.s > 1) { const m = Math.min(1, (a.s - 1) / 0.6); rig.position.x -= 0.15 * m; rig.position.y += 0.26 * m; }
        rig.rotation.set(a.rx, a.ry, a.rz);
        ringTex.rotation = s.p * 4;
        M.flash.emissiveIntensity = 0.4 + a.flash * 3;
        rig.updateMatrixWorld(true);
        stopCam.aspect = w / h;
        stopCam.position.z = h / (2 * Math.tan((FOV * PI) / 360)) / ppu + (a.s > 1 ? 1.2 : 0);
        stopCam.updateProjectionMatrix();
        stopCam.updateMatrixWorld();

        // hero wale renderer ke kone me render, phir section ke canvas me copy
        renderer.setScissorTest(true);
        renderer.setViewport(0, 0, w, h);
        renderer.setScissor(0, 0, w, h);
        renderer.render(scene, stopCam);

        const c = s.ctx, cw = s.el.width, ch = s.el.height;
        const at = (v) => { V3.copy(v); rig.localToWorld(V3).project(stopCam); return [(V3.x * 0.5 + 0.5) * w, (-V3.y * 0.5 + 0.5) * h]; };
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.clearRect(0, 0, cw, ch);
        c.save();                                                  // clip (faq) camera tak hi rahe
        const css = () => { c.setTransform(cw / w, 0, 0, ch / h, 0, 0); c.globalAlpha = 1; };
        css();
        if (s.scene.back) s.scene.back(c, w, h, a, s.p, s);
        c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
        c.drawImage(cvs, 0, cvs.height - ch, cw, ch, 0, 0, cw, ch);
        c.restore();
        c.save(); css();
        if (s.scene.front) s.scene.front(c, w, h, a, s.p, s, at);
        c.restore();
        if (a.flash > 0.01) {
          c.save(); css();
          const [fx, fy] = at(LAMP), fr = h * 0.42, g = c.createRadialGradient(fx, fy, 0, fx, fy, fr);
          g.addColorStop(0, "rgba(255,255,255," + (0.95 * a.flash).toFixed(3) + ")");
          g.addColorStop(0.25, "rgba(255,244,205," + (0.6 * a.flash).toFixed(3) + ")");
          g.addColorStop(1, "rgba(255,235,170,0)");
          c.fillStyle = g; c.fillRect(fx - fr, fy - fr, fr * 2, fr * 2);
          c.restore();
        }

        // hero ke liye sab wapas
        explode(0);
        renderer.setScissorTest(false);
        renderer.setViewport(0, 0, W, H);
        rig.position.set(0, 0, 0);
        rig.rotation.set(0, 0, 0);
        M.flash.emissiveIntensity = 0.4;
      }
    }

    (function frame(now) {
      requestAnimationFrame(frame);
      try {
        renderStops(now);
        const r = wrap.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) {
          cvs.style.visibility = "hidden";
          document.body.classList.remove("sc-dark");
          if (!video.paused) video.pause();
          return;
        }
        render(now);
      } catch (err) { console.error("render error:", err); }
    })(performance.now());

    console.log("Camera hero ready ✔");
  }

  const fonts = document.fonts && document.fonts.ready
    ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))])
    : Promise.resolve();
  fonts.then(() => start().catch((e) => { console.error("init error:", e); wrap.classList.add("is-static"); }));
})();

/* ============ HOME SECTION ANIMATIONS ============
   har section ka alag camera/film wala animation, screen par aate hi ek baar chalta hai
   paragraph text kabhi chhupta ya hilta nahi, taaki aaram se padha ja sake
*/
(() => {
  const gsap = window.gsap;
  if (!document.getElementById("scHero") || !gsap || !("IntersectionObserver" in window)) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];

  // el screen par aaye to play ek baar (scroll position save nahi hoti, isliye layout badalne par bhi sahi chalta hai)
  const onView = (el, play, bottom = 18) => {
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((en) => en.isIntersecting)) return;
      io.disconnect();
      play();
    }, { rootMargin: "0px 0px -" + bottom + "% 0px" });
    io.observe(el);
  };
  // animation ke baad inline styles hata do: hover / slider pehle jaise chalte hain
  const prep = (els) => els.forEach((el) => el.classList.add("fx-run"));
  const done = (els, props) => () => {
    gsap.set(els, { clearProps: props });
    requestAnimationFrame(() => els.forEach((el) => el.classList.remove("fx-run")));
  };

  /* headings: yellow line draw */
  $$("section:not(#scHero) .highlight").forEach((el) => {
    el.classList.add("fx-draw");
    onView(el, () => el.classList.add("is-in"), 12);
  });

  /* 1) About: autofocus (blur -> focus frame lock -> sharp) */
  const about = $("#about .about-img"), aboutImg = about && $("img", about);
  if (aboutImg) {
    about.classList.add("fx-focus");
    const frame = document.createElement("span");
    frame.className = "fx-focus__box";
    frame.setAttribute("aria-hidden", "true");
    frame.innerHTML = "<i></i><i></i><i></i><i></i>";
    about.append(frame);
    gsap.set(aboutImg, { filter: "blur(9px)", scale: 1.1 });
    gsap.set(frame, { autoAlpha: 0, scale: 1.3 });
    onView(about, () => {
      gsap.timeline({ onComplete: () => { frame.remove(); gsap.set(aboutImg, { clearProps: "filter,transform" }); } })
        .to(frame, { autoAlpha: 1, duration: 0.25 })
        .to(frame, { scale: 0.82, duration: 0.5, ease: "power2.inOut" })
        .to(frame, { scale: 1, duration: 0.35, ease: "power2.out" })
        .to(aboutImg, { filter: "blur(0px)", scale: 1, duration: 0.8, ease: "power2.out" }, 0.45)
        .to(frame, { color: "#feb602", duration: 0.01 })
        .to(frame, { autoAlpha: 0.25, duration: 0.09, repeat: 3, yoyo: true })
        .to(frame, { autoAlpha: 0, duration: 0.35 }, "+=0.45");
    }, 28);
  }

  /* 2) Films: cinema screen (kaali patti beech se khulti hai) */
  const slider = $("#filmSlider");
  if (slider) {
    const posters = $$(".film-poster", slider), imgs = posters.map((p) => $("img", p)).filter(Boolean);
    const labels = $$(".film-label", slider);
    prep(imgs);
    gsap.set(posters, { clipPath: "inset(47% 0% 47% 0% round 6px)" });
    gsap.set(imgs, { scale: 1.3 });
    gsap.set(labels, { autoAlpha: 0 });
    onView(slider, () => {
      gsap.timeline()
        .to(posters, { clipPath: "inset(0% 0% 0% 0% round 6px)", duration: 1.1, ease: "power3.inOut", stagger: 0.14, onComplete: done(posters, "clipPath") })
        .to(imgs, { scale: 1, duration: 1.5, ease: "power2.out", stagger: 0.14, onComplete: done(imgs, "transform") }, 0.1)
        .to(labels, { autoAlpha: 1, duration: 0.5, stagger: 0.14, clearProps: "opacity,visibility" }, 0.8);
    }, 25);
  }

  /* 3) Portfolio: polaroid (khaali print girta hai, phir photo develop hoti hai) */
  $$("#portfolio .pg-item").forEach((item, i) => {
    const img = $("img", item);
    if (!img) return;
    prep([img]);
    gsap.set(item, { y: 46, rotation: i % 2 ? 5 : -5, scale: 0.92 });
    gsap.set(img, { opacity: 0 });
    onView(item, () => {
      gsap.to(item, { y: 0, rotation: 0, scale: 1, duration: 0.8, ease: "back.out(1.5)", clearProps: "transform" });
      gsap.to(img, { opacity: 1, duration: 1.3, delay: 0.3, ease: "power1.inOut", onComplete: done([img], "opacity") });
    }, 6);
  });

  /* 4) Why: photo stack fan ki tarah khulta hai + icons shutter ki tarah ghoomte hain */
  const photos = $("#wcuPhotos");
  if (photos) {
    photos.classList.add("fx-stack");
    onView(photos, () => photos.classList.remove("fx-stack"), 38);
  }
  $$("#why-choose-us .wcu-item").forEach((item) => {
    const icon = $(".wcu-icon", item);
    if (!icon) return;
    prep([icon]);
    gsap.set(icon, { scale: 0, rotation: -200, borderRadius: "50%" });
    onView(item, () => gsap.to(icon, { scale: 1, rotation: 0, borderRadius: "14px", duration: 0.9, ease: "back.out(1.7)", onComplete: done([icon], "transform,borderRadius") }), 10);
  });

  /* 5) Production: clapperboard "action!" + chips */
  const frame = $("#production-house .ph-frame");
  if (frame) {
    const clap = document.createElement("div");
    clap.className = "fx-clap";
    clap.setAttribute("aria-hidden", "true");
    clap.innerHTML = '<div class="fx-clap__arm"></div><div class="fx-clap__bar"></div><div class="fx-clap__txt">SAY CHEESE<small>SCENE 01 · TAKE 01</small></div>';
    frame.append(clap);
    const arm = clap.firstElementChild;
    gsap.set(arm, { rotation: -13 });
    onView(frame, () => {
      gsap.timeline({ onComplete: () => clap.remove() })
        .to(arm, { rotation: -20, duration: 0.35, ease: "power2.out" }, 0.25)
        .to(arm, { rotation: 0, duration: 0.13, ease: "power4.in" })
        .to(clap, { y: 5, duration: 0.05, repeat: 3, yoyo: true })
        .to(clap, { yPercent: -101, duration: 0.75, ease: "power3.inOut" }, "+=0.35");
    }, 38);
  }
  const chipBox = $("#production-house .ph-chips");
  if (chipBox) {
    const chips = $$("li", chipBox);
    gsap.set(chips, { scale: 0.4, autoAlpha: 0 });
    onView(chipBox, () => gsap.to(chips, { scale: 1, autoAlpha: 1, duration: 0.55, ease: "back.out(2)", stagger: 0.08, clearProps: "transform,opacity,visibility" }), 8);
  }

  /* 6) Testimonials: photo seedhi hoti hai, dil ek-ek karke bharte hain, quote shabd-shabd ubharta hai */
  const stage = $("#tmSlider");
  if (stage) {
    // slider baad me slides ki copy (clone) banata hai, isliye play ke waqt dobara dhoondhte hain
    const pics = () => $$(".tm-photo", stage), hearts = () => $$(".tm-slide", stage).map((s) => $$(".tm-hearts i", s));
    const words = () => $$(".tm-slide", stage).map((s) => $$(".fx-w", s)).filter((w) => w.length);
    const quote = $(".tm-quote p", stage);
    if (quote && !quote.children.length) {
      const list = quote.textContent.trim().split(/\s+/);
      quote.textContent = "";
      list.forEach((w, i) => {
        const el = document.createElement("span");
        el.className = "fx-w";
        el.textContent = w;
        quote.append(el, i < list.length - 1 ? " " : "");
      });
    }
    gsap.set(pics(), { rotation: 7, scale: 0.86 });
    gsap.set(hearts().flat(), { scale: 0, display: "inline-block" });
    gsap.set(words().flat(), { opacity: 0.3 });
    onView(stage, () => gsap.to(pics(), { rotation: 0, scale: 1, duration: 1.1, ease: "elastic.out(1,0.65)", clearProps: "transform" }), 25);
    onView(quote || stage, () => {
      hearts().forEach((h) => gsap.to(h, { scale: 1, duration: 0.6, ease: "back.out(3.5)", stagger: 0.1, clearProps: "transform,display" }));
      words().forEach((w) => gsap.to(w, { opacity: 1, duration: 0.35, stagger: 0.035, clearProps: "opacity" }));
    }, 12);
  }

  /* 7) Book a Memory: lens ka iris khulta hai */
  const cta = $("#book-a-memory");
  if (cta) {
    const badge = $(".cta-badge", cta);
    gsap.set(cta, { clipPath: "circle(16% at 50% 50%)" });
    onView(cta, () => {
      gsap.to(cta, { clipPath: "circle(76% at 50% 50%)", duration: 1.3, ease: "power2.inOut", clearProps: "clipPath" });
      if (badge) gsap.fromTo(badge, { rotation: -180 }, { rotation: 0, duration: 1.2, delay: 0.4, ease: "back.out(1.6)", clearProps: "rotate,transform" });
    }, 38);
  }

  /* 8) FAQ: album ke panno ki tarah palat kar khulte hain */
  $$("#faq .faq-item").forEach((item, i) => {
    prep([item]);
    gsap.set(item, { rotationX: -75, autoAlpha: 0, transformPerspective: 900, transformOrigin: "50% 0%" });
    onView(item.parentElement, () => gsap.to(item, {
      rotationX: 0, autoAlpha: 1, duration: 0.8, delay: (i % 3) * 0.13, ease: "back.out(1.3)",
      onComplete: done([item], "transform,opacity,visibility,transformOrigin")
    }), 10);
  });
})();
