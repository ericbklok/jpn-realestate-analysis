#!/usr/bin/env python3
"""
Maintains compact daily price history (data/price_history.json) for all scraped
high-rise condos, coastal land lots, and waterfront/designer houses.

Only records [date, priceMan] points when a listing is first seen or changes price,
keeping the history file compact across months/years of daily 06:00 JST scrapes.
"""
import datetime
import json
import os
import subprocess
import sys


HISTORY_PATH = os.path.join("data", "price_history.json")
LIVE_PATH = os.path.join("data", "live_listings.json")
HOUSES_PATH = os.path.join("data", "houses_listings.json")
RETENTION_DAYS_REMOVED = 90


def extract_date(iso_str: str) -> str:
    if iso_str and len(iso_str) >= 10:
        return iso_str[:10]
    return datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d")


def collect_snapshot_records(live_data: dict, houses_data: dict):
    """Normalize live_listings.json + houses_listings.json into a dict keyed by canonical URL."""
    records = {}
    dates = []

    if live_data:
        if live_data.get("updatedAt"):
            dates.append(extract_date(live_data["updatedAt"]))
        for tid, arr in (live_data.get("towers") or {}).items():
            for it in arr:
                url = (it.get("url") or "").strip()
                pr = float(it.get("priceMan") or 0)
                if not url or pr <= 0:
                    continue
                records[url] = {
                    "k": "tower",
                    "e": tid,
                    "n": it.get("building") or tid,
                    "t": (it.get("title") or "")[:90],
                    "p": round(pr, 1),
                    "a": round(float(it.get("areaSqm") or 0), 1),
                    "l": it.get("layout") or "",
                    "fl": it.get("floor") or "",
                    "tf": int(it.get("totalFloors") or 0),
                    "img": it.get("planImg") or it.get("img") or "",
                }
        for code, arr in (live_data.get("coastal") or {}).items():
            for it in arr:
                url = (it.get("url") or "").strip()
                pr = float(it.get("priceMan") or 0)
                if not url or pr <= 0:
                    continue
                records[url] = {
                    "k": "coastal",
                    "e": code,
                    "n": it.get("address") or code,
                    "t": (it.get("title") or "")[:90],
                    "p": round(pr, 1),
                    "a": round(float(it.get("areaSqm") or 0), 1),
                    "l": f"{it.get('areaTsubo', '')}t" if it.get("areaTsubo") else "",
                    "fl": "",
                    "tf": 0,
                    "img": it.get("planImg") or it.get("img") or "",
                }

    if houses_data:
        if houses_data.get("updatedAt"):
            dates.append(extract_date(houses_data["updatedAt"]))
        for it in (houses_data.get("houses") or []):
            url = (it.get("url") or "").strip()
            pr = float(it.get("priceMan") or 0)
            if not url or pr <= 0:
                continue
            records[url] = {
                "k": "house",
                "e": it.get("region") or "shonan",
                "n": it.get("city") or "",
                "t": (it.get("title") or "")[:90],
                "p": round(pr, 1),
                "a": round(float(it.get("bldgSqm") or it.get("landSqm") or 0), 1),
                "l": it.get("layout") or "",
                "fl": "",
                "tf": 0,
                "img": it.get("planImg") or it.get("img") or "",
            }

    snap_date = max(dates) if dates else datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d")
    return snap_date, records


def apply_snapshot(history: dict, snap_date: str, records: dict):
    """Merge a daily snapshot into the cumulative history structure."""
    items = history.setdefault("items", {})
    dates = history.setdefault("dates", [])
    if snap_date not in dates:
        dates.append(snap_date)
        dates.sort()

    new_today = 0
    for url, rec in records.items():
        pr = rec["p"]
        if url not in items:
            items[url] = {
                "k": rec["k"],
                "e": rec["e"],
                "fs": snap_date,
                "ls": snap_date,
                "st": "active",
                "p0": pr,
                "pc": pr,
                "h": [[snap_date, pr]],
            }
            new_today += 1
        else:
            ent = items[url]
            ent["ls"] = snap_date
            ent["st"] = "active"
            ent["pc"] = pr
            hist = ent.setdefault("h", [[ent.get("fs", snap_date), ent.get("p0", pr)]])
            if not hist or abs(float(hist[-1][1]) - pr) >= 0.1:
                if hist and hist[-1][0] == snap_date:
                    hist[-1][1] = pr
                else:
                    hist.append([snap_date, pr])

    # Mark listings absent from today's snapshot as removed; prune very old removed ones
    removed_today = 0
    cutoff = (
        datetime.datetime.strptime(snap_date, "%Y-%m-%d") - datetime.timedelta(days=RETENTION_DAYS_REMOVED)
    ).strftime("%Y-%m-%d")

    to_delete = []
    for url, ent in items.items():
        if url not in records:
            if ent.get("st") == "active":
                ent["st"] = "removed"
                ent["rm"] = snap_date
                removed_today += 1
            if ent.get("ls", snap_date) < cutoff:
                to_delete.append(url)
    for url in to_delete:
        del items[url]

    # Build pre-computed price alerts lists for instant frontend rendering
    drops = []
    hikes = []
    new_list = []
    active_count = 0

    for url, ent in items.items():
        if ent.get("st") != "active":
            continue
        rec = records.get(url)
        if not rec:
            continue
        active_count += 1
        p0 = float(ent.get("p0") or 0)
        pc = float(ent.get("pc") or 0)
        hist = ent.get("h") or []
        prev_p = float(hist[-2][1]) if len(hist) >= 2 else p0
        last_change_date = hist[-1][0] if len(hist) >= 2 else ent.get("fs", snap_date)

        if p0 > 0 and pc < p0 - 0.1:
            diff = round(pc - p0, 1)
            pct = round((diff / p0) * 100, 1)
            drops.append({
                "url": url,
                "k": rec["k"],
                "e": rec["e"],
                "n": rec["n"],
                "t": rec["t"],
                "a": rec["a"],
                "l": rec["l"],
                "fl": rec["fl"],
                "tf": rec["tf"],
                "img": rec["img"],
                "p0": p0,
                "prevP": prev_p,
                "pc": pc,
                "diff": diff,
                "pct": pct,
                "fs": ent.get("fs", snap_date),
                "chgDate": last_change_date,
                "h": hist,
            })
        elif p0 > 0 and pc > p0 + 0.1:
            diff = round(pc - p0, 1)
            pct = round((diff / p0) * 100, 1)
            hikes.append({
                "url": url,
                "k": rec["k"],
                "e": rec["e"],
                "n": rec["n"],
                "t": rec["t"],
                "a": rec["a"],
                "l": rec["l"],
                "fl": rec["fl"],
                "tf": rec["tf"],
                "img": rec["img"],
                "p0": p0,
                "prevP": prev_p,
                "pc": pc,
                "diff": diff,
                "pct": pct,
                "fs": ent.get("fs", snap_date),
                "chgDate": last_change_date,
                "h": hist,
            })

        if len(dates) > 1 and ent.get("fs") == snap_date:
            new_list.append({
                "url": url,
                "k": rec["k"],
                "e": rec["e"],
                "n": rec["n"],
                "t": rec["t"],
                "a": rec["a"],
                "l": rec["l"],
                "fl": rec["fl"],
                "tf": rec["tf"],
                "img": rec["img"],
                "pc": pc,
                "fs": snap_date,
            })

    drops.sort(key=lambda x: (x["pct"], x["diff"]))
    hikes.sort(key=lambda x: (-x["pct"], -x["diff"]))
    new_list.sort(key=lambda x: (x["k"], x["pc"]))

    # Store compact lookup map for active/recent items so frontend can look up any URL in O(1)
    history["updatedAt"] = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    history["latestDate"] = snap_date
    history["daysTracked"] = len(dates)
    history["stats"] = {
        "trackedTotal": len(items),
        "activeCount": active_count,
        "priceDrops": len(drops),
        "priceHikes": len(hikes),
        "newToday": len(new_list),
        "removedToday": removed_today,
    }
    history["drops"] = drops[:250]
    history["hikes"] = hikes[:100]
    history["newListings"] = new_list[:150]
    return history


def git_show_json(commit: str, path: str):
    try:
        raw = subprocess.check_output(
            ["git", "show", f"{commit}:{path}"],
            stderr=subprocess.DEVNULL,
        ).decode("utf-8")
        return json.loads(raw)
    except Exception:
        return None


def backfill_from_git():
    """Replay historical commits touching data/live_listings.json or data/houses_listings.json."""
    out = subprocess.check_output(
        ["git", "log", "--reverse", "--format=%H", "--", LIVE_PATH, HOUSES_PATH]
    ).decode("utf-8").strip()
    commits = [c for c in out.splitlines() if c.strip()]
    print(f"Found {len(commits)} historical commits touching listing snapshots...")

    # Keep only the latest commit per UTC date so intra-day dev commits don't double-count
    by_date = {}
    for c in commits:
        live = git_show_json(c, LIVE_PATH)
        houses = git_show_json(c, HOUSES_PATH)
        if not live and not houses:
            continue
        snap_date, recs = collect_snapshot_records(live, houses)
        if recs:
            by_date[snap_date] = (c[:7], recs)

    history = {"dates": [], "items": {}}
    for d in sorted(by_date.keys()):
        short_c, recs = by_date[d]
        apply_snapshot(history, d, recs)
        st = history["stats"]
        print(f"  Replayed {d} ({short_c}): {len(recs)} active | drops={st['priceDrops']}, hikes={st['priceHikes']}, new={st['newToday']}, removed={st['removedToday']}")
    return history


def main():
    if "--backfill-git" in sys.argv:
        history = backfill_from_git()
    else:
        history = {"dates": [], "items": {}}
        if os.path.exists(HISTORY_PATH):
            try:
                history = json.load(open(HISTORY_PATH, encoding="utf-8"))
            except Exception:
                history = {"dates": [], "items": {}}

        live = json.load(open(LIVE_PATH, encoding="utf-8")) if os.path.exists(LIVE_PATH) else None
        houses = json.load(open(HOUSES_PATH, encoding="utf-8")) if os.path.exists(HOUSES_PATH) else None
        snap_date, recs = collect_snapshot_records(live, houses)
        apply_snapshot(history, snap_date, recs)

    os.makedirs("data", exist_ok=True)
    with open(HISTORY_PATH, "w", encoding="utf-8") as f:
        json.dump(history, f, ensure_ascii=False, separators=(",", ":"))
    size = os.path.getsize(HISTORY_PATH)
    print(f"Saved {HISTORY_PATH} ({size:,} bytes) | daysTracked={history['daysTracked']} | {history['stats']}")


if __name__ == "__main__":
    main()
