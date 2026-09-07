# atparisi.com

Personal site for Alex Parisi, hosted on GitHub Pages. Plain static HTML, CSS and JavaScript with no build step.

- `index.html` — home: experience, education, skills.
- `html/projects.html` — side projects.
- `html/wiki.html` and `html/*.html` — wiki entries. Filter pages use `js/biquad.js` for the interactive Bode plots.
- `template/wiki_entry.html` — copy into `html/` to start a new wiki entry, then add a link to it in the sidebar of the other wiki pages and a card on `wiki.html`.
- `css/site.css` — the whole design system (light and dark via `data-theme` on `<html>`).
- `vid/` — project demo videos (mp4). Poster frames are in `img/`.
- `html/korea-china-2026.html` — photo album. Web-sized copies live in `img/travel/korea-china-2026/` (full + thumb) and `vid/korea-china-2026/`; the HEIC/HEVC originals are git-ignored.

Preview locally with any static server, for example:

```sh
python3 -m http.server 8000
```
