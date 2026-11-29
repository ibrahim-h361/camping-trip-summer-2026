"""Data checks for data/campsites/*.json. Run: python3 -I data/check.py"""
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent / "campsites"
PUBLIC = pathlib.Path(__file__).resolve().parent.parent / "site" / "public"
MIN_PHOTOS = 4
FILES = ["canterbury.json", "mackenzie-waitaki.json", "further-afield.json"]
ARRIVALS = ["2026-12-25", "2026-12-26", "2026-12-27", "2026-12-28", "2026-12-29",
            "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"]
WINDOW_STATUS = {"free", "on-request", "full", "unknown"}
STATUS = {"available", "partial", "full", "first-come", "unknown"}

errors = []


def err(rid, msg):
    errors.append(f"{rid}: {msg}")


def expected_status(windows):
    s = [w["status"] for w in windows]
    if all(x == "free" for x in s):
        return "available"
    if any(x in ("free", "on-request") for x in s):
        return "partial"
    if all(x == "full" for x in s):
        return "full"
    return "unknown"


records = []
for name in FILES:
    try:
        data = json.loads((ROOT / name).read_text(encoding="utf-8"))
    except Exception as e:  # noqa: BLE001
        errors.append(f"{name}: does not parse: {e}")
        continue
    if not isinstance(data, list):
        errors.append(f"{name}: top level is not an array")
        continue
    records += data

if len(records) != 24:
    errors.append(f"expected 24 records, found {len(records)}")

ids = [r.get("id") for r in records]
dupes = {i for i in ids if ids.count(i) > 1}
if dupes:
    errors.append(f"duplicate ids: {sorted(dupes)}")

for r in records:
    rid = r.get("id", "?")
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", rid or ""):
        err(rid, "id is not kebab-case")
    for k in ("lat", "lng"):
        if not isinstance(r.get(k), (int, float)):
            err(rid, f"missing {k}")
    if not r.get("booking", {}).get("url"):
        err(rid, "missing booking.url")

    sn = r.get("sites_needed")
    if not isinstance(sn, int) or isinstance(sn, bool) or sn < 1:
        err(rid, f"sites_needed must be an integer >= 1, got {sn!r}")

    c = r.get("cost", {})
    tot, pn = c.get("estimated_total_for_trip"), c.get("per_night_for_group")
    if tot is None or pn is None:
        if tot is not None or pn is not None:
            err(rid, "estimated_total_for_trip and per_night_for_group must both be null or both set")
    else:
        if not tot > 0:
            err(rid, "estimated_total_for_trip must be > 0")
        if abs(pn * 2 - tot) > 0.01:
            err(rid, f"estimated_total_for_trip {tot} != per_night_for_group {pn} x 2")
    if not c.get("estimate_basis"):
        err(rid, "missing estimate_basis")

    a = r.get("availability", {})
    if a.get("status") not in STATUS:
        err(rid, f"bad availability.status {a.get('status')!r}")
    ws = a.get("two_night_windows")
    if not isinstance(ws, list) or len(ws) != 10:
        err(rid, "two_night_windows must have 10 entries")
    else:
        if [w.get("arrive") for w in ws] != ARRIVALS:
            err(rid, "two_night_windows arrive dates are wrong or out of order")
        for w in ws:
            if w.get("status") not in WINDOW_STATUS:
                err(rid, f"bad window status {w.get('status')!r}")
        if a.get("status") not in ("first-come",) and a.get("status") != expected_status(ws):
            err(rid, f"availability.status {a.get('status')!r} does not match windows ({expected_status(ws)!r})")

    gm = r.get("google_maps_url")
    if not isinstance(gm, str) or not gm.startswith("https://www.google.com/maps/"):
        err(rid, f"google_maps_url missing or not a Google Maps link: {gm!r}")

    photos = r.get("photos")
    if not isinstance(photos, list) or len(photos) < MIN_PHOTOS:
        err(rid, f"needs at least {MIN_PHOTOS} photos, found {len(photos) if isinstance(photos, list) else 0}")
    else:
        for p in photos:
            url = p.get("url") or ""
            if not p.get("credit") or not p.get("source_page"):
                err(rid, f"photo {url!r} is missing credit or source_page")
            if re.match(r"https?://", url):
                continue
            if url.startswith("/") or ".." in url:
                err(rid, f"local photo url must be relative with no '..': {url!r}")
            elif not (PUBLIC / url).is_file():
                err(rid, f"local photo file does not exist: site/public/{url}")

    rs = r.get("review_summary", {})
    v = rs.get("rating_out_of_5", "missing")
    if v == "missing":
        err(rid, "missing review_summary.rating_out_of_5")
    elif v is not None and not (isinstance(v, (int, float)) and 0 <= v <= 5):
        err(rid, f"rating_out_of_5 out of range: {v!r}")

if errors:
    print("FAIL")
    for e in errors:
        print(" -", e)
    sys.exit(1)
print(f"OK: {len(records)} records, {len(set(ids))} unique ids, all checks passed")
