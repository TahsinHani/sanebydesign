/* ==========================================================================
   SanebyDesign — scroll-driven interactions
   Lenis (smooth scroll) + GSAP ScrollTrigger / SplitText.

   Content is fully visible without this file. Animations only ever move
   things *from* a hidden state, and nothing runs for visitors who prefer
   reduced motion.
   ========================================================================== */

(() => {
  const root = document.documentElement;
  const reveal = () => root.classList.remove("motion-pending");

  if (!window.gsap || !window.ScrollTrigger || !window.SplitText || !window.Lenis) {
    reveal();
    return;
  }

  gsap.registerPlugin(ScrollTrigger, SplitText);

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => gsap.utils.toArray(scope.querySelectorAll(selector));

  /* Photos with automatic height change the page length as they load */
  $$(".process img, .about img").forEach((img) => (img.loading = "eager"));
  const refresh = gsap.delayedCall(0.2, () => ScrollTrigger.refresh()).pause();
  $$("img").forEach((img) => {
    if (!img.complete) img.addEventListener("load", () => refresh.restart(true), { once: true });
  });

  const init = () => {
    const mm = gsap.matchMedia();

    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        pointer: "(hover: hover) and (pointer: fine)",
      },
      (context) => {
        const { motion, pointer } = context.conditions;
        if (!motion) {
          reveal();
          return;
        }

        const cleanups = [
          smoothScroll(),
          header(),
          hero(),
          ribbon(),
          collections(),
          work(),
          process(),
          about(),
          contact(),
          cta(),
          pointer && hover(),
        ];

        ScrollTrigger.refresh();
        reveal();

        return () => cleanups.forEach((cleanup) => cleanup && cleanup());
      }
    );

    /* Honour a #section link in the address once the layout has settled */
    const target = location.hash && document.getElementById(location.hash.slice(1));
    if (target) window.scrollTo(0, scrollPositionOf(target));
  };

  const scrollPositionOf = (target) => target.getBoundingClientRect().top + window.scrollY;

  /* ------------------------------------------------------------------------ */

  function smoothScroll() {
    const lenis = new Lenis({ lerp: 0.09 });
    const tick = (time) => lenis.raf(time * 1000);

    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    /* In-page links: glide there, then move keyboard focus with them */
    const onClick = (event) => {
      const link = event.target.closest('a[href^="#"]');
      const target = link && document.getElementById(link.hash.slice(1));
      if (!target || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey) return;

      event.preventDefault();
      history.pushState(null, "", link.hash);
      lenis.scrollTo(scrollPositionOf(target), {
        duration: 1.4,
        onComplete: () => {
          target.setAttribute("tabindex", "-1");
          target.focus({ preventScroll: true });
          target.style.outline = "none";
        },
      });
    };
    document.addEventListener("click", onClick);

    return () => {
      document.removeEventListener("click", onClick);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }

  /* Sticky header + reading progress --------------------------------------- */

  function header() {
    const bar = document.createElement("div");
    bar.className = "scroll-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.append(bar);

    const head = $(".site-header");
    root.classList.add("has-motion");

    gsap.to(bar, { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });

    ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => head.classList.toggle("is-hidden", self.direction === 1 && self.scroll() > 160),
    });

    return () => {
      bar.remove();
      head.classList.remove("is-hidden");
      root.classList.remove("has-motion");
    };
  }

  /* Hero: headline rises line by line, polaroids get "taped" on ------------ */

  function hero() {
    const intro = gsap.timeline({ defaults: { ease: "power4.out", duration: 1.1 } });

    SplitText.create(".hero .heading-1", {
      type: "lines,words",
      mask: "lines",
      autoSplit: true,
      onSplit: (split) => gsap.from(split.words, { yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.04, delay: 0.15 }),
    });

    intro
      .from(".hero__tag", { autoAlpha: 0, x: -40, rotation: -8 }, 0)
      .from(".hero .lead, .hero__actions", { autoAlpha: 0, y: 28, stagger: 0.12 }, 0.55)
      .from(
        ".hero .polaroid",
        { autoAlpha: 0, y: 90, scale: 1.12, rotation: (i) => [-12, 14, -10][i], stagger: 0.14 },
        0.2
      )
      .from(".hero .tape", { autoAlpha: 0, scale: 1.8, duration: 0.45, ease: "back.out(2)", stagger: 0.14 }, 0.9);

    /* Each polaroid drifts at its own depth on the way out */
    $$(".hero .polaroid").forEach((card, i) => {
      gsap.to(card, {
        yPercent: [-8, -34, -18][i],
        ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.6 },
      });
    });
  }

  /* Ribbon: endless marquee that speeds up and turns with the scroll ------- */

  function ribbon() {
    const strip = $(".ribbon");
    const original = Array.from(strip.childNodes);
    const items = Array.from(strip.children);

    const group = document.createElement("div");
    group.className = "ribbon__group";
    const star = $(".ribbon__star", strip).cloneNode(true);
    items.forEach((item) => group.append(item.cloneNode(true)));
    group.append(star);

    const track = document.createElement("div");
    track.className = "ribbon__track";
    /* enough copies to fill the widest frame */
    for (let i = 0; i < 4; i++) track.append(group.cloneNode(true));

    strip.classList.add("is-marquee");
    strip.replaceChildren(track);

    const loop = gsap.to(track, { xPercent: -25, duration: 14, ease: "none", repeat: -1 });
    loop.totalTime(loop.duration() * 100); /* room to run backwards */

    ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        const boost = gsap.utils.clamp(-6, 6, self.getVelocity() / 250);
        gsap.to(loop, { timeScale: self.direction * (1 + Math.abs(boost)), duration: 0.2, overwrite: true });
        gsap.to(loop, { timeScale: self.direction, duration: 1, delay: 0.2 });
      },
    });

    return () => {
      strip.classList.remove("is-marquee");
      strip.replaceChildren(...original);
    };
  }

  /* Shared: headings rise out of a mask ------------------------------------ */

  function revealHead(section) {
    const eyebrow = $(".eyebrow", section);
    const title = $("h2", section);

    gsap.from(eyebrow, {
      autoAlpha: 0,
      x: -32,
      duration: 0.9,
      ease: "power3.out",
      scrollTrigger: { trigger: eyebrow, start: "top 88%" },
    });

    SplitText.create(title, {
      type: "lines,words",
      mask: "lines",
      autoSplit: true,
      onSplit: (split) =>
        gsap.from(split.words, {
          yPercent: 110,
          duration: 1,
          ease: "power4.out",
          stagger: 0.04,
          scrollTrigger: { trigger: title, start: "top 86%" },
        }),
    });
  }

  /* Collections: cards are dealt onto the desk ----------------------------- */

  function collections() {
    revealHead($("#collections"));

    gsap.from(".collection-card", {
      autoAlpha: 0,
      y: 140,
      rotation: (i) => [-7, 4, 8][i % 3],
      duration: 1.2,
      ease: "power4.out",
      stagger: 0.14,
      scrollTrigger: { trigger: ".collections__grid", start: "top 85%" },
    });

    gsap.from(".collection-card__number", {
      yPercent: 60,
      autoAlpha: 0,
      duration: 0.8,
      ease: "back.out(2)",
      stagger: 0.14,
      scrollTrigger: { trigger: ".collections__grid", start: "top 70%" },
    });
  }

  /* Latest work: the grid, with each piece landing on the page in turn ----- */

  function work() {
    const section = $("#work");
    revealHead(section);

    gsap.from($$(".product-card", section), {
      autoAlpha: 0,
      y: 90,
      rotation: (i) => [-4, 3, -3, 4][i % 4],
      duration: 1.1,
      ease: "power3.out",
      stagger: 0.12,
      scrollTrigger: { trigger: ".work__grid", start: "top 85%" },
    });
  }

  /* Process: sketch → mess → piece, scrubbed ------------------------------- */

  function process() {
    const section = $("#portfolio");
    revealHead(section);

    gsap.from($$(".lead, .btn", section), {
      autoAlpha: 0,
      y: 28,
      duration: 0.9,
      ease: "power3.out",
      stagger: 0.12,
      scrollTrigger: { trigger: $(".lead", section), start: "top 88%" },
    });

    gsap.from(".process__step", {
      autoAlpha: 0,
      y: 180,
      rotation: (i) => [-14, 10, 16][i % 3],
      ease: "power2.out",
      stagger: 0.35,
      scrollTrigger: { trigger: ".process", start: "top 95%", end: "center 55%", scrub: 0.8 },
    });
  }

  /* About: photo is uncovered, story inks in, name gets signed ------------- */

  function about() {
    const section = $("#about");

    gsap.from(".about__photo", {
      autoAlpha: 0,
      y: 80,
      rotation: -8,
      duration: 1.2,
      ease: "power4.out",
      scrollTrigger: { trigger: section, start: "top 75%" },
    });

    gsap.fromTo(
      ".about__photo .photo",
      { clipPath: "inset(100% 0 0 0)" },
      {
        clipPath: "inset(0% 0 0 0)",
        ease: "none",
        scrollTrigger: { trigger: section, start: "top 70%", end: "top 15%", scrub: 0.6 },
      }
    );

    revealHead(section);

    $$(".lead", section).forEach((paragraph) => {
      SplitText.create(paragraph, {
        type: "words",
        autoSplit: true,
        onSplit: (split) =>
          gsap.from(split.words, {
            opacity: 0.15,
            ease: "none",
            stagger: 0.1,
            scrollTrigger: { trigger: paragraph, start: "top 88%", end: "bottom 60%", scrub: true },
          }),
      });
    });

    gsap.fromTo(
      ".about__signature",
      { clipPath: "inset(-20% 100% -20% 0)" },
      {
        clipPath: "inset(-20% -5% -20% 0)",
        duration: 1.6,
        ease: "power1.inOut",
        scrollTrigger: { trigger: ".about__signature", start: "top 90%" },
      }
    );
  }

  /* Contact: rules draw, quote inks in word by word ------------------------ */

  function contact() {
    const section = $(".contact__grid").closest("section");
    revealHead(section);

    const features = { trigger: ".contact__grid", start: "top 85%" };
    gsap.fromTo(".feature", { "--rule": 0 }, { "--rule": 1, duration: 1, ease: "power3.inOut", stagger: 0.15, scrollTrigger: features });
    gsap.from(".feature > *", { autoAlpha: 0, y: 24, duration: 0.8, ease: "power3.out", stagger: 0.08, scrollTrigger: features });

    gsap.from(".testimonial", {
      autoAlpha: 0,
      y: 90,
      rotation: 4,
      duration: 1.1,
      ease: "power4.out",
      scrollTrigger: { trigger: ".testimonial", start: "top 90%" },
    });

    SplitText.create(".testimonial__quote", {
      type: "words",
      autoSplit: true,
      onSplit: (split) =>
        gsap.from(split.words, {
          opacity: 0.12,
          ease: "none",
          stagger: 0.1,
          scrollTrigger: { trigger: ".testimonial", start: "top 80%", end: "center 50%", scrub: true },
        }),
    });
  }

  /* Closing card grows into place ------------------------------------------ */

  function cta() {
    const card = $(".cta-card");

    gsap.from(card, {
      scale: 0.86,
      rotation: -2.5,
      ease: "none",
      scrollTrigger: { trigger: card, start: "top bottom", end: "top 40%", scrub: 0.6 },
    });

    gsap.from(card.children, {
      autoAlpha: 0,
      y: 32,
      duration: 0.9,
      ease: "power3.out",
      stagger: 0.1,
      scrollTrigger: { trigger: card, start: "top 75%" },
    });
  }

  /* Pointer-only: cards tilt toward the cursor, buttons lean into it ------- */

  function hover() {
    const listeners = [];
    const listen = (element, type, handler) => {
      element.addEventListener(type, handler);
      listeners.push(() => element.removeEventListener(type, handler));
    };

    const follow = (element, area, props, amount) => {
      const [toX, toY] = props.map((prop) => gsap.quickTo(element, prop, { duration: 0.6, ease: "power3.out" }));
      listen(area, "pointermove", (event) => {
        const box = area.getBoundingClientRect();
        toX(((event.clientX - box.left) / box.width - 0.5) * amount[0]);
        toY(((event.clientY - box.top) / box.height - 0.5) * amount[1]);
      });
      listen(area, "pointerleave", () => {
        toX(0);
        toY(0);
      });
    };

    $$(".collection-card, .product-card .photo, .hero .polaroid .photo").forEach((element) => {
      gsap.set(element, { transformPerspective: 900 });
      follow(element, element, ["rotationY", "rotationX"], [10, -10]);
    });

    $$(".btn").forEach((button) => follow(button, button, ["x", "y"], [14, 12]));

    return () => listeners.forEach((remove) => remove());
  }

  /* Split text needs the real fonts to measure lines */
  document.fonts.ready.then(init);
})();
