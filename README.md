# AURELIA No.7 — the prompt & the watch

Live: **https://pbseiya.github.io/watch-exploded/**

A scroll-driven 3D exploded mechanical wristwatch in Three.js, and the prompt
that produced it at [`prompt.html`](prompt.html) (plain text: `PROMPT.md`).

- `index.html` — the page: hero, ten scroll-driven layers, closing "Whole again."
- `prompt.html` — the rewritten prompt, with a copy button
- `PROMPT.md` — the same prompt as plain markdown
- `src/parts.js` — procedural watch (dial, indices, hands, case, back, rotor,
  plate, gear train, balance, barrel, crystal, strap)
- `src/main.js` — camera, scroll model, lighting, motion
- `src/style.css` — type, HUD, caption panel, vignette + grain

Libraries are loaded from jsDelivr (Three.js r169, GSAP 3.12.5 + ScrollTrigger,
Lenis 1.1.18) and fonts from Google Fonts, so there is no build step and no
vendored copies in this repo. The development copy keeps everything offline
under `vendor/`.

Run locally: `python3 -m http.server 8765` then open `http://127.0.0.1:8765/`.
