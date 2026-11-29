# Campsite record schema

Each file in `data/campsites/` is a JSON array of records. One record = one campground.
Unknown values: use `null` (never invent). Every fact should be traceable to `sources`.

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
    "estimated_total_for_trip": 3300,             // NZD estimate for 7 adults + 3 children (assume ages 5–17), all 11 nights, tent sites; null if unknowable
    "estimate_basis": "7×$25 + 3×$12.50 = $212.50/night × 11 nights; peak-season rate",
    "notes": "Peak-season surcharge 20 Dec–10 Jan"
  },
  "availability": {
    "status": "available",                        // "available" | "partial" | "full" | "first-come" | "unknown"
    "detail": "3 non-powered sites free for every night 25 Dec–5 Jan; enough for 10 people",
    "checked_at": "2026-11-29",
    "how_checked": "Searched booking page for 25 Dec 2026 → 5 Jan 2027, 7 adults 3 children, tent"
  },
  "site_types": ["Non-powered tent", "Powered", "Cabins"],
  "max_people_per_site": 6,
  "amenities": ["Flush toilets", "Hot showers", "Kitchen", "BBQ", "Drinking water", "Laundry", "Wi-Fi", "Playground", "Dump station"],
  "dogs_allowed": false,
  "kid_friendly": { "rating": "great", "why": "Playground, safe lake swimming, flat sites" },  // rating: "great" | "good" | "ok" | "not ideal"
  "attractions": [ { "name": "Church of the Good Shepherd", "distance_km": 1.5, "note": "" } ],
  "hikes": [ { "name": "Mt John Summit Track", "distance_km_from_camp": 2, "length": "2–3 hr return, 5 km", "difficulty": "Easy", "kid_friendly": true, "url": "https://..." } ],
  "water_activities": [ { "activity": "Kayak/canoe hire", "where": "Lake Tekapo foreshore", "details": "Hire on site / nearby operator name", "url": null } ],  // boats, kayaks, canoes, swimming, fishing
  "photos": [ { "url": "https://... direct image URL ...", "credit": "Source / photographer", "source_page": "https://..." } ],  // 1–4 direct image URLs that load (prefer official site or Wikimedia Commons)
  "review_summary": {
    "rating": "4.5/5 (Google, 1,200 reviews)",
    "pros": ["Lake views", "Clean facilities"],
    "cons": ["Very windy", "Sandflies at dusk", "Busy over New Year"],
    "considerations": "Book early; bring wind-proof tent pegs"
  },
  "sources": ["https://...", "https://..."],
  "tags": ["lake", "swimming", "stargazing"]
}
```
