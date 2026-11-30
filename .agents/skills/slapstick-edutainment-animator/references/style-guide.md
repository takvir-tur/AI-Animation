# Slapstick Edutainment Style Guide

Derived directly from frame & pixel analysis of `reference/human.mp4`, `reference/space.mp4`, and `reference/animal.mp4`, scaled to **1080×1920 @ 60fps**.

---

## 1. Color Palette (Hex Tokens)

### Cosmic & Space (`space.mp4`)
| Token | Hex | Usage |
|---|---|---|
| `--space-void` | `#040014` | Deepest cosmic corner / pitch-black slam |
| `--space-indigo` | `#0C0420` | Primary cosmic radial background |
| `--space-nebula` | `#170B38` | Subtle nebula center glow |
| `--star-bright` | `#FFFFFF` | Primary crisp stars & sparkles |
| `--star-cool` | `#CBD5FF` | Secondary distant stars |
| `--earth-ocean` | `#2F78C8` | Earth ocean base fill |
| `--earth-ocean-hi` | `#4A98E8` | Earth ocean sunlit highlight |
| `--earth-land` | `#5BB24F` | Earth continent green |
| `--earth-desert` | `#C2A26D` | Earth arid / sand continent detail |
| `--earth-ice` | `#E8F1FA` | Polar ice caps & clouds |
| `--earth-glow` | `rgba(96, 175, 255, 0.38)` | Earth atmospheric halo |
| `--moon-base` | `#E9EDF5` | Moon lit surface |
| `--moon-crater` | `#BAC4D8` | Moon craters & cel shadow |
| `--moon-glow` | `rgba(255, 245, 200, 0.42)` | Moon radial night glow |

### Characters, Props & Environments (`human.mp4` + `animal.mp4`)
| Token | Hex | Usage |
|---|---|---|
| `--ink-black` | `#111217` | Primary character/prop ink outlines & solid eyes |
| `--skin-paper` | `#FCFCFC` | Signature stylized cartoon head/skin base (`human.mp4`) |
| `--skin-warm` | `#F6C8A6` | Warm tan/beach/surfer skin variation |
| `--hair-blonde` | `#F4D840` | Bright cartoon blonde hair (`human.mp4`) |
| `--hair-ginger` | `#C96D2E` | Warm auburn/brown hair (`human.mp4`) |
| `--suit-navy` | `#3C4874` | Indigo-navy clothing / denim / night hill |
| `--shirt-sky` | `#587CCC` | Signature cobalt/sky blue apparel (`human.mp4`) |
| `--coral-red` | `#E85454` | Crab, impact burst, emergency alert, blush |
| `--sun-gold` | `#FFD84D` | Active caption highlight, crown, sun rays, stars |
| `--mint-nvg` | `#4DFF88` | Turtle night-vision goggle glow |
| `--beach-sand` | `#EED394` | Warm beach sand & sandcastle |
| `--mud-brown` | `#7C6034` | Wet mud splat & wood barrel |
| `--ice-cyan` | `#C8E0EC` | Blizzard ice block & cold sky (`animal.mp4`) |
| `--grass-sage` | `#5C6C58` | Night meadow / picnic grass (`animal.mp4`) |

---

## 2. Stroke Weights & Geometry (`1080×1920` Canvas)

Scaled 3× from the `360×640` reference frames:
- **Primary outer silhouette:** `10px`–`12px` (`stroke="#111217"`, `stroke-linecap="round"`, `stroke-linejoin="round"`)
- **Interior limbs / clothes / props:** `6px`–`7px`
- **Facial details / creases / UI ticks:** `4px`–`5px`
- **Fine highlights / speed lines:** `3px`
- **Cel shadow rule:** Single hard-edged offset shadow (`opacity="0.20"`, `#0A0817`), no muddy airbrush gradients on characters.

---

## 3. Typography Hierarchy

- **Font Family Stack:** `'Nunito', 'Outfit', 'Inter', sans-serif` (bold geometric rounded display look bundled deterministically in HyperFrames, matching `space.mp4` & `human.mp4`).
- **Scene Impact Callouts / Badges (`y: 120–260`):**
  - `64px–82px`, `font-weight: 900`, uppercase, tight tracking (`-0.02em`), `paint-order: stroke fill`, `stroke: #111217` (`14px`–`18px` via CSS `-webkit-text-stroke` or SVG stroke) + crisp hard drop shadow (`0 8px 0 #111217`).
- **Kinetic Captions (`y: 1500–1710`):**
  - `58px–66px`, `font-weight: 900`, line-height `1.18`, centered, max 4–5 words per phrase card.
  - Default word color: `#FFFFFF`; active spoken word: `#FFD84D` (`scale: 1.12`, `y: -4px`).
  - Thick black outline (`-webkit-text-stroke: 12px #111217`, `paint-order: stroke fill`, `text-shadow: 0 6px 0 #08080D`) ensuring WCAG contrast on both pitch-black space and bright snow/sand.
- **Micro Labels / Gag Callouts (e.g., `1.3s`, `23.5°`, `BONK!`):**
  - `44px–56px`, `font-weight: 900`, high-contrast pill badge (`#111217` border, `#FFD84D` or `#FFFFFF` fill).

---

## 4. GSAP Easing & Physics Presets (`60fps`)

| Motion Archetype | Duration (`frames @ 60fps`) | GSAP Ease & Transform |
|---|---|---|
| **Anticipation crouch** | `0.08s–0.12s` (`5–7f`) | `power2.in`, `{ scaleX: 1.16, scaleY: 0.82, y: "+=14" }` |
| **Pop-in / Gag reveal** | `0.18s–0.28s` (`11–17f`) | `back.out(2.1)`, `fromTo({ scale: 0, opacity: 0 }, { scale: 1, opacity: 1 })` |
| **Snappy stretch leap** | `0.15s–0.22s` (`9–13f`) | `power3.out`, `{ scaleX: 0.82, scaleY: 1.24 }` |
| **Squash impact settle** | `0.25s–0.40s` (`15–24f`) | `elastic.out(1.1, 0.42)`, `{ scaleX: 1, scaleY: 1 }` |
| **Hard slam cut** | `0.00s–0.03s` (`0–2f`) | `none` (`tl.set(...)` or `0.03s` whip) |
| **Camera shake** | `0.28s–0.40s` (`17–24f`) | Stepped `0.033s` (`2f`) decaying `x`/`y`/`rotation` impulses |
| **Continuous float / spin** | `1.5s–3.0s` | `sine.inOut` (`yoyo: true`) or `none` (constant rotation) |

---

## 5. Cut Pacing & Audio Sync Rules

- **Cut pacing:** Visual gag beats land every `1.2s–2.8s` inside scenes so vertical retention stays high.
- **Audio-driven keyframes:**
  - `pop.mp3` fires on the exact frame the Moon bursts like a soap bubble.
  - `switch-click.mp3` fires on the exact `1.3s` slam to pitch black at the start of Scene 2.
  - `slide-whistle.mp3` tracks the werewolf shrinking down into an office worker.
  - `bonk.mp3` fires on the baby turtle hitting the sandcastle.
  - `balloon-deflate.mp3`, `wet-splat.mp3`, `crab-snip.mp3` lock to wave collapse, surfer mud impact, and crab pinch.
  - `spinning-rattle.mp3`, `howling-wind.mp3`, `sizzle.mp3` lock to Earth wobble, blizzard bury, and 0.5s heatwave melt.
  - `groovy-bass.mp3`, `squeak.mp3` lock to Moon's cool entrance and Earth's desperate hug.
