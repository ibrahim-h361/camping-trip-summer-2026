# Availability notes — Canterbury

Notes from the first and second passes (both 2026-11-29).
Dates to search: 25 Dec 2026 → 5 Jan 2027 (11 nights), 7 adults + 3 children, tent / non-powered.

## Status per site (after second pass)

| id | status | still to do |
|---|---|---|
| lake-pearson-moana-rua-campsite | available (13 of 20 sites) | Re-check close to booking |
| wooded-gully-campsite-mt-thomas | available (40 sites) | Re-check; per-night grid not opened |
| okains-bay-camping-ground | partial: only 25–27 Dec; full online 27 Dec–5 Jan even for 2 adults | Phone office for cancellations |
| akaroa-top-10-holiday-park | available: 3 powered grass sites (tents OK) for 25 Dec–5 Jan | Book 2 sites (max 6 each) |
| hanmer-springs-forest-camp | partial: closed to arrivals 25 Dec; tent sites free 26 Dec–5 Jan | Count of free sites not shown |
| hanmer-springs-top-10-holiday-park | unknown: no arrivals 25 Dec; then blocked by Incapsula | Check by phone or normal browser |
| peketa-campground | partial: grassed unpowered free except 31 Dec (sold) | — |
| woodend-beach-holiday-park | partial: 25 Dec sold; 1 unpowered 10-person site free 26 Dec–5 Jan | — |

## Booking-engine tips from the second pass

- **Woodend (RMS, ibe12.rmscloud.com/12198/53):** set guests BEFORE dates (opening guests after dates resets the dates). Use the named day buttons ("Friday, December 25, 2026"), then press Escape and click Search. Clear localStorage if the form keeps old dates. "Available, but don't match your search" means a minimum-stay rule.
- **Hanmer Forest Camp (ibexres fbs926):** `fill` the Check In / Check Out textboxes (dd/mm/yyyy), then use the +/- guest buttons. Dates reset after each search, so re-fill them. Tent max 6, so search each sub-group separately.
- **Hampshire (Hanmer TOP 10):** SynXis URL params work: `https://book.hampshireholidayparks.co.nz/?hotel=101217&chain=36556&arrive=YYYY-MM-DD&depart=YYYY-MM-DD&adult=N&child=N&rooms=1`. After one search, Incapsula blocked the session. Do not try to bypass it.
- **Akaroa TOP 10 (Newbook embedded):** `https://www.akaroatop10.co.nz/book-online/?available_from=…&available_to=…&adults=N&children=N`. Tents go on "Powered Grass Sites"; no unpowered category online.
- **Peketā:** `/book/` shows a per-night grid (price or SOLD per night). Set the month in the date picker, click the day, then set the selects (index 1 nights, 2 adults, 3 children) with change events.

## DOC booking system (bookings.doc.govt.nz)

- Headless agent-browser with the default user agent renders a blank page. Start the session with
  `--user-agent 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'`.
- Deep links such as `#!park/756` do not load on a cold session. Open `https://bookings.doc.govt.nz/web/` first,
  then `https://bookings.doc.govt.nz/web/#!results`.
- Search box is `#combobox`. `fill` does not trigger the autocomplete; use `click "#combobox"`,
  `press Control+a`, `keyboard type "<name>"`, wait, then `press ArrowDown` + `press Enter`.
- Some places open an "Information" dialog ("part of Craigieburn Forest Park campsites") — click the `OK` button.
- Dates: click the date button, then click the `Choose Friday, December 25th, 2026` and
  `Choose Tuesday, January 5th, 2027` buttons (refs from `snapshot -i`). Dates stay set for later searches in the same session.
- The results list shows "N Available Sites" for the whole date range. Clicking the park card shows each campsite
  (e.g. Lake Pearson 13, Mistletoe Flats 6).
- Puhi Puhi Campsite (Kaikōura) showed 0 sites for the full range — check single nights if it is wanted.
- The reCAPTCHA is invisible; it did not block searches. Never log in or create an account.

## Newbook (Okains Bay)

- URL parameters work: `https://bookingsap.newbook.cloud/okainsbaycamp/?force_category_id=1&available_from=2026-12-25&available_to=2027-01-05&adults=7&children=3`.
- The official site www.okainsbaycamp.co.nz blocks automated browsers (Imperva "Error 15"). Use the Newbook URL directly.

## Other booking links

- Hanmer Springs Forest Camp: `https://fbs.ibexres.com/production/hanmersprings/fbs926.html?bc=12140#/`
- Woodend Beach Holiday Park: `https://bookings.rms.com.au/obookings3/search/index/12198/53`
- Hanmer Springs TOP 10 (Hampshire): `https://stay.hampshireholidayparks.co.nz/hanmer-springs/accommodation/unpowered-sites`
- Akaroa TOP 10: `https://www.akaroatop10.co.nz/book-online/`
- Peketā Campground: `https://www.peketacampground.co.nz/book/` (also has a date/adults/children form on the home page)

## Web search

- DuckDuckGo, Google, Bing, Mojeek and Yahoo all returned captchas or empty results to automated requests.
  Rankers search (`https://www.rankers.co.nz/search?q=...`) and DOC site search
  (`https://www.doc.govt.nz/search-results/?query=...`) work with curl.
