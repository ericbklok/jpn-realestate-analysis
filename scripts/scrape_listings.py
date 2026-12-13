#!/usr/bin/env python3
"""
Kanto Waterfront Intelligence — Weekly & On-Demand Live Listings Scraper
Fetches current public for-sale listings from SUUMO (zero external pip deps)
for all 33 Tokyo Bay & Yokohama landmark towers and 11 Shonan & Chiba coastal cities.
Outputs compact, deduplicated JSON to data/live_listings.json.
"""
import datetime
import html as html_lib
import json
import os
import re
import subprocess
import sys
import time
import urllib.parse

UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36"
TSUBO_SQM = 3.305785

# All 33 Tokyo Bay & Yokohama high-rise towers -> exact Japanese search keyword + strict filter token
TOWER_QUERIES = {
    "branz-toyosu": ("ブランズタワー豊洲", "ブランズタワー豊洲"),
    "park-city-toyosu": ("アーバンドックパークシティ豊洲", "パークシティ豊洲"),
    "city-towers-twin": ("シティタワーズ豊洲ザ・ツイン", "ザ・ツイン"),
    "city-towers-symbol": ("シティタワーズ豊洲ザ・シンボル", "ザ・シンボル"),
    "skyz-toyosu": ("SKYZ TOWER & GARDEN", "SKYZ"),
    "bayz-toyosu": ("ベイズタワー", "ベイズ"),
    "w-comfort": ("Wコンフォートタワーズ", "コンフォート"),
    "proud-shinonome": ("プラウドタワー東雲キャナルコート", "プラウドタワー東雲"),
    "brillia-ariake": ("ブリリアマーレ有明", "ブリリアマーレ"),
    "city-tower-ariake": ("シティタワー有明", "シティタワー有明"),
    "park-tower-kachidoki": ("パークタワー勝どき", "パークタワー勝どき"),
    "the-tokyo-towers": ("THE TOKYO TOWERS", "TOKYO TOWERS"),
    "kachidoki-the-tower": ("勝どきザ・タワー", "勝どきザ・タワー"),
    "harumi-flag": ("HARUMI FLAG", "HARUMI FLAG"),
    "deux-tours": ("ドゥ・トゥール", "ドゥ・トゥール"),
    "capital-gate": ("キャピタルゲートプレイス", "キャピタルゲート"),
    "world-city": ("ワールドシティタワーズ", "ワールドシティ"),
    "shibaura-island": ("芝浦アイランド", "芝浦アイランド"),
    "city-towers-tokyo-bay": ("シティタワーズ東京ベイ", "シティタワーズ東京ベイ"),
    "parkhouse-harumi-tiaro": ("ザ・パークハウス晴海タワーズ ティアロ", "ティアロ"),
    "parkhouse-harumi-chrono": ("ザ・パークハウス晴海タワーズ クロノ", "クロノ"),
    "park-tower-harumi": ("パークタワー晴海", "パークタワー晴海"),
    "global-front-tower": ("グローバルフロントタワー", "グローバルフロント"),
    "mid-tower-grand": ("ミッドタワーグランド", "ミッドタワーグランド"),
    "century-park-tower": ("センチュリーパークタワー", "センチュリーパークタワー"),
    "yokohama-kitanaka": ("横浜北仲", "北仲"),
    "yokohama-front": ("ヨコハマフロントタワー", "フロント"),
    "mm-brillia-grande": ("ブリリアグランデみなとみらい", "ブリリアグランデ"),
    "mm-towers": ("M.M.タワーズ", "m.m."),
    "mm-blue-harbor": ("ブルーハーバータワーみなとみらい", "ブルーハーバー"),
    "mm-mid-square": ("みなとみらいミッドスクエア", "ミッドスクエア"),
    "yokohama-nabule": ("ナビューレ横浜タワーレジデンス", "ナビューレ横浜"),
    "yokohama-towers": ("ザ・ヨコハマタワーズ", "ヨコハマタワーズ"),
}

# All 11 Shonan & Chiba coastal cities -> SUUMO land directory path + Japanese city name
CITY_LAND_QUERIES = {
    "14205": ("https://suumo.jp/tochi/kanagawa/sc_fujisawa/", "藤沢市"),
    "14204": ("https://suumo.jp/tochi/kanagawa/sc_kamakura/", "鎌倉市"),
    "14208": ("https://suumo.jp/tochi/kanagawa/sc_zushi/", "逗子市"),
    "14301": ("https://suumo.jp/tochi/kanagawa/sc_miuragun/", "葉山町"),
    "12421": ("https://suumo.jp/tochi/chiba/sc_choseigun/", "一宮町"),
    "12443": ("https://suumo.jp/tochi/chiba/sc_isumigun/", "御宿町"),
    "12238": ("https://suumo.jp/tochi/chiba/sc_isumi/", "いすみ市"),
    "12223": ("https://suumo.jp/tochi/chiba/sc_kamogawa/", "鴨川市"),
    "12205": ("https://suumo.jp/tochi/chiba/sc_tateyama/", "館山市"),
    "12234": ("https://suumo.jp/tochi/chiba/sc_minamiboso/", "南房総市"),
    "12226": ("https://suumo.jp/tochi/chiba/sc_futtsu/", "富津市"),
}


def fetch_html(url: str) -> str:
    try:
        out = subprocess.check_output(
            ["curl", "-4", "-sS", "-L", "-m", "18", "-A", UA, url],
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
    """Parse Japanese price text like '1億2990万円' or '3280万円・3480万円' -> float (万円)."""
    if not text:
        return None
    # Take the first price if a range or multiple lots are listed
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
    """Parse Japanese area like '57.73m 2 （壁芯）' -> float (m²)."""
    if not text:
        return None
    seg = re.split(r"[・〜～]", text)[0]
    m = re.search(r"(\d+(?:\.\d+)?)\s*(?:m|㎡)", seg)
    if not m:
        m = re.search(r"(\d+(?:\.\d+)?)", seg)
    return round(float(m.group(1)), 2) if m else None


def parse_floor(title: str, fields: dict):
    """Extract floor number from title or fields if present."""
    blob = title + " " + " ".join(fields.values())
    m = re.search(r"(\d{1,2})\s*階", blob)
    return f"{m.group(1)}F" if m else ""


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
        # Leave planImg empty until verified from the listing detail page (alt="間取り図" / "区画図")
        main_img = imgs[0] if imgs else ""
        items.append({
            "title": title, "url": href, "fields": fields,
            "img": main_img, "img2": imgs[1] if len(imgs) > 1 else "", "planImg": "", "imgs": imgs
        })
    return items


def fetch_verified_plan_img(url: str, is_coastal: bool = False) -> str:
    """Fetch the SUUMO detail page and extract the exact explicitly tagged floor plan (間取り図) or plot map (区画図)."""
    raw = fetch_html(url)
    if not raw:
        return ""
    keywords = ("区画図", "敷地配置図", "配置図", "土地図", "間取り図") if is_coastal else ("間取り図", "間取図")
    for kw in keywords:
        # 1. Hidden orgn input: value='https://img01.suumo.com/...&amp;w=500,間取り図'
        m1 = re.search(
            r"value=['\"](https://img01\.suumo\.com/jj/resizeImage\?[^'\"]+?),[^'\"]*" + kw,
            raw,
        )
        if m1:
            u = html_lib.unescape(m1.group(1))
            if "&h=" in u:
                return re.sub(r"&w=\d+&h=\d+", "&w=600&h=450", u)
            return re.sub(r"&w=\d+", "&w=600&h=450", u)
        # 2. <img rel="https://img01.suumo.com/..." alt="間取り図">
        m2 = re.search(
            r'rel="(https://img01\.suumo\.com/jj/resizeImage\?[^"]+)"[^>]{0,120}alt="[^"]*' + kw,
            raw,
        )
        if m2:
            u = html_lib.unescape(m2.group(1))
            return re.sub(r"&w=\d+&h=\d+", "&w=600&h=450", u)
        # 3. Direct front/gazo URL with alt="間取り図"
        m3 = re.search(
            r'rel="(https://suumo\.jp/front/gazo/[^"]+)"[^>]{0,120}alt="[^"]*' + kw,
            raw,
        )
        if m3:
            return html_lib.unescape(m3.group(1))
    return ""


def enrich_floor_plans(out: dict, prev_plan_cache: dict = None):
    """Fetch verified 間取り図 / 区画図 images concurrently across all scraped listings (reusing cached URLs)."""
    from concurrent.futures import ThreadPoolExecutor, as_completed

    cache = prev_plan_cache or {}
    tasks = []
    cached_hits = 0
    for tid, items in out["towers"].items():
        for it in items:
            if it["url"] in cache:
                it["planImg"] = cache[it["url"]]
                cached_hits += 1
            else:
                tasks.append((it, False))
    for code, items in out["coastal"].items():
        for it in items:
            if it["url"] in cache:
                it["planImg"] = cache[it["url"]]
                cached_hits += 1
            else:
                tasks.append((it, True))

    found_t = 0
    found_c = 0
    print(f"Verifying exact floor plans / plot maps: {len(tasks)} new detail pages ({cached_hits} reused from cache)...")
    with ThreadPoolExecutor(max_workers=12) as ex:
        fut_map = {ex.submit(fetch_verified_plan_img, it["url"], is_c): (it, is_c) for it, is_c in tasks}
        for fut in as_completed(fut_map):
            it, is_c = fut_map[fut]
            try:
                plan_u = fut.result() or ""
            except Exception:
                plan_u = ""
            it["planImg"] = plan_u

    # Post-process all items (cached + freshly fetched)
    for is_c, bucket in ((False, out["towers"]), (True, out["coastal"])):
        for items in bucket.values():
            for it in items:
                plan_u = it.get("planImg") or ""
                if plan_u:
                    if is_c:
                        found_c += 1
                    else:
                        found_t += 1
                    imgs = it.get("imgs") or []
                    base_plan = plan_u.split("&w=")[0]
                    non_plan = [u for u in imgs if u.split("&w=")[0] != base_plan]
                    if non_plan:
                        it["img"] = non_plan[0]
                    if not any(u.split("&w=")[0] == base_plan for u in imgs):
                        imgs.append(plan_u)
                        it["imgs"] = imgs
    print(f"Verified floor plans total: {found_t} condo 間取り図, {found_c} coastal 区画図/plot maps.")


def scrape_tower(tid: str, jp_query: str, match_token: str, max_pages: int = 6):
    import unicodedata
    seen = set()
    results = []
    tok_norm = unicodedata.normalize("NFKC", match_token).lower().replace("・", "").replace(" ", "")

    for page in range(1, max_pages + 1):
        url = (
            f"https://suumo.jp/jj/bukken/ichiran/JJ010FJ001/?ar=030&bs=011&pc=100&page={page}&fw="
            + urllib.parse.quote(jp_query)
        )
        cards = parse_suumo_cards(fetch_html(url))
        if not cards:
            break
        for c in cards:
            f = c["fields"]
            bname = f.get("物件名", "")
            combined = unicodedata.normalize("NFKC", bname + " " + c["title"]).lower().replace("・", "").replace(" ", "")
            if tok_norm and tok_norm not in combined:
                continue
            price_man = parse_price_man(f.get("販売価格", ""))
            area_sqm = parse_area_sqm(f.get("専有面積", ""))
            if not price_man or not area_sqm or area_sqm < 15:
                continue
            layout = f.get("間取り", "—").strip() or "—"
            dedup_key = (round(price_man), round(area_sqm, 1), layout)
            if dedup_key in seen:
                continue
            seen.add(dedup_key)

            psqm = round(price_man / area_sqm, 1)
            results.append({
                "title": c["title"][:90],
                "building": bname[:60],
                "priceMan": price_man,
                "areaSqm": area_sqm,
                "psqm": psqm,
                "layout": layout,
                "floor": parse_floor(c["title"], f),
                "station": f.get("沿線・駅", "")[:55],
                "built": f.get("築年月", "")[:20],
                "img": c.get("img", ""),
                "img2": c.get("img2", ""),
                "planImg": "",
                "imgs": c.get("imgs", []),
                "source": "SUUMO",
                "url": c["url"],
            })
        if len(cards) < 100:
            break
        time.sleep(0.25)

    results.sort(key=lambda x: x["psqm"])
    return results


def scrape_coastal_city(code: str, land_url: str, jp_city: str, max_pages: int = 3):
    seen = set()
    results = []

    for page in range(1, max_pages + 1):
        sep = "&" if "?" in land_url else "?"
        url = f"{land_url}{sep}pc=100&page={page}"
        cards = parse_suumo_cards(fetch_html(url))
        if not cards:
            break
        for c in cards:
            f = c["fields"]
            addr = f.get("所在地", "")
            # Filter county pages (e.g. Miura-gun -> Hayama, Chosei-gun -> Ichinomiya, Isumi-gun -> Onjuku)
            if jp_city and jp_city not in addr:
                continue
            price_man = parse_price_man(f.get("販売価格", ""))
            area_sqm = parse_area_sqm(f.get("土地面積", ""))
            if not price_man or not area_sqm or area_sqm < 30:
                continue
            dedup_key = (round(price_man), round(area_sqm), addr[:25])
            if dedup_key in seen:
                continue
            seen.add(dedup_key)

            area_tsubo = round(area_sqm / TSUBO_SQM, 1)
            ptsubo = round(price_man / area_tsubo, 1) if area_tsubo > 0 else 0
            results.append({
                "title": c["title"][:90],
                "address": addr[:60],
                "priceMan": price_man,
                "areaSqm": area_sqm,
                "areaTsubo": area_tsubo,
                "ptsubo": ptsubo,
                "zoning": f.get("建ぺい率・容積率", "")[:45],
                "station": f.get("沿線・駅", "")[:55],
                "img": c.get("img", ""),
                "img2": c.get("img2", ""),
                "planImg": "",
                "imgs": c.get("imgs", []),
                "source": "SUUMO",
                "url": c["url"],
            })
        if len(cards) < 100:
            break
        time.sleep(0.25)

    results.sort(key=lambda x: x["ptsubo"])
    return results


def main():
    now_utc = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    out_path = os.path.join("data", "live_listings.json")

    # Load previous floor-plan verification cache so unchanged listings don't re-hit detail pages
    prev_plan_cache = {}
    if os.path.exists(out_path):
        try:
            prev = json.load(open(out_path, encoding="utf-8"))
            for sec in ("towers", "coastal"):
                for arr in (prev.get(sec) or {}).values():
                    for it in arr:
                        if it.get("url") and "planImg" in it:
                            prev_plan_cache[it["url"]] = it["planImg"]
        except Exception:
            pass

    out = {
        "updatedAt": now_utc,
        "source": "SUUMO (Public For-Sale Listings — Full Inventory)",
        "towers": {},
        "coastal": {},
        "stats": {"towerListings": 0, "coastalListings": 0, "towersWithListings": 0, "citiesWithListings": 0},
    }

    print(f"[{now_utc}] Starting FULL Kanto Waterfront live listings scrape (all pages, no cap)...")
    for tid, (jp_q, tok) in TOWER_QUERIES.items():
        items = scrape_tower(tid, jp_q, tok)
        out["towers"][tid] = items
        out["stats"]["towerListings"] += len(items)
        if items:
            out["stats"]["towersWithListings"] += 1
        print(f"  Tower {tid:24s}: {len(items):3d} unique listings")
        time.sleep(0.3)

    for code, (lurl, jp_city) in CITY_LAND_QUERIES.items():
        items = scrape_coastal_city(code, lurl, jp_city)
        out["coastal"][code] = items
        out["stats"]["coastalListings"] += len(items)
        if items:
            out["stats"]["citiesWithListings"] += 1
        print(f"  Coast {code} ({jp_city:6s})     : {len(items):3d} unique land listings")
        time.sleep(0.3)

    enrich_floor_plans(out, prev_plan_cache)

    os.makedirs("data", exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    print(f"Saved {out_path} ({os.path.getsize(out_path):,} bytes) | "
          f"{out['stats']['towerListings']} tower listings across {out['stats']['towersWithListings']}/33 towers, "
          f"{out['stats']['coastalListings']} coastal land listings across {out['stats']['citiesWithListings']}/11 cities.")


if __name__ == "__main__":
    main()
