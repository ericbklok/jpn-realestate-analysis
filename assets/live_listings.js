/* ==========================================================================
   Kanto Waterfront Intelligence — Live Open Listings, Floor Plan Viewer,
   Multi-Criteria Sorting & Daily Auto-Sync Freshness Indicator
   (High-rise details & dossier always stay above listings)
   ========================================================================== */
(function (KWI) {
  'use strict';

  const TOWER_JP = {
    'branz-toyosu': 'ブランズタワー豊洲',
    'park-city-toyosu': 'アーバンドックパークシティ豊洲',
    'city-towers-twin': 'シティタワーズ豊洲ザ・ツイン',
    'city-towers-symbol': 'シティタワーズ豊洲ザ・シンボル',
    'skyz-toyosu': 'SKYZ TOWER & GARDEN',
    'bayz-toyosu': 'ベイズタワー',
    'w-comfort': 'Wコンフォートタワーズ',
    'proud-shinonome': 'プラウドタワー東雲キャナルコート',
    'brillia-ariake': 'ブリリアマーレ有明',
    'city-tower-ariake': 'シティタワー有明',
    'park-tower-kachidoki': 'パークタワー勝どき',
    'the-tokyo-towers': 'THE TOKYO TOWERS',
    'kachidoki-the-tower': '勝どきザ・タワー',
    'harumi-flag': 'HARUMI FLAG',
    'deux-tours': 'ドゥ・トゥール',
    'capital-gate': 'キャピタルゲートプレイス',
    'world-city': 'ワールドシティタワーズ',
    'shibaura-island': '芝浦アイランド',
    'city-towers-tokyo-bay': 'シティタワーズ東京ベイ',
    'parkhouse-harumi-tiaro': 'ザ・パークハウス晴海タワーズ ティアロ',
    'parkhouse-harumi-chrono': 'ザ・パークハウス晴海タワーズ クロノ',
    'park-tower-harumi': 'パークタワー晴海',
    'global-front-tower': 'グローバルフロントタワー',
    'mid-tower-grand': 'ミッドタワーグランド',
    'century-park-tower': 'センチュリーパークタワー',
    'yokohama-kitanaka': '横浜北仲',
    'yokohama-front': 'ヨコハマフロントタワー',
    'mm-brillia-grande': 'ブリリアグランデみなとみらい',
    'mm-towers': 'M.M.タワーズ',
    'mm-blue-harbor': 'ブルーハーバータワーみなとみらい',
    'mm-mid-square': 'みなとみらいミッドスクエア',
    'yokohama-nabule': 'ナビューレ横浜タワーレジデンス',
    'yokohama-towers': 'ザ・ヨコハマタワーズ',
  };

  const CITY_LINKS = {
    '14205': { jp: '藤沢市', suumo: 'https://suumo.jp/tochi/kanagawa/sc_fujisawa/', homes: 'https://www.homes.co.jp/tochi/kanagawa/fujisawa-city/list/', athome: 'https://www.athome.co.jp/tochi/kanagawa/fujisawa-city/list/' },
    '14204': { jp: '鎌倉市', suumo: 'https://suumo.jp/tochi/kanagawa/sc_kamakura/', homes: 'https://www.homes.co.jp/tochi/kanagawa/kamakura-city/list/', athome: 'https://www.athome.co.jp/tochi/kanagawa/kamakura-city/list/' },
    '14208': { jp: '逗子市', suumo: 'https://suumo.jp/tochi/kanagawa/sc_zushi/', homes: 'https://www.homes.co.jp/tochi/kanagawa/zushi-city/list/', athome: 'https://www.athome.co.jp/tochi/kanagawa/zushi-city/list/' },
    '14301': { jp: '葉山町', suumo: 'https://suumo.jp/tochi/kanagawa/sc_miuragun/', homes: 'https://www.homes.co.jp/tochi/kanagawa/miura_hayama-city/list/', athome: 'https://www.athome.co.jp/tochi/kanagawa/miura_hayama-city/list/' },
    '12421': { jp: '一宮町', suumo: 'https://suumo.jp/tochi/chiba/sc_choseigun/', homes: 'https://www.homes.co.jp/tochi/chiba/chosei_ichinomiya-city/list/', athome: 'https://www.athome.co.jp/tochi/chiba/chosei_ichinomiya-city/list/' },
    '12443': { jp: '御宿町', suumo: 'https://suumo.jp/tochi/chiba/sc_isumigun/', homes: 'https://www.homes.co.jp/tochi/chiba/isumi_onjuku-city/list/', athome: 'https://www.athome.co.jp/tochi/chiba/isumi_onjuku-city/list/' },
    '12238': { jp: 'いすみ市', suumo: 'https://suumo.jp/tochi/chiba/sc_isumi/', homes: 'https://www.homes.co.jp/tochi/chiba/isumi-city/list/', athome: 'https://www.athome.co.jp/tochi/chiba/isumi-city/list/' },
    '12223': { jp: '鴨川市', suumo: 'https://suumo.jp/tochi/chiba/sc_kamogawa/', homes: 'https://www.homes.co.jp/tochi/chiba/kamogawa-city/list/', athome: 'https://www.athome.co.jp/tochi/chiba/kamogawa-city/list/' },
    '12205': { jp: '館山市', suumo: 'https://suumo.jp/tochi/chiba/sc_tateyama/', homes: 'https://www.homes.co.jp/tochi/chiba/tateyama-city/list/', athome: 'https://www.athome.co.jp/tochi/chiba/tateyama-city/list/' },
    '12234': { jp: '南房総市', suumo: 'https://suumo.jp/tochi/chiba/sc_minamiboso/', homes: 'https://www.homes.co.jp/tochi/chiba/minamiboso-city/list/', athome: 'https://www.athome.co.jp/tochi/chiba/minamiboso-city/list/' },
    '12226': { jp: '富津市', suumo: 'https://suumo.jp/tochi/chiba/sc_futtsu/', homes: 'https://www.homes.co.jp/tochi/chiba/futtsu-city/list/', athome: 'https://www.athome.co.jp/tochi/chiba/futtsu-city/list/' },
  };

  let listingsData = null;
  let loadPromise = null;

  const uiState = {
    towerSort: 'value',
    towerLayout: 'all',
    coastalSort: 'value',
  };
  const showAllState = { tower: false, coastal: false };

  function esc(s) {
    return (KWI.fmt && KWI.fmt.esc) ? KWI.fmt.esc(s) : String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function hiResUrl(u) {
    return String(u || '').replace(/&w=\d+&h=\d+/, '&w=800&h=600');
  }

  function parseFloorNum(fl) {
    const m = String(fl || '').match(/(\d+)/);
    return m ? Number(m[1]) : 0;
  }

  function layoutRank(fp) {
    const s = String(fp || '').toUpperCase();
    if (s.includes('5LDK')) return 5;
    if (s.includes('4LDK')) return 4;
    if (s.includes('3LDK') || s.includes('3DK')) return 3;
    if (s.includes('2LDK') || s.includes('2DK')) return 2;
    if (s.includes('1LDK') || s.includes('1DK')) return 1;
    return 0;
  }

  function sortTowerItems(items) {
    const arr = items.slice();
    const s = uiState.towerSort;
    arr.sort((a, b) => {
      if (s === 'price-asc') return a.priceMan - b.priceMan;
      if (s === 'price-desc') return b.priceMan - a.priceMan;
      if (s === 'size-desc') return b.areaSqm - a.areaSqm;
      if (s === 'size-asc') return a.areaSqm - b.areaSqm;
      if (s === 'floor-desc') return parseFloorNum(b.floor) - parseFloorNum(a.floor) || a.psqm - b.psqm;
      if (s === 'layout-desc') return layoutRank(b.layout) - layoutRank(a.layout) || b.areaSqm - a.areaSqm;
      return a.psqm - b.psqm;
    });
    return arr;
  }

  function sortCoastalItems(items) {
    const arr = items.slice();
    const s = uiState.coastalSort;
    arr.sort((a, b) => {
      if (s === 'price-asc') return a.priceMan - b.priceMan;
      if (s === 'price-desc') return b.priceMan - a.priceMan;
      if (s === 'size-desc') return b.areaSqm - a.areaSqm;
      if (s === 'size-asc') return a.areaSqm - b.areaSqm;
      return a.ptsubo - b.ptsubo;
    });
    return arr;
  }

  function filterTowerByLayout(items) {
    const lf = uiState.towerLayout;
    if (lf === 'all') return items;
    return items.filter(it => {
      const r = layoutRank(it.layout);
      if (lf === '1LDK') return r <= 1;
      if (lf === '2LDK') return r === 2;
      if (lf === '3LDK+') return r >= 3;
      return true;
    });
  }

  function injectStyles() {
    if (document.getElementById('kwi-live-listings-css')) return;
    const st = document.createElement('style');
    st.id = 'kwi-live-listings-css';
    st.textContent = `
      .ll-controls { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.55rem; margin-top: 0.65rem; padding: 0.55rem 0.75rem; border-radius: 9px; background: var(--kwi-surface-subtle, rgba(176,141,87,0.05)); border: 1px solid var(--kwi-border); }
      .ll-ctrl-group { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem; }
      .ll-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 0.85rem; margin-top: 0.8rem; }
      .ll-card { border: 1px solid var(--kwi-border); border-radius: 11px; overflow: hidden; background: var(--kwi-surface); display: flex; flex-direction: column; transition: border-color 0.18s, transform 0.16s, box-shadow 0.18s; }
      .ll-card:hover { border-color: var(--lux-gold, #B08D57); transform: translateY(-2px); box-shadow: 0 10px 28px rgba(15, 35, 58, 0.1); }
      .ll-media { position: relative; aspect-ratio: 16 / 10; background: #0D1B2A; overflow: hidden; cursor: pointer; }
      .ll-media.is-plan { background: #FFFFFF; }
      .ll-media img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.25s ease; }
      .ll-media.is-plan img { object-fit: contain; padding: 4px; }
      .ll-card:hover .ll-media:not(.is-plan) img { transform: scale(1.03); }
      .ll-media-badge { position: absolute; top: 8px; right: 8px; backdrop-filter: blur(6px); box-shadow: 0 2px 8px rgba(0,0,0,0.28); }
      .ll-media-flip { position: absolute; bottom: 8px; left: 8px; padding: 0.2rem 0.54rem; font-size: 0.69rem; font-weight: 700; border-radius: 6px; border: 1px solid rgba(255,255,255,0.42); background: rgba(10, 18, 28, 0.82); color: #FAF6EE; cursor: pointer; backdrop-filter: blur(4px); }
      .ll-media-flip:hover { background: #C7A264; color: #0B1522; border-color: transparent; }
      .ll-media-cnt { position: absolute; bottom: 8px; right: 8px; padding: 0.16rem 0.45rem; font-size: 0.67rem; font-weight: 700; border-radius: 6px; background: rgba(10, 18, 28, 0.72); color: #FAF6EE; pointer-events: none; }
      .ll-media { touch-action: pan-y; user-select: none; }
      .ll-nav-btn { position: absolute; top: 50%; transform: translateY(-50%); width: 30px; height: 30px; border-radius: 50%; border: 1px solid rgba(255,255,255,0.42); background: rgba(10, 18, 28, 0.76); color: #FFFFFF; font-size: 1.15rem; line-height: 1; display: flex; align-items: center; justify-content: center; cursor: pointer; z-index: 3; opacity: 0; transition: background 0.15s, opacity 0.16s; }
      .ll-card:hover .ll-nav-btn, .ll-plan-stage .ll-nav-btn { opacity: 0.9; }
      @media (hover: none) { .ll-nav-btn { opacity: 0.85; } }
      .ll-nav-btn:hover { background: #C7A264; color: #0B1522; opacity: 1; border-color: transparent; }
      .ll-nav-prev { left: 8px; }
      .ll-nav-next { right: 8px; }
      .ll-body { padding: 0.8rem 0.9rem; display: flex; flex-direction: column; gap: 0.42rem; flex: 1; }
      .ll-top { display: flex; justify-content: space-between; align-items: baseline; gap: 0.5rem; }
      .ll-price { font-size: 1.08rem; font-weight: 700; color: var(--kwi-ink); line-height: 1.15; }
      .ll-rate { font-size: 0.74rem; color: var(--kwi-ink-muted); font-weight: 600; }
      .ll-title { font-size: 0.79rem; color: var(--kwi-ink); line-height: 1.38; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
      .ll-meta { display: flex; flex-wrap: wrap; gap: 0.32rem; font-size: 0.71rem; color: var(--kwi-ink-muted); }
      .ll-chip { padding: 0.12rem 0.45rem; border-radius: 999px; background: var(--kwi-surface); border: 1px solid var(--kwi-border); font-weight: 600; color: var(--kwi-ink); }
      .ll-actions { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.35rem; margin-top: auto; padding-top: 0.5rem; border-top: 1px dashed var(--kwi-border); }
      .ll-portals { display: flex; flex-wrap: wrap; align-items: center; gap: 0.45rem; padding: 0.62rem 0.85rem; border-radius: 9px; background: var(--kwi-surface-2, rgba(176,141,87,0.06)); border: 1px solid var(--kwi-border); margin-top: 0.6rem; }
      .ll-portals-lbl { font-size: 0.71rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: var(--kwi-ink-muted); margin-right: 0.25rem; }
      .ll-portal-link { display: inline-flex; align-items: center; gap: 0.25rem; font-size: 0.74rem; font-weight: 600; padding: 0.24rem 0.58rem; border-radius: 6px; border: 1px solid var(--kwi-border); background: var(--kwi-surface); color: var(--kwi-ink); text-decoration: none; transition: border-color 0.15s, color 0.15s; }
      .ll-portal-link:hover { border-color: var(--lux-gold, #B08D57); color: var(--lux-gold, #B08D57); }
      .ll-fresh-pill { display: inline-flex; align-items: center; gap: 0.42rem; padding: 0.24rem 0.62rem; border-radius: 999px; font-size: 0.72rem; font-weight: 600; border: 1px solid var(--kwi-border); background: var(--kwi-surface); color: var(--kwi-ink); }
      .ll-dot { width: 7px; height: 7px; border-radius: 50%; display: inline-block; flex-shrink: 0; }
      .ll-dot-fresh { background: #15803D; box-shadow: 0 0 0 3px rgba(21, 128, 61, 0.22); }
      .ll-dot-recent { background: #B45309; box-shadow: 0 0 0 3px rgba(180, 83, 9, 0.2); }
      .ll-dot-stale { background: #B91C1C; box-shadow: 0 0 0 3px rgba(185, 28, 28, 0.2); }
      .ll-modal-bg { position: fixed; inset: 0; z-index: 99990; background: rgba(9, 17, 27, 0.76); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; padding: 1rem; }
      .ll-modal { width: 100%; max-width: 780px; background: var(--kwi-surface); color: var(--kwi-ink); border: 1px solid var(--kwi-border); border-radius: 12px; padding: 1.4rem 1.5rem; box-shadow: 0 24px 64px rgba(0, 0, 0, 0.35); max-height: 92vh; overflow-y: auto; }
      .ll-plan-stage { position: relative; background: #FFFFFF; border: 1px solid var(--kwi-border); border-radius: 10px; overflow: hidden; display: flex; align-items: center; justify-content: center; min-height: 320px; max-height: 58vh; touch-action: pan-y; user-select: none; }
      .ll-plan-stage img { max-width: 100%; max-height: 56vh; object-fit: contain; display: block; }
      .ll-stage-cnt { position: absolute; bottom: 10px; right: 12px; padding: 0.2rem 0.55rem; border-radius: 999px; background: rgba(10, 18, 28, 0.78); color: #FAF6EE; font-size: 0.72rem; font-weight: 700; }
      .ll-plan-thumbs { display: flex; gap: 0.5rem; overflow-x: auto; padding: 0.55rem 0 0.25rem; }
      .ll-plan-thumb { width: 88px; height: 64px; border-radius: 7px; border: 2px solid transparent; overflow: hidden; cursor: pointer; flex-shrink: 0; background: #FFF; padding: 0; }
      .ll-plan-thumb.is-active { border-color: var(--lux-gold, #B08D57); }
      .ll-plan-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
    `;
    document.head.appendChild(st);
  }

  function loadListings() {
    if (listingsData) return Promise.resolve(listingsData);
    if (loadPromise) return loadPromise;
    loadPromise = fetch('data/live_listings.json?t=' + Date.now(), { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : null))
      .then(d => {
        if (d) listingsData = d;
        return listingsData;
      })
      .catch(() => null);
    return loadPromise;
  }

  function getFreshnessInfo(iso) {
    if (!iso) return { dot: 'll-dot-stale', label: 'Daily 06:00 JST', detail: '', ageLabel: 'Pending' };
    const ts = Date.parse(iso);
    if (!Number.isFinite(ts)) return { dot: 'll-dot-recent', label: 'Synced', detail: iso, ageLabel: iso };
    const diffMs = Math.max(0, Date.now() - ts);
    const mins = Math.floor(diffMs / 60000);
    const hrs = Math.floor(mins / 60);
    const days = Math.floor(hrs / 24);

    let ageLabel = mins < 2 ? 'Just now' : mins < 60 ? `${mins}m ago` : hrs < 24 ? `${hrs}h ago` : `${days}d ago`;
    let dot = 'll-dot-fresh', label = 'Fresh';
    if (days >= 3) { dot = 'll-dot-stale'; label = 'Stale'; }
    else if (hrs >= 26) { dot = 'll-dot-recent'; label = 'Recent'; }

    const d = new Date(ts);
    const detail = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ', ' +
      d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    return { dot, label, detail, ageLabel };
  }

  function getTowerPortalLinks(tower) {
    const jp = TOWER_JP[tower.id] || tower.name;
    const q = encodeURIComponent(jp);
    return [
      { name: 'SUUMO', url: `https://suumo.jp/jj/bukken/ichiran/JJ010FJ001/?ar=030&bs=011&fw=${q}` },
      { name: "LIFULL HOME'S", url: `https://www.homes.co.jp/mansion/chuko/list/?keyword=${q}` },
      { name: 'Mitsui Rehouse', url: `https://www.rehouse.co.jp/buy/mansion/search/?keyword=${q}` },
      { name: 'At Home', url: `https://www.athome.co.jp/mansion/chuko/list/?Q=${q}` },
    ];
  }

  function getCoastalPortalLinks(city) {
    const cfg = CITY_LINKS[city.code];
    if (!cfg) {
      const q = encodeURIComponent(city.name + ' land Japan');
      return [{ name: 'SUUMO Land', url: `https://suumo.jp/tochi/` }, { name: 'Search', url: `https://www.google.com/search?q=${q}` }];
    }
    return [
      { name: 'SUUMO Land', url: cfg.suumo },
      { name: "LIFULL HOME'S Land", url: cfg.homes },
      { name: 'At Home Land', url: cfg.athome },
      { name: 'Real Estate Japan', url: `https://realestate.co.jp/en/forsale?prefecture=${city.region === 'Shonan' ? 'JP-14' : 'JP-12'}` },
    ];
  }

  function dealBadge(val, p25, p75) {
    if (!p25 || !p75 || p75 <= p25) return { label: 'Live Ask', cls: 'kwi-badge-neutral' };
    const iqr = p75 - p25;
    if (val < p25) return { label: 'Strong Value vs MLIT', cls: 'kwi-badge-alpha' };
    if (val > p75 + 0.75 * iqr) return { label: 'Overpriced vs MLIT', cls: 'kwi-badge-risk' };
    if (val > p75) return { label: 'Premium Ask', cls: 'kwi-badge-chiba' };
    return { label: 'Fair Market', cls: 'kwi-badge-wangan' };
  }

  function buildItemGallery(it, fallbackImg) {
    const planUrl = it.planImg || '';
    const rawList = Array.isArray(it.imgs) && it.imgs.length ? it.imgs.slice() : [it.img, it.img2].filter(Boolean);
    const seen = new Set();
    const out = [];
    const push = (u, isPlan) => {
      if (!u) return;
      const key = u.split('&w=')[0];
      if (seen.has(key)) return;
      seen.add(key);
      out.push({ url: u, isPlan: Boolean(isPlan) });
    };
    if (planUrl) push(planUrl, true);
    rawList.forEach(u => push(u, false));
    if (!out.length && fallbackImg) out.push({ url: fallbackImg, isPlan: false });
    return out;
  }

  function attachSwipe(el, onNext, onPrev) {
    if (!el) return;
    let sx = 0, sy = 0, swiped = false;
    el.addEventListener('touchstart', (e) => {
      if (!e.touches || !e.touches.length) return;
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
      swiped = false;
    }, { passive: true });
    el.addEventListener('touchend', (e) => {
      if (!e.changedTouches || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) >= 36 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        swiped = true;
        el.dataset.llSwipedAt = String(Date.now());
        if (dx < 0) onNext();
        else onPrev();
      }
    }, { passive: true });
    return () => swiped;
  }

  function fmtFloorLabel(it, tower) {
    const fl = (it && it.floor) ? String(it.floor).trim() : '';
    const tot = (it && it.totalFloors) ? Number(it.totalFloors) : (tower && tower.floors ? Number(tower.floors) : 0);
    if (fl && tot) return `${fl} / ${tot}F`;
    if (fl) return fl;
    if (tot) return `— / ${tot}F`;
    return '';
  }

  function priceDropChipHtml(url) {
    const ph = KWI.priceHistory && KWI.priceHistory.get ? KWI.priceHistory.get(url) : null;
    if (!ph) return '';
    const F = KWI.fmt;
    const cuts = Array.isArray(ph.h)
      ? ph.h.reduce((acc, pt, i) => (i > 0 && Number(pt[1]) < Number(ph.h[i - 1][1]) - 0.1 ? acc + 1 : acc), 0)
      : 0;
    const domDays = (ph.fs && ph.ls)
      ? Math.max(0, Math.round((Date.parse(ph.ls + 'T00:00:00Z') - Date.parse(ph.fs + 'T00:00:00Z')) / 86400000))
      : 0;
    if (ph.isDrop) {
      return `<div class="flex items-center gap-1.5 flex-wrap" style="font-size:0.7rem;" data-testid="listing-price-drop">` +
        `<span style="text-decoration:line-through;color:var(--kwi-ink-muted);">${esc(F.money(ph.p0))}</span>` +
        `<span style="font-weight:700;padding:0.08rem 0.42rem;border-radius:999px;background:rgba(21,128,61,0.14);color:#15803D;">📉 -${esc(F.money(Math.abs(ph.diff)))} (${ph.pct}%)</span>` +
        (cuts >= 2 ? `<span style="font-weight:700;padding:0.08rem 0.4rem;border-radius:999px;background:rgba(180,83,9,0.16);color:#B45309;">🔥 ${cuts} Cuts</span>` : '') +
        (domDays >= 2 ? `<span style="color:var(--kwi-ink-muted);font-size:0.67rem;">${domDays}d tracked</span>` : '') +
      `</div>`;
    }
    if (ph.isNewToday) {
      return `<div style="font-size:0.68rem;"><span style="font-weight:700;padding:0.08rem 0.42rem;border-radius:999px;background:rgba(37,99,235,0.13);color:#1D4ED8;">✨ New Today</span></div>`;
    }
    if (domDays >= 3) {
      return `<div style="font-size:0.67rem;color:var(--kwi-ink-muted);">Tracked ${domDays}d · No price cuts</div>`;
    }
    return '';
  }

  function renderHealthStripHtml(kind, entityId, mlitRef, labelName) {
    const data = KWI.priceHistory && KWI.priceHistory.getData ? KWI.priceHistory.getData() : null;
    if (!data) return '';
    const s = kind === 'tower'
      ? (data.towerTrends && data.towerTrends[entityId])
      : (data.coastalTrends && data.coastalTrends[entityId]);
    if (!s || !s.active) return '';

    const askVal = kind === 'tower' ? s.medAskPsqm : s.medAskTsubo;
    const spread = (mlitRef > 0 && askVal > 0) ? Math.round(((askVal - mlitRef) / mlitRef) * 1000) / 10 : null;
    const spreadStr = spread !== null ? `${spread >= 0 ? '+' : ''}${spread}% vs MLIT` : '—';
    const spreadCol = spread === null ? 'var(--kwi-ink)' : (spread <= 0 ? '#15803D' : (spread <= 10 ? '#B45309' : '#B91C1C'));

    return (
      `<div class="ll-controls" style="background:rgba(176,141,87,0.08);border-color:rgba(176,141,87,0.32);" data-testid="${kind}-health-strip">` +
        `<div class="flex flex-wrap items-center gap-3 text-xs tabular-nums">` +
          `<span><strong>Cut Rate:</strong> <span style="color:${s.cutRate >= 8 ? '#15803D' : 'var(--kwi-ink)'};font-weight:700;">${s.cutRate}%</span> (${s.drops} cut${s.drops === 1 ? '' : 's'}${s.avgCut ? ', avg -' + s.avgCut + '%' : ''})</span>` +
          `<span><strong>Ask Spread:</strong> <span style="color:${spreadCol};font-weight:700;">${esc(spreadStr)}</span></span>` +
          `<span><strong>7d Absorption:</strong> <strong>${s.absorptionPct}%</strong> (${s.rem7d} delisted)</span>` +
          `<span><strong>Med Tracked:</strong> ${s.medDom}d</span>` +
        `</div>` +
        (kind === 'tower'
          ? `<button type="button" class="kwi-btn kwi-btn-compact" data-ll-open-trend="${esc(entityId)}" data-testid="open-tower-trend-btn">📊 ${esc(labelName)} Price Trends →</button>`
          : '') +
      `</div>`
    );
  }

  function openFloorPlanModal(it, entityName, fallbackImg, towerObj) {
    const existing = document.getElementById('kwi-plan-modal');
    if (existing) existing.remove();

    const F = KWI.fmt;
    const planUrl = it.planImg || '';
    const gallery = buildItemGallery(it, fallbackImg).map(g => g.url);

    const rateTxt = it.psqm ? F.psqm(it.psqm) : F.ptsubo(it.ptsubo);
    const flLbl = it.psqm ? fmtFloorLabel(it, towerObj) : '';
    const specs = it.psqm
      ? `${it.layout || '—'} · ${it.areaSqm} m²${flLbl ? ' · Floor ' + flLbl : ''}${it.built ? ' · ' + it.built : ''}`
      : `${it.areaSqm} m² (${it.areaTsubo} tsubo)${it.zoning ? ' · ' + it.zoning : ''}`;
    const ph = KWI.priceHistory && KWI.priceHistory.get ? KWI.priceHistory.get(it.url) : null;
    const phTimeline = ph && ph.h && ph.h.length
      ? `<div class="mt-2 px-3 py-1.5 rounded-lg text-xs" style="background:var(--kwi-surface-2,rgba(176,141,87,0.06));border:1px solid var(--kwi-border);" data-testid="modal-price-history">` +
          `<strong>Price History:</strong> ${esc(KWI.priceHistory.formatTimeline(ph.h))}` +
          (ph.isDrop ? ` <span style="color:#15803D;font-weight:700;">(📉 -${esc(F.money(Math.abs(ph.diff)))} / ${ph.pct}%)</span>` : '') +
        `</div>`
      : '';

    let activeIdx = 0;
    const bg = document.createElement('div');
    bg.id = 'kwi-plan-modal';
    bg.className = 'll-modal-bg';
    bg.setAttribute('data-testid', 'floorplan-modal');
    bg.innerHTML =
      `<div class="ll-modal" role="dialog" aria-modal="true" aria-label="Floor Plan and Listing Photos">` +
        `<div class="flex items-start justify-between gap-3 mb-2">` +
          `<div>` +
            `<div class="kwi-eyebrow">${esc(entityName)} · Floor Plan &amp; Listing Gallery</div>` +
            `<h3 class="kwi-card-title" style="margin:0;">${esc(F.money(it.priceMan))} <span class="text-xs font-normal" style="color:var(--kwi-ink-muted);">(${esc(rateTxt)}) · ${esc(specs)}</span></h3>` +
          `</div>` +
          `<button type="button" class="kwi-btn kwi-btn-compact" data-plan-close="1">✕</button>` +
        `</div>` +
        `<div class="ll-plan-stage" id="ll-plan-stage">` +
          (gallery.length > 1 ? `<button type="button" class="ll-nav-btn ll-nav-prev" data-plan-prev="1" aria-label="Previous image">‹</button>` : '') +
          `<img id="ll-plan-main" src="${esc(hiResUrl(gallery[0]))}" alt="${esc(it.title || entityName)}" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='${esc(fallbackImg)}';" />` +
          (gallery.length > 1 ? `<button type="button" class="ll-nav-btn ll-nav-next" data-plan-next="1" aria-label="Next image">›</button>` : '') +
          `<span class="ll-stage-cnt" id="ll-stage-cnt">1 / ${gallery.length}</span>` +
        `</div>` +
        `<div class="ll-plan-thumbs">` +
          gallery.map((u, idx) =>
            `<button type="button" class="ll-plan-thumb${idx === 0 ? ' is-active' : ''}" data-plan-idx="${idx}" title="${u === planUrl ? 'Floor Plan / Layout' : 'Photo ' + (idx + 1)}">` +
              `<img src="${esc(u)}" alt="Thumb ${idx + 1}" referrerpolicy="no-referrer" />` +
            `</button>`
          ).join('') +
        `</div>` +
        phTimeline +
        `<div class="flex flex-wrap items-center justify-between gap-2 mt-3 pt-2 border-t" style="border-color:var(--kwi-border);">` +
          `<div class="text-xs" style="color:var(--kwi-ink-muted);max-width:500px;">${esc(it.title || entityName)}${gallery.length > 1 ? ' · Swipe or use ‹ › / ← →' : ''}</div>` +
          `<a class="kwi-btn kwi-btn-primary kwi-btn-compact" href="${esc(it.url)}" target="_blank" rel="noopener noreferrer">Open Official SUUMO Listing ↗</a>` +
        `</div>` +
      `</div>`;
    document.body.appendChild(bg);

    const mainImg = bg.querySelector('#ll-plan-main');
    const cntEl = bg.querySelector('#ll-stage-cnt');
    const showIdx = (idx) => {
      activeIdx = (idx + gallery.length) % gallery.length;
      mainImg.src = hiResUrl(gallery[activeIdx]);
      if (cntEl) cntEl.textContent = `${activeIdx + 1} / ${gallery.length}`;
      bg.querySelectorAll('.ll-plan-thumb').forEach((x, j) => x.classList.toggle('is-active', j === activeIdx));
    };

    const onKey = (e) => {
      if (!document.body.contains(bg)) { document.removeEventListener('keydown', onKey); return; }
      if (e.key === 'ArrowRight') showIdx(activeIdx + 1);
      else if (e.key === 'ArrowLeft') showIdx(activeIdx - 1);
      else if (e.key === 'Escape') close();
    };
    const close = () => {
      document.removeEventListener('keydown', onKey);
      bg.remove();
    };
    document.addEventListener('keydown', onKey);
    bg.addEventListener('click', (e) => { if (e.target === bg || e.target.closest('[data-plan-close]')) close(); });

    const prevBtn = bg.querySelector('[data-plan-prev]');
    const nextBtn = bg.querySelector('[data-plan-next]');
    if (prevBtn) prevBtn.addEventListener('click', (e) => { e.stopPropagation(); showIdx(activeIdx - 1); });
    if (nextBtn) nextBtn.addEventListener('click', (e) => { e.stopPropagation(); showIdx(activeIdx + 1); });
    if (gallery.length > 1) attachSwipe(bg.querySelector('#ll-plan-stage'), () => showIdx(activeIdx + 1), () => showIdx(activeIdx - 1));

    bg.querySelectorAll('[data-plan-idx]').forEach(tb => {
      tb.addEventListener('click', () => showIdx(Number(tb.dataset.planIdx)));
    });
  }

  function wirePhotoFlip(hostEl, items, fallbackImg) {
    hostEl.querySelectorAll('.ll-media[data-ll-open-plan]').forEach(media => {
      const idx = Number(media.dataset.llOpenPlan);
      const it = items && items[idx];
      if (!it) return;
      const gallery = buildItemGallery(it, fallbackImg);
      if (gallery.length <= 1) return;

      let cur = 0;
      const img = media.querySelector('img');
      const cnt = media.querySelector('.ll-media-cnt');
      const flipBtn = media.querySelector('[data-ll-flip]');

      const setSlide = (nextIdx) => {
        cur = (nextIdx + gallery.length) % gallery.length;
        const slide = gallery[cur];
        if (img) img.src = slide.url;
        media.classList.toggle('is-plan', slide.isPlan);
        if (cnt) cnt.textContent = `${cur + 1} / ${gallery.length}`;
        if (flipBtn) {
          flipBtn.dataset.showingAlt = slide.isPlan ? '0' : '1';
          flipBtn.textContent = slide.isPlan ? (flipBtn.dataset.altLbl || '📷 Photo ⇄') : (flipBtn.dataset.planLbl || '📐 Floor Plan ⇄');
        }
      };

      const prev = media.querySelector('[data-ll-prev]');
      const next = media.querySelector('[data-ll-next]');
      if (prev) prev.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); setSlide(cur - 1); });
      if (next) next.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); setSlide(cur + 1); });
      if (flipBtn) {
        flipBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          setSlide(cur === 0 ? 1 : 0);
        });
      }
      attachSwipe(media, () => setSlide(cur + 1), () => setSlide(cur - 1));
    });
  }

  function placeAfterDossierOrHero(rootEl, host, preferAfterSelector) {
    const stack = rootEl.querySelector('.kwi-stack') || rootEl;
    const anchor = preferAfterSelector ? rootEl.querySelector(preferAfterSelector) : null;
    const anchorCard = anchor ? (anchor.closest('section.kwi-card') || anchor) : null;
    if (anchorCard && anchorCard.parentNode === stack) {
      if (anchorCard.nextSibling !== host) stack.insertBefore(host, anchorCard.nextSibling);
      return;
    }
    const firstCard = stack.querySelector(':scope > section');
    if (firstCard && firstCard.nextSibling !== host) {
      stack.insertBefore(host, firstCard.nextSibling);
    } else if (!host.parentNode) {
      stack.prepend(host);
    }
  }

  function renderTowerListings(rootEl) {
    if (!rootEl) return;
    const F = KWI.fmt;
    const st = KWI.state || {};
    const towerId = st.selectedTowerId || 'branz-toyosu';
    const tower = KWI.data && KWI.data.getTower ? KWI.data.getTower(towerId) : null;
    if (!tower) return;

    let host = rootEl.querySelector('#kwi-tower-live-listings');
    if (!host) {
      host = document.createElement('section');
      host.id = 'kwi-tower-live-listings';
      host.className = 'kwi-card';
      host.setAttribute('data-testid', 'tower-live-listings');
    }
    // Always keep High-Rise Details / Architectural Dossier ABOVE open listings!
    placeAfterDossierOrHero(rootEl, host, '[data-testid="wangan-property-dossier"]');

    const phStamp = (KWI.priceHistory && KWI.priceHistory.getData && KWI.priceHistory.getData()) ? KWI.priceHistory.getData().updatedAt : '0';
    const sig = [
      tower.id,
      listingsData ? listingsData.updatedAt : 'loading',
      phStamp,
      uiState.towerSort,
      uiState.towerLayout,
      showAllState.tower ? 'all' : '24',
      st.currency || 'JPY',
      st.fxRate || 152,
    ].join('|');
    if (host.dataset.renderSig === sig && host.childElementCount > 0) return;
    host.dataset.renderSig = sig;

    const rawItems = (listingsData && listingsData.towers && listingsData.towers[tower.id]) || [];
    const items = sortTowerItems(filterTowerByLayout(rawItems));
    const fresh = getFreshnessInfo(listingsData && listingsData.updatedAt);
    const portals = getTowerPortalLinks(tower);
    const fallbackImg = (KWI.media && KWI.media.getTowerPhoto) ? KWI.media.getTowerPhoto(tower) : 'assets/images/hero_tokyo_bay_dusk.jpg';

    const sortOpts = [
      ['value', 'Sort: Best Value (Lowest ¥/m²)'],
      ['price-asc', 'Sort: Price Low → High'],
      ['price-desc', 'Sort: Price High → Low'],
      ['size-desc', 'Sort: Size Largest → Smallest'],
      ['size-asc', 'Sort: Size Smallest → Largest'],
      ['floor-desc', 'Sort: Floor Highest → Lowest'],
      ['layout-desc', 'Sort: Room Size (3LDK/4LDK first)'],
    ];

    const PAGE_SIZE = 24;
    const shownItems = showAllState.tower ? items : items.slice(0, PAGE_SIZE);
    const hasMore = items.length > shownItems.length;

    const cardsHtml = shownItems.length
      ? `<div class="ll-grid">${shownItems.map((it, idx) => {
          const badge = dealBadge(it.psqm, tower.p25, tower.p75);
          const gallery = buildItemGallery(it, fallbackImg);
          const firstSlide = gallery[0] || { url: fallbackImg, isPlan: false };
          const hasPlan = firstSlide.isPlan;
          const photoCount = gallery.length;
          return (
            `<article class="ll-card" data-ll-price="${it.priceMan}" data-ll-size="${it.areaSqm}" data-ll-psqm="${it.psqm}">` +
              `<div class="ll-media${hasPlan ? ' is-plan' : ''}" data-ll-open-plan="${idx}" title="Swipe or click to zoom ${hasPlan ? 'Floor Plan &amp; Photos' : 'Listing Photos'}">` +
                `<img src="${esc(firstSlide.url)}" alt="${esc(it.title || tower.name)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='${esc(fallbackImg)}';" />` +
                `<span class="kwi-badge ${badge.cls} ll-media-badge">${esc(badge.label)}</span>` +
                (photoCount > 1 ? `<button type="button" class="ll-nav-btn ll-nav-prev" data-ll-prev="1" aria-label="Previous image">‹</button><button type="button" class="ll-nav-btn ll-nav-next" data-ll-next="1" aria-label="Next image">›</button>` : '') +
                (hasPlan && photoCount > 1 ? `<button type="button" class="ll-media-flip" data-ll-flip="1" data-alt-lbl="📷 Photo ⇄" data-plan-lbl="📐 Floor Plan ⇄">📷 Photo ⇄</button>` : '') +
                `<span class="ll-media-cnt">${photoCount > 1 ? `1 / ${photoCount}` : '1 img'}</span>` +
              `</div>` +
              `<div class="ll-body">` +
                `<div class="ll-top">` +
                  `<div class="ll-price tabular-nums">${esc(F.money(it.priceMan))}</div>` +
                  `<div class="ll-rate tabular-nums">${esc(F.psqm(it.psqm))}</div>` +
                `</div>` +
                priceDropChipHtml(it.url) +
                `<div class="ll-title">${esc(it.title || it.building)}</div>` +
                `<div class="ll-meta">` +
                  `<span class="ll-chip">${esc(it.layout)}</span>` +
                  `<span class="ll-chip tabular-nums">${esc(it.areaSqm)} m²</span>` +
                  (fmtFloorLabel(it, tower) ? `<span class="ll-chip tabular-nums" data-testid="tower-unit-floor">Floor ${esc(fmtFloorLabel(it, tower))}</span>` : '') +
                  (it.built ? `<span>${esc(it.built)}</span>` : '') +
                `</div>` +
                `<div class="ll-actions">` +
                  `<button type="button" class="kwi-btn kwi-btn-compact" data-ll-open-plan="${idx}">${hasPlan ? '📐 Floor Plan' : '📷 Photos'}</button>` +
                  `<button type="button" class="kwi-btn kwi-btn-compact" data-ll-eval="${idx}">Evaluate</button>` +
                  `<a class="kwi-btn kwi-btn-compact kwi-btn-primary" href="${esc(it.url)}" target="_blank" rel="noopener noreferrer">Official ↗</a>` +
                `</div>` +
              `</div>` +
            `</article>`
          );
        }).join('')}</div>` +
        (hasMore ? `<div class="mt-3 text-center"><button type="button" class="kwi-btn kwi-btn-compact" data-ll-show-all="tower">Show All ${items.length} Active Units ↓</button></div>` : '')
      : `<div class="p-4 mt-2 rounded-lg text-xs" style="background:var(--kwi-surface-2,rgba(176,141,87,0.06));border:1px solid var(--kwi-border);color:var(--kwi-ink-muted);">No active units match this layout filter for <strong>${esc(tower.name)}</strong>. Switch layout filter to <strong>All</strong> or check the official portal breakout links below.</div>`;

    host.innerHTML =
      `<div class="kwi-card-header">` +
        `<div>` +
          `<div class="kwi-eyebrow">Active Market Inventory · Auto-Scored vs MLIT P25–P75 IQR</div>` +
          `<h3 class="kwi-card-title">Current Open Listings — ${esc(tower.name)}</h3>` +
        `</div>` +
        `<div class="flex flex-wrap items-center gap-2">` +
          `<span class="kwi-badge kwi-badge-wangan tabular-nums">${items.length}${items.length !== rawItems.length ? ' / ' + rawItems.length : ''} active unit${items.length === 1 ? '' : 's'}</span>` +
          `<span class="ll-fresh-pill" data-testid="listings-freshness" title="Auto-updates daily at 06:00 JST"><span class="ll-dot ${fresh.dot}"></span>${esc(fresh.label)} · ${esc(fresh.ageLabel)} · Daily 06:00 JST</span>` +
        `</div>` +
      `</div>` +
      renderHealthStripHtml('tower', tower.id, Number(tower.pLatest || tower.medRecent || 0), tower.name) +
      `<div class="ll-controls">` +
        `<div class="ll-ctrl-group">` +
          `<select id="ll-tower-sort" class="kwi-select" data-testid="tower-listings-sort" aria-label="Sort condo listings">` +
            sortOpts.map(o => `<option value="${o[0]}"${uiState.towerSort === o[0] ? ' selected' : ''}>${o[1]}</option>`).join('') +
          `</select>` +
        `</div>` +
        `<div class="ll-ctrl-group" role="group" aria-label="Filter by layout">` +
          [['all', 'All Layouts'], ['1LDK', '1LDK'], ['2LDK', '2LDK'], ['3LDK+', '3LDK+']].map(f =>
            `<button type="button" class="kwi-pill${uiState.towerLayout === f[0] ? ' is-active' : ''}" data-ll-layout="${f[0]}">${f[1]}</button>`
          ).join('') +
        `</div>` +
      `</div>` +
      cardsHtml +
      `<div class="ll-portals" style="margin-top:0.9rem;">` +
        `<span class="ll-portals-lbl">Break out to official sites:</span>` +
        portals.map(p => `<a class="ll-portal-link" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.name)} ↗</a>`).join('') +
      `</div>`;

    wirePhotoFlip(host, shownItems, fallbackImg);

    const trendBtn = host.querySelector('[data-ll-open-trend]');
    if (trendBtn) {
      trendBtn.addEventListener('click', () => {
        if (KWI.marketPulse && KWI.marketPulse.openTower) KWI.marketPulse.openTower(trendBtn.dataset.llOpenTrend);
      });
    }

    const showAllBtn = host.querySelector('[data-ll-show-all="tower"]');
    if (showAllBtn) showAllBtn.addEventListener('click', () => { showAllState.tower = true; renderTowerListings(rootEl); });

    const sortSel = host.querySelector('#ll-tower-sort');
    if (sortSel) sortSel.addEventListener('change', () => { uiState.towerSort = sortSel.value; renderTowerListings(rootEl); });

    host.querySelectorAll('[data-ll-layout]').forEach(b => {
      b.addEventListener('click', () => { uiState.towerLayout = b.dataset.llLayout; renderTowerListings(rootEl); });
    });

    host.querySelectorAll('[data-ll-open-plan]').forEach(el => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('[data-ll-flip],[data-ll-prev],[data-ll-next]')) return;
        if (Date.now() - Number(el.dataset.llSwipedAt || 0) < 350) return;
        const it = shownItems[Number(el.dataset.llOpenPlan)];
        if (it) openFloorPlanModal(it, tower.name, fallbackImg, tower);
      });
    });

    host.querySelectorAll('[data-ll-eval]').forEach(btn => {
      btn.addEventListener('click', () => {
        const it = shownItems[Number(btn.dataset.llEval)];
        if (!it) return;
        const pIn = rootEl.querySelector('#wg-deal-price');
        const aIn = rootEl.querySelector('#wg-deal-area');
        if (pIn && aIn) {
          pIn.value = Math.max(30, Math.min(900, Math.round(it.priceMan / 100)));
          aIn.value = Math.max(25, Math.min(190, Math.round(it.areaSqm)));
          pIn.dispatchEvent(new Event('input', { bubbles: true }));
          aIn.dispatchEvent(new Event('input', { bubbles: true }));
          pIn.closest('.kwi-card').scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    });
  }

  function renderCoastalListings(rootEl) {
    if (!rootEl) return;
    const F = KWI.fmt;
    const st = KWI.state || {};
    const cityCode = st.selectedCoastalCity || '14204';
    const city = KWI.data && KWI.data.getCoastalCity ? KWI.data.getCoastalCity(cityCode) : null;
    if (!city) return;

    let host = rootEl.querySelector('#kwi-coastal-live-listings');
    if (!host) {
      host = document.createElement('section');
      host.id = 'kwi-coastal-live-listings';
      host.className = 'kwi-card';
      host.setAttribute('data-testid', 'coastal-live-listings');
    }
    placeAfterDossierOrHero(rootEl, host, null);

    const phStamp = (KWI.priceHistory && KWI.priceHistory.getData && KWI.priceHistory.getData()) ? KWI.priceHistory.getData().updatedAt : '0';
    const sig = [
      city.code,
      listingsData ? listingsData.updatedAt : 'loading',
      phStamp,
      uiState.coastalSort,
      showAllState.coastal ? 'all' : '24',
      st.currency || 'JPY',
      st.fxRate || 152,
    ].join('|');
    if (host.dataset.renderSig === sig && host.childElementCount > 0) return;
    host.dataset.renderSig = sig;

    const rawItems = (listingsData && listingsData.coastal && listingsData.coastal[city.code]) || [];
    const items = sortCoastalItems(rawItems);
    const fresh = getFreshnessInfo(listingsData && listingsData.updatedAt);
    const portals = getCoastalPortalLinks(city);
    const fallbackImg = (KWI.media && KWI.media.getCityPhoto) ? KWI.media.getCityPhoto(city) : 'assets/images/coastal_shonan_fuji.jpg';
    const p25T = (city.p25 || city.medTsubo * 0.78);
    const p75T = (city.p75 || city.medTsubo * 1.25);

    const sortOpts = [
      ['value', 'Sort: Best Value (Lowest ¥/tsubo)'],
      ['price-asc', 'Sort: Price Low → High'],
      ['price-desc', 'Sort: Price High → Low'],
      ['size-desc', 'Sort: Lot Size Largest → Smallest'],
      ['size-asc', 'Sort: Lot Size Smallest → Largest'],
    ];

    const PAGE_SIZE = 24;
    const shownItems = showAllState.coastal ? items : items.slice(0, PAGE_SIZE);
    const hasMore = items.length > shownItems.length;

    const cardsHtml = shownItems.length
      ? `<div class="ll-grid">${shownItems.map((it, idx) => {
          const badge = dealBadge(it.ptsubo, p25T, p75T);
          const gallery = buildItemGallery(it, fallbackImg);
          const firstSlide = gallery[0] || { url: fallbackImg, isPlan: false };
          const hasPlan = firstSlide.isPlan;
          const photoCount = gallery.length;
          return (
            `<article class="ll-card" data-ll-price="${it.priceMan}" data-ll-size="${it.areaSqm}" data-ll-ptsubo="${it.ptsubo}">` +
              `<div class="ll-media${hasPlan ? ' is-plan' : ''}" data-ll-open-plan="${idx}" title="Swipe or click to zoom ${hasPlan ? 'Plot Plan &amp; Photos' : 'Lot Photos'}">` +
                `<img src="${esc(firstSlide.url)}" alt="${esc(it.title || city.name)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='${esc(fallbackImg)}';" />` +
                `<span class="kwi-badge ${badge.cls} ll-media-badge">${esc(badge.label)}</span>` +
                (photoCount > 1 ? `<button type="button" class="ll-nav-btn ll-nav-prev" data-ll-prev="1" aria-label="Previous image">‹</button><button type="button" class="ll-nav-btn ll-nav-next" data-ll-next="1" aria-label="Next image">›</button>` : '') +
                (hasPlan && photoCount > 1 ? `<button type="button" class="ll-media-flip" data-ll-flip="1" data-alt-lbl="📷 Photo ⇄" data-plan-lbl="📐 Plot Map ⇄">📷 Photo ⇄</button>` : '') +
                `<span class="ll-media-cnt">${photoCount > 1 ? `1 / ${photoCount}` : '1 img'}</span>` +
              `</div>` +
              `<div class="ll-body">` +
                `<div class="ll-top">` +
                  `<div class="ll-price tabular-nums">${esc(F.money(it.priceMan))}</div>` +
                  `<div class="ll-rate tabular-nums">${esc(F.ptsubo(it.ptsubo))}</div>` +
                `</div>` +
                priceDropChipHtml(it.url) +
                `<div class="ll-title">${esc(it.title)}</div>` +
                `<div class="ll-meta">` +
                  `<span class="ll-chip tabular-nums">${esc(it.areaSqm)} m² (${esc(it.areaTsubo)} tsubo)</span>` +
                  (it.address ? `<span>${esc(it.address)}</span>` : '') +
                  (it.zoning ? `<span>${esc(it.zoning)}</span>` : '') +
                `</div>` +
                `<div class="ll-actions">` +
                  `<button type="button" class="kwi-btn kwi-btn-compact" data-ll-open-plan="${idx}">${hasPlan ? '📐 Plot Map' : '📷 Photos'}</button>` +
                  `<a class="kwi-btn kwi-btn-compact kwi-btn-primary" href="${esc(it.url)}" target="_blank" rel="noopener noreferrer">Official Listing ↗</a>` +
                `</div>` +
              `</div>` +
            `</article>`
          );
        }).join('')}</div>` +
        (hasMore ? `<div class="mt-3 text-center"><button type="button" class="kwi-btn kwi-btn-compact" data-ll-show-all="coastal">Show All ${items.length} Active Lots ↓</button></div>` : '')
      : `<div class="p-4 mt-2 rounded-lg text-xs" style="background:var(--kwi-surface-2,rgba(176,141,87,0.06));border:1px solid var(--kwi-border);color:var(--kwi-ink-muted);">No active land lots matched in the latest snapshot for <strong>${esc(city.name)}</strong>. Use the official portal links below.</div>`;

    host.innerHTML =
      `<div class="kwi-card-header">` +
        `<div>` +
          `<div class="kwi-eyebrow">Active Coastal Land Inventory · Auto-Scored vs MLIT City Benchmark</div>` +
          `<h3 class="kwi-card-title">Current Open Land Listings — ${esc(city.name)} (${esc(city.region)})</h3>` +
        `</div>` +
        `<div class="flex flex-wrap items-center gap-2">` +
          `<span class="kwi-badge ${city.region === 'Shonan' ? 'kwi-badge-shonan' : 'kwi-badge-chiba'} tabular-nums">${items.length} active lot${items.length === 1 ? '' : 's'}</span>` +
          `<span class="ll-fresh-pill" data-testid="listings-freshness" title="Auto-updates daily at 06:00 JST"><span class="ll-dot ${fresh.dot}"></span>${esc(fresh.label)} · ${esc(fresh.ageLabel)} · Daily 06:00 JST</span>` +
        `</div>` +
      `</div>` +
      renderHealthStripHtml('coastal', city.code, Number(city.medTsubo || 0), city.name) +
      `<div class="ll-controls">` +
        `<div class="ll-ctrl-group">` +
          `<select id="ll-coastal-sort" class="kwi-select" data-testid="coastal-listings-sort" aria-label="Sort coastal land listings">` +
            sortOpts.map(o => `<option value="${o[0]}"${uiState.coastalSort === o[0] ? ' selected' : ''}>${o[1]}</option>`).join('') +
          `</select>` +
        `</div>` +
        `<span class="text-xs" style="color:var(--kwi-ink-muted);">Swipe cards or click <strong>📐 Plot Map</strong> to zoom</span>` +
      `</div>` +
      cardsHtml +
      `<div class="ll-portals" style="margin-top:0.9rem;">` +
        `<span class="ll-portals-lbl">Break out to official sites:</span>` +
        portals.map(p => `<a class="ll-portal-link" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.name)} ↗</a>`).join('') +
      `</div>`;

    wirePhotoFlip(host, shownItems, fallbackImg);

    const showAllBtn = host.querySelector('[data-ll-show-all="coastal"]');
    if (showAllBtn) showAllBtn.addEventListener('click', () => { showAllState.coastal = true; renderCoastalListings(rootEl); });

    const sortSel = host.querySelector('#ll-coastal-sort');
    if (sortSel) sortSel.addEventListener('change', () => { uiState.coastalSort = sortSel.value; renderCoastalListings(rootEl); });

    host.querySelectorAll('[data-ll-open-plan]').forEach(el => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('[data-ll-flip],[data-ll-prev],[data-ll-next]')) return;
        if (Date.now() - Number(el.dataset.llSwipedAt || 0) < 350) return;
        const it = shownItems[Number(el.dataset.llOpenPlan)];
        if (it) openFloorPlanModal(it, city.name + ' (' + city.region + ')', fallbackImg);
      });
    });
  }

  function mountActiveTab() {
    const tab = (KWI.state && KWI.state.tab) || 'atlas';
    if (tab === 'wangan') {
      const root = document.getElementById('view-wangan') || document.querySelector('[data-testid="view-wangan"]');
      if (root && root.children.length) renderTowerListings(root);
    } else if (tab === 'coastal') {
      const root = document.getElementById('view-coastal') || document.querySelector('[data-testid="view-coastal"]');
      if (root && root.children.length) renderCoastalListings(root);
    }
  }

  function boot() {
    injectStyles();
    loadListings().then(() => mountActiveTab());
    setTimeout(() => {
      if (KWI.priceHistory && KWI.priceHistory.onReady) {
        KWI.priceHistory.onReady(() => mountActiveTab());
      }
    }, 50);

    if (KWI.subscribe) {
      KWI.subscribe((_st, keys) => {
        if (keys && (keys.includes('selectedTowerId') || keys.includes('selectedCoastalCity') || keys.includes('tab'))) {
          showAllState.tower = false;
          showAllState.coastal = false;
        }
        setTimeout(mountActiveTab, 120);
      });
    }

    ['view-wangan', 'view-coastal'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      let timer = null;
      const obs = new MutationObserver((mutations) => {
        const allSelf = mutations.every(m => {
          const t = m.target && m.target.nodeType === 1 ? m.target : m.target && m.target.parentElement;
          return t && t.closest && (t.closest('#kwi-tower-live-listings') || t.closest('#kwi-coastal-live-listings'));
        });
        if (allSelf) return;
        clearTimeout(timer);
        timer = setTimeout(mountActiveTab, 140);
      });
      obs.observe(el, { childList: true, subtree: true });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  KWI.liveListings = { loadListings };
})(window.KWI || (window.KWI = {}));
