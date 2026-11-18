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

   Every film is an orbit around its scan, so the film's time is the statue's
   angle, and scrolling through the hero turns the statue: down rolls it on
   through its orbit, up rolls it back, and when the scrolling stops the film
   plays on from there (see "scroll turns the statue" below).

   This script picks the cut for the screen, swaps it on rotation, plays it only
   while the hero is on screen and the tab is visible, turns it with the scroll,
   runs the timecode in the hero's foot, and draws live film grain, dust, and the
   odd scratch on top. "Pause motion" (site.js) freezes all of it. */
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
  var turning = false;   // the scroll is driving the film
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
    // ?v= changes whenever the films are re-cut, so no one scrubs a stale copy
    film.src = BASE + FIG + "-" + cut + ".mp4?v=2";
    // the whole loop is wanted in memory, since scrolling can seek anywhere in it
    film.preload = "auto";
    film.load();
    film.addEventListener("loadedmetadata", function once() {
      film.removeEventListener("loadedmetadata", once);
      if (t) { try { film.currentTime = t % (film.duration || 24); } catch (e) {} }
      sync();
    });
  }

  function sync() {
    if (film && cut) {
      if (running() && !turning) {   // while the scroll is turning it, the film holds still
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

  /* ---------- scroll turns the statue ----------
     Scrolling through the hero winds the film: TURN seconds of the orbit go by
     for each screen of scroll, forward going down and back going up, so the
     statue rolls round as the page lifts off it and rolls back as you return.
     The turn eases after the scroll (EASE), so a flick of the wheel swings the
     figure round and settles instead of stepping, and once the scrolling stops
     the film plays on from wherever it came to rest.

     Only scroll inside the hero counts; below it the film is covered. It only
     takes over once the film is live, so the still (reduced motion, Save-Data,
     autoplay refused) never moves, and "Pause motion" stops it like the rest.
     Seeks go one at a time, the next asked for only when the last has landed,
     and the films are cut with a key frame every half second (12 frames, no
     B-frames), so each seek decodes a handful of frames at most. */
  // seconds of film per screen of scroll: the whole 24 second orbit, since the
  // head is covered about two thirds of the way down and should swing from one
  // side to the other before it goes
  var TURN = 24;
  var EASE = 90;    // ms the turn takes to catch up most of the way to the scroll
  var want = 0, shown = 0, lastP = 0, restTimer = 0, turnRaf = 0, turnLast = 0;

  function heroPos() {
    var y = window.scrollY || window.pageYOffset || 0;
    return Math.max(0, Math.min(y, hero.offsetHeight));
  }
  function loopLen() { return film.duration && isFinite(film.duration) ? film.duration : 24; }
  function wrap(t) { var d = loopLen(); return ((t % d) + d) % d; }
  function off(t) {   // how far the frame on screen is from time t, round the loop
    var d = Math.abs(wrap(t) - film.currentTime);
    return Math.min(d, loopLen() - d);
  }

  function onScroll() {
    var p = heroPos(), dp = p - lastP;
    lastP = p;
    if (!dp || !film || !cut || !running() || !art.classList.contains("is-live")) return;
    if (!turning) {
      turning = true;
      want = shown = film.currentTime;
      film.pause();
    }
    want += dp / window.innerHeight * TURN;
    clearTimeout(restTimer);
    restTimer = setTimeout(rest, 160);
    if (!turnRaf) { turnLast = 0; turnRaf = requestAnimationFrame(turnTick); }
  }

  function turnTick(now) {
    turnRaf = 0;
    if (!turning) return;
    var dt = turnLast ? Math.min(now - turnLast, 100) : 16;
    turnLast = now;
    shown += (want - shown) * (1 - Math.exp(-dt / EASE));
    if (Math.abs(want - shown) < 0.004) shown = want;
    if (!film.seeking && off(shown) > 0.5 / FPS) film.currentTime = wrap(shown);
    turnRaf = requestAnimationFrame(turnTick);
  }

  function rest() {
    // let the turn land on its last frame before the film plays on
    if (running() && (shown !== want || film.seeking || off(want) > 0.5 / FPS)) {
      restTimer = setTimeout(rest, 50);
      return;
    }
    turning = false;
    if (turnRaf) { cancelAnimationFrame(turnRaf); turnRaf = 0; }
    sync();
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
    timer = setTimeout(function () { size(); drawGrain(); lastP = heroPos(); }, 120);
  });
  lastP = heroPos();   // a page that opens part way down starts turning from there
  if (film) window.addEventListener("scroll", onScroll, { passive: true });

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
