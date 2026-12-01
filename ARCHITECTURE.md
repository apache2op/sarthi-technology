# Architecture

The site is a static Astro build with a modular content boundary. The same module boundaries can move behind a CMS, database or HTTP service without rewriting the pages or UI components.

## Runtime shape

```mermaid
flowchart LR
  subgraph Frontend["Astro frontend / component library"]
    Page["Pages: index, services, studio, contact, design-system"]
    UI["UI components: HeroWheel, ScrollRail, ServiceRecord, BriefBuilder"]
    Safe["MotionSafe + motion.ts + cursor.ts + scroll-rail.ts"]
    Tokens["Design tokens / styles"]
  end

  subgraph ContentModule["modules/content"]
    App["Application: get-hero.ts"]
    Domain["Domain: hero.ts (types + validation)"]
    File["Infrastructure: hero.file.ts (JSON adapter)"]
    API["Interface: hero.api.ts"]
  end

  subgraph Shared["modules root"]
    Registry["registry.ts + module manifests"]
  end

  Page --> UI
  Page --> App
  App --> Domain
  App --> File
  API --> App
  Registry --> Page
  Safe --> Page
  Tokens --> UI
```

## Module layout

```
src/modules/
  content/
    domain/hero.ts              # types, validation, no framework imports
    application/get-hero.ts     # use case; pages call this
    interface/hero.api.ts       # HTTP-shaped response contract
    infrastructure/hero.file.ts # JSON adapter; swappable
    module.json                 # self-describing manifest
  registry.ts                   # explicit manifest list; enabled flag controls exposure
src/content/hero.json           # editable content for the hero
src/pages/api/hero.json.ts      # static API boundary, prerendered
```

- **No page imports the JSON directly.** `index.astro` calls `getHeroContent()`; the infrastructure adapter is the only place that knows the source.
- **The API boundary is real.** `/api/hero.json` is generated from the same use case. Replacing the file adapter with a CMS/DB adapter changes one file.
- **The registry** imports module manifests explicitly in `registry.ts`; add a manifest there (or generate the file) when a module is introduced. Features can be enabled/disabled without touching routes.
- **Shared kernel** is intentionally small (`registry.ts`, future auth/logging/events). The `modules/shared` folder is a planned extension, not part of the current build. Modules communicate through public application functions, not each other’s internals.
- **Frontend composition**: pages compose UI components; shared motion lives in `MotionSafe`, `motion.ts`, `cursor.ts` and `scroll-rail.ts`; the design system page is the source of truth for colour, type, spacing, motion and cursor. The hero Ratha Chakra is read from `public/brand/ratha-chakra.svg` at build time and inlined, so it adds no runtime image request.

## Future modules

The same layout can host:

- `rituals` — event calendar, booking, enquiry lifecycle
- `evidence` — teaching archive and app metadata
- `inquiries` — Sankalp submissions and audit trail
- `shared` — auth, logging, event bus, base exceptions

Keep external adapters (EmailJS, CMS, database, object storage) in each module’s `infrastructure/` folder. Do not import another module’s repository or domain objects.
