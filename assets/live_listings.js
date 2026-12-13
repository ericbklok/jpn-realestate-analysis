/* ==========================================================================
   Kanto Waterfront Intelligence — Live Open Listings, Floor Plan Viewer,
   Multi-Criteria Sorting, Freshness & Pull-to-Refresh
   ========================================================================== */
(function (KWI) {
  'use strict';

  const REPO_OWNER = 'ericbklok';
  const REPO_NAME = 'jpn-realestate-analysis';
  const WORKFLOW_FILE = 'scrape_listings.yml';
  const TOKEN_KEY = 'kwi_gh_dispatch_token_v1';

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

  // Persistent sort & layout filter state for listings
  const uiState = {
    towerSort: 'value',   // value | price-asc | price-desc | size-desc | size-asc | floor-desc | layout-desc
    towerLayout: 'all',   // all | 1LDK | 2LDK | 3LDK+
    coastalSort: 'value', // value | price-asc | price-desc | size-desc | size-asc
  };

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
      return a.psqm - b.psqm; // default: best value (lowest ¥/m²)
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
      return a.ptsubo - b.ptsubo; // default: best value (lowest ¥/tsubo)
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
      .ll-controls { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.55rem; margin-top: 0.65rem; padding: 0.55rem 0.75rem; border-radius: 9px; background: var(--kwi-surface-2, rgba(176,141,87,0.05)); border: 1px solid var(--kwi-border); }
      .ll-ctrl-group { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem; }
      .ll-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 0.85rem; margin-top: 0.8rem; }
      .ll-card { border: 1px solid var(--kwi-border); border-radius: 11px; overflow: hidden; background: var(--kwi-surface-2, var(--kwi-surface)); display: flex; flex-direction: column; transition: border-color 0.18s, transform 0.16s, box-shadow 0.18s; }
      .ll-card:hover { border-color: var(--lux-gold, #B08D57); transform: translateY(-2px); box-shadow: 0 10px 28px rgba(15, 35, 58, 0.1); }
      .ll-media { position: relative; aspect-ratio: 16 / 10; background: #0D1B2A; overflow: hidden; cursor: pointer; }
      .ll-media.is-plan { background: #FFFFFF; }
      .ll-media img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.25s ease; }
      .ll-media.is-plan img { object-fit: contain; padding: 4px; }
      .ll-card:hover .ll-media:not(.is-plan) img { transform: scale(1.03); }
      .ll-media-badge { position: absolute; top: 8px; right: 8px; backdrop-filter: blur(6px); box-shadow: 0 2px 8px rgba(0,0,0,0.28); }
      .ll-media-flip { position: absolute; bottom: 8px; left: 8px; padding: 0.2rem 0.54rem; font-size: 0.69rem; font-weight: 700; border-radius: 6px; border: 1px solid rgba(255,255,255,0.42); background: rgba(10, 18, 28, 0.82); color: #FAF6EE; cursor: pointer; backdrop-filter: blur(4px); }
      .ll-media-flip:hover { background: #C7A264; color: #0B1522; border-color: transparent; }
      .ll-media-cnt { position: absolute; bottom: 8px; right: 8px; padding: 0.16rem 0.45rem; font-size: 0.67rem; font-weight: 700; border-radius: 6px; background: rgba(10, 18, 28, 0.72); color: #FAF6EE; }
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
      .ll-modal { width: 100%; max-width: 520px; background: var(--kwi-surface); color: var(--kwi-ink); border: 1px solid var(--kwi-border); border-radius: 12px; padding: 1.4rem 1.5rem; box-shadow: 0 24px 64px rgba(0, 0, 0, 0.35); max-height: 92vh; overflow-y: auto; }
      .ll-plan-modal { max-width: 780px; }
      .ll-plan-stage { background: #FFFFFF; border: 1px solid var(--kwi-border); border-radius: 10px; overflow: hidden; display: flex; align-items: center; justify-content: center; min-height: 320px; max-height: 58vh; }
      .ll-plan-stage img { max-width: 100%; max-height: 56vh; object-fit: contain; display: block; }
      .ll-plan-thumbs { display: flex; gap: 0.5rem; overflow-x: auto; padding: 0.55rem 0 0.25rem; }
      .ll-plan-thumb { width: 88px; height: 64px; border-radius: 7px; border: 2px solid transparent; overflow: hidden; cursor: pointer; flex-shrink: 0; background: #FFF; padding: 0; }
      .ll-plan-thumb.is-active { border-color: var(--lux-gold, #B08D57); }
      .ll-plan-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
      /* Pull-to-refresh indicator bar */
      #kwi-ptr-bar {
        position: fixed; top: 0; left: 50%; transform: translate(-50%, -110%); z-index: 99980;
        display: inline-flex; align-items: center; gap: 0.55rem; padding: 0.52rem 1.05rem;
        border-radius: 0 0 12px 12px; background: linear-gradient(135deg, #10253B, #0A1726);
        color: #FAF6EE; border: 1px solid rgba(210, 176, 120, 0.45); border-top: none;
        font-size: 0.78rem; font-weight: 600; box-shadow: 0 10px 28px rgba(0, 0, 0, 0.32);
        transition: transform 0.18s ease; pointer-events: none;
      }
      #kwi-ptr-bar.is-ready { border-color: #E5C892; color: #E5C892; }
      #kwi-ptr-bar.is-spinning .ptr-icon { display: inline-block; animation: kwiPtrSpin 0.8s linear infinite; }
      @keyframes kwiPtrSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    `;
    document.head.appendChild(st);
  }

  function loadListings(forceBust) {
    if (listingsData && !forceBust) return Promise.resolve(listingsData);
    if (loadPromise && !forceBust) return loadPromise;
    const url = 'data/live_listings.json' + (forceBust ? '?t=' + Date.now() : '');
    loadPromise = fetch(url, { cache: forceBust ? 'no-store' : 'default' })
      .then(r => (r.ok ? r.json() : null))
      .then(d => {
        if (d) listingsData = d;
        return listingsData;
      })
      .catch(() => null);
    return loadPromise;
  }

  function getFreshnessInfo(iso) {
    if (!iso) return { dot: 'll-dot-stale', label: 'Not synced', detail: 'Click Refresh ↻', ageLabel: 'Unknown' };
    const ts = Date.parse(iso);
    if (!Number.isFinite(ts)) return { dot: 'll-dot-recent', label: 'Synced', detail: iso, ageLabel: iso };
    const diffMs = Math.max(0, Date.now() - ts);
    const mins = Math.floor(diffMs / 60000);
    const hrs = Math.floor(mins / 60);
    const days = Math.floor(hrs / 24);

    let ageLabel = mins < 2 ? 'Just now' : mins < 60 ? `${mins}m ago` : hrs < 24 ? `${hrs}h ago` : `${days}d ago`;
    let dot = 'll-dot-fresh', label = 'Fresh';
    if (days >= 7) { dot = 'll-dot-stale'; label = 'Stale'; }
    else if (hrs >= 24) { dot = 'll-dot-recent'; label = 'Recent'; }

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

  function openFloorPlanModal(it, entityName, fallbackImg, startOnPlan) {
    const existing = document.getElementById('kwi-plan-modal');
    if (existing) existing.remove();

    const F = KWI.fmt;
    const planUrl = it.planImg || '';
    const rawList = Array.isArray(it.imgs) && it.imgs.length ? it.imgs.slice() : [it.img, it.img2].filter(Boolean);
    const deduped = rawList.filter(u => !planUrl || u.split('&w=')[0] !== planUrl.split('&w=')[0]);
    if (planUrl) deduped.unshift(planUrl);
    const gallery = deduped.length ? deduped : [fallbackImg];

    let activeIdx = 0;

    const rateTxt = it.psqm ? F.psqm(it.psqm) : F.ptsubo(it.ptsubo);
    const specs = it.psqm
      ? `${it.layout || '—'} · ${it.areaSqm} m²${it.floor ? ' · ' + it.floor : ''}${it.built ? ' · ' + it.built : ''}`
      : `${it.areaSqm} m² (${it.areaTsubo} tsubo)${it.zoning ? ' · ' + it.zoning : ''}`;

    const bg = document.createElement('div');
    bg.id = 'kwi-plan-modal';
    bg.className = 'll-modal-bg';
    bg.setAttribute('data-testid', 'floorplan-modal');
    bg.innerHTML =
      `<div class="ll-modal ll-plan-modal" role="dialog" aria-modal="true" aria-label="Floor Plan and Listing Photos">` +
        `<div class="flex items-start justify-between gap-3 mb-2">` +
          `<div>` +
            `<div class="kwi-eyebrow">${esc(entityName)} · Floor Plan &amp; Listing Gallery</div>` +
            `<h3 class="kwi-card-title" style="margin:0;">${esc(F.money(it.priceMan))} <span class="text-xs font-normal" style="color:var(--kwi-ink-muted);">(${esc(rateTxt)}) · ${esc(specs)}</span></h3>` +
          `</div>` +
          `<button type="button" class="kwi-btn kwi-btn-compact" data-plan-close="1">✕</button>` +
        `</div>` +
        `<div class="ll-plan-stage">` +
          `<img id="ll-plan-main" src="${esc(hiResUrl(gallery[activeIdx]))}" alt="${esc(it.title || entityName)}" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='${esc(fallbackImg)}';" />` +
        `</div>` +
        `<div class="ll-plan-thumbs">` +
          gallery.map((u, idx) =>
            `<button type="button" class="ll-plan-thumb${idx === activeIdx ? ' is-active' : ''}" data-plan-idx="${idx}" title="${u === planUrl ? 'Floor Plan / Layout' : 'Photo ' + (idx + 1)}">` +
              `<img src="${esc(u)}" alt="Thumb ${idx + 1}" referrerpolicy="no-referrer" />` +
            `</button>`
          ).join('') +
        `</div>` +
        `<div class="flex flex-wrap items-center justify-between gap-2 mt-3 pt-2 border-t" style="border-color:var(--kwi-border);">` +
          `<div class="text-xs" style="color:var(--kwi-ink-muted);max-width:500px;">${esc(it.title || entityName)}</div>` +
          `<a class="kwi-btn kwi-btn-primary kwi-btn-compact" href="${esc(it.url)}" target="_blank" rel="noopener noreferrer">Open Official SUUMO Listing ↗</a>` +
        `</div>` +
      `</div>`;
    document.body.appendChild(bg);

    bg.addEventListener('click', (e) => { if (e.target === bg || e.target.closest('[data-plan-close]')) bg.remove(); });
    const mainImg = bg.querySelector('#ll-plan-main');
    bg.querySelectorAll('[data-plan-idx]').forEach(tb => {
      tb.addEventListener('click', () => {
        const i = Number(tb.dataset.planIdx);
        mainImg.src = hiResUrl(gallery[i]);
        bg.querySelectorAll('.ll-plan-thumb').forEach((x, j) => x.classList.toggle('is-active', j === i));
      });
    });
  }

  const showAllState = { tower: false, coastal: false };
  let activePollTimer = null;

  function setSyncBtnState(text, isBusy) {
    const btn = document.getElementById('kwi-sync-btn');
    if (!btn) return;
    btn.textContent = text;
    btn.disabled = Boolean(isBusy);
    btn.style.opacity = isBusy ? '0.8' : '1';
  }

  function startWorkflowPoller(tok, statusEl) {
    if (activePollTimer) clearInterval(activePollTimer);
    const startedAt = Date.now();
    const ghActionsUrl = `https://github.com/${REPO_OWNER}/${REPO_NAME}/actions/workflows/${WORKFLOW_FILE}`;

    activePollTimer = setInterval(async () => {
      const elapsed = Math.round((Date.now() - startedAt) / 1000);
      setSyncBtnState(`↻ Syncing (${elapsed}s)…`, true);
      try {
        const res = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/actions/workflows/${WORKFLOW_FILE}/runs?per_page=1`, {
          headers: { Authorization: `Bearer ${tok}`, Accept: 'application/vnd.github+json' },
        });
        if (!res.ok) return;
        const j = await res.json();
        const run = j.workflow_runs && j.workflow_runs[0];
        if (!run) return;
        const st = run.status;
        const conc = run.conclusion;
        if (statusEl && statusEl.isConnected) {
          statusEl.innerHTML = `<span style="color:var(--lux-gold,#B08D57);font-weight:600;">↻ Cloud scrape ${esc(st)} (${elapsed}s)…</span> <a class="kwi-link" href="${esc(run.html_url || ghActionsUrl)}" target="_blank" rel="noopener noreferrer">View log ↗</a>`;
        }
        if (st === 'completed') {
          clearInterval(activePollTimer);
          activePollTimer = null;
          if (conc === 'success') {
            setSyncBtnState('✓ Synced!', false);
            if (statusEl && statusEl.isConnected) {
              statusEl.innerHTML = `<span style="color:var(--kwi-alpha);font-weight:700;">✓ Fresh scrape complete!</span> Waiting ~15s for GitHub Pages CDN, then auto-reloading…`;
            }
            setTimeout(async () => {
              await loadListings(true);
              mountActiveTab();
              if (KWI.dealAlerts && KWI.dealAlerts.refresh) KWI.dealAlerts.refresh();
              setSyncBtnState('↻ Sync Data', false);
            }, 15000);
          } else {
            setSyncBtnState('↻ Sync Data', false);
            if (statusEl && statusEl.isConnected) {
              statusEl.innerHTML = `<span style="color:var(--kwi-risk);">Workflow finished with status: ${esc(conc || 'unknown')}</span> · <a class="kwi-link" href="${esc(run.html_url || ghActionsUrl)}" target="_blank" rel="noopener noreferrer">Inspect run ↗</a>`;
            }
          }
        }
      } catch (_) {}
      if (elapsed > 300) {
        clearInterval(activePollTimer);
        activePollTimer = null;
        setSyncBtnState('↻ Sync Data', false);
      }
    }, 5000);
  }

  async function dispatchScrape(tok, statusEl) {
    const ghActionsUrl = `https://github.com/${REPO_OWNER}/${REPO_NAME}/actions/workflows/${WORKFLOW_FILE}`;
    setSyncBtnState('↻ Starting…', true);
    if (statusEl) statusEl.textContent = 'Dispatching GitHub Actions scrape workflow…';
    try {
      const res = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/actions/workflows/${WORKFLOW_FILE}/dispatches`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${tok}`,
          Accept: 'application/vnd.github+json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ref: 'main' }),
      });
      if (res.status === 204) {
        if (statusEl) {
          statusEl.innerHTML = `<span style="color:var(--kwi-alpha);font-weight:600;">✓ Scrape workflow started!</span> Polling live status every 5s… <a class="kwi-link" href="${ghActionsUrl}" target="_blank" rel="noopener noreferrer">View live run ↗</a>`;
        }
        startWorkflowPoller(tok, statusEl);
        return true;
      }
      const j = await res.json().catch(() => ({}));
      setSyncBtnState('↻ Sync Data', false);
      if (statusEl) {
        statusEl.innerHTML = `<span style="color:var(--kwi-risk);">GitHub API returned ${res.status}: ${esc(j.message || 'Check token permissions (needs Actions: Read & Write)')}</span>`;
      }
      return false;
    } catch (err) {
      setSyncBtnState('↻ Sync Data', false);
      if (statusEl) statusEl.innerHTML = `<span style="color:var(--kwi-risk);">Network error: ${esc(err.message)}</span>`;
      return false;
    }
  }

  function openRefreshModal() {
    const existing = document.getElementById('kwi-refresh-modal');
    if (existing) existing.remove();

    const savedTok = (() => { try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (_) { return ''; } })();
    const ghActionsUrl = `https://github.com/${REPO_OWNER}/${REPO_NAME}/actions/workflows/${WORKFLOW_FILE}`;
    const ghNewTokenUrl = `https://github.com/settings/personal-access-tokens/new?name=Kanto+Waterfront+Sync&description=1-tap+live+listings+refresh`;
    const fresh = getFreshnessInfo(listingsData && listingsData.updatedAt);
    const totalCount = ((listingsData && listingsData.stats && listingsData.stats.towerListings) || 0) +
      ((listingsData && listingsData.stats && listingsData.stats.coastalListings) || 0);

    const bg = document.createElement('div');
    bg.id = 'kwi-refresh-modal';
    bg.className = 'll-modal-bg';
    bg.setAttribute('data-testid', 'sync-data-modal');
    bg.innerHTML =
      `<div class="ll-modal" role="dialog" aria-modal="true" aria-label="Pull Fresh Listings Data">` +
        `<div class="flex items-start justify-between gap-3 mb-3">` +
          `<div><div class="kwi-eyebrow">Weekly + 1-Tap On-Demand Cloud Scraper</div><h3 class="kwi-card-title" style="margin:0;">Pull Fresh Open Listings</h3></div>` +
          `<button type="button" class="kwi-btn kwi-btn-compact" data-ll-close="1">✕</button>` +
        `</div>` +
        `<div class="mb-3 flex flex-wrap items-center gap-2 text-xs">` +
          `<span class="ll-fresh-pill"><span class="ll-dot ${fresh.dot}"></span>${esc(fresh.label)} · ${esc(fresh.ageLabel)} (${esc(fresh.detail)})</span>` +
          `<span class="kwi-badge kwi-badge-wangan tabular-nums">${totalCount} live listings</span>` +
        `</div>` +
        `<div class="p-3 rounded-lg mb-3" style="background:var(--kwi-surface-2,rgba(176,141,87,0.06));border:1px solid var(--kwi-border);">` +
          `<div class="flex items-center justify-between gap-2 mb-1.5">` +
            `<span class="text-xs font-semibold">${savedTok ? '✓ 1-Tap Cloud Sync Connected' : '1-Tap Cloud Pull (One-Time 30s Setup)'}</span>` +
            `<a class="text-xs kwi-link" href="${ghNewTokenUrl}" target="_blank" rel="noopener noreferrer">Create GitHub Token ↗</a>` +
          `</div>` +
          (!savedTok
            ? `<ol class="text-xs mb-2 pl-4" style="color:var(--kwi-ink-muted);line-height:1.45;list-style:decimal;">` +
                `<li>Click <strong>Create GitHub Token ↗</strong> above</li>` +
                `<li>Select <strong>Only select repositories → jpn-realestate-analysis</strong> &amp; set <strong>Actions: Read and write</strong></li>` +
                `<li>Paste token once below (saved only in your browser) — every future tap runs the live scraper automatically!</li>` +
              `</ol>`
            : '') +
          `<input id="ll-gh-token" type="password" class="kwi-input w-full mb-2" placeholder="Paste fine-grained GitHub PAT (saved locally in this browser)" value="${esc(savedTok)}" />` +
          `<div class="flex flex-wrap gap-2">` +
            `<button type="button" class="kwi-btn kwi-btn-primary kwi-btn-compact" id="ll-trigger-gh" data-testid="trigger-live-scrape-btn">↻ Start Live Data Pull Now</button>` +
            `<a class="kwi-btn kwi-btn-compact" href="${ghActionsUrl}" target="_blank" rel="noopener noreferrer">Run on GitHub (No Token) ↗</a>` +
          `</div>` +
          `<div id="ll-gh-status" class="text-xs mt-2" style="color:var(--kwi-ink-muted);"></div>` +
        `</div>` +
        `<div class="p-3 rounded-lg" style="background:var(--kwi-surface-2,rgba(176,141,87,0.06));border:1px solid var(--kwi-border);">` +
          `<div class="text-xs font-semibold mb-1.5">Reload Latest Snapshot / Local Import</div>` +
          `<div class="flex flex-wrap gap-2 items-center">` +
            `<button type="button" class="kwi-btn kwi-btn-compact" id="ll-reload-json">Reload Latest JSON ↻</button>` +
            `<label class="kwi-btn kwi-btn-compact" style="cursor:pointer;">Load Local live_listings.json<input id="ll-file-input" type="file" accept=".json" style="display:none;" /></label>` +
          `</div>` +
          `<div class="text-xs mt-2" style="color:var(--kwi-ink-muted);">Auto-runs weekly every <strong>Monday 06:00 JST</strong>. Pull down from the top of the page anytime to reload.</div>` +
        `</div>` +
      `</div>`;
    document.body.appendChild(bg);

    bg.addEventListener('click', (e) => { if (e.target === bg || e.target.closest('[data-ll-close]')) bg.remove(); });

    const statusEl = bg.querySelector('#ll-gh-status');
    bg.querySelector('#ll-trigger-gh').addEventListener('click', async () => {
      const tok = bg.querySelector('#ll-gh-token').value.trim();
      if (!tok) {
        statusEl.innerHTML = `No token saved yet — <a class="kwi-link" href="${ghActionsUrl}" target="_blank" rel="noopener noreferrer">click here to run in 1 tap on GitHub Actions ↗</a>, or click <strong>Create GitHub Token ↗</strong> above for in-app 1-tap sync.`;
        return;
      }
      try { localStorage.setItem(TOKEN_KEY, tok); } catch (_) {}
      await dispatchScrape(tok, statusEl);
    });

    bg.querySelector('#ll-reload-json').addEventListener('click', async () => {
      statusEl.textContent = 'Reloading data/live_listings.json…';
      await loadListings(true);
      mountActiveTab();
      if (KWI.dealAlerts && KWI.dealAlerts.refresh) KWI.dealAlerts.refresh();
      bg.remove();
    });

    bg.querySelector('#ll-file-input').addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || '{}'));
          if (parsed && (parsed.towers || parsed.coastal)) {
            listingsData = parsed;
            mountActiveTab();
            bg.remove();
          }
        } catch (_) {
          statusEl.innerHTML = '<span style="color:var(--kwi-risk);">Invalid JSON file.</span>';
        }
      };
      reader.readAsText(f);
    });
  }

  function injectSyncButton() {
    if (document.getElementById('kwi-sync-btn')) return;
    const alertsBtn = document.getElementById('kwi-alerts-btn');
    const wlBtn = document.querySelector('[data-testid="watchlist-trigger"]');
    const toolbar = (alertsBtn && alertsBtn.parentNode) || (wlBtn && wlBtn.parentNode) || document.querySelector('.kwi-toolbar');
    if (!toolbar) return;

    const btn = document.createElement('button');
    btn.id = 'kwi-sync-btn';
    btn.type = 'button';
    btn.className = 'kwi-btn kwi-btn-compact';
    btn.setAttribute('data-testid', 'sync-data-btn');
    btn.title = 'Pull fresh open listings now (weekly + on-demand)';
    btn.textContent = '↻ Sync Data';
    btn.addEventListener('click', openRefreshModal);
    const anchor = alertsBtn || wlBtn;
    if (anchor && anchor.parentNode === toolbar) {
      toolbar.insertBefore(btn, anchor.nextSibling);
    } else {
      toolbar.appendChild(btn);
    }
  }

  function wirePhotoFlip(hostEl) {
    hostEl.querySelectorAll('[data-ll-flip]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const media = btn.closest('.ll-media');
        const img = media && media.querySelector('img');
        if (!img) return;
        const showingAlt = btn.dataset.showingAlt === '1';
        img.src = showingAlt ? btn.dataset.img1 : btn.dataset.img2;
        btn.dataset.showingAlt = showingAlt ? '0' : '1';
        const isNowPlan = showingAlt ? (btn.dataset.firstIsPlan === '1') : (btn.dataset.firstIsPlan !== '1');
        media.classList.toggle('is-plan', isNowPlan);
        btn.textContent = showingAlt ? (btn.dataset.altLbl || '📷 Photo ⇄') : (btn.dataset.planLbl || '📐 Floor Plan ⇄');
      });
    });
  }

  function placeNearTop(rootEl, host, preferAfterSelector) {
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
    placeNearTop(rootEl, host, '#lux-tower-dossier');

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
          const altPhoto = it.img || fallbackImg;
          const planImg = it.planImg || '';
          const hasPlan = Boolean(planImg);
          const firstImg = hasPlan ? planImg : altPhoto;
          const hasAlt = hasPlan && Boolean(altPhoto && altPhoto.split('&w=')[0] !== planImg.split('&w=')[0]);
          const photoCount = Array.isArray(it.imgs) && it.imgs.length ? it.imgs.length : (hasAlt ? 2 : 1);
          return (
            `<article class="ll-card" data-ll-price="${it.priceMan}" data-ll-size="${it.areaSqm}" data-ll-psqm="${it.psqm}">` +
              `<div class="ll-media${hasPlan ? ' is-plan' : ''}" data-ll-open-plan="${idx}" title="Click to zoom ${hasPlan ? 'Floor Plan &amp; Photos' : 'Listing Photos'}">` +
                `<img src="${esc(firstImg)}" alt="${esc(it.title || tower.name)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='${esc(fallbackImg)}';" />` +
                `<span class="kwi-badge ${badge.cls} ll-media-badge">${esc(badge.label)}</span>` +
                (hasAlt ? `<button type="button" class="ll-media-flip" data-ll-flip="1" data-first-is-plan="1" data-alt-lbl="📷 Photo ⇄" data-plan-lbl="📐 Floor Plan ⇄" data-img1="${esc(planImg)}" data-img2="${esc(altPhoto)}">📷 Photo ⇄</button>` : '') +
                `<span class="ll-media-cnt">${photoCount} img${photoCount === 1 ? '' : 's'}</span>` +
              `</div>` +
              `<div class="ll-body">` +
                `<div class="ll-top">` +
                  `<div class="ll-price tabular-nums">${esc(F.money(it.priceMan))}</div>` +
                  `<div class="ll-rate tabular-nums">${esc(F.psqm(it.psqm))}</div>` +
                `</div>` +
                `<div class="ll-title">${esc(it.title || it.building)}</div>` +
                `<div class="ll-meta">` +
                  `<span class="ll-chip">${esc(it.layout)}</span>` +
                  `<span class="ll-chip tabular-nums">${esc(it.areaSqm)} m²</span>` +
                  (it.floor ? `<span class="ll-chip">${esc(it.floor)}</span>` : '') +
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
          `<span class="ll-fresh-pill" data-testid="listings-freshness" title="Last scraped ${esc(fresh.detail)}"><span class="ll-dot ${fresh.dot}"></span>${esc(fresh.label)} · ${esc(fresh.ageLabel)} (${esc(fresh.detail)})</span>` +
          `<button type="button" class="kwi-btn kwi-btn-compact" data-ll-refresh="1">Refresh ↻</button>` +
        `</div>` +
      `</div>` +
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
      `<div class="ll-portals">` +
        `<span class="ll-portals-lbl">Break out to official sites:</span>` +
        portals.map(p => `<a class="ll-portal-link" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.name)} ↗</a>`).join('') +
        `<span class="text-xs ml-auto" style="color:var(--kwi-ink-muted);">Pull down to refresh</span>` +
      `</div>` +
      cardsHtml;

    wirePhotoFlip(host);
    const refBtn = host.querySelector('[data-ll-refresh]');
    if (refBtn) refBtn.addEventListener('click', openRefreshModal);

    const showAllBtn = host.querySelector('[data-ll-show-all="tower"]');
    if (showAllBtn) showAllBtn.addEventListener('click', () => { showAllState.tower = true; renderTowerListings(rootEl); });

    const sortSel = host.querySelector('#ll-tower-sort');
    if (sortSel) sortSel.addEventListener('change', () => { uiState.towerSort = sortSel.value; renderTowerListings(rootEl); });

    host.querySelectorAll('[data-ll-layout]').forEach(b => {
      b.addEventListener('click', () => { uiState.towerLayout = b.dataset.llLayout; renderTowerListings(rootEl); });
    });

    host.querySelectorAll('[data-ll-open-plan]').forEach(el => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('[data-ll-flip]')) return;
        const it = items[Number(el.dataset.llOpenPlan)];
        if (it) openFloorPlanModal(it, tower.name, fallbackImg, el.tagName === 'BUTTON');
      });
    });

    host.querySelectorAll('[data-ll-eval]').forEach(btn => {
      btn.addEventListener('click', () => {
        const it = items[Number(btn.dataset.llEval)];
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
    placeNearTop(rootEl, host, null);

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
          const altPhoto = it.img || fallbackImg;
          const planImg = it.planImg || '';
          const hasPlan = Boolean(planImg);
          const firstImg = hasPlan ? planImg : altPhoto;
          const hasAlt = hasPlan && Boolean(altPhoto && altPhoto.split('&w=')[0] !== planImg.split('&w=')[0]);
          const photoCount = Array.isArray(it.imgs) && it.imgs.length ? it.imgs.length : (hasAlt ? 2 : 1);
          return (
            `<article class="ll-card" data-ll-price="${it.priceMan}" data-ll-size="${it.areaSqm}" data-ll-ptsubo="${it.ptsubo}">` +
              `<div class="ll-media${hasPlan ? ' is-plan' : ''}" data-ll-open-plan="${idx}" title="Click to zoom ${hasPlan ? 'Plot Plan &amp; Photos' : 'Lot Photos'}">` +
                `<img src="${esc(firstImg)}" alt="${esc(it.title || city.name)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='${esc(fallbackImg)}';" />` +
                `<span class="kwi-badge ${badge.cls} ll-media-badge">${esc(badge.label)}</span>` +
                (hasAlt ? `<button type="button" class="ll-media-flip" data-ll-flip="1" data-first-is-plan="1" data-alt-lbl="📷 Photo ⇄" data-plan-lbl="📐 Plot Map ⇄" data-img1="${esc(planImg)}" data-img2="${esc(altPhoto)}">📷 Photo ⇄</button>` : '') +
                `<span class="ll-media-cnt">${photoCount} img${photoCount === 1 ? '' : 's'}</span>` +
              `</div>` +
              `<div class="ll-body">` +
                `<div class="ll-top">` +
                  `<div class="ll-price tabular-nums">${esc(F.money(it.priceMan))}</div>` +
                  `<div class="ll-rate tabular-nums">${esc(F.ptsubo(it.ptsubo))}</div>` +
                `</div>` +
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
      : `<div class="p-4 mt-2 rounded-lg text-xs" style="background:var(--kwi-surface-2,rgba(176,141,87,0.06));border:1px solid var(--kwi-border);color:var(--kwi-ink-muted);">No active land lots matched in the latest snapshot for <strong>${esc(city.name)}</strong>. Use the official portal links below or pull down / click <strong>Refresh ↻</strong>.</div>`;

    host.innerHTML =
      `<div class="kwi-card-header">` +
        `<div>` +
          `<div class="kwi-eyebrow">Active Coastal Land Inventory · Auto-Scored vs MLIT City Benchmark</div>` +
          `<h3 class="kwi-card-title">Current Open Land Listings — ${esc(city.name)} (${esc(city.region)})</h3>` +
        `</div>` +
        `<div class="flex flex-wrap items-center gap-2">` +
          `<span class="kwi-badge ${city.region === 'Shonan' ? 'kwi-badge-shonan' : 'kwi-badge-chiba'} tabular-nums">${items.length} active lot${items.length === 1 ? '' : 's'}</span>` +
          `<span class="ll-fresh-pill" data-testid="listings-freshness" title="Last scraped ${esc(fresh.detail)}"><span class="ll-dot ${fresh.dot}"></span>${esc(fresh.label)} · ${esc(fresh.ageLabel)} (${esc(fresh.detail)})</span>` +
          `<button type="button" class="kwi-btn kwi-btn-compact" data-ll-refresh="1">Refresh ↻</button>` +
        `</div>` +
      `</div>` +
      `<div class="ll-controls">` +
        `<div class="ll-ctrl-group">` +
          `<select id="ll-coastal-sort" class="kwi-select" data-testid="coastal-listings-sort" aria-label="Sort coastal land listings">` +
            sortOpts.map(o => `<option value="${o[0]}"${uiState.coastalSort === o[0] ? ' selected' : ''}>${o[1]}</option>`).join('') +
          `</select>` +
        `</div>` +
        `<span class="text-xs" style="color:var(--kwi-ink-muted);">Click any lot photo or <strong>📐 Plot / Photos</strong> to zoom</span>` +
      `</div>` +
      `<div class="ll-portals">` +
        `<span class="ll-portals-lbl">Break out to official sites:</span>` +
        portals.map(p => `<a class="ll-portal-link" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.name)} ↗</a>`).join('') +
        `<span class="text-xs ml-auto" style="color:var(--kwi-ink-muted);">Pull down to refresh</span>` +
      `</div>` +
      cardsHtml;

    wirePhotoFlip(host);
    const refBtn = host.querySelector('[data-ll-refresh]');
    if (refBtn) refBtn.addEventListener('click', openRefreshModal);

    const showAllBtn = host.querySelector('[data-ll-show-all="coastal"]');
    if (showAllBtn) showAllBtn.addEventListener('click', () => { showAllState.coastal = true; renderCoastalListings(rootEl); });

    const sortSel = host.querySelector('#ll-coastal-sort');
    if (sortSel) sortSel.addEventListener('change', () => { uiState.coastalSort = sortSel.value; renderCoastalListings(rootEl); });

    host.querySelectorAll('[data-ll-open-plan]').forEach(el => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('[data-ll-flip]')) return;
        const it = items[Number(el.dataset.llOpenPlan)];
        if (it) openFloorPlanModal(it, city.name + ' (' + city.region + ')', fallbackImg, el.tagName === 'BUTTON');
      });
    });
  }

  /* ========================================================================
     Pull-to-Refresh (Touch on Mobile/Tablet + Mouse Drag at Top of Page)
     ======================================================================== */
  let ptrBar = null;
  let ptrBusy = false;

  function ensurePtrBar() {
    if (ptrBar) return ptrBar;
    ptrBar = document.createElement('div');
    ptrBar.id = 'kwi-ptr-bar';
    ptrBar.setAttribute('data-testid', 'pull-to-refresh-bar');
    ptrBar.setAttribute('aria-live', 'polite');
    ptrBar.innerHTML = `<span class="ptr-icon">↓</span><span class="ptr-txt">Pull down to refresh listings…</span>`;
    document.body.appendChild(ptrBar);
    return ptrBar;
  }

  async function pullRefresh() {
    if (ptrBusy) return;
    ptrBusy = true;
    const bar = ensurePtrBar();
    bar.classList.remove('is-ready');
    bar.classList.add('is-spinning');
    bar.style.transform = 'translate(-50%, 0%)';
    bar.querySelector('.ptr-icon').textContent = '↻';
    bar.querySelector('.ptr-txt').textContent = 'Refreshing latest listings snapshot…';

    await loadListings(true);
    mountActiveTab();

    const fresh = getFreshnessInfo(listingsData && listingsData.updatedAt);
    bar.classList.remove('is-spinning');
    bar.querySelector('.ptr-icon').textContent = '✓';
    bar.querySelector('.ptr-txt').textContent = `Listings synced · ${fresh.label} (${fresh.ageLabel})`;

    setTimeout(() => {
      bar.style.transform = 'translate(-50%, -110%)';
      ptrBusy = false;
    }, 1500);
  }

  function initPullToRefresh() {
    const THRESHOLD = 64;
    let startY = null;
    let pulled = 0;

    function onStart(y, target) {
      if (ptrBusy || window.scrollY > 2) return;
      if (target && target.closest('input, select, textarea, button, a, .leaflet-container')) return;
      startY = y;
      pulled = 0;
    }

    function onMove(y) {
      if (startY === null || ptrBusy) return;
      if (window.scrollY > 2) { startY = null; return; }
      const dy = y - startY;
      if (dy <= 6) return;
      pulled = Math.min(110, dy * 0.55);
      const bar = ensurePtrBar();
      const pct = Math.min(0, -110 + (pulled / THRESHOLD) * 110);
      bar.style.transform = `translate(-50%, ${pct.toFixed(0)}%)`;
      if (pulled >= THRESHOLD) {
        bar.classList.add('is-ready');
        bar.querySelector('.ptr-icon').textContent = '↻';
        bar.querySelector('.ptr-txt').textContent = 'Release to refresh live listings…';
      } else {
        bar.classList.remove('is-ready');
        bar.querySelector('.ptr-icon').textContent = '↓';
        bar.querySelector('.ptr-txt').textContent = 'Pull down to refresh live listings…';
      }
    }

    function onEnd() {
      if (startY === null) return;
      const shouldRun = pulled >= THRESHOLD;
      startY = null;
      pulled = 0;
      if (shouldRun) pullRefresh();
      else if (ptrBar) ptrBar.style.transform = 'translate(-50%, -110%)';
    }

    window.addEventListener('touchstart', (e) => { if (e.touches.length === 1) onStart(e.touches[0].clientY, e.target); }, { passive: true });
    window.addEventListener('touchmove', (e) => { if (e.touches.length === 1) onMove(e.touches[0].clientY); }, { passive: true });
    window.addEventListener('touchend', onEnd, { passive: true });

    let mouseDown = false;
    window.addEventListener('mousedown', (e) => { if (e.button === 0) { mouseDown = true; onStart(e.clientY, e.target); } });
    window.addEventListener('mousemove', (e) => { if (mouseDown) onMove(e.clientY); });
    window.addEventListener('mouseup', () => { if (mouseDown) { mouseDown = false; onEnd(); } });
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
    initPullToRefresh();
    injectSyncButton();
    setTimeout(injectSyncButton, 700);
    loadListings(false).then(() => mountActiveTab());

    if (KWI.subscribe) {
      KWI.subscribe(() => {
        setTimeout(mountActiveTab, 120);
      });
    }

    ['view-wangan', 'view-coastal'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      let timer = null;
      const obs = new MutationObserver(() => {
        clearTimeout(timer);
        timer = setTimeout(mountActiveTab, 140);
      });
      obs.observe(el, { childList: true });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  KWI.liveListings = { reload: () => loadListings(true).then(mountActiveTab), pullRefresh, openRefreshModal };
})(window.KWI || (window.KWI = {}));
