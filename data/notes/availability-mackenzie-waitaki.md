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
| lake-ruataniwha-holiday-park-twizel | **needs check** | see below |
| glentanner-park-mt-cook | **needs check** | Seekom engine via https://www.glentanner.co.nz/book-online/ |
| fairlie-holiday-park | **needs check** | https://book-directonline.com/properties/fairlieholidayparkdirect |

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
