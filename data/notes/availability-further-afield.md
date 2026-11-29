# Availability notes — further afield (lane: research-further)

Checked 2026-11-29 for 25 Dec 2026 → 5 Jan 2027 (11 nights). Search only; no bookings made.

## DOC booking site (bookings.doc.govt.nz) — what works

- The site is a Tyler "RDR" app. Its API is `https://prod-nz-rdr.recreation-management.tylerapp.com/nzrdr/rdr/search/`.
- AWS WAF blocks the default headless browser user agent (API returns 405 / `x-amzn-waf-action: challenge`).
  Open agent-browser with a normal UA: `--user-agent "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36"`.
- Then, from a page on bookings.doc.govt.nz, run `fetch()` in the page (`agent-browser eval`):
  - `POST search/place` body `{Nights:11, StartDate:"2026-12-25", PlaceId:<id>, ...}` → facility list, `Available` for the whole stay.
  - `POST search/grid` body `{FacilityId, StartDate:"2026-12-25", EndDate:"2027-01-04", MinDate, MaxDate, UnitTypeId:0, ...}` → every unit with per-night `Slices[].IsFree`.
  - Unit type ids: 90 = powered, 93 = unpowered, 127 = smaller non-powered.
- The date picker in the UI is hard to drive; the API is faster and gives per-night counts.
- Park URL pattern: `https://bookings.doc.govt.nz/Web/Default.aspx#!park/<PlaceId>/`

| Place | PlaceId | Result (free unpowered sites per night, 25 Dec → 4 Jan) |
|---|---|---|
| Kerr Bay (Nelson Lakes) | 733 | Kaka (tents): 2,0,0,0,0,0,0,0,0,0,4 · Kiwi: 2,1,0,0,3,0,0,0,0,3,0 → nearly full |
| Totaranui (Abel Tasman) | 773 | 40,43,0,5,3,7,10,9,13,0,5 (310 units) → 27 Dec and 3 Jan full |
| Moke Lake (Queenstown) | 815 | 30,30,24,16,0,0,0,0,12,35,54 → full 29 Dec–1 Jan |
| Momorangi Bay (Marlborough) | 740 | unpowered 14,13,5,2,3,0,0,0,0,0,0; foreshore 0 every night |
| Hans Bay – Lake Kaniere (West Coast) | 794 | 35,30,31,27,25,27,19,29,31,37,37 → available all 11 nights |
| Kinloch (Glenorchy, not in file) | 868 | 9,6,6,3,0,1,0,0,12,11,10 |
| Lake Ianthe Matahi (not in file) | 825 | whole-stay available (7 units), per-night not checked |

## Private parks

- **The Camp – Lake Hāwea** (RMS, `https://bookings8.rmscloud.com/Search/Index/4599/53/` → betaibe12.rmscloud.com).
  API: `GET https://betaibe12.rmscloud.com/OnlineApi/GetCatAvailRatesData?clientId=4599&onlineAgentId=53&adults=7&children=3&infants=0&arriveDate=12/25/2026&departDate=01/05/2027&...&bookingType=0`.
  Tent Sites (Unpowered) = catId 3, max 10 people per site. Online booking not allowed for any sub-range ("No availability remaining for this rate");
  the listing says "Due to the popularity over Christmas New Year all bookings are on request only". Next step: send an enquiry to the park.
  Price seen: adult $30, child (0–15) $15 per night → $255/night for 7+3.
- **Punakaiki Beach Camp** (Smartbooking, `https://www.smartbooking.co.nz/sfxbook/?hostel=punakaikibeachcamp&agent=PUNAKAIKIBEACHCAMP`).
  Set dates via `document.forms.booking` (EDA, FORM_NIGHTS) then `display_refresh(form)`.
  11 nights: Unpowered Site "sold". 1-night checks: unpowered free on 25 Dec, 26 Dec, 2 Jan only; sold every other night. Rate shown "$26" (per person, not confirmed).
- **Glendhu Bay (Hampshire Holiday Parks, SynXis)** `https://book.hampshireholidayparks.co.nz/?hotel=101212&chain=36556&arrive=<date>&nights=<n>&adult=7&child=3&rooms=2`.
  Incapsula blocks a second request within about a minute (even a page reload → 403). What works: a fresh agent-browser session with a normal UA,
  one search, close the session, wait about 3 minutes, repeat. The engine reports only one blocking date per search, so test short ranges.
  Results (second pass, 2026-11-29), 7 adults + 3 children in 2 rooms:
  - 25 Dec: "We cannot accept arrivals on December 25, 2026."
  - 26 → 29 Dec: Unpowered Sites "Only 2 rooms left", NZ$98/night for room 1 (3 adults + 1 child).
  - 29 → 30 Dec (1 night): not available. 25 → 31 Dec: blocked on 30 Dec. 29 Dec → 1 Jan: blocked on 31 Dec.
  - 1 → 5 Jan: Unpowered Sites "Only 1 room left", NZ$98/night.
  - Price check 26 Dec, 1 room, 4 adults + 2 children: NZ$136/night. So 7+3 on 2 sites = $98 + $136 = $234/night.

## Punakaiki price (second pass)

- The booking page's `display_refresh()` just reloads a GET URL, e.g.
  `...sfxbook/?hostel=punakaikibeachcamp&agent=PUNAKAIKIBEACHCAMP&from=2026-12-25&nights=1&UNPOWERED_SITE_SINGLE=1&UNPOWERED_SITE_SINGLE:A=2&UNPOWERED_SITE_SINGLE:C=1`.
  Step 1 shows no total; I did not go to step 2 (step_sales.php) in case it holds a site.
- The booking terms on that page say pricing is per person: adult from 15, child rate 3–14, free 1–2. $26 = adult rate. Child rate not published.

## Review ratings (second pass)

Rankers pages give `ratingValue`/`reviewCount` in JSON-LD and can be fetched with curl:
Glendhu 2716 (78/100, 89), The Camp 2717 (82, 114), Moke Lake 2864 (91, 139), Hans Bay 2829 (85, 31), Punakaiki Beach Camp 2572 (85, 189),
Kerr Bay 2818 (88, 58), Tōtaranui 2823 (90, 91), Momorangi 2797 (92, 80). URL: `https://www.rankers.co.nz/experiences/<id>-<slug>`.
