/* =========================================================
   Art & Soul — interactions
   1. Landing: paint colour onto a B&W painting with the cursor;
      paint fades back to B&W after a few seconds.
   2. Enter site → home page.
   3. Hero circles float softly (staggered).
   4. Recent works slider (drag / swipe / autoplay).
   5. Featured artists rotate along an arc every 3s.
   6. Slide-in menu, scroll reveals.
   ========================================================= */

/* ---------------------------------------------------------
   CONTENT — edit these to change slider + artist info
   --------------------------------------------------------- */
const RECENT_WORKS = [
  { artist: ["Lalitha", "Lajmi"],  date: "1st – 15th February",  image: "assets/recent-1.jpg" },
  { artist: ["Madhuri", "Kathe"],  date: "15th April – 2nd May", image: "assets/recent-2.jpg" },
  { artist: ["Naval", "Jijina"],   date: "8th – 21st April",     image: "assets/recent-3.jpg" },
];

/* ---------------------------------------------------------
   LINKS — where every button / link goes.
   Anything left as "" opens the "coming soon" page.
   Social links open in a new tab.
   --------------------------------------------------------- */
const LINKS = {
  artists:        "index.html#artists",
  exhibitions:    "index.html#exhibitions",
  about:          "index.html#about",
  publications:   "",
  publicProjects: "",
  viewMoreArtists:"",
  bookViewing:    "",   // e.g. "mailto:hello@yourgallery.com" or a booking page
  instagram:      "",
  facebook:       "",
  linkedin:       "",
  youtube:        "",
  privacy:        "",
  cookies:        "",
  terms:          "",
};

const ARTIST_BIO =
  "The gallery pursues a discourse within India and overseas of aesthetic dialogues, producing spectacles that vary in genre, materiality and conceptual thought across the historical timeline of Indian Art.";

// Order = the order they arrive in the centre of the arc.
const ARTISTS = [
  { name: "Ajay De",          image: "assets/artist-01.jpg", bio: ARTIST_BIO },
  { name: "Vinita Karim",     image: "assets/artist-02.jpg", bio: ARTIST_BIO },
  { name: "Manu Parekh",      image: "assets/artist-03.jpg", bio: ARTIST_BIO },
  { name: "Mahirwan Mamtani", image: "assets/artist-04.jpg", bio: ARTIST_BIO },
  { name: "Nayanaa Kanodia",  image: "assets/artist-05.jpg", bio: ARTIST_BIO },
  { name: "Seema Kohli",      image: "assets/artist-06.jpg", bio: ARTIST_BIO },
  { name: "Puja Kshatriya",   image: "assets/artist-07.jpg", bio: ARTIST_BIO },
  { name: "Subhash Awchat",   image: "assets/artist-08.jpg", bio: ARTIST_BIO },
  { name: "Satish Gupta",     image: "assets/artist-09.jpg", bio: ARTIST_BIO },
  { name: "Shivani Dugar",    image: "assets/artist-10.jpg", bio: ARTIST_BIO },
];

const ARTIST_INTERVAL = 3000;   // ms between rotations
const SLIDER_INTERVAL = 5500;   // ms between auto-advances
const PAINT_HOLD = 2200;        // ms colour stays fully visible
const PAINT_FADE = 1600;        // ms to fade back to B&W

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isTouch = window.matchMedia("(hover: none)").matches;

/* =========================================================
   1. LANDING — colour paint reveal
   ========================================================= */
(function landingPaint() {
  const landing = document.getElementById("landing");
  const canvas = document.getElementById("paintCanvas");
  const ctx = canvas.getContext("2d");
  const mask = document.createElement("canvas");
  const mctx = mask.getContext("2d");
  const img = new Image();
  img.src = "assets/landing-color.jpg";

  if (isTouch) document.getElementById("paintHint").textContent = "USE YOUR FINGER TO PAINT THE ARTWORK";

  let W = 0, H = 0, dpr = 1, brushR = 90;
  let points = [];
  let last = null;
  let running = false;
  let brush; // pre-rendered soft brush

  function makeBrush(r) {
    const b = document.createElement("canvas");
    b.width = b.height = r * 2;
    const g = b.getContext("2d");
    const grad = g.createRadialGradient(r, r, 0, r, r, r);
    grad.addColorStop(0, "rgba(0,0,0,1)");
    grad.addColorStop(0.45, "rgba(0,0,0,0.85)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, r * 2, r * 2);
    return b;
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = landing.clientWidth; H = landing.clientHeight;
    for (const c of [canvas, mask]) { c.width = W * dpr; c.height = H * dpr; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    brushR = Math.round(Math.max(55, Math.min(110, Math.min(W, H) * 0.12)));
    brush = makeBrush(brushR);
    draw();
  }

  // Same maths as CSS object-fit: cover; object-position: 50% 0;
  function coverRect() {
    const s = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    const w = img.naturalWidth * s, h = img.naturalHeight * s;
    return [(W - w) / 2, 0, w, h];
  }

  function addPoint(x, y) {
    const now = performance.now();
    if (last) {
      const dx = x - last.x, dy = y - last.y;
      const dist = Math.hypot(dx, dy);
      const step = brushR * 0.3;
      for (let i = step; i < dist; i += step) {
        points.push({ x: last.x + (dx * i) / dist, y: last.y + (dy * i) / dist, t: now });
      }
    }
    points.push({ x, y, t: now });
    last = { x, y };
    if (points.length > 900) points.splice(0, points.length - 900);
    if (!running) { running = true; requestAnimationFrame(loop); }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    if (!points.length || !img.complete || !img.naturalWidth) return;
    const now = performance.now();
    mctx.clearRect(0, 0, W, H);
    for (const p of points) {
      const age = now - p.t;
      const a = age < PAINT_HOLD ? 1 : 1 - (age - PAINT_HOLD) / PAINT_FADE;
      if (a <= 0) continue;
      mctx.globalAlpha = a;
      mctx.drawImage(brush, p.x - brushR, p.y - brushR);
    }
    mctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.drawImage(mask, 0, 0, W, H);
    ctx.globalCompositeOperation = "source-in";
    ctx.drawImage(img, ...coverRect());
    ctx.globalCompositeOperation = "source-over";
  }

  function loop() {
    const cutoff = performance.now() - PAINT_HOLD - PAINT_FADE;
    while (points.length && points[0].t < cutoff) points.shift();
    draw();
    if (points.length) requestAnimationFrame(loop);
    else { running = false; last = null; }
  }

  landing.addEventListener("pointermove", (e) => {
    if (landing.classList.contains("is-leaving")) return;
    const r = landing.getBoundingClientRect();
    addPoint(e.clientX - r.left, e.clientY - r.top);
  });
  landing.addEventListener("pointerleave", () => { last = null; });
  landing.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
    last = null;
    const r = landing.getBoundingClientRect();
    addPoint(e.clientX - r.left, e.clientY - r.top);
  });

  img.onload = resize;
  window.addEventListener("resize", resize);
  resize();
})();

/* =========================================================
   2. ENTER SITE
   ========================================================= */
(function enterSite() {
  const landing = document.getElementById("landing");
  const home = document.getElementById("home");

  // Every visit opens on the landing page. If the visitor arrived on a
  // section link (e.g. index.html#artists from another page), remember it,
  // keep the page at the top for now, and go there once they press Enter.
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  let pendingTarget = null;
  if (location.hash.length > 1) {
    try { pendingTarget = document.querySelector(location.hash); } catch (e) {}
    history.replaceState(null, "", location.pathname + location.search);
  }
  window.scrollTo(0, 0);

  function enter() {
    landing.classList.add("is-leaving");
    landing.setAttribute("aria-hidden", "true");
    home.removeAttribute("aria-hidden");
    document.body.classList.remove("is-landing");
    document.body.classList.add("is-home");
    startHome();
    if (pendingTarget && pendingTarget.id !== "top") {
      const t = pendingTarget;
      setTimeout(() => t.scrollIntoView({ behavior: "smooth" }), 400);
    }
    pendingTarget = null;
  }

  document.getElementById("enterSite").addEventListener("click", () => { window.scrollTo(0, 0); enter(); });
})();

let homeStarted = false;
function startHome() {
  if (homeStarted) return;
  homeStarted = true;
  startFloating();
  initMagnet();
  initReveal();
  artists.start();
  slider.start();
}

/* =========================================================
   3. HERO — soft, staggered float
   ========================================================= */
function startFloating() {
  if (reduceMotion) return;
  document.querySelectorAll(".circle").forEach((c, i) => {
    // stagger entrance, then hand over to the float animation
    c.style.transitionDelay = `${0.25 + i * 0.09}s`;
    setTimeout(() => {
      c.style.setProperty("--delay", `${(i * 0.43) % 2.2}s`);
      c.classList.add("is-floating");
    }, 1700 + i * 90);
  });
}

/* ---------------------------------------------------------
   3b. MAGNET — circles are pulled toward the cursor when it
   comes near, and spring back when it leaves. Uses the CSS
   `translate`/`scale` properties so it stacks on top of the
   float animation (which uses `transform`). Mouse only.
   --------------------------------------------------------- */
function initMagnet() {
  if (isTouch || reduceMotion) return;
  const hero = document.querySelector(".hero");
  const items = [...document.querySelectorAll(".circle")].map((el) => ({ el, x: 0, y: 0, s: 1 }));
  const PULL = 0.45;   // how strongly a circle follows the cursor
  const RANGE = 120;   // px beyond the circle's edge where the pull starts
  let mx = -1e5, my = -1e5, raf = 0;

  hero.addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; kick(); });
  hero.addEventListener("pointerleave", () => { mx = my = -1e5; kick(); });
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }

  function tick() {
    raf = 0;
    let moving = false;
    for (const it of items) {
      const r = it.el.getBoundingClientRect();
      const radius = r.width / 2 / it.s;
      const cx = r.left + r.width / 2 - it.x;     // resting centre (minus our own offset)
      const cy = r.top + r.height / 2 - it.y;
      const dx = mx - cx, dy = my - cy;
      const dist = Math.hypot(dx, dy);
      const reach = radius + RANGE;
      let tx = 0, ty = 0, ts = 1;
      if (dist < reach) {
        const f = 1 - dist / reach;
        const ease = f * f * (3 - 2 * f);         // smoothstep falloff
        tx = dx * PULL * ease;
        ty = dy * PULL * ease;
        if (dist < radius) ts = 1.06;
      }
      it.x += (tx - it.x) * 0.12;
      it.y += (ty - it.y) * 0.12;
      it.s += (ts - it.s) * 0.12;
      if (Math.abs(tx - it.x) > 0.05 || Math.abs(ty - it.y) > 0.05 || Math.abs(ts - it.s) > 0.001) moving = true;
      it.el.style.translate = `${it.x.toFixed(2)}px ${it.y.toFixed(2)}px`;
      it.el.style.scale = it.s.toFixed(4);
      it.el.classList.toggle("is-magnet", dist < radius);
    }
    if (moving) kick();
  }
}

/* ---------------------------------------------------------
   4b. Soft hover on the slide image: the pill drifts toward
   the cursor while the painting inside drifts the other way.
   --------------------------------------------------------- */
function initSlideHover(slides) {
  if (isTouch || reduceMotion) return;
  slides.forEach((slide) => {
    const media = slide.querySelector(".slide__media");
    const pill = slide.querySelector(".slide__pill");
    const img = pill.querySelector("img");
    media.addEventListener("pointermove", (e) => {
      const r = media.getBoundingClientRect();
      const rx = (e.clientX - r.left) / r.width - 0.5;   // -0.5 … 0.5
      const ry = (e.clientY - r.top) / r.height - 0.5;
      pill.style.translate = `${(rx * 22).toFixed(1)}px ${(ry * 22).toFixed(1)}px`;
      img.style.translate = `${(-rx * 18).toFixed(1)}px ${(-ry * 18).toFixed(1)}px`;
    });
    media.addEventListener("pointerleave", () => { pill.style.translate = ""; img.style.translate = ""; });
  });
}

/* =========================================================
   4. RECENT WORKS SLIDER
   ========================================================= */
const slider = (function () {
  const root = document.getElementById("slider");
  const track = document.getElementById("sliderTrack");
  const cursor = document.getElementById("dragCursor");
  const total = RECENT_WORKS.length;
  const pad = (n) => String(n).padStart(2, "0");

  track.innerHTML = RECENT_WORKS.map((s, i) => `
    <article class="slide${i === 0 ? " is-active" : ""}" aria-roledescription="slide" aria-label="${i + 1} of ${total}">
      <div class="slide__text">
        <p class="slide__count">${pad(i + 1)}/${pad(total)}<img src="assets/dot.svg" width="5" height="5" alt="" /></p>
        <p class="slide__by">Recent Works by</p>
        <h3 class="slide__name">${s.artist.join("<br />")}</h3>
        <p class="slide__date">${s.date}</p>
      </div>
      <div class="slide__media"><div class="slide__pill"><img src="${s.image}" alt="Recent work by ${s.artist.join(" ")}" draggable="false" loading="lazy" /></div></div>
    </article>`).join("");

  const slides = [...track.children];
  initSlideHover(slides);
  let index = 0, timer = null, startX = 0, dx = 0, dragging = false, hovering = false;

  function go(i) {
    index = (i + total) % total;
    track.style.transform = `translateX(${-index * 100}%)`;
    slides.forEach((s, k) => s.classList.toggle("is-active", k === index));
  }
  function restart() {
    clearInterval(timer);
    if (!reduceMotion) timer = setInterval(() => { if (!dragging && !hovering) go(index + 1); }, SLIDER_INTERVAL);
  }

  root.addEventListener("pointerdown", (e) => {
    dragging = true; startX = e.clientX; dx = 0;
    track.classList.add("is-dragging");
    cursor.classList.add("is-pressed");
    root.setPointerCapture(e.pointerId);
  });
  root.addEventListener("pointermove", (e) => {
    cursor.style.translate = `${e.clientX}px ${e.clientY}px`;
    if (!dragging) return;
    dx = e.clientX - startX;
    track.style.transform = `translateX(calc(${-index * 100}% + ${dx}px))`;
  });
  function end() {
    if (!dragging) return;
    dragging = false;
    track.classList.remove("is-dragging");
    cursor.classList.remove("is-pressed");
    const threshold = Math.min(120, root.clientWidth * 0.12);
    if (dx < -threshold) go(index + 1);
    else if (dx > threshold) go(index - 1);
    else go(index);
    restart();
  }
  root.addEventListener("pointerup", end);
  root.addEventListener("pointercancel", end);
  root.addEventListener("pointerenter", (e) => { hovering = true; if (e.pointerType === "mouse") cursor.classList.add("is-visible"); });
  root.addEventListener("pointerleave", () => { hovering = false; cursor.classList.remove("is-visible"); });

  root.tabIndex = 0;
  root.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { go(index + 1); restart(); }
    if (e.key === "ArrowLeft") { go(index - 1); restart(); }
  });

  return { start: restart };
})();

/* =========================================================
   5. FEATURED ARTISTS — rotate along an arc every 3s
   Slot positions are measured from Figma (in design px,
   relative to the centre pill). Slots ±4 are off-stage.
   ========================================================= */
const artists = (function () {
  const stage = document.getElementById("artistStage");
  const info = document.getElementById("artistInfo");
  const nameEl = document.getElementById("artistName");
  const bioEl = document.getElementById("artistBio");
  const N = ARTISTS.length;

  const SLOTS = {
    0: { x: 0,    y: 0,   r: 0,   z: 5 },
    1: { x: 222,  y: 23,  r: 15,  z: 4 },
    2: { x: 438,  y: 87,  r: 25,  z: 3 },
    3: { x: 628,  y: 190, r: 25,  z: 2 },
    4: { x: 800,  y: 330, r: 35,  z: 1, o: 0 },
  };
  const slotStyle = (s) => {
    const p = SLOTS[Math.abs(s)], sign = Math.sign(s) || 1;
    return { x: p.x * sign, y: p.y, r: p.r * sign, z: p.z, o: p.o ?? 1 };
  };

  // 9 elements cover slots -4..4; images reassigned as they wrap.
  let center = 0;
  const els = [];
  for (let s = -4; s <= 4; s++) {
    const el = document.createElement("div");
    el.className = "artist-pill";
    el.innerHTML = `<img alt="" draggable="false" loading="lazy" />`;
    el.dataset.slot = s;
    stage.appendChild(el);
    els.push(el);
  }

  function setArtist(el, s) {
    const a = ARTISTS[(((center + s) % N) + N) % N];
    const im = el.firstElementChild;
    if (im.getAttribute("src") !== a.image) im.src = a.image;
    im.alt = a.name;
  }
  function place(el, s) {
    const p = slotStyle(s);
    el.style.setProperty("--x", p.x);
    el.style.setProperty("--y", p.y);
    el.style.setProperty("--r", `${p.r}deg`); // left side −15/−25°, right side +15/+25° (Figma)
    el.style.setProperty("--z", p.z);
    el.style.setProperty("--o", p.o);
    el.classList.toggle("is-center", s === 0);
  }
  function updateInfo(animate) {
    const a = ARTISTS[center];
    if (!animate) { nameEl.textContent = a.name; bioEl.textContent = a.bio; return; }
    info.classList.add("is-changing");
    setTimeout(() => {
      nameEl.textContent = a.name; bioEl.textContent = a.bio;
      info.classList.remove("is-changing");
    }, 450);
  }

  els.forEach((el) => { const s = +el.dataset.slot; setArtist(el, s); place(el, s); });
  updateInfo(false);

  function step() {
    center = (center + 1) % N;
    els.forEach((el) => {
      let s = +el.dataset.slot - 1;
      if (s < -4) {
        // wrap: jump (hidden) from far left to far right, no animation
        s = 4;
        el.classList.add("no-anim");
        setArtist(el, s);
        place(el, s);
        void el.offsetWidth;
        el.classList.remove("no-anim");
      } else {
        place(el, s);
      }
      el.dataset.slot = s;
    });
    updateInfo(true);
  }

  let timer = null, paused = false;
  stage.addEventListener("mouseenter", () => (paused = true));
  stage.addEventListener("mouseleave", () => (paused = false));
  document.addEventListener("visibilitychange", () => (paused = document.hidden));

  return {
    start() {
      if (reduceMotion) return;
      clearInterval(timer);
      timer = setInterval(() => { if (!paused) step(); }, ARTIST_INTERVAL);
    },
  };
})();

/* =========================================================
   6. MENU + SCROLL REVEAL
   ========================================================= */
(function wireLinks() {
  document.querySelectorAll("[data-link]").forEach((a) => {
    let url = LINKS[a.dataset.link];
    if (!url) {
      const label = a.dataset.label || a.textContent.trim();
      a.href = `coming-soon.html?page=${encodeURIComponent(label)}`;
      return;
    }
    // On the home page, keep section links as plain #anchors so they scroll instead of reloading.
    if (url.startsWith("index.html#")) url = url.slice("index.html".length);
    a.href = url;
    if (/^https?:\/\//.test(url)) { a.target = "_blank"; a.rel = "noopener"; }
  });
})();

(function menu() {
  const m = document.getElementById("menu");
  const open = () => { m.classList.add("is-open"); m.removeAttribute("aria-hidden"); document.body.classList.add("menu-open"); };
  const close = () => { m.classList.remove("is-open"); m.setAttribute("aria-hidden", "true"); document.body.classList.remove("menu-open"); };
  document.getElementById("openMenu").addEventListener("click", open);
  m.querySelectorAll("[data-close-menu]").forEach((b) => b.addEventListener("click", close));
  m.querySelectorAll(".menu__list a").forEach((a) => a.addEventListener("click", close));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
})();

function initReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) || reduceMotion) { items.forEach((i) => i.classList.add("is-in")); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
  }, { threshold: 0.15 });
  items.forEach((i, k) => { i.style.transitionDelay = `${(k % 3) * 0.08}s`; io.observe(i); });
}
