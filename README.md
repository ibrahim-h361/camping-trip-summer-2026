# Camping trip — summer 2026/27

Tent camping research for a South Island trip from Christchurch.

- **Dates:** a 2-night stay (3 days) at any time inside 25 Dec 2026 – 5 Jan 2027 (arrive 25 Dec … 3 Jan)
- **Party:** 11 people — 8 adults, 3 children
- **Camping style:** tents (primarily) — need tent/non-powered sites; the group usually needs 2 sites
- **Start point:** Christchurch

## Layout

- `data/SCHEMA.md` — the data contract for each campsite record
- `data/campsites/*.json` — one file per research region (array of campsite records)
- `data/notes/availability-*.md` — how availability was checked, per region
- `data/check.py` — data checks; run `python3 -I data/check.py`
- `site/` — the public website (Vite + React + shadcn/ui on Tailwind CSS v4 + Leaflet), deployed to GitHub Pages
