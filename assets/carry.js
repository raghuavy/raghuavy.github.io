/* Carries the hero film from page to page.

   When you leave a page, hero.js saves the frame on screen and the film's time
   (sessionStorage, this tab only). This runs in the <head> of the next page,
   before it first paints, and puts that frame up as the hero's backdrop, so the
   statue holds still through the page change while only the words crossfade.
   hero.js then starts the film from the same moment, plus the time the page
   took to load, and fades it in over the frame. */
(function () {
  "use strict";
  try {
    var s = JSON.parse(sessionStorage.getItem("hermes-film") || "null");
    if (!s || !s.img) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var cut = matchMedia("(max-aspect-ratio: 1/1)").matches ? "tall" : "wide";
    if (s.cut !== cut || Date.now() - s.at > 3600e3) return;
    var root = document.documentElement;
    root.classList.add("carry");
    root.style.setProperty("--carry", 'url("' + s.img + '")');
  } catch (e) {}
})();
