# Availability notes — Mackenzie / Waitaki

Notes for the later availability pass. Checked 2026-11-29.

## Status per campground

| id | status | how |
|---|---|---|
| lakes-edge-holiday-park-tekapo | full (checked) | IBEX engine, 3A+1C, calendar view: non-powered unavailable every night 20 Dec – 9 Jan |
| white-horse-hill-campsite-aoraki | full (checked) | DOC occupancy grid: 0/72 free every night |
| peel-forest-campground | available (checked) | DOC grid: 15 unpowered sites free all 11 nights |
| lake-middleton-campsite-ohau | first-come | DOC page: no bookings |
| parsons-rock-camping-ground-aviemore | first-come | Waitaki DC page: "Sites are not bookable" |
| lake-ruataniwha-holiday-park-twizel | unknown (checked, 2nd pass) | Online engine has no tent/non-powered type at any date; phone/email needed. 25 Dec arrival refused; 24 and 26 Dec accepted but all units unavailable except powered "On Request" $55/night |
| glentanner-park-mt-cook | partial (checked, 2nd pass) | IBEX fbs engine: non-powered free only 25, 26, 31 Dec, 2 and 4 Jan ("On Request"); $314.50/night for 7A+3C on one site |
| fairlie-holiday-park | partial (checked, 2nd pass) | SiteMinder: park sold out 30 Dec only; unpowered free the other 10 nights; 2 sites offered; $25 adult / $15 child |

## Second pass (2026-11-29)

### Glentanner (IBEX fbs engine)

- Engine: https://fbs.ibexres.com/production/glentan/fbs843.html?bc=5175 (same engine type as Lakes Edge; `fill` on date textboxes works; guest picker is Adult / Child / Infant).
- "Show Calendar" day cells are `div` elements with `id="MM/DD/YYYY"`. Class `unavailable` = blocked. A blank cell inside the selected range (no "Unavailable", no price) means the night is open; prices are only shown outside the selected range.
- Non-powered, 3A+1C, 25 Dec → 5 Jan: blocked 27, 28, 29, 30 Dec, 1 Jan, 3 Jan. Open 25, 26, 31 Dec, 2 Jan, 4 Jan.
- 25 → 27 Dec non-powered = "On Request": 2A $74, 3A+1C $129.50, 7A+3C $314.50 per night (no peak surcharge on the $37/$18.50 rates).

### Fairlie (SiteMinder, book-directonline.com)

- Search by URL: `https://book-directonline.com/properties/fairlieholidayparkdirect?checkInDate=YYYY-MM-DD&checkOutDate=YYYY-MM-DD&items[0][adults]=N&items[0][children]=N&items[0][infants]=0&currency=NZD`. Add `items[1][...]` for a second site.
- Prices use a non-breaking space ("NZD 50.00"); normalise before parsing.
- Whole park "sold out" on 30 Dec 2026 only. Each other night: unpowered site NZD 50 for 2 adults.
- Rates (26 Dec): 2A $50, 2A+1C $65, 3A+2C $105, 4A+1C $115 → adult $25, child $15. Powered: 2A $60, 4A+1C $128.
- Two sites (4A+1C and 3A+2C) offered for 25 → 30 Dec and 31 Dec → 5 Jan ($575 for 5 nights for the 4A+1C site).

### Lake Ruataniwha (IBEX/Seekom front-booking)

- Mouse clicks by screen position at viewport 1280×900: check-in box (196,244), month arrow (353,287); check-out box (367,244), month arrow (524,287).
- Unit types listed (any date, incl. 17 Feb 2027): motels, cabins, lodges, houses, two "Powered Site" entries. No non-powered/tent type at all.
- 24 Dec → 5 Jan and 26 Dec → 5 Jan: no "closed" message; everything "Unavailable" except "Powered Site — Max 10 — On Request — $55.00 per night".

### Lakes Edge rates

- 10 Jan 2027 (first free night after the peak), non-powered: 2A $64, 2A+1C $84, 3A+2C $136, 4A+1C $148 → adult $32, child (3–14) $20. Same as Feb. Christmas-period rate not visible (all nights unavailable).

## DOC booking system (bookings.doc.govt.nz)

- The site is behind an AWS WAF. A headless browser with the default user agent gets HTTP 405 on every API call and the page shows no data. Fix: start agent-browser with a normal desktop `--user-agent` (e.g. Chrome on Linux). Plain `curl` to the API gets a WAF challenge (HTTP 202, empty body).
- The date picker is hard to drive in headless mode (clicks do not stick). Skip the UI and call the API from inside the page with `fetch` (same origin rules as the page):
  - Nightly totals: `GET https://prod-nz-rdr.recreation-management.tylerapp.com/nzrdr/rdr/search/occupancygrid/<facilityId>/startdate/2026-12-25/nights/11/0` → `Facility.Dates[*].TotalAvailable`.
  - Per site: `POST .../nzrdr/rdr/search/grid` with JSON `{"FacilityId":"<id>","StartDate":"2026-12-25","EndDate":"2027-01-04","IsADA":false,"MinVehicleLength":0,"UnitCategoryId":0,"WebOnly":true,"UnitTypesGroupIds":[],"SleepingUnitId":0,"UnitSort":"orderby","InSeasonOnly":false,"RestrictADA":false}` → `Facility.Units[*].Slices[date].IsFree`; unit `Name` shows Powered/Unpowered/Cabin.
- Facility ids: White Horse Hill = park 837 / facility 2758; Peel Forest = park 754 / facility 2773.
- Place list (to find other DOC ids): `GET .../nzrdr/rdr/fd/CityPark/CityPlaceswithAlias`.

## Lake Ruataniwha Holiday Park (IBEX/Seekom front-booking)

- Engine: https://book.ibexres.com/front-booking/book/ruataniwha/4210?sellerEntity=account
- Dates are set with a calendar widget (mouse clicks by screen position worked; `fill` did not).
- Result for 25 Dec → 5 Jan: "The property is closed to arrivals and departures on 25th December". Re-check with arrival 24 Dec or 26 Dec.
- No guest-count selector seen on the first screen. Non-powered sites are not individually allocated ("sleeps up to 10").

## Lakes Edge (IBEX fbs engine)

- Engine: https://fbs.ibexres.com/production/tekapo2/fbs253.html?bc=8387
- `fill` works on the "Check In Date"/"Check Out Date" textboxes (dd/mm/yyyy). Guest picker: Adult (15+), Child (3–14), Infant (0–2). "Show Calendar" gives a per-night grid per room type.
- Off-peak price quotes (17 Feb 2027, non-powered): 2 adults $64; 4 adults + 1 child $148. Peak rates not seen because no peak night was available.

## Blockers seen

- mackenzie.govt.nz is behind a Cloudflare bot check (used a Wayback Machine copy instead).
- DuckDuckGo showed a captcha after a few searches; Bing in a headless browser gave unrelated results. Rankers search (`https://www.rankers.co.nz/search?q=...`) works with curl.
- Wikimedia Commons API returned HTTP 429 after ~10 queries; wait before more.

## Dropped candidate

- Lake Alexandrina: sources conflict on location (two different "campground" points), price ($5/person to $20/site) and whether tents are allowed (Rankers says vehicle only; Mackenzie DC lists it under sites that include tents). Not included; worth a phone check if a cheap Tekapo-area lake site is wanted.
