# DESIGN.md — Campsite explorer

The project-level declaration of the A/B/C/D design stack (see `~/projects/DESIGN-STACK.md`).

## The four choices

| Layer | Choice | Notes |
|---|---|---|
| **A · Behaviour** | **Radix Themes** (`@radix-ui/themes` v3) | Deliberate deviation from the Base UI default: the operator explicitly asked for Radix. Radix Themes bundles Radix Primitives (behaviour) with a styled layer, so it covers A and C. Do not add a second component library. |
| **B · Motion** | **No motion library.** Radix Themes' built-in transitions (Dialog, Select, Tooltip) + CSS transitions using the motion tokens below | The UI needs only hover/selection feedback and dialog enter/exit. If richer motion is ever needed, add **Motion** (the stack default) — one engine only. |
| **C · Style** | **Radix Themes CSS variables** are the token source | `var(--accent-9)`, `var(--gray-a5)`, `var(--space-3)`, `var(--radius-3)`, `var(--shadow-4)`, `var(--font-size-1)`, etc. Component props (`color`, `size`, `variant`, `p`, `gap`) map to the same tokens. |
| **D · Distribution** | None (single small app) | Shared pieces live in `src/components/`. Recorded gap: no registry. |

Icons: `@radix-ui/react-icons` (same family). Routing: **wouter** v3 with its hash location hook (see Routing below). Map: **Leaflet** + **react-leaflet** with free **OpenStreetMap** standard tiles (no API key, no cost).

## Routing

**wouter** (`wouter` + `wouter/use-hash-location`) — tiny (~2 kB), well known, hooks-based. Hash routes need no server config on GitHub Pages.

| URL | Page |
|---|---|
| `#/` (optionally `#/?q=…&region=…&status=…&drive=…&cost=…&kids=…&operator=…&water=1&hire=1&hikes=1&dogs=1&amenity=…&sort=…&view=table&pane=map`) | Explorer |
| `#/camp/<id>` | Campsite detail page |
| `#/camp/<unknown>` | "Campsite not found" |
| anything else | "Page not found" |

- Explorer state (search, filters, sort, view, pane) lives in `App` above the routes, so it survives a visit to a detail page. It is also mirrored into the explorer hash with `history.replaceState` (no extra history entries), so explorer URLs are shareable. A changed explorer URL wins over memory (`src/lib/urlState.ts`).
- wouter's own `navigate()` writes `?…` into `location.search`; the app therefore strips the query from the hash path itself (`useHashPath` in `App.tsx`) and builds explorer URLs as `#/?…`.
- Scroll position: `history.scrollRestoration = 'manual'`; the explorer records `window.scrollY` and restores it on return. Detail pages start at the top.
- "Back to all campsites" uses `history.back()` when the page was opened from the explorer in this tab, otherwise it links to the explorer URL. Previous / Next on the detail page replace the history entry, so Back returns to the explorer in one step.
- Links into a detail page are real `<a href="#/camp/<id>">` (cards, map popups, Compare table), so they can be opened in a new tab or copied.

## Theme configuration

Set once in `src/App.tsx` on `<Theme>`:

| Setting | Value | Why |
|---|---|---|
| `accentColor` | `jade` | Outdoors / bush green, distinct from the `grass` used for "available" |
| `grayColor` | `sage` | The natural pair for jade |
| `radius` | `large` | Friendly, photo-heavy cards |
| `scaling` | `100%` | Default density |
| `appearance` | `light` / `dark` | Toggle in the header; defaults to the OS setting; remembered in `localStorage` (wrapped in try/catch) |

## Semantic colour mapping

Availability status → Radix colour scale. Defined once in `src/lib/format.ts` (`STATUS_META`) for badges and in `src/styles.css` (`.pin--*`) for dots, legend and map pins. Both read the same scale; keep them in sync.

| Status | Scale | Kid-friendly | Scale |
|---|---|---|---|
| available | `grass` | great | `grass` |
| partial | `amber` | good | `teal` |
| first-come | `blue` | ok | `amber` |
| unknown | `gray` | not ideal | `orange` |
| full | `red` | | |

## Motion tokens

Authored in `src/styles.css` `:root` — the only design values authored in this project:

```css
--motion-duration-fast: 150ms;    /* hover, selection */
--motion-duration-normal: 250ms;  /* gallery zoom */
--motion-ease-standard: cubic-bezier(0.2, 0, 0, 1);
```

Both durations drop to `0ms` under `prefers-reduced-motion: reduce`. Map `flyTo` and smooth scrolling are also disabled under reduced motion.

## Rules

1. **No hardcoded colours, spacing, radii, shadows or font sizes.** Use Radix props first (`<Flex gap="3" p="4">`, `<Badge color="grass">`), then Radix CSS variables in `styles.css`.
2. **Reuse Radix components** (Card, Badge, Button, Dialog, Table, DataList, Select, Slider, CheckboxGroup, Switch, SegmentedControl, Callout, Tooltip) before writing markup. Feature components in `src/components/` are compositions of those.
3. **Images never open in a new tab.** Every photo opens in the same-page `Lightbox` (Escape / click outside closes; ←/→ navigate). No `target="_blank"` on image links. Broken or missing images render the `SafeImage` placeholder.
4. **Every data field may be null.** Components show "Not known" / "—" rather than crashing; `src/data.ts` normalises raw JSON into safe shapes.
5. Breakpoints follow Radix Themes: `xs` 520, `sm` 768, `md` 1024, `lg` 1280, `xl` 1640. CSS media queries use these literal numbers because CSS variables cannot be used in media queries.

## Documented exceptions

| Location | Value | Reason |
|---|---|---|
| `styles.css` `.leaflet-interactive.pin` | `stroke-width: 2/3` | SVG stroke widths for map pins; no Radix token for SVG strokes |
| `styles.css` `.start-marker__dot` / `.legend-start` | `border: 3px / 2px`, `rotate(45deg)` | Christchurch diamond marker shape |
| `styles.css` focus rings / outlines | `2px` widths | Matches Radix's own focus ring width; colour uses `var(--focus-8)` |
| `MapView.tsx` `CircleMarker radius` | `8` / `12` px | Leaflet takes pin radius as a number, not CSS |
| `MapView.tsx` `fitBounds padding`, `flyTo duration 0.8s` | numbers | Leaflet API parameters |
| `styles.css` `.map--dark .leaflet-tile-pane` | `filter: invert(1) hue-rotate(180deg) …` | Keyless dark map tiles do not exist (CARTO now needs a key). Dark mode inverts the OSM raster tiles; pins are not filtered and keep their token colours. |
| `styles.css` `--sidebar-w: 300px`, `--detail-max-w: 1600px`, `--aside-min-w: 340px`, `--minimap-h: 280px`, detail gallery `height: min(62vh, 41vw, …)`, `min-height` on map / placeholders, `minmax(300px)` card grid, gallery `aspect-ratio` | structural sizes | Layout geometry, not visual style |
| `styles.css` `.eyebrow` / `.filter-label` `letter-spacing` | `0.08em` / `0.06em` | Small-caps label treatment; Radix has no letter-spacing token for uppercase labels |
| `styles.css` `.toolbar` `z-index: 1000`, `.map-legend` `z-index: 800` | z-index | Must sit above Leaflet panes (max 700) |
| `styles.css` `.route-line` | `stroke-width: 3`, `stroke-dasharray: 6 8` | Dashed straight line Christchurch → campsite on the mini map; colour is `var(--accent-9)` |
| `styles.css` `.lightbox` `max-width: calc(100vw - var(--space-4) * 2)` | — | Radix pads the dialog scroll area by `--space-4`; keeps the lightbox inside it so phones get no sideways scroll |
| Leaflet chrome (popup, tooltip, zoom buttons, attribution) | overridden in `styles.css` | Re-themed with Radix tokens so the map follows light/dark |

## When something is not in the system

Compose it from Radix Themes components and tokens in `src/components/`. If a new value is truly needed, add it as a token in `styles.css` `:root` with a comment, and list it here.
