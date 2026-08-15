/* ===========================================================
   YASSINE Watch Est — "Time in Motion"
   Cinematic scroll system, built on GSAP + ScrollTrigger.
   =========================================================== */
(function () {
  "use strict";

  gsap.registerPlugin(ScrollTrigger);

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isMobile = window.matchMedia("(max-width: 780px)").matches;

  document.getElementById("year").textContent = new Date().getFullYear();

  /* -----------------------------------------------------------
     0. Lightweight inertial smooth-scroll
     Keeps native scrollbar & accessibility, adds a touch of glide.
     Skipped entirely under reduced-motion.
  ----------------------------------------------------------- */
  (function smoothScroll() {
    if (reduceMotion || isMobile) return;
    var current = window.scrollY;
    var target = window.scrollY;
    var ease = 0.09;
    var raf = null;

    function onScroll() { target = window.scrollY; }
    window.addEventListener("scroll", onScroll, { passive: true });

    // We don't hijack scroll physics (keeps trackpads/wheel natural);
    // instead we just keep ScrollTrigger in sync every frame.
    function tick() {
      ScrollTrigger.update();
      raf = requestAnimationFrame(tick);
    }
    tick();
  })();

  /* -----------------------------------------------------------
     1. PRELOADER — hands rotate, accelerate, align, reveal
  ----------------------------------------------------------- */
  function runPreloader(done) {
    var pre = document.getElementById("preloader");
    var hour = pre.querySelector(".pl-hand-hour");
    var min = pre.querySelector(".pl-hand-min");
    var wordmark = pre.querySelector(".pl-wordmark");

    document.body.style.overflow = "hidden";

    if (reduceMotion) {
      gsap.set([hour, min], { rotate: 0 });
      gsap.to(pre, {
        opacity: 0, duration: 0.5, delay: 0.3,
        onComplete: function () {
          pre.style.display = "none";
          document.body.style.overflow = "";
          done();
        }
      });
      return;
    }

    var tl = gsap.timeline({
      onComplete: function () {
        document.body.style.overflow = "";
        done();
      }
    });

    gsap.set(hour, { rotate: 40 });
    gsap.set(min, { rotate: -110 });

    // ticking, mechanical stepping — small back-and-forth judder
    tl.to(hour, { rotate: "+=18", duration: 0.35, ease: "steps(4)" }, 0)
      .to(min, { rotate: "+=26", duration: 0.35, ease: "steps(5)" }, 0)
      // accelerate into a fast spin
      .to(hour, { rotate: "+=300", duration: 0.9, ease: "power2.in" }, 0.4)
      .to(min, { rotate: "+=460", duration: 0.9, ease: "power2.in" }, 0.4)
      // align precisely to vertical (12 o'clock) like the logo mark
      .to(hour, { rotate: 720 + 20, duration: 0.7, ease: "power3.out" }, 1.25)
      .to(min, { rotate: 1080 - 15, duration: 0.7, ease: "power3.out" }, 1.25)
      .to(wordmark, { opacity: 1, duration: 0.6, ease: "power1.out" }, 1.85)
      .to(pre, { opacity: 0, duration: 0.7, ease: "power1.inOut" }, 2.7)
      .set(pre, { display: "none" });
  }

  /* -----------------------------------------------------------
     2. HERO reveal + fixed chrome fade-in
  ----------------------------------------------------------- */
  function revealHero() {
    var tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.to(".hero-logo", { opacity: 1, duration: 1.1 }, 0)
      .to(".hero-loc", { opacity: 1, duration: 0.9 }, 0.35)
      .to(".scroll-cue", { opacity: 1, duration: 0.9 }, 0.6)
      .to("#chrome", { opacity: 1, duration: 0.8 }, 0.3)
      .to(".brand-lockup", { opacity: 1, duration: 0.8 }, 0.5);

    // hero fades / scales away as the visitor begins scrolling into section 01
    gsap.timeline({
      scrollTrigger: {
        trigger: "#hero",
        start: "top top",
        end: "bottom top",
        scrub: true
      }
    })
      .to(".hero-logo", { opacity: 0, scale: 1.15, ease: "none" }, 0)
      .to(".hero-loc, .scroll-cue", { opacity: 0, ease: "none" }, 0);
  }

  /* -----------------------------------------------------------
     3. Persistent time-mark — reads total scroll progress
  ----------------------------------------------------------- */
  function persistentDial() {
    var hour = document.querySelector(".tm-hand-hour");
    var min = document.querySelector(".tm-hand-min");
    var fill = document.querySelector(".progress-fill");

    ScrollTrigger.create({
      trigger: document.documentElement,
      start: "top top",
      end: "bottom bottom",
      onUpdate: function (self) {
        var p = self.progress;
        gsap.set(hour, { rotate: p * 360 * 2 });
        gsap.set(min, { rotate: p * 360 * 6 });
        gsap.set(fill, { width: (p * 100) + "%" });
      }
    });
  }

  /* -----------------------------------------------------------
     4. SECTION 01 — TIME, DEFINED
  ----------------------------------------------------------- */
  function sectionDefined() {
    var hour = document.querySelector(".def-hand-hour");
    var min = document.querySelector(".def-hand-min");

    gsap.set(".defined-watch", { scale: 0.4, opacity: 0 });
    gsap.set(".defined-type h2 span", { yPercent: 115 });

    var tl = gsap.timeline({
      scrollTrigger: {
        trigger: "#defined",
        start: "top bottom",
        end: "top top",
        scrub: true
      }
    });
    tl.to(".defined-watch", { scale: 1, opacity: 1, ease: "none" }, 0)
      .to(".defined-type h2 span", { yPercent: 0, ease: "none", stagger: 0.08 }, 0)
      .to([hour, min], { rotate: 45, ease: "none" }, 0);

    // gentle continuous drift once settled, ties hands to ongoing scroll
    gsap.timeline({
      scrollTrigger: {
        trigger: "#defined",
        start: "top top",
        end: "bottom top",
        scrub: true
      }
    }).to(hour, { rotate: "+=140", ease: "none" }, 0)
      .to(min, { rotate: "+=260", ease: "none" }, 0)
      .to(".defined-watch", { scale: 1.5, opacity: 0, ease: "none" }, 0.4)
      .to(".defined-type", { opacity: 0, ease: "none" }, 0.55);
  }

  /* -----------------------------------------------------------
     5. SECTION 02 — EXPLODED WATCH
  ----------------------------------------------------------- */
  function sectionExploded() {
    var order = ["bracelet", "caseback", "movement", "case", "dial", "hands", "crystal"];
    var offsets = { bracelet: -230, caseback: -150, movement: -80, case: -20, dial: 30, hands: 90, crystal: 150 };

    order.forEach(function (name) {
      var el = document.querySelector('.layer[data-layer="' + name + '"]');
      gsap.set(el, { y: 0, opacity: name === "case" || name === "dial" ? 1 : 0.85, scale: 1 });
    });

    var tl = gsap.timeline({
      scrollTrigger: {
        trigger: "#exploded",
        start: "top top",
        end: "bottom bottom",
        scrub: 0.6,
        pin: ".exploded-stage"
      }
    });

    tl.to(".exploded-heading", { opacity: 0, y: -30, duration: 1 }, 0.5);

    order.forEach(function (name, i) {
      var el = document.querySelector('.layer[data-layer="' + name + '"]');
      var label = document.querySelector('.exploded-label[data-for="' + name + '"]');
      var t = 0.6 + i * 0.35;
      tl.to(el, { y: offsets[name], duration: 1.4, ease: "none" }, t)
        .to(el, { opacity: 1, duration: 0.6, ease: "none" }, t);
      if (label) {
        var angle = (i / order.length) * Math.PI * 2 - Math.PI / 2;
        var radius = isMobile ? 150 : 250;
        gsap.set(label, {
          left: "calc(50% + " + Math.cos(angle) * radius + "px)",
          top: "calc(50% + " + Math.sin(angle) * radius + "px)",
          xPercent: -50, yPercent: -50
        });
        tl.to(label, { opacity: 1, duration: 0.5 }, t + 0.3)
          .to(label, { opacity: 0.35, duration: 0.5 }, t + 1.1);
      }
    });

    // recombine at the very end
    tl.to(order.map(function (n) { return '.layer[data-layer="' + n + '"]'; }).join(","),
      { y: 0, duration: 1.4, ease: "power2.inOut" }, "+=0.2");
  }

  /* -----------------------------------------------------------
     6. SECTION 03 — MOVEMENT
  ----------------------------------------------------------- */
  function sectionMovement() {
    if (!reduceMotion) {
      gsap.to(".mv-gear-a", { rotate: 360, duration: 14, repeat: -1, ease: "none" });
      gsap.to(".mv-gear-b", { rotate: -360, duration: 9, repeat: -1, ease: "none" });
      gsap.to(".mv-gear-c", { rotate: 360, duration: 6, repeat: -1, ease: "none" });
    }

    gsap.set(".movement-copy h3", { opacity: 0, y: 40 });
    gsap.set(".movement-quote", { opacity: 0, y: 16 });
    gsap.set(".movement-visual", { opacity: 0, scale: 0.85 });

    var tl = gsap.timeline({
      scrollTrigger: {
        trigger: "#movement",
        start: "top top",
        end: "bottom bottom",
        scrub: 0.6,
        pin: ".movement-stage"
      }
    });
    tl.to(".movement-visual", { opacity: 1, scale: 1, duration: 1, ease: "none" }, 0)
      .to(".movement-copy h3", { opacity: 1, y: 0, duration: 1, ease: "none" }, 0.15)
      .to(".movement-quote", { opacity: 1, y: 0, duration: 1, ease: "none" }, 0.5)
      .to(".movement-visual", { scale: 1.5, opacity: 0, duration: 1, ease: "none" }, 1.3)
      .to(".movement-copy", { opacity: 0, duration: 1, ease: "none" }, 1.3);
  }

  /* -----------------------------------------------------------
     7. SECTION 04 — COLLECTION (horizontal scrub)
  ----------------------------------------------------------- */
  function sectionCollection() {
    var track = document.querySelector(".collection-track");

    ScrollTrigger.create({
      trigger: "#collection",
      start: "top top",
      end: "bottom bottom",
      pin: ".collection-stage",
      scrub: 0.6,
      onUpdate: function (self) {
        var trackWidth = track.scrollWidth;
        var viewport = window.innerWidth;
        var travel = Math.max(0, trackWidth - viewport + (isMobile ? 40 : 120));
        gsap.set(track, { x: -self.progress * travel + (isMobile ? 24 : 80) });
      }
    });

    gsap.utils.toArray(".watch-card").forEach(function (card) {
      gsap.fromTo(card, { opacity: 0.35, scale: 0.92 }, {
        opacity: 1, scale: 1, ease: "none",
        scrollTrigger: {
          trigger: "#collection",
          containerAnimation: null,
          start: "top top",
          end: "bottom bottom",
          scrub: true
        }
      });
    });
  }

  /* -----------------------------------------------------------
     8. SECTION 05 — DETAILS (macro reveals)
  ----------------------------------------------------------- */
  function sectionDetails() {
    gsap.utils.toArray(".detail-panel").forEach(function (panel) {
      var visual = panel.querySelector(".detail-visual");
      var copy = panel.querySelector(".detail-copy");
      gsap.set(visual, { scale: 1.3, opacity: 0 });
      gsap.set(copy, { opacity: 0, y: 30 });

      gsap.timeline({
        scrollTrigger: { trigger: panel, start: "top 75%", end: "top 20%", scrub: 0.6 }
      })
        .to(visual, { scale: 1, opacity: 0.9, ease: "none" }, 0)
        .to(copy, { opacity: 1, y: 0, ease: "none" }, 0.1);

      gsap.timeline({
        scrollTrigger: { trigger: panel, start: "bottom 60%", end: "bottom 5%", scrub: 0.6 }
      }).to(visual, { scale: 0.85, opacity: 0.2, ease: "none" }, 0);
    });
  }

  /* -----------------------------------------------------------
     9. SECTION 06 — SIGNATURE MOMENT
  ----------------------------------------------------------- */
  function sectionSignature() {
    var hour = document.querySelector(".sig-hand-hour");
    var min = document.querySelector(".sig-hand-min");
    var words = gsap.utils.toArray(".sig-word");

    gsap.set(hour, { rotate: -60 });
    gsap.set(min, { rotate: 10 });

    var tl = gsap.timeline({
      scrollTrigger: {
        trigger: "#signature",
        start: "top top",
        end: "bottom bottom",
        scrub: 0.6,
        pin: ".signature-stage"
      }
    });

    words.forEach(function (w, i) {
      var t = 0.15 + i * 0.16;
      tl.to(hour, { rotate: "+=70", ease: "none" }, t)
        .to(min, { rotate: "+=95", ease: "none" }, t)
        .to(w, { opacity: 1, duration: 0.15, ease: "none" }, t)
        .to(w, { opacity: 0.25, duration: 0.15, ease: "none" }, t + 0.14);
    });

    tl.to([".sig-dial svg", ".sig-word"], { opacity: 0, duration: 0.3, ease: "none" }, 0.85)
      .to(".sig-final-logo", { opacity: 1, duration: 0.3, ease: "none" }, 0.9)
      .fromTo(".sig-final-logo img", { scale: 0.8 }, { scale: 1, duration: 0.3, ease: "none" }, 0.9);
  }

  /* -----------------------------------------------------------
     10. Calm editorial reveals — About / Location / Final
  ----------------------------------------------------------- */
  function calmReveals() {
    gsap.utils.toArray("#about .about-inner > *").forEach(function (el, i) {
      gsap.fromTo(el, { opacity: 0, y: 24 }, {
        opacity: 1, y: 0, duration: 1, ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 85%" },
        delay: i * 0.08
      });
    });

    gsap.fromTo(".location-left > *", { opacity: 0, y: 24 }, {
      opacity: 1, y: 0, duration: 1, ease: "power2.out", stagger: 0.08,
      scrollTrigger: { trigger: "#location", start: "top 70%" }
    });
    gsap.fromTo(".location-map", { opacity: 0, scale: 0.9 }, {
      opacity: 1, scale: 1, duration: 1.1, ease: "power2.out",
      scrollTrigger: { trigger: "#location", start: "top 60%" }
    });

    gsap.fromTo("#final .final-logo, #final .final-tagline, #final .final-loc, #final .site-footer",
      { opacity: 0, y: 18 },
      {
        opacity: 1, y: 0, duration: 1, ease: "power2.out", stagger: 0.12,
        scrollTrigger: { trigger: "#final", start: "top 70%" }
      });

    // return to complete simplicity: retire the persistent chrome for the finale
    gsap.to("#chrome", {
      opacity: 0, duration: 0.6, ease: "power1.out",
      scrollTrigger: { trigger: "#final", start: "top 55%", toggleActions: "play none none reverse" }
    });
  }

  /* -----------------------------------------------------------
     11. Menu toggle — decorative return-to-top
  ----------------------------------------------------------- */
  function menuToggle() {
    document.querySelector(".menu-toggle").addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* -----------------------------------------------------------
     Boot
  ----------------------------------------------------------- */
  window.addEventListener("load", function () {
    runPreloader(function () {
      revealHero();
      persistentDial();
      sectionDefined();
      sectionExploded();
      sectionMovement();
      sectionCollection();
      sectionDetails();
      sectionSignature();
      calmReveals();
      menuToggle();
      ScrollTrigger.refresh();
    });
  });
})();
