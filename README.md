# avyuktraghuvanshi.com

Personal site. Static HTML, CSS, and JavaScript. No build step, no framework,
no package manager.

Work, Research, and About build themselves from one markdown file, so adding a
project or a paper means editing `content/site.md` and pushing. Nothing else
needs touching.

## Structure

```
index.html          home: the Athena film hero, then the interactive silicon die and the RTL to GDSII rail
                    (every page opens on its own film hero; the markup is repeated in each page)
work.html           shell, filled from content/site.md
research.html       shell, filled from content/site.md
about.html          shell, filled from content/site.md
contact.html        contact
content/
  site.md           ALL the content for work, research, and about
assets/
  site.css          every style, all colours as CSS variables at the top
  site.js           sticky nav, scroll reveal, and the motion toggle, loaded on every page
  content.js        markdown parser and renderers
  die.js            the 3D die and the flow rail, index.html only
  chirp.js          the strain trace, research.html only
  posit.js          the posit8 decoder, encoder, and accuracy plot
  hero.js           plays the page's hero film, turns the statue with the scroll, and draws live grain and dust over it (see "Hero art")
  carry.js          puts a page's film back on the frame you left it on, before the page paints
  fonts/            Cormorant Garamond, Inter, JetBrains Mono, self-hosted (SIL OFL 1.1)
  <figure>-wide.mp4   a hero film, 1920 x 1080, for wide screens (athena, penelope, plato, epicurus, hermes)
  <figure>-tall.mp4   the same loop cut 1080 x 1920, for phones
  <figure>-wide.webp  the first frame of each cut, shown at once and kept as the fallback
  <figure>-tall.webp
```

## The posit lab

`assets/posit.js` is a real posit8 (es = 2) implementation, not a mock up:
a decoder, a round to nearest even encoder that saturates instead of
overflowing, and the tapered accuracy plot. It exposes `window.posit8` with
`decode`, `encode`, and the full 256 entry table if you want to use it from the
console.

It is checked against the reference values for maxpos, minpos, 1.0 and the
codes around it, monotonicity across all 127 positive codes, two's complement
symmetry, and a full round trip over every code. Encoding is verified to return
the true nearest value on random inputs across sixteen decades.

If you change the SystemVerilog codec, this is the thing to keep in step with
it.

## Running it locally

`content/site.md` is loaded with `fetch()`, and browsers block that on
`file://`. Double clicking the HTML shows a notice instead of the content. Serve
the folder instead:

```
cd <this folder>
python3 -m http.server 8000
```

Then open `http://localhost:8000`. On GitHub Pages it works with no extra setup.

## Adding content

Open `content/site.md`. The format guide is in a comment at the top of that
file. Short version:

- `#` starts a section (one block on one page)
- `##` starts an entry inside it
- `key: value` sets a field, lowercase key, no spaces in the key
- `-` starts a bullet, anything else is prose

To add a project, copy any `##` block in the Chips section, change the words,
and save. Order on the page follows order in the file. To add a whole new block
to a page, copy a `#` block and set `page:` to `work`, `research`, or `about`.

Two conventions worth remembering:

- `specs:` and `metrics:` take `label = value` pairs separated by `|`
- a `*` at the end of a spec value turns it white with a check mark, for
  results that passed

## What still lives in HTML

Deliberately, so the home page works even without a server:

- the hero, the hub cards, and the featured project on `index.html`
- the page titles and intro paragraphs at the top of each page
- everything on `contact.html`

If you replace the featured project on the home page, update the matching entry
in `content/site.md` too.

## Deploying to GitHub Pages

1. Push these files to the root of a repo.
2. Settings, then Pages, then set the source to the `main` branch and `/ (root)`.
3. Wait for the build, then open the URL Pages gives you.

## Resume links

The two buttons on `contact.html` point at:

```
Avyukt_Raghuvanshi_Resume_Hardware.pdf
Avyukt_Raghuvanshi_Resume_Software.pdf
```

Drop those PDFs in the same folder as the HTML files, or rename the links.

## Search engines

The site lives at https://raghuavy.github.io/, which only works while this repo
is named `raghuavy.github.io`. Every page has a canonical tag pointing at that
address, and `index.html` carries a JSON-LD block (Person, ProfilePage, and the
two organizations) that tells Google who the site is about. Keep that block in
step with the visible text when your role or links change.

- `sitemap.xml` lists the five pages. Add any new page there and give it a
  canonical tag like the others.
- `google0acc50ce945cb379.html` keeps the site verified in Google Search
  Console. Do not delete it.
- `404.html` forwards old `/about_me/...` links to the same page at the root.

## Changing the look

The theme is Hermes, the messenger: fully monochrome and edge to edge. Every
page opens on its own film of a figure from Greek myth and thought, and
everything below it runs the full width of the screen. There is no max width; `.wrap` is the screen less a
gutter (`--gutter`) that grows with it. Everything visual is a variable in the
`:root` block at the top of `assets/site.css`.

The UI is abstract and drafted:

- registration marks: panels, cards, figures, and buttons are open hairline
  frames with a tick on each corner (`--rs` sets the tick length, `--tick` its
  colour)
- a hollow index numeral (01, 02, ...) drawn huge behind every section head,
  with the head itself split across the width, title left and words right
- numbered plates for the three hub cards on the home page, which fill solid
  white on hover
- a ruler for the rule above the footer, and the name drawn hollow across the
  whole width at the bottom of every page
- the mark is a winged A: the initial, with three speed lines off its leg for
  Hermes. It is `--mark` in the CSS (nav and eyebrows) and the favicon in each
  page's head

Type is kept sharp: solid white titles (no gradient fills), weight 600 for the
display face, and bright greys for body text. With no colour on the page,
meaning is carried by brightness and marks: ordinary text is grey, measured
values are near white, and results that passed are pure white with a check
mark. The `--acid` variables keep their old names because `chirp.js` and
`posit.js` read them; they are now a silver ladder. The metal stack in the 3D
model is a brightness ladder too, defined in `assets/die.js`, and its legend
colours sit in `index.html`.

Fonts are Cormorant Garamond for display, Inter for body, JetBrains Mono for
anything that behaves like data. They are self-hosted in `assets/fonts/`.

## Hero art

Every page opens on a full screen stage, like a film behind glass: the film is
fixed to the screen and the page scrolls up over it. Each page has its own
figure, chosen for what the page is about, and each is captioned as its own
plate (Fig. I on the home page through Fig. V on contact):

| Page     | Figure                                   | Why                                                          |
| -------- | ---------------------------------------- | ------------------------------------------------------------ |
| Home     | Athena, the Minerva of Arezzo            | wisdom, craft, and strategy; born fully armed, built for what's next |
| Work     | Penelope                                 | the weaver who unwove each night: rip up and reroute          |
| Research | Herm of Plato                            | founder of the Academy, the school that gave us the word academic |
| About    | Double herm of Epicurus and Metrodorus   | two heads on one stone, like EE and Physics                   |
| Contact  | Hermes fastening his sandal              | the messenger                                                 |
| 404      | Hermes                                   | god of roads, and the guide of travellers                    |

A page names its figure on `<html data-film="...">`, and `hero.js` loads
`assets/<figure>-wide.mp4` or `-tall.mp4` to match. The still in each page's
`<picture>` uses the same name.

Each film keeps its own place in its loop. On leaving a page `hero.js` saves the
frame on screen and the time to `sessionStorage` under that figure's name, and
when you come back to the page `assets/carry.js` (in every page's head, so it runs
before the first paint) puts that frame up as the backdrop and the film resumes
from the same moment. Moving to a page with a different figure, the slow
crossfade between pages (the view transition rules at the top of `site.css`)
dissolves one statue into the next. A figure seen for the first time starts at its
`.hero-art` `data-start` (in seconds). Corner ticks frame the stage, and the
hero's foot runs the film's timecode next to the pause button.

Every figure is a real 3D scan from Oliver Laric's Three D Scans project, which
publishes its scans without copyright restrictions. The real time versions of the
scans come from keijiro/ThreeDScans on GitHub.

- Athena is the Minerva of Arezzo, a Hellenistic bronze after the school of
  Praxiteles, found in Arezzo in 1541.
- Penelope, the Herm of Plato, and the double herm of Epicurus and Metrodorus are
  plaster casts in the Institut für Klassische Archäologie, Vienna.
- Hermes is the Lysippos type of "Hermes fastening his sandal", the messenger
  tying his winged sandal before he sets off.

All five are lit the same way, like a gallery statue, with one hard spot from
high on the left and a thin rim light behind, and filmed on a slow orbit around
the head and shoulders. Then each was graded like an archival reel: a soft old
lens that gets softer toward the corners, halation glowing off the highlights, a
film curve with no pure white, vignette, projector flicker, and gate weave.
Everything that moves is a sum of sines with whole cycles per loop, so the 24
seconds loop with no seam. The films' black is the page's `#050505`, so they melt
into the page.

There are two cuts of each loop. The wide one keeps the head on the right third,
clear of the text, and every figure faces into the page, toward the words. The
tall one, for portrait screens, keeps the head in the top third, above the text.
`hero.js` picks the cut for the screen and swaps it on rotation, keeping its place
in the loop.

Grain, dust, and the odd scratch are not in the videos. `hero.js` draws them live
at 24 frames a second on two canvases over the film, which keeps the videos small
(one to three MB each) and the grain crisp at any size.

### Scroll turns the statue

Each film is an orbit around its scan, so the film's time is the statue's angle.
Scrolling through the hero winds the film: down rolls the figure on through its
orbit, up rolls it back, and when the scrolling stops the film plays on from
wherever it came to rest. Two numbers near the top of the scroll section in
`assets/hero.js` set the feel:

- `TURN`, seconds of film per screen of scroll. At 24 the whole orbit goes by in
  one screen, so the head swings from one side to the other before the page
  covers it. Raise it for a faster roll, lower it for a gentler one.
- `EASE`, in milliseconds, how quickly the turn catches up with the scroll. Higher
  is heavier and smoother.

Only scrolling inside the hero counts. The turn only takes over once the film is
playing, so visitors who get the still (reduced motion, Save-Data, autoplay
refused) see no change, and "Pause motion" stops it like everything else.

Scrubbing needs films that seek fast, so every film is cut with a key frame every
half second and no B-frames. If you ever re-cut one, keep those settings:

```
ffmpeg -i in.mp4 -c:v libx264 -preset slower -crf 27 -g 12 -keyint_min 12 \
  -sc_threshold 0 -bf 0 -pix_fmt yuv420p -movflags +faststart -an out.mp4
```

and bump the `?v=` on the film address in `pickCut()` in `assets/hero.js`.

The still (`<figure>-wide.webp` or `<figure>-tall.webp`, the loop's first frame
with grain baked in) shows immediately, and the film fades in over it once it
plays. The film only plays while the hero is on screen and the tab is visible.
"Pause motion" freezes it on the current frame and is remembered on every page.
Visitors who prefer reduced motion, or have Save-Data on, get the still and never
download the film. If autoplay is refused (iOS Low Power Mode, for example), the
still stays.

The framing on screen is `object-position` on `.hero-still` and `.hero-film` in
`assets/site.css`, one value for wide screens and one for tall. Every film is
framed to the same marks, so one value serves them all. `hero.js` finds the films
next to itself, so the 404 page works at any address.

The engraving hero that came before the films, with its WebGL renderer and
texture tools, is in the git history before the commit that added the first film.

## Versioned links

Every page links its CSS and scripts with a version tag (`site.css?v=4`), so a
browser holding an old copy fetches the new one as soon as the HTML changes.
When you change a file in `assets/`, bump the number on every page that loads it.

## One tradeoff to know about

Because the three list pages render their content with JavaScript, that content
is not in the page source. Search engines that run JavaScript index it fine, and
`index.html` is fully static, but if you ever want the work page readable
without JavaScript, the fix is to paste the rendered HTML back into `work.html`
and drop the `content.js` tag.
