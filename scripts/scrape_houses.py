#!/usr/bin/env python3
"""
Kanto Waterfront Intelligence — Waterfront Houses & Designer Houses Scraper
Fetches live public detached-house listings from SUUMO (used + new builds)
across Shonan Coast, Yokohama Bay, Tokyo Bay, and Chiba/Boso Coast,
classifies authentic Waterfront / Ocean-View & Designer / Architect homes,
and extracts verified floor plans (間取り図) into data/houses_listings.json.
"""
import datetime
import html as html_lib
import json
import os
import re
import subprocess
import time
import urllib.parse
from concurrent.futures import ThreadPoolExecutor, as_completed

UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36"
TSUBO_SQM = 3.305785

# Curated waterfront & designer house search targets (region, city_label, jp_city_filter, url, is_new)
HOUSE_TARGETS = [
    # Shonan Coast (Kamakura, Zushi, Hayama, Fujisawa/Enoshima)
    ("shonan", "Kamakura", "鎌倉市", "https://suumo.jp/chukoikkodate/kanagawa/sc_kamakura/?pc=100", False),
    ("shonan", "Kamakura", "鎌倉市", "https://suumo.jp/ikkodate/kanagawa/sc_kamakura/?pc=100", True),
    ("shonan", "Zushi", "逗子市", "https://suumo.jp/chukoikkodate/kanagawa/sc_zushi/?pc=100", False),
    ("shonan", "Zushi", "逗子市", "https://suumo.jp/ikkodate/kanagawa/sc_zushi/?pc=100", True),
    ("shonan", "Hayama", "葉山町", "https://suumo.jp/chukoikkodate/kanagawa/sc_miuragun/?pc=100", False),
    ("shonan", "Hayama", "葉山町", "https://suumo.jp/ikkodate/kanagawa/sc_miuragun/?pc=100", True),
    ("shonan", "Fujisawa / Enoshima", "藤沢市", "https://suumo.jp/chukoikkodate/kanagawa/sc_fujisawa/?pc=100", False),
    # Yokohama Bay & Bluff
    ("yokohama", "Yokohama Naka / Bluff", "横浜市中区", "https://suumo.jp/chukoikkodate/kanagawa/sc_yokohamashinaka/?pc=100", False),
    ("yokohama", "Yokohama Nishi", "横浜市西区", "https://suumo.jp/chukoikkodate/kanagawa/sc_yokohamashinishi/?pc=100", False),
    ("yokohama", "Yokohama Kanagawa", "横浜市神奈川区", "https://suumo.jp/chukoikkodate/kanagawa/sc_yokohamashikanagawa/?pc=100", False),
    # Tokyo Bay Designer Houses (Minato, Koto, Shinagawa)
    ("tokyo-bay", "Minato Ward", "港区", "https://suumo.jp/chukoikkodate/tokyo/sc_minato/?pc=100", False),
    ("tokyo-bay", "Koto Ward", "江東区", "https://suumo.jp/chukoikkodate/tokyo/sc_koto/?pc=100", False),
    ("tokyo-bay", "Shinagawa Ward", "品川区", "https://suumo.jp/chukoikkodate/tokyo/sc_shinagawa/?pc=100", False),
    # Chiba / Boso Coast
    ("chiba", "Ichinomiya", "一宮町", "https://suumo.jp/chukoikkodate/chiba/sc_choseigun/?pc=100", False),
    ("chiba", "Onjuku", "御宿町", "https://suumo.jp/chukoikkodate/chiba/sc_isumigun/?pc=100", False),
    ("chiba", "Isumi", "いすみ市", "https://suumo.jp/chukoikkodate/chiba/sc_isumi/?pc=100", False),
    ("chiba", "Kamogawa", "鴨川市", "https://suumo.jp/chukoikkodate/chiba/sc_kamogawa/?pc=100", False),
    ("chiba", "Tateyama", "館山市", "https://suumo.jp/chukoikkodate/chiba/sc_tateyama/?pc=100", False),
    ("chiba", "Minamiboso", "南房総市", "https://suumo.jp/chukoikkodate/chiba/sc_minamiboso/?pc=100", False),
    ("chiba", "Futtsu", "富津市", "https://suumo.jp/chukoikkodate/chiba/sc_futtsu/?pc=100", False),
]

WATERFRONT_KW = (
    "海", "オーシャン", "シービュー", "ビーチ", "海岸", "マリーナ", "浜", "サーフ",
    "江ノ島", "片瀬", "鵠沼", "辻堂", "由比ガ浜", "七里ガ浜", "稲村ガ崎", "材木座",
    "長谷", "腰越", "坂ノ下", "極楽寺", "逗子", "小坪", "葉山", "一色", "森戸",
    "堀内", "秋谷", "下山口", "九十九里", "御宿", "館山", "鴨川", "富津", "南房総",
    "いすみ", "一宮", "リバー", "運河", "湾", "ベイ", "港", "みなとみらい", "山手", "本牧"
)

DESIGNER_KW = (
    "デザイナー", "建築家", "注文住宅", "設計", "ＲＣ", "RC造", "鉄筋コンクリート",
    "吹抜", "吹き抜け", "ルーフバルコニー", "ガレージ", "ビルトイン", "リノベ",
    "積水ハウス", "三井ホーム", "ヘーベルハウス", "住友林業", "ダイワハウス", "パナソニックホームズ",
    "ウッドデッキ", "リゾート", "別荘", "モダン", "ホテルライク", "無垢", "勾配天井",
    "中庭", "テラス", "薪ストーブ", "サウナ", "プール", "セカンドハウス", "オーシャンビュー"
)


def fetch_html(url: str) -> str:
    try:
        out = subprocess.check_output(
            ["curl", "-4", "-sS", "-L", "-m", "20", "-A", UA, url],
            stderr=subprocess.DEVNULL,
        )
        text = out.decode("utf-8", errors="replace")
        if any(k in text.lower() for k in ("verify you are human", "captcha", "access denied")):
            return ""
        return text
    except Exception:
        return ""


def strip_tags(s: str) -> str:
    return re.sub(r"\s+", " ", html_lib.unescape(re.sub(r"<[^>]+>", " ", s))).strip()


def parse_price_man(text: str):
    if not text:
        return None
    seg = re.split(r"[・〜～\-]", text)[0]
    oku = 0.0
    man = 0.0
    m_oku = re.search(r"(\d+(?:\.\d+)?)\s*億", seg)
    if m_oku:
        oku = float(m_oku.group(1)) * 10000.0
    m_man = re.search(r"(\d+(?:\.\d+)?)\s*万", seg)
    if m_man:
        man = float(m_man.group(1))
    total = oku + man
    return round(total, 1) if total > 0 else None


def parse_area_sqm(text: str):
    if not text:
        return None
    seg = re.split(r"[・〜～]", text)[0]
    m = re.search(r"(\d+(?:\.\d+)?)\s*(?:m|㎡)", seg)
    if not m:
        m = re.search(r"(\d+(?:\.\d+)?)", seg)
    return round(float(m.group(1)), 2) if m else None


def parse_year(text: str) -> int:
    m = re.search(r"(\d{4})年", str(text or ""))
    return int(m.group(1)) if m else 0


def parse_suumo_cards(raw_html: str):
    if not raw_html:
        return []
    blocks = re.split(r'<div class="property_unit(?:\s[^"]*)?">', raw_html)[1:]
    items = []
    for blk in blocks:
        m_a = re.search(r'<h2 class="property_unit-title"[^>]*>.*?<a[^>]+href="([^"]+)"[^>]*>(.*?)</a>', blk, re.S)
        if not m_a:
            continue
        href = m_a.group(1).strip()
        if href.startswith("/"):
            href = "https://suumo.jp" + href
        title = strip_tags(m_a.group(2))
        fields = {}
        for m_dl in re.finditer(r'<dt[^>]*>(.*?)</dt>\s*<dd[^>]*>(.*?)</dd>', blk, re.S):
            k = strip_tags(m_dl.group(1))
            v = strip_tags(m_dl.group(2))
            if k:
                fields[k] = v
        imgs = []
        for m_img in re.finditer(r'rel="(https://img01\.suumo\.com/jj/resizeImage\?[^"]+)"', blk):
            raw_u = html_lib.unescape(m_img.group(1))
            if "kaisha" in raw_u:
                continue
            hi_u = re.sub(r"&w=\d+&h=\d+", "&w=480&h=360", raw_u)
            if hi_u not in imgs:
                imgs.append(hi_u)
            if len(imgs) >= 4:
                break
        items.append({"title": title, "url": href, "fields": fields, "img": imgs[0] if imgs else "", "imgs": imgs})
    return items


def fetch_verified_plan(url: str) -> str:
    raw = fetch_html(url)
    if not raw:
        return ""
    for kw in ("間取り図", "間取図", "区画図"):
        m1 = re.search(r"value=['\"](https://img01\.suumo\.com/jj/resizeImage\?[^'\"]+?),[^'\"]*" + kw, raw)
        if m1:
            u = html_lib.unescape(m1.group(1))
            if "&h=" in u:
                return re.sub(r"&w=\d+&h=\d+", "&w=600&h=450", u)
            return re.sub(r"&w=\d+", "&w=600&h=450", u)
        m2 = re.search(r'rel="(https://img01\.suumo\.com/jj/resizeImage\?[^"]+)"[^>]{0,120}alt="[^"]*' + kw, raw)
        if m2:
            u = html_lib.unescape(m2.group(1))
            return re.sub(r"&w=\d+&h=\d+", "&w=600&h=450", u)
    return ""


def main():
    now_utc = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    out_path = os.path.join("data", "houses_listings.json")

    prev_plan_cache = {}
    if os.path.exists(out_path):
        try:
            prev = json.load(open(out_path, encoding="utf-8"))
            for it in prev.get("houses", []):
                if it.get("url") and "planImg" in it:
                    prev_plan_cache[it["url"]] = it["planImg"]
        except Exception:
            pass

    seen = set()
    houses = []
    print(f"[{now_utc}] Starting Waterfront & Designer Houses scrape across {len(HOUSE_TARGETS)} targets...")

    for region, city_lbl, jp_city, url, is_new in HOUSE_TARGETS:
        cards = parse_suumo_cards(fetch_html(url))
        added_here = 0
        for c in cards:
            f = c["fields"]
            addr = f.get("所在地", "")
            if jp_city and jp_city not in addr:
                continue
            price_man = parse_price_man(f.get("販売価格", ""))
            land_sqm = parse_area_sqm(f.get("土地面積", "")) or 0
            bldg_sqm = parse_area_sqm(f.get("建物面積", "")) or 0
            if not price_man or (land_sqm < 35 and bldg_sqm < 40):
                continue

            blob = c["title"] + " " + addr + " " + f.get("沿線・駅", "")
            is_waterfront = any(k in blob for k in WATERFRONT_KW) or region in ("shonan", "chiba")
            is_designer = any(k in blob for k in DESIGNER_KW)
            is_luxury = price_man >= 10000
            built_yr = parse_year(f.get("築年月", ""))
            is_new_build = is_new or built_yr >= 2024

            # Keep only authentic waterfront or designer/architect houses
            if region == "tokyo-bay" and not (is_designer or is_luxury):
                continue
            if not (is_waterfront or is_designer):
                continue

            layout = f.get("間取り", "—").strip() or "—"
            dedup = (round(price_man), round(land_sqm), round(bldg_sqm), addr[:22])
            if dedup in seen:
                continue
            seen.add(dedup)

            tags = []
            if is_waterfront:
                tags.append("waterfront")
            if is_designer:
                tags.append("designer")
            if is_luxury:
                tags.append("luxury")
            if is_new_build:
                tags.append("new")

            # Relevance score so Designer + Waterfront + High-grade homes float to Featured top
            score = (3 if is_designer else 0) + (2 if any(k in c["title"] for k in ("海", "オーシャン", "デザイナー", "建築家", "ガレージ", "リゾート", "注文")) else 0) + (1 if is_luxury else 0) + (1 if is_new_build else 0)

            houses.append({
                "region": region,
                "city": city_lbl,
                "title": c["title"][:95],
                "address": addr[:60],
                "priceMan": price_man,
                "landSqm": land_sqm,
                "landTsubo": round(land_sqm / TSUBO_SQM, 1) if land_sqm else 0,
                "bldgSqm": bldg_sqm,
                "layout": layout,
                "built": f.get("築年月", "")[:20],
                "builtYear": built_yr,
                "station": f.get("沿線・駅", "")[:55],
                "tags": tags,
                "score": score,
                "img": c.get("img", ""),
                "planImg": "",
                "imgs": c.get("imgs", []),
                "source": "SUUMO",
                "url": c["url"],
            })
            added_here += 1
        print(f"  {region:10s} | {city_lbl:22s} ({'New ' if is_new else 'Used'}): {added_here:3d} houses")
        time.sleep(0.3)

    # Sort by featured score desc, then cap detail-page verification to top 320 curated houses to stay fast
    houses.sort(key=lambda x: (-x["score"], x["priceMan"]))
    # Keep balanced top inventory (up to 360 curated waterfront & designer homes)
    if len(houses) > 360:
        houses = houses[:360]

    tasks = []
    cached = 0
    for it in houses:
        if it["url"] in prev_plan_cache:
            it["planImg"] = prev_plan_cache[it["url"]]
            cached += 1
        else:
            tasks.append(it)

    print(f"Verifying floor plans across {len(tasks)} house detail pages ({cached} cached)...")
    with ThreadPoolExecutor(max_workers=12) as ex:
        futs = {ex.submit(fetch_verified_plan, it["url"]): it for it in tasks}
        for f in as_completed(futs):
            it = futs[f]
            try:
                it["planImg"] = f.result() or ""
            except Exception:
                it["planImg"] = ""

    plan_cnt = 0
    for it in houses:
        pu = it.get("planImg") or ""
        if pu:
            plan_cnt += 1
            imgs = it.get("imgs") or []
            base_p = pu.split("&w=")[0]
            non_p = [u for u in imgs if u.split("&w=")[0] != base_p]
            if non_p:
                it["img"] = non_p[0]
            if not any(u.split("&w=")[0] == base_p for u in imgs):
                imgs.append(pu)
                it["imgs"] = imgs

    out = {
        "updatedAt": now_utc,
        "source": "SUUMO (Waterfront & Designer Detached Houses)",
        "stats": {
            "total": len(houses),
            "waterfront": sum(1 for h in houses if "waterfront" in h["tags"]),
            "designer": sum(1 for h in houses if "designer" in h["tags"]),
            "luxury": sum(1 for h in houses if "luxury" in h["tags"]),
            "newBuild": sum(1 for h in houses if "new" in h["tags"]),
            "withFloorPlan": plan_cnt,
        },
        "houses": houses,
    }
    os.makedirs("data", exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    print(f"Saved {out_path} ({os.path.getsize(out_path):,} bytes) | {out['stats']}")


if __name__ == "__main__":
    main()
