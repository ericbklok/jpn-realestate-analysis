/* ==========================================================================
   Kanto Waterfront Intelligence — Smart Deal Alerts & Saved Search Filters
   Scans live scraped open listings against official MLIT P25/Median/P75
   benchmarks to surface:
     1) Great-Value Deals (< MLIT P25 or >= X% below MLIT median)
     2) Custom User Saved Search Alerts (room size, min area, budget, area, value)
     3) In-app toast notifications + optional native browser notifications
   ========================================================================== */
(function (KWI) {
  'use strict';

  const ALERTS_KEY = 'kwi_saved_alerts_v1';
  const NOTIF_SEEN_KEY = 'kwi_alerts_seen_ts_v1';
  const YOKOHAMA_AREAS = new Set(['minatomirai', 'kitanaka', 'portside', 'yokohama-eki', 'yamashita']);

  const DEFAULT_ALERTS = [
    {
      id: 'preset-bay-value',
      name: 'Bay & Yokohama 2LDK+ Value',
      area: 'all-towers',
      layout: '2LDK+',
      minArea: 55,
      maxBudgetM: 160,
      valueRule: 'great',
    },
    {
      id: 'preset-coastal-value',
      name: 'Shonan & Chiba Coastal Land Deals',
      area: 'all-coastal',
      layout: 'any',
      minArea: 100,
      maxBudgetM: 45,
      valueRule: 'great',
    },
  ];

  let allScoredListings = [];
  let savedAlerts = [];
  let activeDrawerTab = 'value'; // value | saved | create
  let toastShown = false;

  function esc(s) {
    return (KWI.fmt && KWI.fmt.esc)
      ? KWI.fmt.esc(s)
      : String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function loadSavedAlerts() {
    try {
      const raw = localStorage.getItem(ALERTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {}
    return DEFAULT_ALERTS.slice();
  }

  function persistSavedAlerts() {
    try {
      localStorage.setItem(ALERTS_KEY, JSON.stringify(savedAlerts));
    } catch (_) {}
  }

  function injectStyles() {
    if (document.getElementById('kwi-deal-alerts-css')) return;
    const st = document.createElement('style');
    st.id = 'kwi-deal-alerts-css';
    st.textContent = `
      .da-bell-btn { position: relative; display: inline-flex; align-items: center; gap: 0.35rem; }
      .da-bell-cnt {
        display: inline-flex; align-items: center; justify-content: center;
        min-width: 19px; height: 19px; padding: 0 5px; border-radius: 999px;
        background: #B4342F; color: #FFF; font-size: 0.68rem; font-weight: 700;
        line-height: 1;
      }
      .da-bell-cnt.is-gold { background: #A67F42; color: #0B1522; }
      .da-backdrop {
        position: fixed; inset: 0; z-index: 99985;
        background: rgba(9, 17, 27, 0.65); backdrop-filter: blur(5px);
        display: flex; justify-content: flex-end;
        height: 100vh; height: 100dvh; overflow: hidden;
      }
      .da-drawer {
        width: 100%; max-width: 560px; height: 100%; max-height: 100dvh;
        background: var(--kwi-surface); color: var(--kwi-ink);
        border-left: 1px solid var(--kwi-border);
        display: flex; flex-direction: column; overflow: hidden;
        box-shadow: -18px 0 48px rgba(0, 0, 0, 0.32);
      }
      .da-head {
        flex-shrink: 0;
        padding: 1.1rem 1.3rem 0.85rem;
        border-bottom: 1px solid var(--kwi-border);
        display: flex; align-items: flex-start; justify-content: space-between; gap: 0.75rem;
      }
      .da-tabs {
        flex-shrink: 0;
        display: flex; gap: 0.4rem; padding: 0.65rem 1.3rem;
        border-bottom: 1px solid var(--kwi-border);
        background: var(--kwi-surface-2, rgba(176,141,87,0.04));
        flex-wrap: wrap;
      }
      .da-body {
        flex: 1 1 auto; min-height: 0; overflow-y: auto;
        -webkit-overflow-scrolling: touch; overscroll-behavior: contain; touch-action: pan-y;
        padding: 1rem 1.3rem 2rem;
        display: flex; flex-direction: column; gap: 0.85rem;
      }
      .da-item {
        display: grid; grid-template-columns: 112px 1fr; gap: 0.75rem;
        border: 1px solid var(--kwi-border); border-radius: 10px; overflow: hidden;
        background: var(--kwi-surface-2, var(--kwi-surface));
        transition: border-color 0.16s, box-shadow 0.16s;
        flex-shrink: 0;
      }
      .da-item:hover { border-color: var(--lux-gold, #B08D57); box-shadow: 0 6px 20px rgba(15,35,58,0.08); }
      .da-thumb { width: 112px; height: 100%; min-height: 106px; object-fit: cover; display: block; background: #0D1B2A; }
      .da-info { padding: 0.62rem 0.75rem 0.62rem 0; display: flex; flex-direction: column; gap: 0.28rem; min-width: 0; }
      .da-row { display: flex; justify-content: space-between; align-items: center; gap: 0.4rem; flex-wrap: wrap; }
      .da-name { font-size: 0.82rem; font-weight: 700; color: var(--kwi-ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .da-sub { font-size: 0.72rem; color: var(--kwi-ink-muted); }
      .da-disc { font-size: 0.7rem; font-weight: 700; padding: 0.12rem 0.45rem; border-radius: 999px; background: rgba(21, 115, 85, 0.14); color: var(--kwi-alpha, #157355); }
      .da-filter-card {
        border: 1px solid var(--kwi-border); border-radius: 10px; padding: 0.85rem 0.95rem;
        background: var(--kwi-surface-2, rgba(176,141,87,0.04));
        flex-shrink: 0;
      }
      .da-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.65rem; }
      @media (max-width: 520px) {
        .da-item { grid-template-columns: 1fr; }
        .da-thumb { width: 100%; height: 140px; }
        .da-info { padding: 0.7rem 0.85rem; }
        .da-form-grid { grid-template-columns: 1fr; }
      }
      #kwi-alerts-toast {
        position: fixed; right: 1.15rem; bottom: 1.15rem; z-index: 99975;
        max-width: 370px; padding: 0.9rem 1.05rem; border-radius: 12px;
        background: linear-gradient(145deg, #10243A, #0A1726);
        color: #FAF6EE; border: 1px solid rgba(210, 176, 120, 0.5);
        box-shadow: 0 18px 46px rgba(0, 0, 0, 0.38);
        display: flex; flex-direction: column; gap: 0.5rem;
        animation: daToastIn 0.28s ease;
      }
      @keyframes daToastIn { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
    `;
    document.head.appendChild(st);
  }

  function layoutRank(fp) {
    const s = String(fp || '').toUpperCase();
    if (s.includes('4LDK') || s.includes('5LDK')) return 4;
    if (s.includes('3LDK') || s.includes('3DK')) return 3;
    if (s.includes('2LDK') || s.includes('2DK')) return 2;
    if (s.includes('1LDK') || s.includes('1DK')) return 1;
    return 0;
  }

  function scoreAllListings(rawData) {
    const out = [];
    if (!rawData || !KWI.data) return out;
    const t1 = KWI.data.tier1 || {};

    // 1. Score all high-rise condo listings
    (t1.towers || []).forEach(tw => {
      const items = (rawData.towers && rawData.towers[tw.id]) || [];
      const isYoko = YOKOHAMA_AREAS.has(tw.area);
      const med = +tw.medRecent || 180;
      const p25 = +tw.p25 || med * 0.85;
      const p75 = +tw.p75 || med * 1.15;
      const fallbackImg = (KWI.media && KWI.media.getTowerPhoto) ? KWI.media.getTowerPhoto(tw) : 'assets/images/hero_tokyo_bay_dusk.jpg';

      items.forEach(it => {
        const discPct = med > 0 ? ((med - it.psqm) / med) * 100 : 0;
        const isGreatValue = it.psqm < p25 || discPct >= 10;
        const isFairOrBetter = it.psqm <= med;
        out.push({
          kind: 'tower',
          entityId: tw.id,
          entityName: tw.name,
          districtId: tw.area,
          ward: tw.ward,
          regionKey: isYoko ? 'yokohama' : 'tokyo-bay',
          regionLabel: isYoko ? 'Yokohama Bay' : 'Tokyo Bay',
          priceMan: +it.priceMan,
          budgetM: (+it.priceMan) / 100,
          areaSqm: +it.areaSqm,
          unitRate: +it.psqm,
          mlitMed: med,
          mlitP25: p25,
          mlitP75: p75,
          discPct: Math.round(discPct * 10) / 10,
          isGreatValue,
          isFairOrBetter,
          layout: it.layout || '—',
          layoutRank: layoutRank(it.layout),
          floor: (() => {
            const fl = it.floor ? String(it.floor).trim() : '';
            const tot = it.totalFloors ? Number(it.totalFloors) : (tw && tw.floors ? Number(tw.floors) : 0);
            if (fl && tot) return `Floor ${fl} / ${tot}F`;
            if (fl) return `Floor ${fl}`;
            if (tot) return `Floor — / ${tot}F`;
            return '';
          })(),
          title: it.title || tw.name,
          img: it.planImg || it.img || fallbackImg,
          fallbackImg,
          url: it.url,
        });
      });
    });

    // 2. Score all coastal land listings
    (t1.coastalCities || []).forEach(city => {
      const items = (rawData.coastal && rawData.coastal[city.code]) || [];
      const medT = +city.medTsubo || 50;
      const p25T = +city.p25 || medT * 0.78;
      const p75T = +city.p75 || medT * 1.25;
      const fallbackImg = (KWI.media && KWI.media.getCityPhoto) ? KWI.media.getCityPhoto(city) : 'assets/images/coastal_shonan_fuji.jpg';

      items.forEach(it => {
        const discPct = medT > 0 ? ((medT - it.ptsubo) / medT) * 100 : 0;
        const isGreatValue = it.ptsubo < p25T || discPct >= 15;
        const isFairOrBetter = it.ptsubo <= medT;
        out.push({
          kind: 'coastal',
          entityId: city.code,
          entityName: city.name,
          districtId: '',
          ward: city.region + ' Coast',
          regionKey: city.region === 'Shonan' ? 'shonan' : 'chiba',
          regionLabel: city.region + ' Coast',
          priceMan: +it.priceMan,
          budgetM: (+it.priceMan) / 100,
          areaSqm: +it.areaSqm,
          areaTsubo: +it.areaTsubo,
          unitRate: +it.ptsubo,
          mlitMed: medT,
          mlitP25: p25T,
          mlitP75: p75T,
          discPct: Math.round(discPct * 10) / 10,
          isGreatValue,
          isFairOrBetter,
          layout: 'Land',
          layoutRank: 99,
          floor: it.address || '',
          title: it.title || city.name + ' Land',
          img: it.img || fallbackImg,
          fallbackImg,
          url: it.url,
        });
      });
    });

    out.sort((a, b) => b.discPct - a.discPct);
    return out;
  }

  function matchesFilter(item, flt) {
    // Area / region filter
    if (flt.area === 'all-towers' && item.kind !== 'tower') return false;
    if (flt.area === 'all-coastal' && item.kind !== 'coastal') return false;
    if (flt.area === 'tokyo-bay' && item.regionKey !== 'tokyo-bay') return false;
    if (flt.area === 'yokohama' && item.regionKey !== 'yokohama') return false;
    if (flt.area === 'shonan' && item.regionKey !== 'shonan') return false;
    if (flt.area === 'chiba' && item.regionKey !== 'chiba') return false;

    // Budget (¥M)
    if (flt.maxBudgetM > 0 && item.budgetM > flt.maxBudgetM) return false;

    // Min area (m²)
    if (flt.minArea > 0 && item.areaSqm < flt.minArea) return false;

    // Room size / layout (applies to condos)
    if (item.kind === 'tower' && flt.layout && flt.layout !== 'any') {
      if (flt.layout === '1LDK+' && item.layoutRank < 1) return false;
      if (flt.layout === '2LDK+' && item.layoutRank < 2) return false;
      if (flt.layout === '3LDK+' && item.layoutRank < 3) return false;
    }

    // Value rule
    if (flt.valueRule === 'great' && !item.isGreatValue) return false;
    if (flt.valueRule === 'fair' && !item.isFairOrBetter) return false;
    if (flt.valueRule === 'disc15' && item.discPct < 15) return false;

    return true;
  }

  function getGreatValueDeals() {
    return allScoredListings.filter(x => x.isGreatValue);
  }

  function getAllSavedMatches() {
    const seen = new Set();
    const res = [];
    savedAlerts.forEach(flt => {
      allScoredListings.forEach(it => {
        if (matchesFilter(it, flt) && !seen.has(it.url)) {
          seen.add(it.url);
          res.push({ item: it, alertName: flt.name });
        }
      });
    });
    return res;
  }

  function updateBellBadge() {
    const btn = document.getElementById('kwi-alerts-btn');
    if (!btn) return;
    const gvCount = getGreatValueDeals().length;
    const savedMatches = getAllSavedMatches().length;
    const totalBadge = savedMatches > 0 ? savedMatches : gvCount;
    const badgeEl = btn.querySelector('.da-bell-cnt');
    if (badgeEl) {
      badgeEl.textContent = String(totalBadge);
      badgeEl.classList.toggle('is-gold', savedMatches === 0);
    }
  }

  function injectBellButton() {
    if (document.getElementById('kwi-alerts-btn')) return;
    const wlBtn = document.querySelector('[data-testid="watchlist-trigger"]') || document.getElementById('kwi-watchlist-toggle');
    const toolbar = (wlBtn && wlBtn.parentNode) || document.querySelector('.kwi-toolbar');
    if (!toolbar) return;

    const btn = document.createElement('button');
    btn.id = 'kwi-alerts-btn';
    btn.type = 'button';
    btn.className = 'kwi-btn kwi-btn-compact da-bell-btn';
    btn.setAttribute('data-testid', 'alerts-bell-btn');
    btn.setAttribute('aria-label', 'Open Deal Alerts and Saved Searches');
    btn.innerHTML = `<span>🔔 Alerts</span><span class="da-bell-cnt">0</span>`;
    btn.addEventListener('click', () => openDrawer('value'));
    if (wlBtn && wlBtn.parentNode === toolbar) {
      toolbar.insertBefore(btn, wlBtn.nextSibling);
    } else {
      toolbar.appendChild(btn);
    }
    updateBellBadge();
  }

  function maybeShowToast(force) {
    if (toastShown && !force) return;
    const gv = getGreatValueDeals();
    const sm = getAllSavedMatches();
    if (!gv.length && !sm.length) return;
    // Wait until personal gate is unlocked so toast doesn't appear behind the lock screen
    if (KWI.gate && !KWI.gate.isUnlocked()) {
      setTimeout(() => maybeShowToast(force), 900);
      return;
    }
    toastShown = true;

    const existing = document.getElementById('kwi-alerts-toast');
    if (existing) existing.remove();

    const topDeal = (sm[0] && sm[0].item) || gv[0];
    const F = KWI.fmt;
    const toast = document.createElement('div');
    toast.id = 'kwi-alerts-toast';
    toast.setAttribute('data-testid', 'alerts-toast');
    toast.setAttribute('role', 'status');
    toast.innerHTML =
      `<div class="flex items-start justify-between gap-2">` +
        `<div style="font-size:0.7rem;letter-spacing:0.14em;text-transform:uppercase;color:#E5C892;font-weight:700;">🔔 Deal Alert Radar</div>` +
        `<button type="button" data-toast-close="1" style="background:none;border:none;color:rgba(255,255,255,0.65);cursor:pointer;font-size:0.85rem;padding:0;">✕</button>` +
      `</div>` +
      `<div style="font-size:0.84rem;line-height:1.4;">` +
        `<strong>${sm.length} saved-search match${sm.length === 1 ? '' : 'es'}</strong> &amp; <strong>${gv.length} Great-Value deals</strong> below MLIT P25.` +
      `</div>` +
      (topDeal ? `<div style="font-size:0.75rem;color:rgba(250,246,238,0.75);">Top pick: <strong>${esc(topDeal.entityName)}</strong> · ${esc(F.money(topDeal.priceMan))} (${topDeal.discPct > 0 ? '-' + topDeal.discPct + '% vs MLIT' : 'Great Value'})</div>` : '') +
      `<div class="flex gap-2 mt-1">` +
        `<button type="button" class="kwi-btn kwi-btn-compact" data-toast-open="saved" style="background:#C7A264;color:#0B1522;border-color:#D2B078;font-weight:700;">View Matches →</button>` +
        `<button type="button" class="kwi-btn kwi-btn-compact" data-toast-open="create" style="background:rgba(255,255,255,0.08);color:#FAF6EE;border-color:rgba(210,176,120,0.4);">+ Create Alert</button>` +
      `</div>`;
    document.body.appendChild(toast);

    toast.querySelector('[data-toast-close]').addEventListener('click', () => toast.remove());
    toast.querySelectorAll('[data-toast-open]').forEach(b => {
      b.addEventListener('click', () => {
        const tab = b.dataset.toastOpen;
        toast.remove();
        openDrawer(tab);
      });
    });

    // Optional native browser notification if user opted in
    try {
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted' && topDeal) {
        const lastSeen = localStorage.getItem(NOTIF_SEEN_KEY) || '';
        const curStamp = String(allScoredListings.length) + ':' + topDeal.url;
        if (force || lastSeen !== curStamp) {
          localStorage.setItem(NOTIF_SEEN_KEY, curStamp);
          new Notification('Kanto Waterfront Deal Alert', {
            body: `${sm.length} saved-search matches & ${gv.length} Great-Value deals. Top: ${topDeal.entityName} (${F.money(topDeal.priceMan)})`,
          });
        }
      }
    } catch (_) {}

    setTimeout(() => { if (toast.parentNode) toast.remove(); }, 11000);
  }

  function renderListingCardHtml(it) {
    const F = KWI.fmt;
    const rateTxt = it.kind === 'tower' ? F.psqm(it.unitRate) : F.ptsubo(it.unitRate);
    const discTxt = it.discPct > 0 ? `-${it.discPct}% vs MLIT Med` : `+${Math.abs(it.discPct)}% vs Med`;
    const metaStr = it.kind === 'tower'
      ? `${it.layout} · ${it.areaSqm} m²${it.floor ? ' · ' + it.floor : ''}`
      : `${it.areaSqm} m² (${it.areaTsubo} tsubo)${it.floor ? ' · ' + it.floor : ''}`;
    return (
      `<article class="da-item">` +
        `<img class="da-thumb" src="${esc(it.img)}" alt="${esc(it.entityName)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='${esc(it.fallbackImg)}';" />` +
        `<div class="da-info">` +
          `<div class="da-row">` +
            `<span class="da-name">${esc(it.entityName)}</span>` +
            `<span class="da-disc">${esc(discTxt)}</span>` +
          `</div>` +
          `<div class="da-row tabular-nums">` +
            `<strong style="font-size:0.94rem;">${esc(F.money(it.priceMan))}</strong>` +
            `<span class="da-sub">${esc(rateTxt)} · ${esc(it.regionLabel)}</span>` +
          `</div>` +
          `<div class="da-sub">${esc(metaStr)}</div>` +
          `<div class="da-row mt-1">` +
            `<button type="button" class="kwi-btn kwi-btn-compact" data-da-nav="${it.kind}:${esc(it.entityId)}:${esc(it.districtId)}">Inspect Asset →</button>` +
            `<a class="kwi-btn kwi-btn-compact kwi-btn-primary" href="${esc(it.url)}" target="_blank" rel="noopener noreferrer">Official Listing ↗</a>` +
          `</div>` +
        `</div>` +
      `</article>`
    );
  }

  let gvLimit = 30;
  let gvRegion = 'all';
  const expandedAlerts = new Set();

  function closeDrawer() {
    const bg = document.getElementById('kwi-alerts-drawer-bg');
    if (bg) bg.remove();
    document.body.style.overflow = '';
  }

  function renderDrawerBody(drawer) {
    const body = drawer.querySelector('.da-body');
    if (!body) return;

    const allGv = getGreatValueDeals();
    const gvCnt = allGv.length;
    const smCnt = getAllSavedMatches().length;
    drawer.querySelectorAll('[data-da-tab]').forEach(t => {
      t.classList.toggle('is-active', t.dataset.daTab === activeDrawerTab);
      if (t.dataset.daTab === 'value') t.textContent = `Great Value (${gvCnt})`;
      if (t.dataset.daTab === 'saved') t.textContent = `My Saved Alerts (${smCnt})`;
    });

    if (activeDrawerTab === 'value') {
      const deals = gvRegion === 'all' ? allGv : allGv.filter(d => d.regionKey === gvRegion);
      const shown = deals.slice(0, gvLimit);
      const remaining = deals.length - shown.length;
      const notifSupported = typeof Notification !== 'undefined';
      const notifGranted = notifSupported && Notification.permission === 'granted';
      const regPills = [
        ['all', `All (${allGv.length})`],
        ['tokyo-bay', 'Tokyo Bay'],
        ['yokohama', 'Yokohama'],
        ['shonan', 'Shonan'],
        ['chiba', 'Chiba'],
      ];
      body.innerHTML =
        `<div class="da-filter-card flex flex-col gap-2">` +
          `<div class="flex items-center justify-between gap-2 flex-wrap">` +
            `<div class="text-xs" style="color:var(--kwi-ink-muted);">Showing <strong>${shown.length} of ${deals.length}</strong> listings priced below MLIT P25 or ≥10% under median.</div>` +
            (notifSupported
              ? `<button type="button" class="kwi-btn kwi-btn-compact${notifGranted ? ' is-active' : ''}" id="da-enable-notif">${notifGranted ? '✓ Browser Alerts On' : 'Enable Browser Alerts'}</button>`
              : '') +
          `</div>` +
          `<div class="flex flex-wrap gap-1.5">` +
            regPills.map(p => `<button type="button" class="kwi-pill${gvRegion === p[0] ? ' is-active' : ''}" data-gv-reg="${p[0]}">${p[1]}</button>`).join('') +
          `</div>` +
        `</div>` +
        (shown.length
          ? shown.map(renderListingCardHtml).join('') +
            (remaining > 0
              ? `<div class="flex justify-center gap-2 pt-1 pb-3" style="flex-shrink:0;">` +
                  `<button type="button" class="kwi-btn kwi-btn-compact" id="da-gv-more">Load More (+30)</button>` +
                  `<button type="button" class="kwi-btn kwi-btn-compact kwi-btn-primary" id="da-gv-all">Show All ${deals.length} Deals ↓</button>` +
                `</div>`
              : '')
          : `<div class="text-xs p-4 text-center" style="color:var(--kwi-ink-muted);">No active listings currently below MLIT P25 in this area.</div>`);

      const nBtn = body.querySelector('#da-enable-notif');
      if (nBtn && notifSupported) {
        nBtn.addEventListener('click', () => {
          Notification.requestPermission().then(() => renderDrawerBody(drawer));
        });
      }
      body.querySelectorAll('[data-gv-reg]').forEach(p => {
        p.addEventListener('click', () => { gvRegion = p.dataset.gvReg; gvLimit = 30; renderDrawerBody(drawer); });
      });
      const moreBtn = body.querySelector('#da-gv-more');
      if (moreBtn) moreBtn.addEventListener('click', () => { gvLimit += 30; renderDrawerBody(drawer); });
      const allBtn = body.querySelector('#da-gv-all');
      if (allBtn) allBtn.addEventListener('click', () => { gvLimit = deals.length; renderDrawerBody(drawer); });
    } else if (activeDrawerTab === 'saved') {
      if (!savedAlerts.length) {
        body.innerHTML = `<div class="da-filter-card text-center text-xs">No saved search alerts yet. Click <strong>+ Create Alert Filter</strong> to set your room size, budget, area, and value criteria.</div>`;
      } else {
        body.innerHTML = savedAlerts.map(flt => {
          const hits = allScoredListings.filter(it => matchesFilter(it, flt));
          const isExp = expandedAlerts.has(flt.id);
          const shownHits = isExp ? hits : hits.slice(0, 8);
          const areaLbl = {
            'all': 'All Kanto', 'all-towers': 'All Towers (Tokyo & Yokohama)',
            'tokyo-bay': 'Tokyo Bay Wangan', 'yokohama': 'Yokohama Bay',
            'all-coastal': 'All Coastal Land', 'shonan': 'Shonan Coast', 'chiba': 'Chiba / Boso'
          }[flt.area] || flt.area;
          const valLbl = {
            'any': 'Any Price', 'fair': '≤ MLIT Median', 'great': 'Great Value (< P25)', 'disc15': '15%+ Below MLIT'
          }[flt.valueRule] || flt.valueRule;

          return (
            `<div class="da-filter-card" data-alert-id="${esc(flt.id)}">` +
              `<div class="flex items-start justify-between gap-2 mb-2">` +
                `<div>` +
                  `<div style="font-size:0.88rem;font-weight:700;">${esc(flt.name)}</div>` +
                  `<div class="text-xs mt-0.5" style="color:var(--kwi-ink-muted);">${esc(areaLbl)} · ${esc(flt.layout === 'any' ? 'Any layout' : flt.layout)} · ≥${flt.minArea}m² · ≤¥${flt.maxBudgetM}M · ${esc(valLbl)}</div>` +
                `</div>` +
                `<div class="flex items-center gap-1.5">` +
                  `<span class="kwi-badge ${hits.length ? 'kwi-badge-alpha' : 'kwi-badge-neutral'} tabular-nums">${hits.length} match${hits.length === 1 ? '' : 'es'}</span>` +
                  `<button type="button" class="kwi-btn kwi-btn-compact" data-da-del="${esc(flt.id)}" title="Delete alert">✕</button>` +
                `</div>` +
              `</div>` +
              (hits.length
                ? `<div class="flex flex-col gap-2">${shownHits.map(renderListingCardHtml).join('')}</div>` +
                  (hits.length > shownHits.length ? `<div class="mt-2 text-center"><button type="button" class="kwi-btn kwi-btn-compact" data-da-exp="${esc(flt.id)}">Show All ${hits.length} Matches ↓</button></div>` : '')
                : `<div class="text-xs" style="color:var(--kwi-ink-muted);">No matching listings in current snapshot — you'll be notified when new matches arrive.</div>`) +
            `</div>`
          );
        }).join('');
      }

      body.querySelectorAll('[data-da-del]').forEach(b => {
        b.addEventListener('click', () => {
          savedAlerts = savedAlerts.filter(a => a.id !== b.dataset.daDel);
          persistSavedAlerts();
          updateBellBadge();
          renderDrawerBody(drawer);
        });
      });
      body.querySelectorAll('[data-da-exp]').forEach(b => {
        b.addEventListener('click', () => {
          expandedAlerts.add(b.dataset.daExp);
          renderDrawerBody(drawer);
        });
      });
    } else if (activeDrawerTab === 'create') {
      body.innerHTML =
        `<form id="da-create-form" class="da-filter-card flex flex-col gap-3">` +
          `<div>` +
            `<label class="block text-xs font-semibold mb-1" for="da-f-name">Alert Name</label>` +
            `<input id="da-f-name" type="text" class="kwi-input w-full" placeholder="e.g., Yokohama 2LDK+ Under ¥120M" required />` +
          `</div>` +
          `<div class="da-form-grid">` +
            `<div>` +
              `<label class="block text-xs font-semibold mb-1" for="da-f-area">Target Area</label>` +
              `<select id="da-f-area" class="kwi-select w-full">` +
                `<option value="all">All Kanto (Towers + Coast)</option>` +
                `<option value="all-towers" selected>All High-Rise Towers</option>` +
                `<option value="tokyo-bay">Tokyo Bay Wangan</option>` +
                `<option value="yokohama">Yokohama Bay</option>` +
                `<option value="all-coastal">All Coastal Land</option>` +
                `<option value="shonan">Shonan Coast Land</option>` +
                `<option value="chiba">Chiba / Boso Land</option>` +
              `</select>` +
            `</div>` +
            `<div>` +
              `<label class="block text-xs font-semibold mb-1" for="da-f-layout">Room Size / Layout</label>` +
              `<select id="da-f-layout" class="kwi-select w-full">` +
                `<option value="any">Any Layout / Land</option>` +
                `<option value="1LDK+">1LDK or larger</option>` +
                `<option value="2LDK+" selected>2LDK or larger</option>` +
                `<option value="3LDK+">3LDK or larger</option>` +
              `</select>` +
            `</div>` +
            `<div>` +
              `<label class="block text-xs font-semibold mb-1" for="da-f-minarea">Min Size (m²)</label>` +
              `<input id="da-f-minarea" type="number" class="kwi-input w-full" min="15" max="1000" step="5" value="60" />` +
            `</div>` +
            `<div>` +
              `<label class="block text-xs font-semibold mb-1" for="da-f-budget">Max Budget (¥ Millions)</label>` +
              `<input id="da-f-budget" type="number" class="kwi-input w-full" min="10" max="1000" step="5" value="150" />` +
            `</div>` +
          `</div>` +
          `<div>` +
            `<label class="block text-xs font-semibold mb-1" for="da-f-value">Value / Deal Quality Rule</label>` +
            `<select id="da-f-value" class="kwi-select w-full">` +
              `<option value="great" selected>Great Value Only (Below MLIT P25 / ≥10% Discount)</option>` +
              `<option value="disc15">Deep Discount Only (≥15% Below MLIT Median)</option>` +
              `<option value="fair">Fair Market or Better (≤ MLIT Median)</option>` +
              `<option value="any">Any Asking Price</option>` +
            `</select>` +
          `</div>` +
          `<div id="da-live-preview" class="text-xs font-semibold" style="color:var(--kwi-alpha);"></div>` +
          `<button type="submit" class="kwi-btn kwi-btn-primary" data-testid="da-save-alert-btn">Save Search Alert 🔔</button>` +
        `</form>`;

      const form = body.querySelector('#da-create-form');
      const preview = body.querySelector('#da-live-preview');
      const readDraft = () => ({
        id: 'alert-' + Date.now(),
        name: form.querySelector('#da-f-name').value.trim() || 'Custom Waterfront Alert',
        area: form.querySelector('#da-f-area').value,
        layout: form.querySelector('#da-f-layout').value,
        minArea: Number(form.querySelector('#da-f-minarea').value) || 0,
        maxBudgetM: Number(form.querySelector('#da-f-budget').value) || 0,
        valueRule: form.querySelector('#da-f-value').value,
      });
      const updatePreview = () => {
        const cnt = allScoredListings.filter(it => matchesFilter(it, readDraft())).length;
        preview.textContent = `Live preview: ${cnt} active listing${cnt === 1 ? '' : 's'} currently match this filter.`;
      };
      form.addEventListener('input', updatePreview);
      form.addEventListener('change', updatePreview);
      updatePreview();

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const newAlert = readDraft();
        savedAlerts.unshift(newAlert);
        persistSavedAlerts();
        updateBellBadge();
        activeDrawerTab = 'saved';
        renderDrawerBody(drawer);
      });
    }

    // Wire "Inspect Asset ->" buttons
    body.querySelectorAll('[data-da-nav]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [kind, eid, did] = btn.dataset.daNav.split(':');
        closeDrawer();
        if (kind === 'tower') {
          KWI.navigate('wangan', { selectedTowerId: eid, selectedWanganDistrict: did || 'toyosu' });
        } else {
          KWI.navigate('coastal', { selectedCoastalCity: eid, selectedCoastalDistrict: '' });
        }
      });
    });
  }

  function openDrawer(initialTab) {
    if (initialTab) activeDrawerTab = initialTab;
    closeDrawer();

    const gvCount = getGreatValueDeals().length;
    const smCount = getAllSavedMatches().length;

    const bg = document.createElement('div');
    bg.id = 'kwi-alerts-drawer-bg';
    bg.className = 'da-backdrop';
    bg.innerHTML =
      `<aside class="da-drawer" role="dialog" aria-modal="true" aria-label="Property Deal Alerts" data-testid="alerts-drawer">` +
        `<div class="da-head">` +
          `<div>` +
            `<div class="kwi-eyebrow">Private Office Deal Radar</div>` +
            `<h3 class="kwi-card-title" style="margin:0;">Property Alerts &amp; Value Notifications</h3>` +
          `</div>` +
          `<button type="button" class="kwi-btn kwi-btn-compact" data-da-close="1">✕</button>` +
        `</div>` +
        `<div class="da-tabs">` +
          `<button type="button" class="kwi-pill" data-da-tab="value">Great Value (${gvCount})</button>` +
          `<button type="button" class="kwi-pill" data-da-tab="saved">My Saved Alerts (${smCount})</button>` +
          `<button type="button" class="kwi-pill" data-da-tab="create" data-testid="da-tab-create">+ Create Alert</button>` +
        `</div>` +
        `<div class="da-body"></div>` +
      `</aside>`;
    document.body.appendChild(bg);
    document.body.style.overflow = 'hidden';

    bg.addEventListener('click', (e) => { if (e.target === bg || e.target.closest('[data-da-close]')) closeDrawer(); });
    bg.querySelectorAll('[data-da-tab]').forEach(t => {
      t.addEventListener('click', () => {
        activeDrawerTab = t.dataset.daTab;
        renderDrawerBody(bg);
      });
    });
    renderDrawerBody(bg);
  }

  async function syncFromLiveListings(showNewToast) {
    try {
      const res = await fetch('data/live_listings.json?t=' + Date.now(), { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      allScoredListings = scoreAllListings(data);
      updateBellBadge();
      maybeShowToast(Boolean(showNewToast));
    } catch (_) {}
  }

  function boot() {
    injectStyles();
    savedAlerts = loadSavedAlerts();
    injectBellButton();
    setTimeout(injectBellButton, 600);
    syncFromLiveListings(false);

    // Hook into pullRefresh so pulling to refresh also re-evaluates alerts & fires notification
    if (KWI.liveListings && KWI.liveListings.pullRefresh) {
      const origPull = KWI.liveListings.pullRefresh;
      KWI.liveListings.pullRefresh = async function () {
        await origPull();
        await syncFromLiveListings(true);
      };
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  KWI.dealAlerts = {
    open: openDrawer,
    refresh: () => syncFromLiveListings(true),
    getGreatValueDeals,
    getAllSavedMatches,
  };
})(window.KWI || (window.KWI = {}));
