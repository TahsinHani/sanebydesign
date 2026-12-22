/* ==========================================================================
   SanebyDesign — artwork lightbox
   Every artwork photo opens in one gallery. With motion, the piece lifts off
   the page as a bending paper sheet (WebGL via lightbox-gl.js, loaded on
   demand) and curls as you drag or swipe between pieces. Without WebGL the
   same moves run on plain elements; with reduced motion or without GSAP the
   lightbox simply appears. Without JavaScript the photos are ordinary images.
   ========================================================================== */

(() => {
  const PHOTOS = ".hero .polaroid .photo, .product-card .photo, .process__step .photo, .about__photo .photo";
  const items = [...document.querySelectorAll(PHOTOS)]
    .map((photo) => ({ photo, img: photo.querySelector("img") }))
    .filter((item) => item.img);
  if (!items.length || typeof HTMLDialogElement !== "function") return;

  const root = document.documentElement;
  const gsap = window.gsap;
  const glModule = new URL("lightbox-gl.js", document.currentScript.src).href;
  const animate = () => !!gsap && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  /* Captions come from the page itself ------------------------------------ */

  const text = (scope, selector) => (scope && scope.querySelector(selector)?.textContent.trim()) || "";

  items.forEach((item) => {
    const card = item.photo.closest(".product-card");
    const frame = item.photo.closest(".polaroid");
    const step = item.photo.closest(".process__step");

    if (card) {
      item.caption = {
        kicker: text(card, ".product-card__kicker"),
        title: text(card, ".product-card__title"),
        text: text(card, ".product-card__text"),
        reminder: item.photo.dataset.reminder || "",
      };
    } else {
      item.caption = {
        kicker: item.photo.dataset.kicker || "",
        title: text(frame, ".polaroid__caption") || text(step, ".process__caption"),
        text: item.photo.dataset.text || "",
        reminder: item.photo.dataset.reminder || "",
      };
    }
    if (!item.caption.title) item.caption.text = item.img.alt;
  });

  /* Dialog ----------------------------------------------------------------- */

  /* Decorative images and icons from the design (assets/images/lightbox) */
  const asset = (name) => new URL(`../images/lightbox/${name}`, document.currentScript.src).href;
  const RING = "M24 44C35 44 44 35 44 24C44 13 35 4 24 4C13 4 4 13 4 24C4 35 13 44 24 44Z";
  const DISC = "M46 24C46 36.15 36.15 46 24 46C11.85 46 2 36.15 2 24C2 11.85 11.85 2 24 2C36.15 2 46 11.85 46 24Z";
  const CHEVRON = "M26.52 31.06L19.48 24L26.52 16.94";
  const icon = (ring, ...strokes) =>
    `<svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" focusable="false"><path class="lightbox__ring" d="${ring}"/>${strokes
      .map((d) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`)
      .join("")}</svg>`;

  const dialog = document.createElement("dialog");
  dialog.className = "lightbox";
  dialog.setAttribute("aria-labelledby", "lightbox-title");
  dialog.setAttribute("data-lenis-prevent", "");
  dialog.innerHTML = `
    <div class="lightbox__backdrop"></div>
    <canvas class="lightbox__canvas" aria-hidden="true" hidden></canvas>
    <div class="lightbox__frame" hidden><img alt=""></div>
    <div class="lightbox__frame" hidden><img alt=""></div>
    <div class="lightbox__ui">
      <div class="lightbox__top">
        <img class="lightbox__logo" src="${asset("logo.png")}" alt="" width="50" height="50">
        <p class="lightbox__count"><span class="lightbox__current"></span>/${items.length}</p>
      </div>
      <button class="lightbox__btn lightbox__close" type="button" data-action="close" aria-label="Close">${icon(RING, "M18.34 29.66L29.66 18.34", "M29.66 29.66L18.34 18.34")}</button>
      <div class="lightbox__area">
        <div class="lightbox__group">
          <div class="lightbox__caption" aria-live="polite">
            <p class="lightbox__kicker"></p>
            <h2 class="lightbox__title" id="lightbox-title"></h2>
            <p class="lightbox__text"></p>
            <div class="lightbox__note">
              <span class="lightbox__bulb"><img src="${asset("bulb.png")}" alt="" width="32" height="32"></span>
              <p><strong>A Little Reminder</strong> <span class="lightbox__reminder"></span></p>
            </div>
          </div>
          <div class="lightbox__stage"><img class="lightbox__sparkle" src="${asset("sparkle.svg")}" alt="" width="53" height="57"></div>
        </div>
      </div>
      <div class="lightbox__nav">
        <button class="lightbox__btn" type="button" data-action="prev" aria-label="Previous piece">${icon(RING, CHEVRON)}</button>
        <button class="lightbox__btn lightbox__btn--next" type="button" data-action="next" aria-label="Next piece">${icon(DISC, "M21.48 31.06L28.52 24L21.48 16.94")}</button>
      </div>
    </div>`;
  document.body.append(dialog);

  const $ = (selector) => dialog.querySelector(selector);
  const backdrop = $(".lightbox__backdrop");
  const canvas = $(".lightbox__canvas");
  const frames = [...dialog.querySelectorAll(".lightbox__frame")];
  const ui = $(".lightbox__ui");
  const area = $(".lightbox__area");
  const group = $(".lightbox__group");
  const stage = $(".lightbox__stage");
  const caption = $(".lightbox__caption");
  const place = $(".lightbox__current");
  const note = $(".lightbox__note");
  const fields = { kicker: $(".lightbox__kicker"), title: $(".lightbox__title"), text: $(".lightbox__text"), reminder: $(".lightbox__reminder") };

  if (items.length < 2) $(".lightbox__nav").hidden = true;

  /* Images ----------------------------------------------------------------- */

  const load = (item) => {
    if (!item.full) {
      const image = new Image();
      image.src = item.img.currentSrc || item.img.src;
      image.alt = item.img.alt;
      item.full = image.decode().then(
        () => image,
        () => image
      );
    }
    return item.full;
  };

  const naturalSize = (image) => [image.naturalWidth || 4, image.naturalHeight || 5];

  /* Geometry: { x, y } is the centre in viewport px, rot in degrees -------- */

  const angleOf = (element) => {
    let angle = 0;
    for (let node = element; node && node !== document.body; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.transform !== "none") {
        const m = new DOMMatrixReadOnly(style.transform);
        angle += (Math.atan2(m.b, m.a) * 180) / Math.PI;
      }
      if (style.rotate && style.rotate !== "none") angle += parseFloat(style.rotate) || 0;
    }
    return angle;
  };

  /* The part of the thumbnail where the picture shows (cropped or letterboxed) */
  const thumbRect = (item) => {
    const { img } = item;
    const box = img.getBoundingClientRect();
    if (!box.width || box.bottom < 0 || box.top > window.innerHeight) return null;

    let w = img.offsetWidth;
    let h = img.offsetHeight;
    if (getComputedStyle(img).objectFit === "contain") {
      const [nw, nh] = naturalSize(img);
      const scale = Math.min(w / nw, h / nh);
      w = nw * scale;
      h = nh * scale;
    }
    return { x: box.left + box.width / 2, y: box.top + box.height / 2, w, h, rot: angleOf(img), alpha: 1, curl: 0 };
  };

  /* Where a piece sits in the lightbox: whole and never upscaled, in the
     caption + piece group that CSS centres on the page. The stage is sized to
     the piece; this measures where it would land without changing what is on
     screen (layout is restored before the browser paints). */
  const sizeStage = (rect) => {
    stage.style.width = `${rect.w}px`;
    stage.style.height = `${rect.h}px`;
  };

  const layout = (item, image, onScreen = item) => {
    fillCaption(item);
    const box = area.getBoundingClientRect();
    const pad = getComputedStyle(area);
    box.width -= parseFloat(pad.paddingLeft) + parseFloat(pad.paddingRight);
    box.height -= parseFloat(pad.paddingTop) + parseFloat(pad.paddingBottom);
    const gap = parseFloat(getComputedStyle(group).rowGap) || 0;
    const stacked = getComputedStyle(group).flexDirection.startsWith("column");
    const [nw, nh] = naturalSize(image);
    const roomW = stacked ? box.width : box.width - caption.offsetWidth - gap;
    const roomH = stacked ? box.height - caption.offsetHeight - gap : box.height;
    const scale = Math.max(0, Math.min(roomW / nw, roomH / nh, 1));
    const w = nw * scale;
    const h = nh * scale;

    const before = [stage.style.width, stage.style.height];
    sizeStage({ w, h });
    const placed = stage.getBoundingClientRect();
    [stage.style.width, stage.style.height] = before;
    if (onScreen !== item) fillCaption(onScreen);

    return { x: placed.left + w / 2, y: placed.top + h / 2, w, h, rot: 0, alpha: 1, curl: 0 };
  };

  /* Sheets: something that can show an image at a rect --------------------- */

  const domSheet = (frame, image) => {
    const img = frame.firstElementChild;
    if (img.src !== image.src) img.src = image.src;
    img.alt = image.alt;
    frame.hidden = false;
    return {
      set(s) {
        frame.style.width = `${s.w}px`;
        frame.style.height = `${s.h}px`;
        frame.style.transform = `translate(${s.x - s.w / 2}px, ${s.y - s.h / 2}px) rotate(${s.rot || 0}deg)`;
        frame.style.opacity = s.alpha ?? 1;
        return this;
      },
      remove() {},
    };
  };

  /* WebGL is fetched when the visitor is likely to need it */
  let gl = null;
  let glLoading = null;
  const loadGL = () => {
    if (!glLoading && animate()) {
      glLoading = import(glModule)
        .then((module) => (gl = module.createStage(canvas)))
        .catch(() => (gl = null));
    }
    return glLoading;
  };

  const renderGL = () => gl.render(gsap.ticker.time);
  let glOn = false;
  let current = 0; // which of the two frames holds the piece on show
  let shown = null; // its rect

  /* Lift the piece off the page: from here on it is drawn by sheets */
  const beginMotion = () => {
    glOn = !!gl;
    if (glOn) {
      canvas.hidden = false;
      gsap.ticker.add(renderGL);
    }
  };

  const sheet = (image, slot = "current") => {
    if (glOn) return gl.sheet(image);
    return domSheet(frames[slot === "current" ? current : 1 - current], image);
  };

  /* Lay the piece down again as a sharp image */
  const endMotion = (image, rect, slot = "current") => {
    if (!glOn && slot === "next") {
      frames[current].hidden = true;
      current = 1 - current;
    }
    if (rect) {
      domSheet(frames[current], image).set(rect);
      frames[1 - current].hidden = true;
    }
    if (glOn) {
      gsap.ticker.remove(renderGL);
      gl.clear();
      canvas.hidden = true;
      glOn = false;
    }
    shown = rect;
  };

  /* Draw the first frame before hiding the real image, so nothing blinks */
  const handOver = (hide) => {
    if (glOn) renderGL();
    hide();
  };

  /* A move from one rect to another; the sheet bows and curls in flight */
  const fly = (target, from, to, { duration = 1, ease = "expo.inOut", bend = 0.2, curl = 0.3, wave = 0.6 } = {}) => {
    const s = { ...from };
    const out = { ...from };
    const direction = Math.sign(to.x - from.x) || 1;
    target.set(out);
    return gsap.to(s, {
      x: to.x,
      y: to.y,
      w: to.w,
      h: to.h,
      rot: to.rot ?? 0,
      alpha: to.alpha ?? 1,
      curl: to.curl ?? 0,
      duration,
      ease,
      onUpdate() {
        const arc = Math.sin(Math.PI * this.progress());
        Object.assign(out, s);
        out.bend = arc * Math.max(s.w, s.h) * bend;
        out.curl = s.curl + arc * curl * direction;
        out.wave = arc * wave;
        target.set(out);
      },
    });
  };

  /* State ------------------------------------------------------------------ */

  let index = -1;
  let busy = false;
  let pendingClose = false;
  let pendingStep = 0; // an arrow pressed while a move was still running
  let opener = null;
  let motion = null; // the running timeline

  const setThumbHidden = (item, hidden) => {
    if (item) item.img.style.visibility = hidden ? "hidden" : "";
  };

  const fillCaption = (item) => {
    Object.entries(fields).forEach(([key, element]) => {
      element.textContent = item.caption[key] || "";
      element.hidden = !item.caption[key];
    });
    note.hidden = !item.caption.reminder;
    place.textContent = items.indexOf(item) + 1;
  };

  const preloadNeighbours = () => {
    if (items.length < 2) return;
    load(items[(index + 1) % items.length]);
    load(items[(index - 1 + items.length) % items.length]);
  };

  const done = () => {
    busy = false;
    if (pendingClose) {
      pendingClose = false;
      pendingStep = 0;
      close();
    } else if (pendingStep) {
      const step = pendingStep;
      pendingStep = 0;
      go(step, shown, null, true);
    }
  };

  /* Open ------------------------------------------------------------------- */

  async function open(i) {
    if (dialog.open || busy) return;
    busy = true;
    index = i;
    opener = items[i].photo;

    const item = items[i];
    if (animate()) await Promise.race([loadGL(), new Promise((resolve) => setTimeout(resolve, 250))]);
    const image = await load(item);
    const from = thumbRect(item);

    root.classList.add("lightbox-open");
    document.dispatchEvent(new CustomEvent("lightbox:open"));
    dialog.showModal();
    const to = layout(item, image);
    sizeStage(to);
    preloadNeighbours();

    if (!animate() || !from) {
      endMotion(image, to);
      if (gsap) gsap.fromTo(dialog, { opacity: 0 }, { opacity: 1, duration: 0.15, clearProps: "opacity" });
      done();
      return;
    }

    beginMotion();
    const target = sheet(image);
    target.set(from);
    handOver(() => setThumbHidden(item, true));

    motion = gsap
      .timeline({ onComplete: () => (endMotion(image, to), done()) })
      .fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.7, ease: "power2.out" }, 0)
      .add(fly(target, from, to, { duration: 1.05, bend: 0.22, curl: 0.35 }), 0)
      /* opacity only: hiding the controls would take keyboard focus away */
      .fromTo(ui, { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0.55)
      .fromTo(caption.children, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.07 }, 0.6);
  }

  /* Close ------------------------------------------------------------------ */

  const finish = () => {
    if (motion) motion.kill();
    motion = null;
    items.forEach((item) => setThumbHidden(item, false));
    if (glOn) endMotion(null, null);
    frames.forEach((frame) => (frame.hidden = true));
    shown = null;
    if (gsap) gsap.set([backdrop, ui, caption.children], { clearProps: "all" });
    if (dialog.open) dialog.close();
    root.classList.remove("lightbox-open");
    document.dispatchEvent(new CustomEvent("lightbox:close"));

    const back = items[index] && thumbRect(items[index]) ? items[index].photo : opener;
    if (back) back.focus({ preventScroll: true });
    index = -1;
    busy = false;
    pendingClose = false;
    pendingStep = 0;
  };

  async function close() {
    if (!dialog.open) return;
    if (busy) {
      pendingClose = true;
      return;
    }
    if (!animate() || !shown) {
      finish();
      return;
    }
    busy = true;

    const item = items[index];
    const image = await load(item);
    const thumb = thumbRect(item);
    const to = thumb || { ...shown, y: shown.y + window.innerHeight * 0.12, w: shown.w * 0.86, h: shown.h * 0.86, rot: 7, alpha: 0, curl: 0.6 };

    beginMotion();
    const target = sheet(image);
    handOver(() => {
      setThumbHidden(item, true);
      if (glOn) frames.forEach((frame) => (frame.hidden = true));
    });

    motion = gsap
      .timeline({ onComplete: finish })
      .to(ui, { opacity: 0, duration: 0.25 }, 0)
      .add(fly(target, shown, to, thumb ? { duration: 0.95, bend: 0.2, curl: 0.3 } : { duration: 0.6, ease: "power2.in", bend: 0.1, curl: 0 }), 0)
      .to(backdrop, { opacity: 0, duration: 0.7, ease: "power2.inOut" }, 0.2);
  }

  /* Move between pieces ----------------------------------------------------
     The arrow buttons and keys glide (gentle = true): the sharp image drifts
     a short way and fades out, then the next one glides in. A swipe throws the piece
     away as a paper sheet and brings the next one in. */

  async function go(step, from = shown, lifted = null, gentle = false) {
    if (!dialog.open || items.length < 2) return;
    /* Arrows pressed mid-move (or while it opens) aren't lost: the latest one
       runs as soon as the current move ends */
    if (busy) {
      if (gentle && !pendingClose) pendingStep = step;
      return;
    }
    busy = true;

    const previous = items[index];
    const outgoing = await load(previous);
    index = (index + step + items.length) % items.length;
    const item = items[index];
    const image = await load(item);
    const to = layout(item, image, previous);
    setThumbHidden(previous, false);
    preloadNeighbours();

    /* The new caption and the new stage size go in together, so the caption
       moves to its new place while it is hidden */
    const swapCaption = () => {
      fillCaption(item);
      sizeStage(to);
    };

    if (!animate()) {
      swapCaption();
      endMotion(image, to, "next");
      done();
      return;
    }

    if (gentle) {
      const shift = Math.min(window.innerWidth * 0.05, 72) * step;
      const leaving = domSheet(frames[current], outgoing);
      const arriving = domSheet(frames[1 - current], image);
      const a = { ...from };
      const b = { ...to, x: to.x + shift, alpha: 0 };
      arriving.set(b);

      motion = gsap
        .timeline({ onComplete: () => (endMotion(image, to, "next"), done()) })
        .to(a, { x: from.x - shift, alpha: 0, duration: 0.4, ease: "sine.in", onUpdate: () => leaving.set(a) }, 0)
        .to(caption.children, { autoAlpha: 0, duration: 0.3, ease: "sine.out" }, 0)
        .add(swapCaption, 0.4)
        .to(b, { x: to.x, alpha: 1, duration: 0.8, ease: "power3.out", onUpdate: () => arriving.set(b) }, 0.4)
        .fromTo(caption.children, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.05, immediateRender: false }, 0.45);
      return;
    }

    const throwX = window.innerWidth * 0.7 * step;
    if (!lifted) beginMotion();
    const out = lifted || sheet(outgoing);
    const incoming = sheet(image, "next");
    incoming.set({ ...to, alpha: 0 });
    handOver(() => {
      if (glOn) frames.forEach((frame) => (frame.hidden = true));
    });

    motion = gsap
      .timeline({ onComplete: () => (endMotion(image, to, "next"), done()) })
      .add(fly(out, from, { ...from, x: from.x - throwX, rot: -10 * step, alpha: 0, curl: -0.85 * step }, { duration: 0.7, ease: "power3.in", bend: 0.1, curl: 0 }), 0)
      .to(caption.children, { autoAlpha: 0, y: -10, duration: 0.25, stagger: 0.04 }, 0)
      .add(swapCaption, 0.35)
      .add(fly(incoming, { ...to, x: to.x + throwX, rot: 10 * step, alpha: 0, curl: -0.85 * step }, to, { duration: 1.1, ease: "expo.out", bend: 0.14, curl: 0 }), 0.25)
      .fromTo(caption.children, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.07, immediateRender: false }, 0.45);
  }

  /* Drag / swipe ----------------------------------------------------------- */

  let drag = null;

  const inside = (rect, x, y) => rect && Math.abs(x - rect.x) <= rect.w / 2 && Math.abs(y - rect.y) <= rect.h / 2;

  area.addEventListener("pointerdown", (event) => {
    if (busy || event.button || !shown) return;
    drag = { id: event.pointerId, x0: event.clientX, y0: event.clientY, dx: 0, vx: 0, t: performance.now(), moved: false };
    area.setPointerCapture(event.pointerId);
  });

  area.addEventListener("pointermove", (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const now = performance.now();
    const dx = event.clientX - drag.x0;
    drag.vx = (dx - drag.dx) / Math.max(now - drag.t, 1);
    drag.dx = dx;
    drag.t = now;

    if (!drag.moved && Math.abs(dx) > 8) {
      drag.moved = true;
      if (animate() && items.length > 1) {
        beginMotion();
        drag.sheet = sheet(frames[current].firstElementChild);
        drag.sheet.set(shown);
        handOver(() => {
          if (glOn) frames.forEach((frame) => (frame.hidden = true));
        });
      }
    }

    if (drag.sheet) {
      drag.state = {
        ...shown,
        x: shown.x + dx,
        rot: dx * 0.012,
        curl: clamp(dx / shown.w, -0.9, 0.9),
        wave: clamp(Math.abs(drag.vx), 0, 1),
        bend: Math.min(Math.abs(dx) * 0.12, shown.h * 0.08),
      };
      drag.sheet.set(drag.state);
    }
  });

  const endDrag = (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const { moved, dx, vx, sheet: lifted, state } = drag;
    drag = null;

    if (!moved) {
      if (event.type === "pointerup" && !inside(shown, event.clientX, event.clientY)) close();
      return;
    }

    const step = dx < 0 ? 1 : -1;
    const flung = Math.abs(dx) > (shown ? shown.w * 0.2 : 60) || Math.abs(vx) > 0.6;
    if (flung && items.length > 1) {
      go(step, state || shown, lifted);
      return;
    }

    if (lifted) {
      busy = true;
      const image = frames[current].firstElementChild;
      const rest = shown;
      motion = fly(lifted, state, rest, { duration: 0.8, ease: "elastic.out(1, 0.6)", bend: 0, curl: 0, wave: 0 }).eventCallback("onComplete", () => {
        endMotion(image, rest);
        done();
      });
    }
  };

  area.addEventListener("pointerup", endDrag);
  area.addEventListener("pointercancel", endDrag);

  /* Controls --------------------------------------------------------------- */

  dialog.addEventListener("click", (event) => {
    const action = event.target.closest("[data-action]")?.dataset.action;
    if (action === "close") close();
    else if (action === "prev") go(-1, shown, null, true);
    else if (action === "next") go(1, shown, null, true);
    else if ([ui, backdrop].includes(event.target)) close();
  });

  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") go(1, shown, null, true);
    else if (event.key === "ArrowLeft") go(-1, shown, null, true);
  });

  /* Esc: animate out instead of vanishing */
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    close();
  });

  /* If the browser closes the dialog anyway, tidy up */
  dialog.addEventListener("close", () => {
    if (index !== -1) {
      if (gsap) gsap.killTweensOf([backdrop, ui, caption.children]);
      finish();
    }
  });

  window.addEventListener("resize", () => {
    if (gl) gl.resize();
    if (dialog.open && !busy && shown) {
      const image = frames[current].firstElementChild;
      const to = layout(items[index], image);
      sizeStage(to);
      endMotion(image, to);
    }
  });

  /* Turn the photos into buttons ------------------------------------------- */

  const warm = () => loadGL();

  items.forEach((item, i) => {
    const { photo, img } = item;
    photo.setAttribute("role", "button");
    photo.setAttribute("tabindex", "0");
    photo.setAttribute("aria-haspopup", "dialog");
    photo.setAttribute("aria-label", `View larger: ${img.alt}`);
    photo.classList.add("is-zoomable");

    photo.addEventListener("click", () => open(i));
    photo.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        open(i);
      }
    });
    photo.addEventListener("pointerenter", warm, { once: true });
    photo.addEventListener("focus", warm, { once: true });
  });

  const idle = window.requestIdleCallback || ((callback) => setTimeout(callback, 2000));
  if (document.readyState === "complete") idle(warm);
  else window.addEventListener("load", () => idle(warm), { once: true });
})();
