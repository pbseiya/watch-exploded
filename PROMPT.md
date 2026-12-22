# The prompt — build AURELIA No.7

The prompt that produced this page, rewritten after the build so it encodes the
things that actually mattered. It is model-agnostic: give it to an agentic
coding model with a browser it can screenshot, and the result should look
close to the demo at the top of the page.

Copy the block below as-is.

---

**You are building one web page: a scroll-driven 3D exploded mechanical
wristwatch. No frameworks, no build step, no bundler — a static folder that
opens from disk or any static host.**

**Stack.** Three.js r169 (ES module), GSAP 3 + ScrollTrigger, Lenis for smooth
scroll. Everything vendored locally (`vendor/`), fonts self-hosted (Cormorant
Garamond 300/400/500 for serif, Inter 300/400 for sans). All libraries are
loaded as plain `<script>`/`import`; there is no npm.

**The page in one breath.** A black studio, one watch lit like a product shot.
The hero shows the headline on the left and the watch on the right, floating
with a slow idle drift. Scrolling explodes the watch into ten stacked layers,
one per scroll step. Each step the camera cuts close to the layer that is
being lifted and a caption panel names it, says why it exists in one sentence,
and gives a short spec line. As the last layer seats, everything reassembles,
a soft mechanical click plays, and the closing line appears:
**"Whole again."**

## Art direction (the part that decides whether it looks expensive)

1. Black is the background, not a colour. Clear the canvas to `#07070a`.
   Nothing on the page may be lighter than the watch.
2. Gold is the only accent (`#c9a227`): hairlines, the active HUD underline,
   applied indices, the movement.
3. Editorial type. Serif display, 300 weight, tight leading (~0.94),
   letter-spacing slightly negative, `clamp()` sized (hero `clamp(38px, 6.4vw,
   96px)`, closing `clamp(38px, 6vw, 92px)`). Labels are 10px uppercase with
   ~0.34em tracking and ~55% opacity. Never centre body copy.
4. Roomy composition. Margin at least 6vw; the hero is one third text, two
   thirds air around the object.
5. Film finish as CSS, not post-processing: a static radial vignette and a
   static SVG-noise grain overlay (`mix-blend-mode: overlay`, opacity ~0.055).
   No animated grain, no WebGL composer.

## The watch (procedural — no external model files)

Build it from primitives in one `parts.js`, grouped into ten layers with a
single insertion order:

`01 Strap · 02 Case back · 03 Rotor · 04 Plate · 05 Gear train · 06 Balance ·
07 Barrel · 08 Dial · 09 Hands · 10 Crystal`

Materials: 316L steel (metalness 1, roughness 0.13), brushed case mid
(roughness ~0.34), 18k gold (roughness 0.15, envMapIntensity 1.6), brass plate,
gold gear train, deep-blue sunburst dial (canvas texture: radial gradient plus
360 alternating hairlines, physical clearcoat), ruby jewels
(`emissive 0x240308`), domed sapphire crystal (transparent, opacity ~0.19,
AR-ish blue tint, `depthWrite: false`), swept leather strap with stitch rows
and buckle.

Details that sell it: a **skeleton dial** (transparent centre punched with
`destination-out` on the canvas texture, plus a gold ring) so the gold movement
reads through the face; an exhibition case back; a balance wheel that swings at
4 Hz; a rotor that turns slowly; hands that creep; gear train and barrel
rotating at different rates.

## Scroll model

- One ScrollTrigger drives a single number `p` from 0 to 1.
- `0 → HERO` : hero state, camera pulls back and left so the watch sits right
  of the headline (`heroSide` factor). HUD part index fades in after ~55% of
  the hero is passed.
- `HERO → FINAL` : ten equal `STEP` segments. Inside a segment, the layer moves
  from its assembled Y to its explode Y over the first ~40% with a smoothstep;
  the panel is visible while the segment is ~30–97% through. Layers are stacked
  with `EXPLODE_Y` descending by ~0.7 units (`strap -5.7 … crystal 2.75`).
- Per-layer macro camera: each part has its own `{az, el, d, tx, ty, tz}`, and
  the camera lerps to it, offset to look at the part's world position; a small
  sine drift keeps it alive.
- `FINAL → 1` : reassembly. Camera swings to `{az: 0.42, el: 0.26, d: 7.6,
  ty: 1.55}` so the watch drops below the closing line. Fire a WebAudio click
  (band-pass noise + 210→62 Hz sine thump) and a 1-frame camera kick.
- Motion is driven by the **raw clock delta** (cap 0.34 s), never a frame
  counter — at 2 fps the watch must still turn at real-time speed.
- Smooth scroll: Lenis with `lerp 0.085`, wired to `ScrollTrigger.update`.

## Lighting

- Black studio. A procedural PMREM environment from a tiny scene: one large
  overhead softbox (`RoomEnvironment`-style warm-white plane) plus two strips,
  one warm (≈3000 K) and one cool (≈7000 K), so metal edges pick up a rim.
- One key spotlight above-front (`intensity` tuned so gold never clips), low
  ambient, no shadow maps on the lite path.
- Background never gets a floor or a gradient. The studio is implied.

## Performance honesty (required, not optional)

Probe WebGL at boot via `WEBGL_debug_renderer_info`. On a software renderer
(SwiftShader / llvmpipe) or `navigator.hardwareConcurrency <= 2`, switch to a
**lite path**: dpr 0.62, no MSAA, `MeshPhysicalMaterial → MeshStandardMaterial`
(strip clearcoat/sheen), halve radial segments, drop `backdrop-filter`. Escape
hatches: `?hq` forces the full path, `?res=0.5` sets the pixel ratio, `?diag`
writes FPS/dpr/triangles/draw calls/renderer into the title, `?p=0.35` freezes
scroll progress.

The lite path must look like the same product, only cheaper — never remove the
elements that carry the art direction (dial colour, gold, rim light, type).

## Chrome

- Header: wordmark in serif with 0.42em tracking, plus a 9px subtitle line.
- Right-hand HUD: `01 Strap … 10 Crystal`, 9px, uppercase, 0.22em tracking,
  dim; the current layer gets ink colour and a 1px gold underline. Hidden
  below 760px.
- Caption panel, bottom-left: `03 / 10`, serif part name, one-sentence
  purpose, faint spec line, 1px gold rule, glassy background (`backdrop-filter`
  only on the full path).
- Bottom: hairline progress bar, and a dim "scroll" hint that fades out at
  `p > 0.015`.
- Closing beat: eyebrow "Aurelia No.7 · Calibre A 72", the big line
  **"Whole again."**, then `28 parts · 41 mm · 72 hours · 4 Hz`.

## Copy rules

Every part gets: name, one sentence of purpose (why a watchmaker puts it
there, not what it is), one spec line in the watchmaker's shorthand
(`316L steel · 5 ATM · sapphire window AR-coated on both faces`). No marketing
adjectives. Numbers with units. Keep every string in a `META` object so the
copy can be edited without touching geometry.

## How to work (this is what makes the difference)

1. Ship the hero first: watch visible, headline visible, camera settled. Only
   then add the explode.
2. Screenshot after every change — top, one mid-step, and the closing beat —
   and look at them. "Looks right in the diff" is not a result.
3. One increment per edit. Long files get appended in pieces; never write a
   500-line file in one go.
4. Verify against a real reference frame, not memory: compare colour of the
   dial, weight of the type, and where the gold sits.
5. Keep design numbers in one place (`DESIGN.md`-style notes) so a tweak does
   not get "fixed" back later.

## Done means

- Scrolling top to bottom takes the watch apart into ten readable layers and
  puts it back together with a click and the line "Whole again.".
- At 1280×800 with no GPU: ≥ 25 fps on the lite path, the watch is centred in
  the macro shots, and no text overlaps the object.
- On a real GPU the same page runs the physical-material path with clearcoat,
  reflections and no console errors.
- Static folder, no build step; opens from `python3 -m http.server`.
