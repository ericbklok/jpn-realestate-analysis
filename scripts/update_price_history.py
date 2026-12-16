#!/usr/bin/env python3
"""
Maintains compact daily price history and trend analytics (data/price_history.json)
for all scraped high-rise condos, coastal land lots, and waterfront/designer houses.

Produces:
  - Compact per-URL price history (`items`) recording [date, priceMan] only on change
  - Pre-sorted alert feeds (`drops`, `hikes`, `newListings`, `repeatCutters`)
  - Daily market & regional time-series (`dailySeries`) for velocity & absorption charts
  - Per-tower daily price & liquidity trends (`towerTrends`) for all 33 high rises
  - Per-city coastal trends (`coastalTrends`) & house region trends (`houseTrends`)
"""
import datetime
import json
import os
import statistics
import subprocess
import sys
from collections import defaultdict


HISTORY_PATH = os.path.join("data", "price_history.json")
LIVE_PATH = os.path.join("data", "live_listings.json")
HOUSES_PATH = os.path.join("data", "houses_listings.json")
RETENTION_DAYS_REMOVED = 90

YOKOHAMA_TOWERS = {
    "yokohama-kitanaka",
    "yokohama-front",
    "mm-brillia-grande",
    "mm-towers",
    "mm-blue-harbor",
    "mm-mid-square",
    "yokohama-nabule",
    "yokohama-towers",
}
SHONAN_CODES = {"14204", "14205", "14208", "14301"}


def extract_date(iso_str: str) -> str:
    if iso_str and len(iso_str) >= 10:
        return iso_str[:10]
    return datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d")


def days_between(d1: str, d2: str) -> int:
    try:
        dt1 = datetime.datetime.strptime(d1[:10], "%Y-%m-%d")
        dt2 = datetime.datetime.strptime(d2[:10], "%Y-%m-%d")
        return max(0, (dt2 - dt1).days)
    except Exception:
        return 0


def region_of(kind: str, entity_id: str) -> str:
    if kind == "tower":
        return "yokohama" if entity_id in YOKOHAMA_TOWERS else "tokyo-bay"
    if kind == "coastal":
        return "shonan" if entity_id in SHONAN_CODES else "chiba"
    return "houses"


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
                area = float(it.get("areaSqm") or 0)
                psqm = float(it.get("psqm") or (pr / area if area > 0 else 0))
                records[url] = {
                    "k": "tower",
                    "e": tid,
                    "n": it.get("building") or tid,
                    "t": (it.get("title") or "")[:90],
                    "p": round(pr, 1),
                    "a": round(area, 1),
                    "psqm": round(psqm, 1),
                    "ptsubo": 0.0,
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
                area = float(it.get("areaSqm") or 0)
                ptsubo = float(it.get("ptsubo") or 0)
                records[url] = {
                    "k": "coastal",
                    "e": code,
                    "n": it.get("address") or code,
                    "t": (it.get("title") or "")[:90],
                    "p": round(pr, 1),
                    "a": round(area, 1),
                    "psqm": 0.0,
                    "ptsubo": round(ptsubo, 1),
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
            area = float(it.get("bldgSqm") or it.get("landSqm") or 0)
            records[url] = {
                "k": "house",
                "e": it.get("region") or "shonan",
                "n": it.get("city") or "",
                "t": (it.get("title") or "")[:90],
                "p": round(pr, 1),
                "a": round(area, 1),
                "psqm": 0.0,
                "ptsubo": 0.0,
                "l": it.get("layout") or "",
                "fl": "",
                "tf": 0,
                "img": it.get("planImg") or it.get("img") or "",
            }

    snap_date = max(dates) if dates else datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d")
    return snap_date, records


def count_price_cuts(hist: list) -> int:
    if not hist or len(hist) < 2:
        return 0
    cuts = 0
    for i in range(1, len(hist)):
        if float(hist[i][1]) < float(hist[i - 1][1]) - 0.1:
            cuts += 1
    return cuts


def apply_snapshot(history: dict, snap_date: str, records: dict):
    """Merge a daily snapshot into the cumulative history structure & update trend time-series."""
    items = history.setdefault("items", {})
    dates = history.setdefault("dates", [])
    if snap_date not in dates:
        dates.append(snap_date)
        dates.sort()

    new_today_by_ent = defaultdict(int)
    removed_today_by_ent = defaultdict(int)
    new_today_by_reg = defaultdict(int)
    removed_today_by_reg = defaultdict(int)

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
            if len(dates) > 1:
                new_today += 1
                new_today_by_ent[(rec["k"], rec["e"])] += 1
                new_today_by_reg[region_of(rec["k"], rec["e"])] += 1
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
                removed_today_by_ent[(ent.get("k", ""), ent.get("e", ""))] += 1
                removed_today_by_reg[region_of(ent.get("k", ""), ent.get("e", ""))] += 1
            if ent.get("ls", snap_date) < cutoff:
                to_delete.append(url)
    for url in to_delete:
        del items[url]

    # Compute 7-day removal counts per entity for absorption rate
    cutoff_7d = (
        datetime.datetime.strptime(snap_date, "%Y-%m-%d") - datetime.timedelta(days=7)
    ).strftime("%Y-%m-%d")
    rem7d_by_ent = defaultdict(int)
    for ent in items.values():
        if ent.get("st") == "removed" and (ent.get("rm") or "") >= cutoff_7d:
            rem7d_by_ent[(ent.get("k", ""), ent.get("e", ""))] += 1

    # Build pre-computed price alerts & per-entity trend aggregates
    drops = []
    hikes = []
    new_list = []
    repeat_cutters = []
    active_count = 0

    reg_agg = defaultdict(lambda: {"active": 0, "drops": 0, "hikes": 0, "cutPcts": [], "doms": []})
    tower_agg = defaultdict(lambda: {"active": 0, "drops": 0, "repeatCuts": 0, "cutPcts": [], "psqms": [], "prices": [], "doms": [], "new7d": 0})
    coastal_agg = defaultdict(lambda: {"active": 0, "drops": 0, "repeatCuts": 0, "cutPcts": [], "ptsubos": [], "doms": [], "new7d": 0})
    house_agg = defaultdict(lambda: {"active": 0, "drops": 0, "repeatCuts": 0, "cutPcts": [], "prices": [], "doms": [], "new7d": 0})

    for url, ent in items.items():
        if ent.get("st") != "active":
            continue
        rec = records.get(url)
        if not rec:
            continue
        active_count += 1
        k, e = rec["k"], rec["e"]
        reg = region_of(k, e)
        p0 = float(ent.get("p0") or 0)
        pc = float(ent.get("pc") or 0)
        hist = ent.get("h") or []
        prev_p = float(hist[-2][1]) if len(hist) >= 2 else p0
        last_change_date = hist[-1][0] if len(hist) >= 2 else ent.get("fs", snap_date)
        dom = days_between(ent.get("fs", snap_date), snap_date)
        cuts = count_price_cuts(hist)

        ra = reg_agg[reg]
        ra["active"] += 1
        ra["doms"].append(dom)

        if k == "tower":
            ta = tower_agg[e]
            ta["active"] += 1
            ta["doms"].append(dom)
            if rec["psqm"] > 0:
                ta["psqms"].append(rec["psqm"])
            ta["prices"].append(pc)
            if (ent.get("fs") or "") >= cutoff_7d and len(dates) > 1:
                ta["new7d"] += 1
        elif k == "coastal":
            ca = coastal_agg[e]
            ca["active"] += 1
            ca["doms"].append(dom)
            if rec["ptsubo"] > 0:
                ca["ptsubos"].append(rec["ptsubo"])
            if (ent.get("fs") or "") >= cutoff_7d and len(dates) > 1:
                ca["new7d"] += 1
        elif k == "house":
            ha = house_agg[e]
            ha["active"] += 1
            ha["doms"].append(dom)
            ha["prices"].append(pc)
            if (ent.get("fs") or "") >= cutoff_7d and len(dates) > 1:
                ha["new7d"] += 1

        if p0 > 0 and pc < p0 - 0.1:
            diff = round(pc - p0, 1)
            pct = round((diff / p0) * 100, 1)
            ra["drops"] += 1
            ra["cutPcts"].append(abs(pct))
            if k == "tower":
                tower_agg[e]["drops"] += 1
                tower_agg[e]["cutPcts"].append(abs(pct))
                if cuts >= 2:
                    tower_agg[e]["repeatCuts"] += 1
            elif k == "coastal":
                coastal_agg[e]["drops"] += 1
                coastal_agg[e]["cutPcts"].append(abs(pct))
                if cuts >= 2:
                    coastal_agg[e]["repeatCuts"] += 1
            elif k == "house":
                house_agg[e]["drops"] += 1
                house_agg[e]["cutPcts"].append(abs(pct))
                if cuts >= 2:
                    house_agg[e]["repeatCuts"] += 1

            drop_obj = {
                "url": url,
                "k": k,
                "e": e,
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
                "cuts": cuts,
                "dom": dom,
                "fs": ent.get("fs", snap_date),
                "chgDate": last_change_date,
                "h": hist,
            }
            drops.append(drop_obj)
            if cuts >= 2 or (pct <= -8.0):
                repeat_cutters.append(drop_obj)
        elif p0 > 0 and pc > p0 + 0.1:
            diff = round(pc - p0, 1)
            pct = round((diff / p0) * 100, 1)
            ra["hikes"] += 1
            hikes.append({
                "url": url,
                "k": k,
                "e": e,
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
                "cuts": cuts,
                "dom": dom,
                "fs": ent.get("fs", snap_date),
                "chgDate": last_change_date,
                "h": hist,
            })

        if len(dates) > 1 and ent.get("fs") == snap_date:
            new_list.append({
                "url": url,
                "k": k,
                "e": e,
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
    repeat_cutters.sort(key=lambda x: (-x["cuts"], x["pct"], x["diff"]))
    hikes.sort(key=lambda x: (-x["pct"], -x["diff"]))
    new_list.sort(key=lambda x: (x["k"], x["pc"]))

    # Update dailySeries (market-wide + per-region daily points)
    daily_series = history.setdefault("dailySeries", [])
    all_cuts = [abs(d["pct"]) for d in drops]
    by_region_pt = {}
    for rk in ("tokyo-bay", "yokohama", "shonan", "chiba", "houses"):
        ra = reg_agg[rk]
        act = ra["active"]
        drp = ra["drops"]
        by_region_pt[rk] = {
            "active": act,
            "drops": drp,
            "cutRate": round((drp / act) * 100, 1) if act else 0.0,
            "avgCut": round(sum(ra["cutPcts"]) / len(ra["cutPcts"]), 1) if ra["cutPcts"] else 0.0,
            "new": new_today_by_reg[rk],
            "rem": removed_today_by_reg[rk],
        }

    day_pt = {
        "date": snap_date,
        "active": active_count,
        "drops": len(drops),
        "hikes": len(hikes),
        "new": new_today,
        "rem": removed_today,
        "cutRate": round((len(drops) / active_count) * 100, 1) if active_count else 0.0,
        "avgCut": round(sum(all_cuts) / len(all_cuts), 1) if all_cuts else 0.0,
        "byRegion": by_region_pt,
    }
    daily_series = [p for p in daily_series if p.get("date") != snap_date]
    daily_series.append(day_pt)
    daily_series.sort(key=lambda p: p["date"])
    history["dailySeries"] = daily_series[-180:]  # Keep up to 180 days of daily trend series

    # Update per-tower trends (all 33 towers, including daily history points)
    tower_trends = history.setdefault("towerTrends", {})
    for tid, ta in tower_agg.items():
        prev_t = tower_trends.get(tid) or {}
        t_hist = [p for p in (prev_t.get("history") or []) if p[0] != snap_date]
        med_psqm = round(statistics.median(ta["psqms"]), 1) if ta["psqms"] else 0.0
        med_price = round(statistics.median(ta["prices"]), 1) if ta["prices"] else 0.0
        t_hist.append([
            snap_date,
            ta["active"],
            med_psqm,
            ta["drops"],
            new_today_by_ent[("tower", tid)],
            removed_today_by_ent[("tower", tid)],
        ])
        t_hist.sort(key=lambda p: p[0])
        rem7 = rem7d_by_ent[("tower", tid)]
        denom = ta["active"] + rem7
        tower_trends[tid] = {
            "active": ta["active"],
            "drops": ta["drops"],
            "repeatCuts": ta["repeatCuts"],
            "cutRate": round((ta["drops"] / ta["active"]) * 100, 1) if ta["active"] else 0.0,
            "avgCut": round(sum(ta["cutPcts"]) / len(ta["cutPcts"]), 1) if ta["cutPcts"] else 0.0,
            "medAskPsqm": med_psqm,
            "medAskPrice": med_price,
            "medDom": round(statistics.median(ta["doms"]), 1) if ta["doms"] else 0.0,
            "new7d": ta["new7d"],
            "rem7d": rem7,
            "absorptionPct": round((rem7 / denom) * 100, 1) if denom else 0.0,
            "history": t_hist[-120:],
        }

    # Update coastalTrends & houseTrends
    coastal_trends = history.setdefault("coastalTrends", {})
    for code, ca in coastal_agg.items():
        rem7 = rem7d_by_ent[("coastal", code)]
        denom = ca["active"] + rem7
        coastal_trends[code] = {
            "active": ca["active"],
            "drops": ca["drops"],
            "repeatCuts": ca["repeatCuts"],
            "cutRate": round((ca["drops"] / ca["active"]) * 100, 1) if ca["active"] else 0.0,
            "avgCut": round(sum(ca["cutPcts"]) / len(ca["cutPcts"]), 1) if ca["cutPcts"] else 0.0,
            "medAskTsubo": round(statistics.median(ca["ptsubos"]), 1) if ca["ptsubos"] else 0.0,
            "medDom": round(statistics.median(ca["doms"]), 1) if ca["doms"] else 0.0,
            "new7d": ca["new7d"],
            "rem7d": rem7,
            "absorptionPct": round((rem7 / denom) * 100, 1) if denom else 0.0,
        }

    house_trends = history.setdefault("houseTrends", {})
    for reg, ha in house_agg.items():
        rem7 = rem7d_by_ent[("house", reg)]
        denom = ha["active"] + rem7
        house_trends[reg] = {
            "active": ha["active"],
            "drops": ha["drops"],
            "repeatCuts": ha["repeatCuts"],
            "cutRate": round((ha["drops"] / ha["active"]) * 100, 1) if ha["active"] else 0.0,
            "avgCut": round(sum(ha["cutPcts"]) / len(ha["cutPcts"]), 1) if ha["cutPcts"] else 0.0,
            "medAskPrice": round(statistics.median(ha["prices"]), 1) if ha["prices"] else 0.0,
            "medDom": round(statistics.median(ha["doms"]), 1) if ha["doms"] else 0.0,
            "new7d": ha["new7d"],
            "rem7d": rem7,
            "absorptionPct": round((rem7 / denom) * 100, 1) if denom else 0.0,
        }

    history["updatedAt"] = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    history["latestDate"] = snap_date
    history["daysTracked"] = len(dates)
    history["stats"] = {
        "trackedTotal": len(items),
        "activeCount": active_count,
        "priceDrops": len(drops),
        "repeatCutters": len(repeat_cutters),
        "priceHikes": len(hikes),
        "newToday": len(new_list),
        "removedToday": removed_today,
        "cutRatePct": day_pt["cutRate"],
        "avgCutPct": day_pt["avgCut"],
    }
    history["drops"] = drops[:250]
    history["repeatCutters"] = repeat_cutters[:150]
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

    by_date = {}
    for c in commits:
        live = git_show_json(c, LIVE_PATH)
        houses = git_show_json(c, HOUSES_PATH)
        if not live and not houses:
            continue
        snap_date, recs = collect_snapshot_records(live, houses)
        if recs:
            by_date[snap_date] = (c[:7], recs)

    history = {"dates": [], "items": {}, "dailySeries": [], "towerTrends": {}, "coastalTrends": {}, "houseTrends": {}}
    for d in sorted(by_date.keys()):
        short_c, recs = by_date[d]
        apply_snapshot(history, d, recs)
        st = history["stats"]
        print(
            f"  Replayed {d} ({short_c}): {len(recs)} active | "
            f"drops={st['priceDrops']} ({st['cutRatePct']}%, avg -{st['avgCutPct']}%), "
            f"repeat/deep={st['repeatCutters']}, new={st['newToday']}, removed={st['removedToday']}"
        )
    return history


def main():
    if "--backfill-git" in sys.argv:
        history = backfill_from_git()
    else:
        history = {"dates": [], "items": {}, "dailySeries": [], "towerTrends": {}, "coastalTrends": {}, "houseTrends": {}}
        if os.path.exists(HISTORY_PATH):
            try:
                history = json.load(open(HISTORY_PATH, encoding="utf-8"))
            except Exception:
                history = {"dates": [], "items": {}, "dailySeries": [], "towerTrends": {}, "coastalTrends": {}, "houseTrends": {}}

        live = json.load(open(LIVE_PATH, encoding="utf-8")) if os.path.exists(LIVE_PATH) else None
        houses = json.load(open(HOUSES_PATH, encoding="utf-8")) if os.path.exists(HOUSES_PATH) else None
        snap_date, recs = collect_snapshot_records(live, houses)
        apply_snapshot(history, snap_date, recs)

    os.makedirs("data", exist_ok=True)
    with open(HISTORY_PATH, "w", encoding="utf-8") as f:
        json.dump(history, f, ensure_ascii=False, separators=(",", ":"))
    size = os.path.getsize(HISTORY_PATH)
    print(
        f"Saved {HISTORY_PATH} ({size:,} bytes) | daysTracked={history['daysTracked']} | "
        f"towers={len(history.get('towerTrends', {}))} | {history['stats']}"
    )


if __name__ == "__main__":
    main()
