# Motion specification

The motion system is built from CSS transforms/opacity, SVG, and a small amount of requestAnimationFrame choreography. Nothing moves layout. Every looping animation is pauseable; every effect has a reduced-motion state.

| Effect | Trigger | Duration / timing | Easing | Pause / reduced-motion fallback |
|---|---|---|---|---|
| Hero copy entrance | Page load | 620ms; 80ms stagger; 14px transform rise; no opacity hiding | `cubic-bezier(.25,.1,.25,1)` | Reduced motion: no animation; copy visible immediately |
| Ratha Chakra rotation | Always, while hero is visible | 40s per turn; linear, infinite | linear (continuous rotation only) | **Pause motion** button; reduced motion: static wheel |
| Mandala rotation | Always, while hero is visible | 140s per turn; linear, infinite | linear (continuous rotation only) | **Pause motion** button sets `animation-play-state: paused`; reduced motion: static mandala |
| Ambient motes | Always, while hero is visible | 14 particles; 18–28s; infinite | linear (ambient drift) | **Pause motion** button; reduced motion: hidden |
| Hero pointer parallax | `pointermove` over hero, fine pointer only | Lerp at 60fps; settle ~500ms | `ease-soft` on CSS transforms | Reduced motion: off; touch: off |
| Hero scroll fade | Scroll from 0 to 600px | Opacity only; no layout | linear progress | Reduced motion: off |
| Wave divider draw | First `IntersectionObserver` entry | 900ms; one-shot | `cubic-bezier(.25,.1,.25,1)` | Reduced motion / no JS: static SVG |
| Stage icon | Hover / focus of a stage row | 320ms | `cubic-bezier(.25,.1,.25,1)` | Reduced motion: instant state |
| Cursor follower | Pointer move, fine pointer only | 220ms width/height; rAF lerp | `cubic-bezier(.25,.1,.25,1)` | Text fields: system I-beam; reduced motion / touch: system cursor, no follower |
| Footer nav link | Hover / focus | 160ms; cream to gold | `cubic-bezier(.25,.1,.25,1)` | Reduced motion: instant colour change |
| Scroll rail | Scroll | Progress linked to document; section label fades after 1.1s idle | 380ms rail reveal; 220ms label | Reduced motion: no transitions; no-JS: native scrollbar, rail hidden |
| Page transition | Navigation | 160ms out / 220ms in | `cubic-bezier(.22,1,.36,1)` | Reduced motion: disabled |
| Service record playback | User presses Play | 2.3s per stage; stops at Day 1,000 | n/a | Play button hidden under reduced motion; manual tabs remain |

## Rules

- **No scroll hijacking** and no mandatory intro.
- **Transform and opacity only** for animated elements; no layout-affecting properties.
- **No flashing** patterns; no animation flashes faster than 3 times per second.
- Long loops (Ratha Chakra, mandala, motes) have a visible, keyboard-operable **Pause motion** button at the hero’s top-right; it stays above the fold at 1440×960, 390×844 and 320×780.
- Ambient loops pause automatically when the hero leaves the viewport (`motion-offscreen`).
- The Ratha Chakra is decorative line art at 22% opacity on desktop and 15% on small screens; it fades on scroll and carries pointer parallax, but never sits above the copy.
- The native scrollbar is hidden only while JavaScript is available. A fixed gold rail shows progress and a current section name; the label fades after scrolling stops. It is an indicator, not a draggable control. No-JS restores the native scrollbar; reduced motion removes the fades.
- The hero entrance never hides content permanently: the default is visible, and the animation is scoped to `prefers-reduced-motion: no-preference`.
- All animation logic is progressive: without JavaScript the site is static and readable; with reduced motion the site is static and equally complete.
- The `<MotionSafe>` wrapper marks animated/decorative regions; the CSS and `motion.ts` guards handle the actual preference checks.

## Cursor states

| State | Visual | Behaviour |
|---|---|---|
| Idle | 8px gold dot with dark outline; 16px follower ring | Gold dot is the click point; dark ring gives contrast on cream, gold gives contrast on night |
| Interactive | Follower ring expands to 28px | Over links, buttons, summaries, stage rows and artifact rows |
| Text entry | Native I-beam | `input`, `textarea`, `select`; follower hides |
| Pointer coarse / touch | Native cursor | Custom layer never initialises |
| Reduced motion | Native cursor | `cursor-enabled` class and follower are not created |
