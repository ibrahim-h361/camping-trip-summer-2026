# Availability notes — Canterbury

Notes from the first pass (2026-11-29) to make the later availability pass faster.
Dates to search: 25 Dec 2026 → 5 Jan 2027 (11 nights), 7 adults + 3 children, tent / non-powered.

## Status per site

| id | status | still to do |
|---|---|---|
| lake-pearson-moana-rua-campsite | available (13 of 20 sites) | Re-check close to booking |
| wooded-gully-campsite-mt-thomas | available (40 sites) | Re-check; per-night grid not opened |
| okains-bay-camping-ground | partial | Re-test 27 Dec–5 Jan as 2–3 smaller bookings (e.g. 4A+1C) |
| akaroa-top-10-holiday-park | unknown | Check |
| hanmer-springs-forest-camp | unknown | Check (ibexres engine); also get the tent rate |
| hanmer-springs-top-10-holiday-park | unknown | Check |
| peketa-campground | unknown | Check; also get the tent rate |
| woodend-beach-holiday-park | unknown | Check (RMS engine) |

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
