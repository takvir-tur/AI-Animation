---
name: slapstick-edutainment-animator
description: Directs 1080x1920 60fps HyperFrames slapstick edutainment animations with unified 2D cartoon character proportions, deep-space cosmic shading, anticipation/squash-and-stretch GSAP physics, kinetic captions, and frame-accurate ElevenLabs audio synchronization. Use when authoring or updating HyperFrames scenes, components, motion helpers, or timeline sync for vertical edutainment videos.
---

# Slapstick Edutainment Animator

Enforces the unified visual language, motion physics, and deterministic HyperFrames architecture derived from `reference/human.mp4`, `reference/space.mp4`, and `reference/animal.mp4`. Read `references/style-guide.md` for all exact hex tokens, stroke widths, typography scales, and GSAP easing presets before building any scene.

## 1. Visual Consistency Rules

1. **Bold Inked 2D Cartoon Silhouette (`human.mp4` style):**
   - Every foreground character and prop uses rounded bold ink outlines (`stroke="#111217"`, `stroke-linecap="round"`, `stroke-linejoin="round"`).
   - Scale strokes consistently for the `1080x1920` canvas: `10px–12px` for primary outer silhouettes, `5px–7px` for interior clothing/limb seams and facial contours, `3px–4px` for subtle texture/highlight marks.
   - Characters use a ~`1:3.5` head-to-body ratio: large expressive white/cream heads (`#FCFCFC`), oversized solid-black oval eyes (`#111217`) with crisp white catchlights (`#FFFFFF`) or squeezed `><` / spiral expressions, tubular limbs with rounded mitten/4-finger hands, and 1-step cel shadows (`rgba(0, 0, 0, 0.18)`).

2. **Cosmic Space & Planetary Lighting (`space.mp4` style):**
   - Space scenes sit on a deep indigo-violet cosmic canvas (`#060414` → `#0C0420` radial gradient), never flat pure gray.
   - Populate 3 parallax star layers (pinpoint `#FFFFFF`, cool `#CBD5FF`, soft `#8FB8FF` stars) with subtle deterministic twinkle.
   - Planets (Earth, Moon) require dark outer ink (`#111827`), cel-shaded crescent shadow (`rgba(6, 4, 20, 0.34)`), bright rim highlight (`rgba(255, 255, 255, 0.28)`), and a soft radial atmospheric bloom/glow behind the sphere (`rgba(96, 175, 255, 0.35)` for Earth, `rgba(255, 248, 210, 0.40)` for Moon).

3. **9:16 Vertical Framing & Safe Zones:**
   - Canvas is strictly `1080x1920` at `60fps`.
   - Top header zone (`y: 110–280`): optional bold outlined topic banner.
   - Main action stage (`y: 300–1440`): keep primary characters, gags, and focal points centered here so nothing collides with UI/captions.
   - Caption safe zone (`y: 1490–1720`): reserved exclusively for kinetic word-synced captions (never place vital props or faces behind captions).

## 2. Slapstick Motion & Physics (`animal.mp4` + `human.mp4` style)

1. **Three-Beat Action Principle:** Every major gag motion must use:
   - **Anticipation (`3–7 frames` / `0.05–0.12s`):** Counter-move wind-up (`scaleY: 0.82, scaleX: 1.18`, `power2.in`) before any jump, vanish, or lunge.
   - **Action / Stretch (`6–14 frames` / `0.10–0.23s`):** Fast snap (`power3.out` or `back.out(1.7)`) with directional stretch (`scaleY: 1.24, scaleX: 0.80`).
   - **Impact Squash & Overshoot (`8–16 frames` / `0.13–0.27s`):** Volume-preserving squash (`scaleX * scaleY ≈ 1.0`) settling via `elastic.out(1, 0.45)` or `back.out(2.0)`.
2. **Secondary Overlapping Action:** Ears, tails, crowns, capes, hair tufts, and props lag 2–4 frames (`0.03–0.07s`) behind the root body and overshoot on stops.
3. **Camera Shake & Impact Freeze:** Heavy hits (pitch-black slam, turtle *BONK*, surfer *SPLAT*, blizzard slam) trigger a decaying deterministic GSAP shake (`±10px` to `±22px` decaying over `0.28s–0.42s`) plus radial comic impact lines or dust puffs.
4. **Hard Cuts & Micro-Beats:** Use crisp 0–1 frame hard cuts between comedic beats rather than sluggish crossfades, and hold 2–6 frame comedic reaction beats ("deadpan pause") before punchlines.

## 3. Deterministic HyperFrames Contract

1. **Paused GSAP Timelines Only:** Every composition (`index.html`, `captions.html`, and every `src/scenes/*.html`) must create `const tl = gsap.timeline({ paused: true });` and register `window.__timelines["<composition-id>"] = tl;`.
2. **Explicit Finite Duration:** Never put `data-duration` on `<div data-composition-id="...">`. End every timeline with `tl.set({}, {}, exactDuration)` so `tl.duration()` matches the scene's exact duration.
3. **Zero Non-Deterministic APIs:** Never use `requestAnimationFrame`, `setInterval`, `setTimeout`, CSS `@keyframes`, or `Math.random()` inside scenes. Use deterministic seeded pseudo-random generators and GSAP tweens only.
4. **Media Ownership:** Never call `.play()`, `.pause()`, or mutate `.currentTime` on `<audio>` or `<video>` elements. HyperFrames owns all media playback via `data-start`, `data-duration`, `data-track-index`, and `data-volume`.
5. **No Same-Track Audio Overlaps & `30ms` Micro-Fades:** Never place two `<audio>` clips whose `[data-start, data-start + data-duration]` intervals overlap on the same `data-track-index`. Split simultaneous voiceover and SFX across separate tracks, and apply `data-fade-in="0.03" data-fade-out="0.03"` on every `<audio>` clip so no audio cue clicks or cuts abruptly.
6. **SVG + GSAP Transform Safety & Camera Shake Clipping:** Never animate GSAP `x`/`y`/`rotation` directly on an SVG element carrying a static `transform="translate(...)"` attribute—wrap it in a static outer `<g transform="translate(...)">` and animate the inner `<g>`. Use `svgOrigin: "0 0"` for center-pivoted rotations (like compass needles), and clip every `.sN-camera` group inside a `<clipPath>` (`0 0 1080 1920`) with `data-layout-allow-overflow="true"`.

## 4. Frame-Accurate Audio, Pacing & Transition Sync

1. **Leading Audio Padding (`0.30s`):** Always include a clean `0.30s` leading silence buffer before the first spoken word on `public/voiceover.mp3` (padded via FFmpeg `adelay=300|300` + `30ms` fade-in/out) so the opening syllable never gets clipped on playback.
2. **Visual J-Cut Lead (`150ms–200ms`) & Active Frame 0:** Start each scene (`N >= 2`) `150ms–200ms` ahead of its first spoken word so the visual cut lands right on beat, and ensure primary characters/backgrounds are already in active motion at `localTime = 0` with zero dead entrance delay.
3. **`0.30s` Alternating-Track Overlap Transitions:** Alternate consecutive scenes across Track 0 and Track 1 in `index.html` with a `0.30s` overlap window (`scene[N].end - scene[N+1].start === 0.30`), choreographing active whip-pans, zoom-punches, or invisible match-cuts during the overlap.
4. **Synchronous Timing Data & Captions:** Load `src/components/timing-data.js` synchronously (`window.__TIMING_DATA__`) generated alongside `public/timestamps.json`. Drive every scene start, SFX cue, and internal GSAP gag from `findWordTime(sceneId, word)`. Render kinetic captions in a dedicated `captions` sub-composition (`data-timeline-role="captions"`, `data-caption-root="true"`) on a higher `data-track-index` than scenes, highlighting each spoken word on its exact `start` timestamp (`#FFD84D` pop scale `1.14`).
