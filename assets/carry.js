/* Carries each page's hero film across page changes.

   When you leave a page, hero.js saves the frame on screen and the film's time
   under that page's figure (sessionStorage, this tab only). This runs in the
   <head> of the next page, before it first paints: if you have seen this page's
   figure before in this tab, it puts that frame up as the hero's backdrop, so the
   statue is exactly where you left it. hero.js then resumes the film from that
   moment and fades it in over the frame. A figure you have not seen yet opens on
   its own still. */
(function () {
  "use strict";
  try {
    var root = document.documentElement;
    var fig = root.getAttribute("data-film") || "hermes";
    var s = JSON.parse(sessionStorage.getItem("hero-film-" + fig) || "null");
    if (!s || !s.img) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var cut = matchMedia("(max-aspect-ratio: 1/1)").matches ? "tall" : "wide";
    if (s.cut !== cut || Date.now() - s.at > 3600e3) return;
    root.classList.add("carry");
    root.style.setProperty("--carry", 'url("' + s.img + '")');
  } catch (e) {}
})();
