# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Static sales site (pt-BR) for electric gate motors, spare parts, electrical work and installation. Every call to action opens WhatsApp with a pre-written message. The owner speaks Brazilian Portuguese; site copy, code comments and identifiers are in Portuguese. The interactive style follows https://www.demaispiscinas.com.br/ (the owner's earlier site), especially its "Monte a sua piscina" builder.

The business name is "Perozin & Martins" (Perozin first, at the owner's request: Perozin Instalações Elétricas, already well known in Pompeia, is behind the project). Its identity comes from the company's sticker: yellow lightning bolt with red outline, black lettering, yellow and red band; `cena.js` draws that sticker as a plate on the wall. The service area is only Pompeia for now. Name and city are also hard-coded in `index.html` (`<title>`, meta description and the no-JS fallback text), in addition to `js/config.js`.

## Commands

No build step, dependencies, linter or tests. Open `index.html` directly, or serve the folder with any static server. Syntax check: `node --check js/main.js`.

Deploy: GitHub Pages publishes the root of `main` at https://eo-mathss.github.io/perozin-portoes/, so every push to `main` goes live. The repo is public. When a custom domain is added, update the canonical and `og:url` tags in `index.html`.

## Architecture

- Scripts are classic, not ES modules, so the page also works from `file://`. Load order in `index.html` matters: `config.js` → `cena.js` → `main.js` → `monte.js`. `main.js` defines `window.linkZap`, which `monte.js` needs.
- `js/config.js` (`window.SITE`) holds business data. In the HTML, `data-zap="message"` turns a link into a WhatsApp link, and `data-se="key"` hides an element while that config key is empty (its value goes into `[data-valor-site]`).
- `js/cena.js` exposes `criarCena(svg, opts)`, the SVG house with the sliding gate. It is instantiated twice: the hero (driven by the remote control) and the parts section (driven by `foco(name)`, which moves the camera by animating `viewBox`). The gate slides behind the wall; the "raio-x" class fades the wall to reveal the motor. Per the owner, the rack (cremalheira) runs below the motor gear with its teeth facing up; keep it that way. Part positions live in `FOCOS`, whose keys must match `PECAS` in `main.js`.
- Photo wall: the owner uploads photos to `fotos/` through the GitHub website. `.github/workflows/mural.yml` runs `ferramentas/mural.py`, which resizes, strips metadata, renames, rewrites `fotos/lista.js` (`window.FOTOS`), commits as the bot and requests a Pages build (bot commits do not trigger one). The caption is the file name; camera-style names (IMG_1234) fall back to the commit message. The newest photo also fills the "Novidades" card in the hero, which links to the album. `main.js` loads the list with a per-minute query string so new photos skip the CDN cache. Never edit `fotos/lista.js` by hand, and `git pull` before working because the bot commits to `main`. The section stays hidden while there are no photos.
- `js/monte.js` redraws the gate from the form state on each input and rebuilds the WhatsApp message. The open/close animation is CSS (`.corre` / `.sobe`).
- On screens up to 860px, `.monte-resultado` becomes `display: contents` so `.previa` (the drawing) can stick to the top while the form scrolls; `.envio` goes after the form.
- Do not reveal likely causes or repair steps (owner's request): the "defeito" section gives only basic non-technical guidance plus the warning not to touch electrical or mechanical parts.
- Keep it lean: the owner asked for only what helps the customer get a quote. Gate colour/model, night mode, sound, videos, air conditioning, electric fences and telephony were removed on request or as non-essential; do not add them back. Do not use CSS `filter` inside the SVGs (unreliable in Safari).
- `img/compartilhar.png` (WhatsApp link preview) is a static screenshot of the scene: regenerate it if the name, phone or logo changes. The phone is also hard-coded in the JSON-LD and `<noscript>` of `index.html`.
- Bump the `?v=` query in `index.html` when CSS or JS changes.
- All animation must respect `prefers-reduced-motion`; `cena.js` jumps straight to the final state in that case.
