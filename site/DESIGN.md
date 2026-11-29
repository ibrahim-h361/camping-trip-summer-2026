# DESIGN.md — Campsite explorer

The project-level declaration of the A/B/C/D design stack (see `~/projects/DESIGN-STACK.md`).

The look is modelled on Airbnb's consumer web app (style only; no Airbnb name, logo or assets), with a blue brand
colour. Most visitors use a phone, so every screen is designed at 390 px first.

## The four choices

| Layer | Choice | Notes |
|---|---|---|
| **A · Behaviour** | **Base UI** (`@base-ui/react`) through **shadcn/ui** (`base-nova` style) | The stack default. shadcn components are copied into `src/components/ui/` and owned by us. One behaviour library only. |
| **B · Motion** | **No motion library.** CSS transitions + `tw-animate-css` (comes with shadcn) using the motion tokens | The UI needs card/heart feedback, the carousel (native scroll-snap), sheet/dialog enter/exit. If richer motion is needed later, add **Motion** (stack default) — one engine only. |
| **C · Style** | **Tailwind CSS v4 + CSS variables.** Token source: `src/index.css` | Components use semantic utilities only (`bg-primary`, `text-muted-foreground`, `shadow-float`, `rounded-xl`, `text-section`, `ease-standard`). |
| **D · Distribution** | **shadcn registry** (`components.json`) | Add controls with `npx shadcn@latest add <name>`; they arrive on Base UI and read our tokens. Recorded gap: no own `@namespace` registry (single small app). |

Icons: **lucide-react** (shadcn's set), stroke 1.5 at 24 px for content icons, 2 at 16 px in controls.
Font: **Nunito Sans Variable** (`@fontsource-variable/nunito-sans`, self-hosted, free) — a rounded geometric sans close to Airbnb Cereal.
Map: **Leaflet** + **react-leaflet**, free **OpenStreetMap** tiles (no key, no cost), code-split. Routing: **wouter** hash routes.

## Tokens (`src/index.css`)

Three tiers, as in DESIGN-STACK:

1. **Raw palette** in `:root`: `--blue-50 … --blue-700`, `--grey-0 … --grey-1000`. Never used by components.
2. **Semantic** (shadcn names + a few of ours), redefined under `.dark`:

| Token | Light | Use |
|---|---|---|
| `--primary` | `--blue-600` = `oklch(0.55 0.2 255)` | Primary buttons, links, good-news text ("Free any 2 nights"), selected price pin, saved heart |
| `--accent` / `--accent-foreground` | blue-50 / blue-700 | Selected date box / option box |
| `--foreground`, `--muted-foreground` | grey-900 / grey-600 | Body text / secondary text ("Fully booked", sub-lines) |
| `--border`, `--input` | grey-100 / grey-200 | The few thin dividers and form borders |
| `--inverse` | grey-900 | The floating Map/List pill, hovered price pin |
| `--scrim`, `--shade`, `--on-photo`, `--stage` | — | Buttons and text that sit on photos; dialog overlay; the lightbox backdrop |
| `--veil` | white 45 % (dark: grey-1000 50 %) | Wash over the card photo of a fully booked campsite (`bg-veil`) |

3. **Component-level** values only where needed: price pins in `src/components/map.css`.

Other tokens: radius `--radius: 12px` (buttons, inputs, date boxes; `rounded-xl` = 16 px for photos and cards);
shadows `--elev-card`, `--elev-float`, `--elev-pill`; type scale `text-body` 15 px, `text-section` 22 px,
`text-title` 26 px, `text-display` 40 px (review score only); motion `--motion-duration-fast` 150 ms,
`--motion-duration-normal` 250 ms, `--motion-ease-standard` (both durations become 0 under reduced motion);
layout `--page-max`, `--detail-max`, `--header-h` (measured at runtime), `--tap` 44 px.

## Why it looks like this

- **Restraint is the brand.** White surfaces, grey text, one blue. Blue only marks actions, links, the selected state and good news. No traffic-light colours: status is a plain sentence.
- **No pill or badge soup.** Pills only where Airbnb has them: the Map/List button and the map price markers. The category row is icon + label with an underline. Dates and options are bordered boxes. Amenities are an icon + text list.
- **Typography does the structure.** One title size, one section size, body, small. Sentence case everywhere, no uppercase eyebrows. Sections are separated by whitespace and one thin divider.
- **Real copy.** "2 sites for your group of 11", "About 1 h 44 min from Christchurch", "$380 total · $190 night", "Price on request". Unknown values hide their row or are said in words — never "N/A" or "—".
- **Photos lead.** Cards are a big rounded photo carousel (swipe on touch, arrows on hover) with the text below.
- **8 px grid**; tap targets ≥ 44 px; inputs ≥ 16 px; safe-area insets on the Map pill, the detail booking bar and sheets.

## Unavailable campsites

Status is still words, never a coloured badge. A campsite you cannot simply book is flagged in Airbnb-native ways:

- **Card:** a white (`bg-scrim`) rounded label at the top-left of the photo, like Airbnb's "Guest favourite" label: "Fully booked", "Dates not confirmed" or "No bookings · first come" (`photoFlag()` in `lib/format.ts`). Fully booked photos also get the `--veil` wash. Bookable campsites get no label.
- **List order:** fully booked campsites always go to the end; the chosen sort applies inside each group (`fullLast()`). The count line says "24 campsites · 3 fully booked".
- **Filters:** "Hide fully booked" switch (`hidefull=1` in the URL).
- **Map:** fully booked pins are grey (`--muted` / `--muted-foreground`), say "Booked", sit beneath other pins and shrink to grey dots first.
- **Detail:** booking card and phone bar start with a plain heading ("Fully booked for your dates", "Dates not confirmed", "First come, first served") and one line (`bookingNotice()`). For fully booked, the main button becomes the outlined secondary style, "Check the booking site". Full dates in the date grid are struck through, dashed, greyed, disabled and labelled "…, fully booked" for screen readers.

## Photo URLs

`photos[].url` may be absolute (`https://…`) or relative to the site root (`photos/<id>/1.webp`). `SafeImage` resolves relative ones against `import.meta.env.BASE_URL` (`resolveSrc()`).

## Screens

| Screen | Phone (< 768) | Tablet (768–1023) | Desktop (≥ 1024) |
|---|---|---|---|
| Explorer | Search pill + filter button, sideways category row, 1-column cards, floating Map pill → full-screen map, List pill back | Wordmark + pill, 2 columns, Map pill | Where · When · Who search bar, category row + Filters button, list (2–5 columns via container queries) with a sticky map on the right |
| Filters | Bottom sheet (92 dvh) | Dialog | Dialog |
| Map | Price pins; overlapping pins become dots; tap → small card with photo + price + link | same | same, hover a card highlights its pin |
| Detail | Full-bleed carousel with round back/share/save buttons, sticky bottom booking bar | Photo grid | Photo grid (1 big + up to 4), two columns with a sticky booking card |
| Compare | shadcn Table, horizontal scroll, sticky first column | same | same |

## Routing

| URL | Page |
|---|---|
| `#/` (optionally `#/?q=…&cat=…&arrive=YYYY-MM-DD&region=…&status=…&drive=…&cost=…&kids=…&operator=…&water=1&hire=1&hikes=1&dogs=1&amenity=…&hidefull=1&sort=…&view=table&pane=map`) | Explorer |
| `#/camp/<id>` | Campsite detail |
| anything else | Not found |

Explorer state lives in `App` above the routes, so it survives a visit to a detail page, and is mirrored into
the hash with `history.replaceState`. The arrival date is shared: choosing one on a detail page also filters the
explorer. "Back" uses `history.back()` when the detail page was opened from the explorer, and the explorer
restores its scroll position. Saved campsites are kept in `localStorage` (`src/lib/saved.ts`) and get a "Saved" category.

## Rules

1. **Tokens only.** No hex/rgb/oklch, no Tailwind palette colours (`bg-gray-100`) and no raw font sizes outside `src/index.css`. Check: `grep -rnE "#[0-9a-f]{3,6}|oklch\(|bg-(white|black)|-(gray|blue|red)-[0-9]" src --include=*.tsx`.
2. **Reuse first.** shadcn controls in `src/components/ui/` (Button, Dialog, Sheet, Slider, Switch, Checkbox, NativeSelect, Table, Input, Separator); feature components in `src/components/`. Add missing controls with the shadcn CLI.
3. **Images never open in a new tab.** Photos open in the same-page `Lightbox` (Escape, close button or click outside closes; ←/→ and swipe move). No `target="_blank"` on images. Broken images show the `SafeImage` placeholder.
4. **Every data field may be null.** `src/data.ts` normalises raw JSON; components hide rows or use words.
5. **Code-split heavy parts.** Leaflet, the filters dialog, the compare table and the detail page are lazy chunks.

## Documented exceptions

| Location | Value | Reason |
|---|---|---|
| `map.css` `.price-pin` | `height: 28px`, `padding: 0 10px`, `font-size: 14px`, 14 px dot, `::before` hit area | Leaflet divIcon HTML; sizes match Airbnb's price markers. Colours, shadows and motion use tokens. |
| `map.css` `.map-dark .leaflet-tile-pane` | `filter: invert(1) hue-rotate(180deg) …` | Keyless dark map tiles do not exist; dark mode inverts the OSM tiles. |
| `map.css` `.route-line` | `stroke-width: 3`, dasharray `6 8` | Dashed line Christchurch → campsite on the mini map. |
| `MapView.tsx` / `MiniMap.tsx` | `fitBounds` padding 48, `zIndexOffset`, inline tent SVG string | Leaflet API parameters; the SVG is lucide's `tent` path because divIcons take HTML strings. |
| `MapView.tsx` overlay `z-[1000]` | z-index | Must sit above Leaflet panes. |
| `CampsiteSections.tsx` photo grid `h-[clamp(280px,40vw,480px)]`, booking column `372px`, `FiltersPanel` dialog `780px` / `92dvh`, `DateGrid` `min-h-16` | structural sizes | Layout geometry, not visual style. |
| `FiltersPanel.tsx` histogram bar `height` | inline style | Data-driven. |
| `src/components/ui/*` | shadcn defaults | Vendored; edited only to use tokens (overlay `bg-shade`, no blur) and to add touch sizes (`touch`, `xl`, `icon-touch` button sizes; 24 px slider thumb; 20 px checkbox; 44 px / 16 px native select). |

## When something is not in the system

Add it with `npx shadcn@latest add`, or compose it in `src/components/` from shadcn controls and tokens. If a new
value is truly needed, add a token in `src/index.css` with a comment and list it here.
