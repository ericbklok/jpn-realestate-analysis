/* ==========================================================================
   Kanto Waterfront Intelligence — Live Open Listings & On-Demand Scraper UI
   Shows active for-sale listings inside:
     - Workspace 3 (Tokyo Bay & Yokohama Towers) -> per selected tower
     - Workspace 4 (Coastal Land & Build)        -> per selected coastal city
   Includes official portal breakout links + on-demand GitHub Actions refresh.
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
    'bayz-toyosu': 'BAYZ TOWER & GARDEN',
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
    'yokohama-kitanaka': 'ザ・タワー横浜北仲',
    'yokohama-front': 'THE YOKOHAMA FRONT TOWER',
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

  function esc(s) {
    return (KWI.fmt && KWI.fmt.esc) ? KWI.fmt.esc(s) : String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function injectStyles() {
    if (document.getElementById('kwi-live-listings-css')) return;
    const st = document.createElement('style');
    st.id = 'kwi-live-listings-css';
    st.textContent = `
      .ll-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(295px, 1fr)); gap: 0.75rem; margin-top: 0.75rem; }
      .ll-card { border: 1px solid var(--kwi-border); border-radius: 10px; padding: 0.85rem 0.95rem; background: var(--kwi-surface-2, var(--kwi-surface)); display: flex; flex-direction: column; gap: 0.45rem; transition: border-color 0.18s, transform 0.16s, box-shadow 0.18s; }
      .ll-card:hover { border-color: var(--lux-gold, #B08D57); transform: translateY(-1px); box-shadow: 0 8px 24px rgba(15, 35, 58, 0.08); }
      .ll-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 0.5rem; }
      .ll-price { font-size: 1.08rem; font-weight: 700; color: var(--kwi-ink); line-height: 1.15; }
      .ll-rate { font-size: 0.74rem; color: var(--kwi-ink-muted); margin-top: 2px; }
      .ll-title { font-size: 0.8rem; color: var(--kwi-ink); line-height: 1.38; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
      .ll-meta { display: flex; flex-wrap: wrap; gap: 0.35rem; font-size: 0.72rem; color: var(--kwi-ink-muted); }
      .ll-chip { padding: 0.12rem 0.45rem; border-radius: 999px; background: var(--kwi-surface); border: 1px solid var(--kwi-border); font-weight: 600; color: var(--kwi-ink); }
      .ll-actions { display: flex; justify-content: space-between; align-items: center; gap: 0.4rem; margin-top: auto; padding-top: 0.45rem; border-top: 1px dashed var(--kwi-border); }
      .ll-portals { display: flex; flex-wrap: wrap; align-items: center; gap: 0.45rem; padding: 0.65rem 0.85rem; border-radius: 9px; background: var(--kwi-surface-2, rgba(176,141,87,0.06)); border: 1px solid var(--kwi-border); margin-top: 0.65rem; }
      .ll-portals-lbl { font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: var(--kwi-ink-muted); margin-right: 0.25rem; }
      .ll-portal-link { display: inline-flex; align-items: center; gap: 0.25rem; font-size: 0.75rem; font-weight: 600; padding: 0.25rem 0.6rem; border-radius: 6px; border: 1px solid var(--kwi-border); background: var(--kwi-surface); color: var(--kwi-ink); text-decoration: none; transition: border-color 0.15s, color 0.15s; }
      .ll-portal-link:hover { border-color: var(--lux-gold, #B08D57); color: var(--lux-gold, #B08D57); }
      .ll-modal-bg { position: fixed; inset: 0; z-index: 99990; background: rgba(9, 17, 27, 0.72); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; padding: 1rem; }
      .ll-modal { width: 100%; max-width: 490px; background: var(--kwi-surface); color: var(--kwi-ink); border: 1px solid var(--kwi-border); border-radius: 12px; padding: 1.4rem 1.5rem; box-shadow: 0 24px 64px rgba(0, 0, 0, 0.35); }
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

  function fmtUpdated(iso) {
    if (!iso) return 'Not yet synced';
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
        ' · ' + d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } catch (_) {
      return iso;
    }
  }

  function openRefreshModal() {
    const existing = document.getElementById('kwi-refresh-modal');
    if (existing) existing.remove();

    const savedTok = (() => { try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (_) { return ''; } })();
    const ghActionsUrl = `https://github.com/${REPO_OWNER}/${REPO_NAME}/actions/workflows/${WORKFLOW_FILE}`;

    const bg = document.createElement('div');
    bg.id = 'kwi-refresh-modal';
    bg.className = 'll-modal-bg';
    bg.innerHTML =
      `<div class="ll-modal" role="dialog" aria-modal="true" aria-label="Refresh Live Listings">` +
        `<div class="flex items-start justify-between gap-3 mb-3">` +
          `<div><div class="kwi-eyebrow">Weekly + On-Demand Scraper</div><h3 class="kwi-card-title" style="margin:0;">Refresh Open Listings</h3></div>` +
          `<button type="button" class="kwi-btn kwi-btn-compact" data-ll-close="1">✕</button>` +
        `</div>` +
        `<p class="text-xs mb-3" style="color:var(--kwi-ink-muted);line-height:1.5;">Listings auto-refresh every <strong>Monday 06:00 JST</strong> via GitHub Actions. You can also trigger an immediate on-demand scrape below or load a local JSON snapshot.</p>` +
        `<div class="p-3 rounded-lg mb-3" style="background:var(--kwi-surface-2,rgba(176,141,87,0.06));border:1px solid var(--kwi-border);">` +
          `<div class="text-xs font-semibold mb-1.5">Option 1 — Trigger GitHub Actions Directly (1-Click)</div>` +
          `<input id="ll-gh-token" type="password" class="kwi-input w-full mb-2" placeholder="Optional GitHub PAT (actions:write, saved only in this browser)" value="${esc(savedTok)}" />` +
          `<div class="flex flex-wrap gap-2">` +
            `<button type="button" class="kwi-btn kwi-btn-primary kwi-btn-compact" id="ll-trigger-gh">Run On-Demand Scrape Now ↻</button>` +
            `<a class="kwi-btn kwi-btn-compact" href="${ghActionsUrl}" target="_blank" rel="noopener noreferrer">Open GitHub Actions ↗</a>` +
          `</div>` +
          `<div id="ll-gh-status" class="text-xs mt-2" style="color:var(--kwi-ink-muted);"></div>` +
        `</div>` +
        `<div class="p-3 rounded-lg" style="background:var(--kwi-surface-2,rgba(176,141,87,0.06));border:1px solid var(--kwi-border);">` +
          `<div class="text-xs font-semibold mb-1.5">Option 2 — Reload Latest Snapshot / Import Local JSON</div>` +
          `<div class="flex flex-wrap gap-2 items-center">` +
            `<button type="button" class="kwi-btn kwi-btn-compact" id="ll-reload-json">Reload Cached JSON</button>` +
            `<label class="kwi-btn kwi-btn-compact" style="cursor:pointer;">Load Local live_listings.json<input id="ll-file-input" type="file" accept=".json" style="display:none;" /></label>` +
          `</div>` +
        `</div>` +
      `</div>`;
    document.body.appendChild(bg);

    bg.addEventListener('click', (e) => { if (e.target === bg || e.target.closest('[data-ll-close]')) bg.remove(); });

    const statusEl = bg.querySelector('#ll-gh-status');
    bg.querySelector('#ll-trigger-gh').addEventListener('click', async () => {
      const tok = bg.querySelector('#ll-gh-token').value.trim();
      if (!tok) {
        statusEl.innerHTML = `No token entered — <a class="kwi-link" href="${ghActionsUrl}" target="_blank" rel="noopener noreferrer">click here to run manually on GitHub Actions ↗</a>, or paste a fine-grained PAT with <code>actions:write</code>.`;
        return;
      }
      try { localStorage.setItem(TOKEN_KEY, tok); } catch (_) {}
      statusEl.textContent = 'Dispatching GitHub Actions scrape workflow…';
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
          statusEl.innerHTML = `<span style="color:var(--kwi-alpha);font-weight:600;">✓ Scrape workflow started!</span> It takes ~45–60s to finish and deploy to GitHub Pages. <a class="kwi-link" href="${ghActionsUrl}" target="_blank" rel="noopener noreferrer">View live run ↗</a>`;
        } else {
          const j = await res.json().catch(() => ({}));
          statusEl.innerHTML = `<span style="color:var(--kwi-risk);">GitHub API returned ${res.status}: ${esc(j.message || 'Check token permissions (needs Actions: Write)')}</span>`;
        }
      } catch (err) {
        statusEl.innerHTML = `<span style="color:var(--kwi-risk);">Network error: ${esc(err.message)}</span>`;
      }
    });

    bg.querySelector('#ll-reload-json').addEventListener('click', async () => {
      statusEl.textContent = 'Reloading data/live_listings.json…';
      await loadListings(true);
      mountActiveTab();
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
      // Place cleanly right above the bottom infinite-scroll ledger card
      const ledgerCard = rootEl.querySelector('#wg-ledger-host') && rootEl.querySelector('#wg-ledger-host').closest('.kwi-card');
      const stack = rootEl.querySelector('.kwi-stack') || rootEl;
      if (ledgerCard && ledgerCard.parentNode === stack) {
        stack.insertBefore(host, ledgerCard);
      } else {
        stack.appendChild(host);
      }
    }

    const items = (listingsData && listingsData.towers && listingsData.towers[tower.id]) || [];
    const updatedStr = fmtUpdated(listingsData && listingsData.updatedAt);
    const portals = getTowerPortalLinks(tower);

    const cardsHtml = items.length
      ? `<div class="ll-grid">${items.map((it, idx) => {
          const badge = dealBadge(it.psqm, tower.p25, tower.p75);
          return (
            `<article class="ll-card">` +
              `<div class="ll-top">` +
                `<div>` +
                  `<div class="ll-price tabular-nums">${esc(F.money(it.priceMan))}</div>` +
                  `<div class="ll-rate tabular-nums">${esc(F.psqm(it.psqm))}</div>` +
                `</div>` +
                `<span class="kwi-badge ${badge.cls}">${esc(badge.label)}</span>` +
              `</div>` +
              `<div class="ll-title">${esc(it.title || it.building)}</div>` +
              `<div class="ll-meta">` +
                `<span class="ll-chip">${esc(it.layout)}</span>` +
                `<span class="ll-chip tabular-nums">${esc(it.areaSqm)} m²</span>` +
                (it.floor ? `<span class="ll-chip">${esc(it.floor)}</span>` : '') +
                (it.built ? `<span>${esc(it.built)}</span>` : '') +
              `</div>` +
              `<div class="ll-actions">` +
                `<button type="button" class="kwi-btn kwi-btn-compact" data-ll-eval="${idx}">Test in Evaluator</button>` +
                `<a class="kwi-btn kwi-btn-compact kwi-btn-primary" href="${esc(it.url)}" target="_blank" rel="noopener noreferrer">Official Listing ↗</a>` +
              `</div>` +
            `</article>`
          );
        }).join('')}</div>`
      : `<div class="p-4 mt-2 rounded-lg text-xs" style="background:var(--kwi-surface-2,rgba(176,141,87,0.06));border:1px solid var(--kwi-border);color:var(--kwi-ink-muted);">No active units matched on SUUMO in the latest weekly snapshot for <strong>${esc(tower.name)}</strong>. Use the official portal breakout links below to check real-time brokerage inventory or click <strong>Refresh Listings ↻</strong>.</div>`;

    host.innerHTML =
      `<div class="kwi-card-header">` +
        `<div>` +
          `<div class="kwi-eyebrow">Active Market Inventory · Auto-Scored vs MLIT P25–P75 IQR</div>` +
          `<h3 class="kwi-card-title">Current Open Listings — ${esc(tower.name)}</h3>` +
        `</div>` +
        `<div class="flex flex-wrap items-center gap-2">` +
          `<span class="kwi-badge kwi-badge-wangan tabular-nums">${items.length} active unit${items.length === 1 ? '' : 's'}</span>` +
          `<span class="text-xs" style="color:var(--kwi-ink-muted);">Updated ${esc(updatedStr)}</span>` +
          `<button type="button" class="kwi-btn kwi-btn-compact" data-ll-refresh="1">Refresh Listings ↻</button>` +
        `</div>` +
      `</div>` +
      `<div class="ll-portals">` +
        `<span class="ll-portals-lbl">Break out to official sites:</span>` +
        portals.map(p => `<a class="ll-portal-link" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.name)} ↗</a>`).join('') +
      `</div>` +
      cardsHtml;

    const refBtn = host.querySelector('[data-ll-refresh]');
    if (refBtn) refBtn.addEventListener('click', openRefreshModal);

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
      // Place cleanly right above the bottom infinite-scroll coastal ledger card
      const ledgerCard = rootEl.querySelector('#coastal-ledger-host') && rootEl.querySelector('#coastal-ledger-host').closest('.kwi-card');
      const stack = rootEl.querySelector('.kwi-stack') || rootEl;
      if (ledgerCard && ledgerCard.parentNode === stack) {
        stack.insertBefore(host, ledgerCard);
      } else {
        stack.appendChild(host);
      }
    }

    const items = (listingsData && listingsData.coastal && listingsData.coastal[city.code]) || [];
    const updatedStr = fmtUpdated(listingsData && listingsData.updatedAt);
    const portals = getCoastalPortalLinks(city);
    const p25T = (city.p25 || city.medTsubo * 0.78);
    const p75T = (city.p75 || city.medTsubo * 1.25);

    const cardsHtml = items.length
      ? `<div class="ll-grid">${items.map(it => {
          const badge = dealBadge(it.ptsubo, p25T, p75T);
          return (
            `<article class="ll-card">` +
              `<div class="ll-top">` +
                `<div>` +
                  `<div class="ll-price tabular-nums">${esc(F.money(it.priceMan))}</div>` +
                  `<div class="ll-rate tabular-nums">${esc(F.ptsubo(it.ptsubo))}</div>` +
                `</div>` +
                `<span class="kwi-badge ${badge.cls}">${esc(badge.label)}</span>` +
              `</div>` +
              `<div class="ll-title">${esc(it.title)}</div>` +
              `<div class="ll-meta">` +
                `<span class="ll-chip tabular-nums">${esc(it.areaSqm)} m² (${esc(it.areaTsubo)} tsubo)</span>` +
                (it.address ? `<span>${esc(it.address)}</span>` : '') +
                (it.zoning ? `<span>${esc(it.zoning)}</span>` : '') +
              `</div>` +
              `<div class="ll-actions">` +
                `<span class="text-xs" style="color:var(--kwi-ink-muted);">${esc(it.station || city.region + ' Coast')}</span>` +
                `<a class="kwi-btn kwi-btn-compact kwi-btn-primary" href="${esc(it.url)}" target="_blank" rel="noopener noreferrer">Official Listing ↗</a>` +
              `</div>` +
            `</article>`
          );
        }).join('')}</div>`
      : `<div class="p-4 mt-2 rounded-lg text-xs" style="background:var(--kwi-surface-2,rgba(176,141,87,0.06));border:1px solid var(--kwi-border);color:var(--kwi-ink-muted);">No active land lots matched in the latest weekly snapshot for <strong>${esc(city.name)}</strong>. Use the official portal links below to inspect live land inventory or click <strong>Refresh Listings ↻</strong>.</div>`;

    host.innerHTML =
      `<div class="kwi-card-header">` +
        `<div>` +
          `<div class="kwi-eyebrow">Active Coastal Land Inventory · Auto-Scored vs MLIT City Benchmark</div>` +
          `<h3 class="kwi-card-title">Current Open Land Listings — ${esc(city.name)} (${esc(city.region)})</h3>` +
        `</div>` +
        `<div class="flex flex-wrap items-center gap-2">` +
          `<span class="kwi-badge ${city.region === 'Shonan' ? 'kwi-badge-shonan' : 'kwi-badge-chiba'} tabular-nums">${items.length} active lot${items.length === 1 ? '' : 's'}</span>` +
          `<span class="text-xs" style="color:var(--kwi-ink-muted);">Updated ${esc(updatedStr)}</span>` +
          `<button type="button" class="kwi-btn kwi-btn-compact" data-ll-refresh="1">Refresh Listings ↻</button>` +
        `</div>` +
      `</div>` +
      `<div class="ll-portals">` +
        `<span class="ll-portals-lbl">Break out to official sites:</span>` +
        portals.map(p => `<a class="ll-portal-link" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.name)} ↗</a>`).join('') +
      `</div>` +
      cardsHtml;

    const refBtn = host.querySelector('[data-ll-refresh]');
    if (refBtn) refBtn.addEventListener('click', openRefreshModal);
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
    loadListings(false).then(() => mountActiveTab());

    // Re-mount whenever tab or selection changes
    if (KWI.subscribe) {
      KWI.subscribe(() => {
        setTimeout(mountActiveTab, 80);
      });
    }

    // Observe DOM mutations on wangan and coastal containers so dropdown switches re-render listings cleanly
    ['view-wangan', 'view-coastal'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      let timer = null;
      const obs = new MutationObserver(() => {
        clearTimeout(timer);
        timer = setTimeout(mountActiveTab, 100);
      });
      obs.observe(el, { childList: true });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  KWI.liveListings = { reload: () => loadListings(true).then(mountActiveTab), openRefreshModal };
})(window.KWI || (window.KWI = {}));
