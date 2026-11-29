# Campsite record schema

Each file in `data/campsites/` is a JSON array of records. One record = one campground.
Unknown values: use `null` (never invent). Every fact should be traceable to `sources`.

**Trip facts the numbers are based on:** 11 people (8 adults + 3 children; assume children are 5–17 unless the
record's age bands say otherwise), staying **2 nights** at any time inside 25 Dec 2026 – 5 Jan 2027. Possible
arrival dates are 25 Dec … 3 Jan (arrive day N, stay nights N and N+1, leave day N+2).

Run `python3 -I data/check.py` after any data change.

```jsonc
{
  "id": "lake-tekapo-motels-holiday-park",      // kebab-case, unique across all files
  "name": "Lake Tekapo Motels & Holiday Park",
  "region": "Mackenzie",                          // e.g. Banks Peninsula, North Canterbury, Hanmer Springs, Kaikoura, Arthur's Pass, West Coast, Mackenzie, Waitaki, Wanaka, Queenstown, Nelson Lakes, Abel Tasman, Marlborough
  "operator": "DOC" ,                             // "DOC" | "Private holiday park" | "Council" | "Other"
  "type": "Holiday park",                         // "DOC campsite" | "Holiday park" | "Council campground" | "Freedom camping" | "Other"
  "lat": -44.0047, "lng": 170.4776,              // decimal degrees, check against the official page/Google Maps
  "drive_from_christchurch": { "km": 227, "minutes": 180, "source": "OSRM / Google Maps" },
  "booking": {
    "url": "https://...",                         // the exact page where you book
    "method": "Online booking" ,                  // "Online booking" | "Phone/email only" | "First come, first served" | "No booking needed"
    "phone": null, "email": null
  },
  "website": "https://...",
  "cost": {
    "currency": "NZD",
    "tent_site_per_night": "Adult $25, child (5–17) $12.50, under 5 free",   // as published, in words
    "per_night_for_group": 237.5,                 // NZD for one night for 8 adults + 3 children on tent sites (all sites_needed sites); null if unknowable
    "estimated_total_for_trip": 475,              // NZD for a 2-night stay for 8 adults + 3 children = per_night_for_group × 2; null if unknowable.
                                                  // If rates differ across the window, use the cheapest FREE 2-night window (per_night_for_group is then that window's average)
    "estimate_basis": "8×$25 + 3×$12.50 = $237.50/night × 2 nights = $475",   // the working; give the range if rates differ by date
    "notes": "Peak-season surcharge 20 Dec–10 Jan"
  },
  "availability": {
    "status": "partial",                          // from two_night_windows: "available" = all 10 windows free; "partial" = at least one free or on-request window;
                                                  // "full" = every window full; "unknown" = no free/on-request window but some unknown; "first-come" = no bookings taken
    "detail": "Free for any 2 nights from 25–28 Dec; full 30 Dec – 4 Jan. Free sites per night: 25 Dec 14, 26 Dec 13, …",  // 1–2 plain sentences about 2-night windows, then the per-night counts
    "two_night_windows": [                        // exactly 10 entries, one per arrival date 25 Dec … 3 Jan, in date order
      { "arrive": "2026-12-25", "leave": "2026-12-27", "status": "free" }   // "free" = enough sites for 11 people on BOTH nights per captured per-night data;
                                                  // "on-request" = the park must confirm; "full" = at least one night has too few sites (or a rule blocks it);
                                                  // "unknown" = the data does not show enough (e.g. no site counts, not bookable online)
    ],
    "checked_at": "2026-11-29",
    "how_checked": "Searched booking page for 25 Dec 2026 → 5 Jan 2027, tent"
  },
  "site_types": ["Non-powered tent", "Powered", "Cabins"],
  "max_people_per_site": 6,
  "sites_needed": 2,                              // integer ≥ 1: tent sites needed for 11 people (from max_people_per_site; DOC usually 6 → 2)
  "amenities": ["Flush toilets", "Hot showers", "Kitchen", "BBQ", "Drinking water", "Laundry", "Wi-Fi", "Playground", "Dump station"],
  "dogs_allowed": false,
  "kid_friendly": { "rating": "great", "why": "Playground, safe lake swimming, flat sites" },  // rating: "great" | "good" | "ok" | "not ideal"
  "attractions": [ { "name": "Church of the Good Shepherd", "distance_km": 1.5, "note": "" } ],
  "hikes": [ { "name": "Mt John Summit Track", "distance_km_from_camp": 2, "length": "2–3 hr return, 5 km", "difficulty": "Easy", "kid_friendly": true, "url": "https://..." } ],
  "water_activities": [ { "activity": "Kayak/canoe hire", "where": "Lake Tekapo foreshore", "details": "Hire on site / nearby operator name", "url": null } ],  // boats, kayaks, canoes, swimming, fishing
  "google_maps_url": "https://www.google.com/maps/place/...",  // the Google Maps place link for this campground
  "photos": [ { "url": "photos/lake-tekapo-motels-holiday-park/1.webp", "credit": "Jane D via Google Maps", "source_page": "https://www.google.com/maps/place/..." } ],
                                                  // at least 4 (aim for 5–8) photos of the actual campsite; the first is the card hero (best wide, bright shot).
                                                  // Store files in the repo at site/public/photos/<id>/<n>.webp (max 1600 px wide, WebP quality ~80, < ~300 KB)
                                                  // and give url relative with no leading slash so it works under the GitHub Pages base path.
                                                  // credit: "<contributor> via Google Maps" | "<operator name>" | "<author> / Wikimedia Commons (licence)"
  "review_summary": {
    "rating": "4.5/5 (Google, 1,200 reviews)",   // original text as published
    "rating_out_of_5": 4.5,                       // number or null; normalised to /5, 1 decimal (e.g. "92/100" → 4.6)
    "pros": ["Lake views", "Clean facilities"],
    "cons": ["Very windy", "Sandflies at dusk", "Busy over New Year"],
    "considerations": "Book early; bring wind-proof tent pegs"
  },
  "sources": ["https://...", "https://..."],
  "tags": ["lake", "swimming", "stargazing"]
}
```
