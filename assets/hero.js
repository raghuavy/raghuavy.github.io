/* The living hero: every page opens on its own museum film.

   Each figure is a real 3D scan from Oliver Laric's Three D Scans project, which
   publishes its scans without copyright restrictions. Each was lit like a statue
   under a single gallery spot, filmed on a slow seamless orbit, and graded like an
   archival reel: soft old lens, halation on the highlights, a film curve,
   projector flicker, and gate weave. The black of every film is the page's own
   #050505, so it melts into the page.

     home      athena    Athena, the Minerva of Arezzo
     work      penelope  Penelope, the weaver of Ithaca
     research  plato     Herm of Plato
     about     epicurus  Double herm of Epicurus and Metrodorus
     contact   hermes    Hermes fastening his sandal (the Lysippos type)
     404       hermes

   The page names its figure on <html data-film="...">. Two cuts of each 24 second
   loop sit next to this script:
     <figure>-wide.mp4  1920 x 1080, head on the right third, for wide screens
     <figure>-tall.mp4  1080 x 1920, head in the top third, for phones
   with a matching still for each (<figure>-wide.webp, <figure>-tall.webp), the
   first frame of the loop with grain baked in. The still shows first and stays as
   the fallback: reduced motion, Save-Data, autoplay refused, or any error, and the
   page simply keeps the still.

   Each film keeps its own place in its loop: on leaving a page this saves the
   frame on screen and the film's time under that figure's name, carry.js puts that
   frame up when you come back to the page, before it paints, and the film resumes
   from there. Moving to a page with a different figure, the statues dissolve one
   into the next in the page crossfade. A figure seen for the first time starts at
   its .hero-art data-start (seconds).

   This script picks the cut for the screen, swaps it on rotation, plays it only
   while the hero is on screen and the tab is visible, runs the timecode in the
   hero's foot, and draws live film grain, dust, and the odd scratch on top.
   "Pause motion" (site.js) freezes all of it. */
(function () {
  "use strict";

  // the films sit next to this script, so find them from its own address; that
  // keeps the 404 page working at any depth
  var me = document.currentScript && document.currentScript.src;
  var BASE = me ? me.replace(/[^\/]*$/, "") : "assets/";

  var hero = document.querySelector(".hero");
  var art = hero && hero.querySelector(".hero-art");
  var film = art && art.querySelector(".hero-film");
  var grainCv = art && art.querySelector(".hero-grain");
  var dustCv = art && art.querySelector(".hero-dust");
  var tc = hero && hero.querySelector(".hero-tc");
  if (!art) return;
  var START = parseFloat(art.getAttribute("data-start")) || 0;
  var FIG = (document.documentElement.getAttribute("data-film") || "hermes").replace(/[^a-z0-9-]/g, "");
  var KEY = "hero-film-" + FIG;
  var carried = null;
  if (root0().classList.contains("carry")) {
    try { carried = JSON.parse(sessionStorage.getItem(KEY) || "null"); } catch (e) { carried = null; }
    // a reload or a quick hop keeps running through the page load; coming back
    // later picks up on the very frame you left, which carry.js is showing
    if (carried) {
      var away = (Date.now() - carried.at) / 1000;
      START = carried.t + (carried.playing && away < 3 ? away : 0);
    }
  }
  function root0() { return document.documentElement; }

  var root = document.documentElement;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var conn = navigator.connection;
  var saveData = !!(conn && conn.saveData);
  var tallQuery = window.matchMedia("(max-aspect-ratio: 1/1)");
  function motionOn() { return !reduced && !root.classList.contains("motion-off"); }

  // iOS can forget that the hero clips the fixed art after a rotation
  // (WebKit bug 221261); flipping its position for one frame repaints the clip
  var wasWide = window.innerWidth > window.innerHeight;
  window.addEventListener("resize", function () {
    var wide = window.innerWidth > window.innerHeight;
    if (wide === wasWide) return;
    wasWide = wide;
    art.style.position = "absolute";
    requestAnimationFrame(function () { art.style.position = ""; });
  });

  /* ---------- state shared by the film and the grain ---------- */
  var onScreen = true;
  function running() { return motionOn() && onScreen && !document.hidden; }

  /* ---------- the film ---------- */
  var cut = null;
  function pickCut() {
    if (!film || saveData) return;
    var want = tallQuery.matches ? "tall" : "wide";
    if (want === cut) return;
    var t = cut ? film.currentTime : START;  // keep the place in the loop across a rotation
    cut = want;
    art.classList.remove("is-live");
    film.src = BASE + FIG + "-" + cut + ".mp4";
    film.load();
    film.addEventListener("loadedmetadata", function once() {
      film.removeEventListener("loadedmetadata", once);
      if (t) { try { film.currentTime = t % (film.duration || 24); } catch (e) {} }
      sync();
    });
  }

  function sync() {
    if (film && cut) {
      if (running()) {
        var p = film.play();
        if (p && p.catch) p.catch(function () {});   // autoplay refused: the still stays
      } else if (!film.paused) {
        film.pause();
      }
    }
    if (running()) startGrain(); else stopGrain();
  }

  /* ---------- carry the film to the next page ----------
     the frame on screen goes to sessionStorage as a small JPEG, with the time */
  function saveFrame() {
    if (!film || !cut || film.readyState < 2 || !film.videoWidth) return;
    try {
      var k = cut === "wide" ? 960 / film.videoWidth : 540 / film.videoWidth;
      var c = document.createElement("canvas");
      c.width = Math.round(film.videoWidth * k);
      c.height = Math.round(film.videoHeight * k);
      c.getContext("2d").drawImage(film, 0, 0, c.width, c.height);
      sessionStorage.setItem(KEY, JSON.stringify({
        cut: cut, t: film.currentTime, at: Date.now(), playing: !film.paused,
        img: c.toDataURL("image/jpeg", 0.74)
      }));
    } catch (e) {}
  }
  window.addEventListener("pagehide", saveFrame);
  // pageswap fires just before the browser snapshots the page for the crossfade
  window.addEventListener("pageswap", saveFrame);

  if (film) {
    film.muted = true;
    film.defaultMuted = true;
    film.playsInline = true;
    film.loop = true;
    film.addEventListener("playing", function () { art.classList.add("is-live"); });
    film.addEventListener("error", function () { art.classList.remove("is-live"); });
  }

  /* ---------- grain, dust, and scratches ----------
     Grain is a few tiles of noise, shuffled and offset every frame (24 a second,
     like the film) and laid over the art in overlay, so it lives in the greys of
     the marble the way real grain does. Dust and scratches sit on their own
     layer so they show against the black too. */
  var GRAIN_TILE = 160, GRAIN_FRAMES = 6, FPS = 24;
  var gctx = grainCv && grainCv.getContext("2d");
  var dctx = dustCv && dustCv.getContext("2d");
  var tiles = [];
  var scratch = null, specks = [];

  function makeTiles() {
    if (!gctx || tiles.length) return;
    for (var f = 0; f < GRAIN_FRAMES; f++) {
      var c = document.createElement("canvas");
      c.width = c.height = GRAIN_TILE;
      var x = c.getContext("2d"), img = x.createImageData(GRAIN_TILE, GRAIN_TILE), d = img.data;
      for (var i = 0; i < d.length; i += 4) {
        // roughly gaussian around mid grey, so overlay leaves the average alone
        var n = (Math.random() + Math.random() + Math.random() - 1.5) * 70;
        var v = Math.max(0, Math.min(255, 128 + n));
        d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255;
      }
      x.putImageData(img, 0, 0);
      tiles.push(gctx.createPattern(c, "repeat"));
    }
  }

  function size() {
    var w = art.clientWidth, h = art.clientHeight;
    // grain at half resolution is plenty and looks like film, not pixels
    [grainCv, dustCv].forEach(function (c) {
      if (!c) return;
      var cw = Math.max(1, Math.round(w / 2)), ch = Math.max(1, Math.round(h / 2));
      if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; }
    });
  }

  function drawGrain() {
    if (!gctx || !tiles.length) return;
    var w = grainCv.width, h = grainCv.height;
    gctx.setTransform(1, 0, 0, 1, 0, 0);
    gctx.fillStyle = tiles[(Math.random() * tiles.length) | 0];
    gctx.translate(-Math.random() * GRAIN_TILE, -Math.random() * GRAIN_TILE);
    gctx.fillRect(0, 0, w + GRAIN_TILE, h + GRAIN_TILE);
  }

  function drawDust() {
    if (!dctx) return;
    var w = dustCv.width, h = dustCv.height;
    dctx.clearRect(0, 0, w, h);
    // dust: a speck or two on some frames, gone on the next, like the real thing
    if (Math.random() < 0.35) {
      var k = 1 + ((Math.random() * 3) | 0);
      for (var i = 0; i < k; i++) {
        specks.push({
          x: Math.random() * w, y: Math.random() * h,
          r: 0.4 + Math.random() * Math.random() * 2.2,
          a: 0.15 + Math.random() * 0.35, light: Math.random() < 0.7,
          hair: Math.random() < 0.08, ang: Math.random() * Math.PI, len: 4 + Math.random() * 14
        });
      }
    }
    specks.forEach(function (s) {
      dctx.fillStyle = dctx.strokeStyle = s.light ? "rgba(235,235,230," + s.a + ")" : "rgba(0,0,0," + (s.a + 0.2) + ")";
      if (s.hair) {
        dctx.lineWidth = 0.6;
        dctx.beginPath();
        dctx.moveTo(s.x, s.y);
        dctx.quadraticCurveTo(s.x + Math.cos(s.ang) * s.len * 0.6, s.y + Math.sin(s.ang + 0.8) * s.len * 0.6,
          s.x + Math.cos(s.ang) * s.len, s.y + Math.sin(s.ang) * s.len);
        dctx.stroke();
      } else {
        dctx.beginPath();
        dctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        dctx.fill();
      }
    });
    specks = specks.filter(function () { return Math.random() < 0.25; });

    // a scratch: now and then a thin line runs down the frame for a second or so
    if (!scratch && Math.random() < 1 / (FPS * 7)) {
      scratch = { x: w * (0.15 + Math.random() * 0.8), life: FPS * (0.6 + Math.random() * 1.4), a: 0.1 + Math.random() * 0.14 };
    }
    if (scratch) {
      scratch.x += (Math.random() - 0.5) * 1.4;
      dctx.fillStyle = "rgba(230,230,225," + (scratch.a * (0.6 + Math.random() * 0.4)) + ")";
      dctx.fillRect(scratch.x, 0, 0.8, h);
      if (--scratch.life <= 0) scratch = null;
    }
  }

  /* ---------- timecode ----------
     hours:minutes:seconds:frames of the film, at its 24 frames a second */
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function drawTc() {
    if (!tc) return;
    var s = film && cut ? film.currentTime || 0 : 0;
    var f = Math.floor(s * FPS);
    tc.textContent = "TC " + pad(Math.floor(f / (FPS * 3600))) + ":" + pad(Math.floor(f / (FPS * 60)) % 60)
      + ":" + pad(Math.floor(f / FPS) % 60) + ":" + pad(f % FPS);
  }

  var timer = 0, last = 0, rafId = 0;
  function tick(now) {
    rafId = 0;
    if (!running()) return;
    if (now - last >= 1000 / FPS - 2) { last = now; drawGrain(); drawDust(); drawTc(); }
    rafId = requestAnimationFrame(tick);
  }
  function startGrain() { if (!rafId) rafId = requestAnimationFrame(tick); }
  function stopGrain() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    drawTc();
    if (dctx) dctx.clearRect(0, 0, dustCv.width, dustCv.height);   // a still frame keeps its grain, not its dust
  }

  /* ---------- wire it up ---------- */
  size();
  makeTiles();
  drawGrain();                       // even the still gets grain
  window.addEventListener("resize", function () {
    clearTimeout(timer);
    timer = setTimeout(function () { size(); drawGrain(); }, 120);
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      onScreen = entries[entries.length - 1].isIntersecting;
      sync();
    }).observe(hero);
  }
  document.addEventListener("visibilitychange", sync);
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ["class"] });

  if (!reduced && !saveData) {
    pickCut();
    if (tallQuery.addEventListener) tallQuery.addEventListener("change", pickCut);
    else if (tallQuery.addListener) tallQuery.addListener(pickCut);
  }
  sync();
})();
