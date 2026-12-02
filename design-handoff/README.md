# Sarthi — design handoff frames

These are high-fidelity frames from the local production build, exported as a visual reference for Figma or another design tool. The live, responsive site is the working prototype; these frames are not a substitute for the coded interaction layer.

| File | Frame |
|---|---|
| `hero-desktop.png` | 1440 × 960 hero viewport, motion control visible |
| `hero-desktop-full.png` | Full hero composition |
| `hero-mobile.png` | 390 × 844 hero viewport |
| `hero-mobile-full.png` | Full mobile hero |
| `footer-desktop.png` | Desktop footer: tagline left, full logo right, three-column navigation below |
| `footer-mobile.png` | 390px footer with logo beside the tagline |
| `footer-small.png` | 320px footer with logo beside the tagline |
| `hero-chakra.svg` | Optional copy of the hero line-art wheel |
| `service-record-desktop.png` | The 1,000-day record section with the corrected plate caption |
| `studio-name-desktop.png` | The centered name column on the Studio page |
| `cursor-states.png` | Idle dot, hover ring, and native I-beam states |
| `scroll-rail.png` | Fixed gold scroll rail with the active section label |

The hero uses the company symbol inside the wheel hub with “Sarthi · The guide” immediately beneath it; the small duplicate seal above the headline is gone. The header still carries the navigation lockup and the footer top-right carries the full logo.

## Source of truth

- `/design-system` — colour, type, mark, components, motion, cursor and module registry.
- `/design-tokens.json` — readable design tokens.
- `/design-tokens.figma.json` — Tokens Studio import.
- `/brand/ratha-chakra.svg` — clean, optimized hero line-art wheel.
- `MOTION.md` — animation specification with triggers, durations, easing and reduced-motion fallbacks.
- `ARCHITECTURE.md` — modular content domain, API boundary and frontend composition.
- `ACCESSIBILITY.md` — WCAG 2.2 AA checklist and verified results.

## Figma note

A native `.fig` file cannot be exported from this local environment. The coded prototype, these frames, the design-system page and the token files are the handoff. To create a `.fig`, import the frames and tokens into Figma or provide a Figma target/plugin environment.

## Mobile review

`mobile-audit/index.html` is the review board for the pending mobile pass: safe areas, 44px targets, 16px controls, stacked stage cards and touch-motion changes. It includes before/after frames at 430×932, 412×915 and 375×667, a 200% text pass, simulated notch insets, and a short screen recording. Nothing in that folder has been deployed.
