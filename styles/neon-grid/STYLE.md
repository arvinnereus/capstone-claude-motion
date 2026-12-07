# neon-grid

Cinematic kinetic-type motion graphics on a dark blueprint grid — the "Claude made this in code" look. Learned 2026-10-11 from a reference reel (studied locally; not copied, not credited in output).

## The look
- **Stage:** navy-to-black radial vignette; a 90px blueprint grid (every 4th line brighter); a perspective 3D floor whose rails converge on a horizon line with an orange glow; drifting dust motes (1 in 7 orange).
- **Palette:** ground `#070b14`, navy `#0c1628`, ink `#f2f5ff`, dim `rgba(200,214,240,.55)`, ONE accent `#ff6a3d` (orange = the idea / the thing that ships — never decoration).
- **Type:** heavy sans (Segoe UI Black → Arial Black → Helvetica), uppercase for statements, slight negative tracking, a glow (shadowBlur ≈ 0.22 × size) and a hair of chromatic split (red/blue, ~3.5% of size) that closes as each glyph springs up. Light sans for sublines. Mono (Consolas) for the terminal.
- **Shapes:** outlined geometric glyphs (circle, diamond, square, tri, hex, plus) with glow; orange fill when "shipped".
- **Hero:** the orange core — a glowing dot with a breathing ring. It is always in frame and always means the idea.
- **Payoff:** a hard slam to a full-orange frame with near-black heavy type (or the inverse), on the loudest hit, with a seeded decaying shake.
- **Post:** bloom (¼-res bright pass, blurred, added at 0.55) + vignette. Motion on 1s (`ones: true`): `--blur 4` is allowed at export.

## Helpers (kit.js)
`ngStage({horizon, speed, gridAlpha, floor})`, `ngGrid`, `ngFloor`, `ngDust(key, n, box)`, `ngText(str, x, y, size, {frac, align, color, glow, split})`, `ngMono(str, x, y, size, {count, prompt, caret})`, `ngPanel(x, y, w, h, {frac})`, `ngShape(type, x, y, r, {fill, rot})`, `ngCore(x, y, r)`, `ngStreak(a→b, frac)`, `ngCaption`, `ngPost`.

## Frame checklist
- [ ] Grid visible behind everything; floor or vignette gives depth.
- [ ] Orange appears only on the core, what ships, and the slam.
- [ ] The core is in frame (except the full-orange slam, where it *is* the frame).
- [ ] Type ≥ 100px for statements, ≥ 50px for sublines, inside x 60–940, y 250–1500.
- [ ] Something moves in every held frame (dust, caret, core breath, floor scroll).
- [ ] Slams are complete on their first frame.

## Wide frames (16:9), learned on the Capstone hero
- **The vignette is an ellipse the frame's shape** on wide frames (`ngPost`). A circle sized off H darkened the side columns about 40%, so the left-hand numbers read as "not landed yet".
- **Text a camera may push past goes through a fit check.** A fully off-frame string reads as "cut off" to the text check, and a half-visible one really is cut. Cull whole cards that are off-frame.
- **The HUD gets scrims.** Soft dark bands at the top (0→180px) and bottom (900→1080px) let the clock and bottom line read over anything. Card text steps aside rather than enter those bands.
- **Focus on camera tours:** cards the camera isn't on sink back to about 35% with no words, so close-ups never crowd the HUD.
- **Pans move fast:** soften the tour spring (about `{k: 110, d: 21}`) and export with `--blur 4` (this style is on 1s).
- **`ngText` sets `globalAlpha` itself.** Fade text with its `al` option; an outer `globalAlpha` doesn't reach it. `ngMono` does respect the outer alpha.
- **The payoff's weight belongs in its body, not just its attack.** The review's 100ms windows can put a cut-synced hit's first 50ms into the silence act. A chord that blooms over about 80ms, plus a low boom, keeps the payoff the loudest act honestly.

## Don't
Gradient title cards, everything fading in, corner HUD labels, rainbow colours, more than one accent.

## Proven on
- `pieces/ai-lab-teaser` — a 10s, 9:16 Capstone AI Lab teaser (2026-10-11).
- `pieces/capstone-sample-10s` — a 10s, 16:9 website sample (2026-10-11).
- `pieces/capstone-other-side-30s` — the 30s, 16:9 looping website hero (2026-10-11).
