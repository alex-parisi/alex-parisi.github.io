# atparisi.com

Personal site for Alex Parisi, hosted on GitHub Pages. Plain static HTML, CSS and JavaScript with no build step.

The look is a late-90s / early-2000s personal homepage on purpose: tiled starfield background, Comic Sans, `<font>`, `bgcolor` and `border="1"` tables, an animated rainbow title GIF, rollover nav buttons, a hit counter and 88x31 buttons. Every page shares the same header / nav / footer chrome, so when you change it, change it everywhere (a find-and-replace across `index.html`, `html/*.html` and `template/wiki_entry.html` does the job).

- `index.html` — home: intro, experience, education, skills, patents, photo album teaser.
- `html/projects.html` — side projects, one bordered box each. `js/brownian_motion.js` draws the WebGL demo.
- `html/wiki.html` and `html/*.html` — wiki entries. Filter pages use `js/biquad.js` for the interactive Bode plots (the oscilloscope colours come from the CSS custom properties at the top of `css/site.css`), highlight.js for code and MathJax for formulae.
- `template/wiki_entry.html` — copy into `html/` to start a new wiki entry, then add it to the "Wiki · Contents" box on every wiki page and to the list on `wiki.html`.
- `html/korea-china-2026.html` — photo album, a 4-column thumbnail table per place; `js/gallery.js` is the lightbox. Web-sized copies live in `img/travel/korea-china-2026/` (full + thumb) and `vid/korea-china-2026/`; the HEIC/HEVC originals are git-ignored.
- `css/site.css` — the little CSS that tags can't do: fonts, code blocks, the filter lab, the lightbox, one media query.
- `js/site.js` — the visitor counter (localStorage) and the footer year. `js/trail.js` is the cursor sparkle trail.
- `img/gfx/` — the graphics: `title.gif`, `rainbow.gif`, `stars.gif`, rollover `btn_*.gif`, `globe.gif`, 88x31 badges, 16x16 pixel icons, hit-counter digits. Generated with Pillow; hand-edit or regenerate as you like.
- `favicon.ico` — 16x16.
- `vid/` — project demo videos (mp4). Poster frames are in `img/`.

Preview locally with any static server, for example:

```sh
python3 -m http.server 8000
```
