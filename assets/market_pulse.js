/* ==========================================================================
   Kanto Waterfront Intelligence — Live Market Pulse, Specific High-Rise
   Price Trend Analyzer & Softening Leaderboard
   Mounted inside 10Y Macro Trends (#view-trends) alongside MLIT macro charts.
   ========================================================================== */
(function (KWI) {
  'use strict';

  const QUICK_TOWERS = [
    'city-towers-twin',
    'city-towers-symbol',
    'branz-toyosu',
    'park-tower-kachidoki',
    'the-tokyo-towers',
    'harumi-flag',
    'yokohama-kitanaka',
    'mm-brillia-grande',
  ];

  const REGION_LABELS = {
    'tokyo-bay': 'Tokyo Bay Towers',
    'yokohama': 'Yokohama Towers',
    'shonan': 'Shonan Coastal Land',
    'chiba': 'Chiba / Boso Land',
    'houses': 'Waterfront & Designer Houses',
  };

  const ui = {
    selectedTowerId: 'city-towers-twin',
    lbTab: 'towers',      // towers | coastal | houses
    lbSort: 'cutRate',    // cutRate | avgCut | spread | absorption | active
    pulseRegion: 'all',   // all | tokyo-bay | yokohama | shonan | chiba | houses
  };

  let cachedHist = null;
  let histPromise = null;

  function esc(s) {
    return (KWI.fmt && KWI.fmt.esc)
      ? KWI.fmt.esc(s)
      : String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function fmtShortDate(ymd) {
    if (!ymd || ymd.length < 10) return ymd || '';
    const d = new Date(ymd + 'T00:00:00Z');
    return isNaN(d) ? ymd : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  }

  function fmtPsqm(v) {
    if (!v || !isFinite(v)) return '—';
    return (KWI.fmt && KWI.fmt.psqm) ? KWI.fmt.psqm(v) : `¥${v.toFixed(1)}万/m²`;
  }

  function fmtMoney(man) {
    if (!man || !isFinite(man)) return '—';
    return (KWI.fmt && KWI.fmt.money) ? KWI.fmt.money(man) : `¥${(man / 100).toFixed(1)}M`;
  }

  function loadHistory() {
    if (KWI.priceHistory && KWI.priceHistory.getData && KWI.priceHistory.getData()) {
      cachedHist = KWI.priceHistory.getData();
      return Promise.resolve(cachedHist);
    }
    if (cachedHist) return Promise.resolve(cachedHist);
    if (!histPromise) {
      histPromise = fetch('data/price_history.json?t=' + Date.now(), { cache: 'no-store' })
        .then(r => (r.ok ? r.json() : null))
        .then(d => { cachedHist = d; return d; })
        .catch(() => null);
    }
    return histPromise;
  }

  function injectStyles() {
    if (document.getElementById('kwi-market-pulse-css')) return;
    const st = document.createElement('style');
    st.id = 'kwi-market-pulse-css';
    st.textContent = `
      .mp-section { display: flex; flex-direction: column; gap: 1rem; margin-bottom: 1.25rem; }
      .mp-hero {
        background: linear-gradient(135deg, #0D1726 0%, #15253B 58%, #1C2F48 100%);
        color: #F8F6F0;
        border-radius: 14px;
        padding: 1.4rem 1.55rem;
        border: 1px solid rgba(197, 160, 89, 0.3);
        box-shadow: 0 14px 36px rgba(10, 18, 30, 0.14);
      }
      .mp-kpi-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 0.75rem;
        margin-top: 1rem;
      }
      @media (max-width: 820px) { .mp-kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
      .mp-kpi {
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 10px;
        padding: 0.72rem 0.85rem;
      }
      .mp-kpi-lbl { font-size: 0.67rem; text-transform: uppercase; letter-spacing: 0.09em; color: rgba(248,246,240,0.66); }
      .mp-kpi-val { font-size: 1.28rem; font-weight: 800; color: #FFFFFF; margin-top: 0.15rem; font-variant-numeric: tabular-nums; }
      .mp-kpi-sub { font-size: 0.71rem; color: #D4B475; margin-top: 0.12rem; }
      .mp-arb-banner {
        margin-top: 0.9rem;
        padding: 0.65rem 0.85rem;
        border-radius: 10px;
        background: rgba(197, 160, 89, 0.14);
        border: 1px solid rgba(197, 160, 89, 0.35);
        font-size: 0.78rem;
        line-height: 1.45;
        color: #FAF6EE;
      }
      .mp-hero .kwi-pill {
        background: rgba(255, 255, 255, 0.1);
        color: #F8F6F0;
        border-color: rgba(255, 255, 255, 0.24);
      }
      .mp-hero .kwi-pill:hover { background: rgba(255, 255, 255, 0.2); color: #FFFFFF; }
      .mp-hero .kwi-pill.is-active { background: #C5A059; color: #0B1220; border-color: #C5A059; font-weight: 700; }
      .mp-chart-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 0.9rem;
      }
      @media (max-width: 860px) { .mp-chart-grid { grid-template-columns: 1fr; } }
      .mp-chart-box {
        background: var(--kwi-surface);
        border: 1px solid var(--kwi-border);
        border-radius: 12px;
        padding: 0.95rem 1.05rem;
      }
      .mp-svg { width: 100%; height: auto; max-height: 205px; display: block; overflow: visible; }
      .mp-tower-kpis {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 0.65rem;
        margin: 0.85rem 0;
      }
      @media (max-width: 780px) { .mp-tower-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
      .mp-tkpi {
        background: var(--kwi-surface-subtle, rgba(176, 141, 87, 0.05));
        border: 1px solid var(--kwi-border);
        border-radius: 10px;
        padding: 0.65rem 0.78rem;
      }
      .mp-tkpi-l { font-size: 0.67rem; text-transform: uppercase; letter-spacing: 0.07em; color: var(--kwi-ink-muted); font-weight: 700; }
      .mp-tkpi-v { font-size: 1.1rem; font-weight: 800; color: var(--kwi-ink); margin-top: 0.12rem; font-variant-numeric: tabular-nums; }
      .mp-tkpi-s { font-size: 0.7rem; color: var(--kwi-ink-muted); margin-top: 0.1rem; }
      .mp-table-wrap { overflow-x: auto; margin-top: 0.6rem; }
      .mp-table { width: 100%; border-collapse: collapse; font-size: 0.78rem; }
      .mp-table th {
        text-align: left; padding: 0.5rem 0.6rem; font-size: 0.69rem; text-transform: uppercase;
        letter-spacing: 0.06em; color: var(--kwi-ink-muted); border-bottom: 1px solid var(--kwi-border);
        white-space: nowrap;
      }
      .mp-table td { padding: 0.52rem 0.6rem; border-bottom: 1px solid var(--kwi-border); vertical-align: middle; }
      .mp-table tbody tr { cursor: pointer; transition: background 0.14s; }
      .mp-table tbody tr:hover { background: var(--kwi-surface-subtle, rgba(176, 141, 87, 0.08)); }
      .mp-pill-good { color: #15803D; font-weight: 700; }
      .mp-pill-warn { color: #B45309; font-weight: 700; }
      .mp-pill-risk { color: #B91C1C; font-weight: 700; }
      [data-theme="dark"] .mp-pill-good { color: #4ADE80; }
      [data-theme="dark"] .mp-pill-warn { color: #FCD34D; }
      [data-theme="dark"] .mp-pill-risk { color: #FCA5A5; }
      .mp-drop-row {
        display: flex; align-items: center; justify-content: space-between; gap: 0.6rem; flex-wrap: wrap;
        padding: 0.52rem 0.7rem; border-radius: 9px; border: 1px solid var(--kwi-border);
        background: var(--kwi-surface-subtle, rgba(176,141,87,0.04)); font-size: 0.76rem;
      }
    `;
    document.head.appendChild(st);
  }

  function buildLineSvg(points, opts) {
    // points: [{ label, y, y2?, note? }]
    if (!points.length) return '<div class="text-xs p-4 text-center" style="color:var(--kwi-ink-muted);">Collecting daily snapshots…</div>';
    const W = 520, H = 185, padL = 48, padR = 20, padT = 18, padB = 28;
    const vals = points.map(p => p.y).concat(opts.refVal ? [opts.refVal] : []).filter(v => isFinite(v));
    let minV = Math.min(...vals);
    let maxV = Math.max(...vals);
    if (maxV === minV) { maxV += 1; minV = Math.max(0, minV - 1); }
    const span = maxV - minV;
    minV = Math.max(0, minV - span * 0.12);
    maxV = maxV + span * 0.12;

    const xOf = (i) => points.length === 1 ? (padL + (W - padL - padR) / 2) : padL + (i / (points.length - 1)) * (W - padL - padR);
    const yOf = (v) => H - padB - ((v - minV) / Math.max(1e-6, maxV - minV)) * (H - padT - padB);

    const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(i).toFixed(1)},${yOf(p.y).toFixed(1)}`).join(' ');
    const areaD = points.length > 1
      ? `${pathD} L${xOf(points.length - 1).toFixed(1)},${(H - padB).toFixed(1)} L${xOf(0).toFixed(1)},${(H - padB).toFixed(1)} Z`
      : '';

    const yTicks = [minV, (minV + maxV) / 2, maxV];
    const fmtY = opts.fmtY || (v => v.toFixed(1));
    const stroke = opts.color || '#C5A059';
    const gradId = 'mpGrad_' + Math.random().toString(36).slice(2, 8);

    const refLine = (opts.refVal && isFinite(opts.refVal))
      ? `<line x1="${padL}" x2="${W - padR}" y1="${yOf(opts.refVal).toFixed(1)}" y2="${yOf(opts.refVal).toFixed(1)}" stroke="#15803D" stroke-width="1.6" stroke-dasharray="5,4" />` +
        `<text x="${padL + 6}" y="${Math.max(13, yOf(opts.refVal) - 5).toFixed(1)}" text-anchor="start" fill="#15803D" font-size="10.5" font-weight="700">${esc(opts.refLabel || '')}</text>`
      : '';

    return `
      <svg class="mp-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(opts.aria || 'Trend chart')}">
        <defs>
          <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${stroke}" stop-opacity="0.28" />
            <stop offset="100%" stop-color="${stroke}" stop-opacity="0.02" />
          </linearGradient>
        </defs>
        ${yTicks.map(t => `
          <line x1="${padL}" x2="${W - padR}" y1="${yOf(t).toFixed(1)}" y2="${yOf(t).toFixed(1)}" stroke="currentColor" stroke-opacity="0.1" />
          <text x="${padL - 6}" y="${(yOf(t) + 3.5).toFixed(1)}" text-anchor="end" fill="currentColor" fill-opacity="0.58" font-size="10">${esc(fmtY(t))}</text>
        `).join('')}
        ${areaD ? `<path d="${areaD}" fill="url(#${gradId})" />` : ''}
        <path d="${pathD}" fill="none" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" />
        ${refLine}
        ${points.map((p, i) => `
          <circle cx="${xOf(i).toFixed(1)}" cy="${yOf(p.y).toFixed(1)}" r="4.2" fill="${stroke}" stroke="#FFFFFF" stroke-width="1.5">
            <title>${esc(p.label)}: ${esc(fmtY(p.y))}${p.note ? ' · ' + esc(p.note) : ''}</title>
          </circle>
          ${(points.length <= 12 || i === 0 || i === points.length - 1 || i % Math.ceil(points.length / 6) === 0)
            ? `<text x="${xOf(i).toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="currentColor" fill-opacity="0.62" font-size="10">${esc(p.label)}</text>`
            : ''}
        `).join('')}
      </svg>
    `;
  }

  function buildDualBarSvg(points) {
    // Daily New vs Removed bars for absorption pulse
    if (!points.length) return '';
    const W = 520, H = 185, padL = 42, padR = 16, padT = 18, padB = 28;
    const maxV = Math.max(10, ...points.map(p => Math.max(p.newCnt, p.remCnt)));
    const yOf = (v) => H - padB - (v / maxV) * (H - padT - padB);
    const slotW = (W - padL - padR) / Math.max(1, points.length);
    const barW = Math.min(22, Math.max(6, slotW * 0.32));

    return `
      <svg class="mp-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Daily New vs Delisted Listings">
        ${[0, Math.round(maxV / 2), maxV].map(t => `
          <line x1="${padL}" x2="${W - padR}" y1="${yOf(t).toFixed(1)}" y2="${yOf(t).toFixed(1)}" stroke="currentColor" stroke-opacity="0.1" />
          <text x="${padL - 6}" y="${(yOf(t) + 3.5).toFixed(1)}" text-anchor="end" fill="currentColor" fill-opacity="0.58" font-size="10">${t}</text>
        `).join('')}
        ${points.map((p, i) => {
          const cx = padL + slotW * (i + 0.5);
          const hNew = (H - padB) - yOf(p.newCnt);
          const hRem = (H - padB) - yOf(p.remCnt);
          return `
            <rect x="${(cx - barW - 2).toFixed(1)}" y="${yOf(p.newCnt).toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(1, hNew).toFixed(1)}" rx="3" fill="#2563EB" fill-opacity="0.82"><title>${esc(p.label)}: ${p.newCnt} New Listings</title></rect>
            <rect x="${(cx + 2).toFixed(1)}" y="${yOf(p.remCnt).toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(1, hRem).toFixed(1)}" rx="3" fill="#15803D" fill-opacity="0.82"><title>${esc(p.label)}: ${p.remCnt} Delisted / Absorbed</title></rect>
            <text x="${cx.toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="currentColor" fill-opacity="0.62" font-size="10">${esc(p.label)}</text>
          `;
        }).join('')}
      </svg>
    `;
  }

  function computeArbitrageSignal(hist) {
    const latest = (hist.dailySeries || []).slice(-1)[0];
    if (!latest || !latest.byRegion) return 'Daily snapshots are accumulating regional divergence signals.';
    const r = latest.byRegion;
    const ranked = Object.keys(r)
      .map(k => ({ key: k, label: REGION_LABELS[k] || k, cutRate: r[k].cutRate || 0, avgCut: r[k].avgCut || 0, active: r[k].active || 0 }))
      .filter(x => x.active >= 10)
      .sort((a, b) => b.cutRate - a.cutRate);
    if (ranked.length < 2) return 'Daily snapshots are accumulating regional divergence signals.';
    const softest = ranked[0];
    const tightest = ranked[ranked.length - 1];
    return `<strong>Arbitrage &amp; Leverage Signal:</strong> <strong>${esc(softest.label)}</strong> currently shows the highest buyer leverage (<strong>${softest.cutRate}%</strong> of active listings cutting price, avg <strong>-${softest.avgCut}%</strong>), while <strong>${esc(tightest.label)}</strong> remains tightest (<strong>${tightest.cutRate}%</strong> cut rate).`;
  }

  function renderTowerDeepDive(hist) {
    const towers = (KWI.data && KWI.data.tier1 && KWI.data.tier1.towers) || [];
    const tower = towers.find(t => t.id === ui.selectedTowerId) || towers[0];
    if (!tower) return '';

    const tt = (hist.towerTrends && hist.towerTrends[tower.id]) || {
      active: 0, drops: 0, repeatCuts: 0, cutRate: 0, avgCut: 0, medAskPsqm: 0, medAskPrice: 0, medDom: 0, new7d: 0, rem7d: 0, absorptionPct: 0, history: [],
    };

    const curve = tower.curve || {};
    const years = Object.keys(curve).sort();
    const mlitPts = years.map(y => ({ label: y.slice(2), y: Number(curve[y]), note: `MLIT ${y}` }));
    const mlitLatest = Number(tower.pLatest || tower.medRecent || (years.length ? curve[years[years.length - 1]] : 0));
    const askPsqm = tt.medAskPsqm || 0;
    const spreadPct = (mlitLatest > 0 && askPsqm > 0) ? Math.round(((askPsqm - mlitLatest) / mlitLatest) * 1000) / 10 : null;
    const spreadCls = spreadPct === null ? '' : (spreadPct <= 0 ? 'mp-pill-good' : (spreadPct <= 10 ? 'mp-pill-warn' : 'mp-pill-risk'));

    const dailyPts = (tt.history || []).map(p => ({
      label: fmtShortDate(p[0]),
      y: Number(p[2] || 0),
      note: `${p[1]} active, ${p[3]} drops`,
    })).filter(p => p.y > 0);

    const towerDrops = (hist.drops || []).filter(d => d.k === 'tower' && d.e === tower.id);

    const marketStance = tt.cutRate >= 10
      ? 'Buyer Leverage Rising (High Cut Rate)'
      : (tt.absorptionPct >= 12 && tt.cutRate < 6 ? 'Tight Seller’s Market (Fast Absorption)' : 'Balanced Negotiating Window');

    return `
      <section class="kwi-card" data-testid="specific-tower-trends">
        <div class="kwi-card-header">
          <div>
            <div class="kwi-eyebrow">Specific High-Rise Deep-Dive · 10Y MLIT Closed vs. Live Daily Asking</div>
            <h3 class="kwi-card-title">${esc(tower.name)} — Price &amp; Liquidity Trend Analyzer</h3>
          </div>
          <div class="flex items-center gap-2 flex-wrap">
            <select id="mp-tower-select" class="kwi-select" data-testid="mp-tower-select" aria-label="Select specific high-rise tower">
              ${towers.map(t => `<option value="${esc(t.id)}"${t.id === tower.id ? ' selected' : ''}>${esc(t.name)} (${esc(t.area)})</option>`).join('')}
            </select>
            <button type="button" class="kwi-btn kwi-btn-compact kwi-btn-primary" id="mp-jump-dossier" data-testid="mp-jump-dossier">Full Tower Dossier →</button>
          </div>
        </div>

        <div class="flex flex-wrap gap-1.5 mt-2" role="group" aria-label="Quick flagship towers">
          ${QUICK_TOWERS.map(tid => {
            const t = towers.find(x => x.id === tid);
            if (!t) return '';
            return `<button type="button" class="kwi-pill${t.id === tower.id ? ' is-active' : ''}" data-mp-qt="${esc(t.id)}">${esc(t.name)}</button>`;
          }).join('')}
        </div>

        <div class="mp-tower-kpis">
          <div class="mp-tkpi">
            <div class="mp-tkpi-l">Live Ask vs. MLIT Closed</div>
            <div class="mp-tkpi-v ${spreadCls}">${askPsqm ? fmtPsqm(askPsqm) : '—'}</div>
            <div class="mp-tkpi-s">${spreadPct !== null ? `${spreadPct >= 0 ? '+' : ''}${spreadPct}% vs MLIT ${fmtPsqm(mlitLatest)}` : `MLIT: ${fmtPsqm(mlitLatest)}`}</div>
          </div>
          <div class="mp-tkpi">
            <div class="mp-tkpi-l">Price-Cut Velocity</div>
            <div class="mp-tkpi-v">${tt.cutRate}% <span style="font-size:0.78rem;font-weight:600;opacity:0.75;">(${tt.drops}/${tt.active})</span></div>
            <div class="mp-tkpi-s">${tt.drops ? `Avg cut -${tt.avgCut}% · ${tt.repeatCuts} repeat cuts` : 'No active cuts tracked yet'}</div>
          </div>
          <div class="mp-tkpi">
            <div class="mp-tkpi-l">Supply &amp; Absorption (7d)</div>
            <div class="mp-tkpi-v">${tt.active} active · ${tt.absorptionPct}%</div>
            <div class="mp-tkpi-s">+${tt.new7d} listed · ${tt.rem7d} delisted · Med ${tt.medDom}d</div>
          </div>
          <div class="mp-tkpi">
            <div class="mp-tkpi-l">10Y Appreciation &amp; Regime</div>
            <div class="mp-tkpi-v">+${tower.gain10y || 0}% <span style="font-size:0.75rem;font-weight:600;">(YoY ${tower.yoy >= 0 ? '+' : ''}${tower.yoy || 0}%)</span></div>
            <div class="mp-tkpi-s">${esc(marketStance)}</div>
          </div>
        </div>

        <div class="mp-chart-grid">
          <div class="mp-chart-box">
            <div class="flex items-center justify-between gap-2 mb-1">
              <strong class="text-xs">10-Year MLIT Closed-Sale Curve (¥万/m²) + Live Ask Overlay</strong>
              <span class="text-xs" style="color:var(--kwi-ink-muted);">${tower.floors || '—'}F · ${(tower.units || 0).toLocaleString()} units</span>
            </div>
            ${buildLineSvg(mlitPts, {
              color: '#B48A3E',
              fmtY: v => `¥${Math.round(v)}万`,
              refVal: askPsqm > 0 ? askPsqm : null,
              refLabel: askPsqm > 0 ? `Live Ask: ¥${askPsqm.toFixed(1)}万/m²` : '',
              aria: `${tower.name} 10-year MLIT price trajectory`,
            })}
          </div>
          <div class="mp-chart-box">
            <div class="flex items-center justify-between gap-2 mb-1">
              <strong class="text-xs">Daily Live Asking Median Trend (SUUMO Scrapes)</strong>
              <span class="text-xs" style="color:var(--kwi-ink-muted);">${dailyPts.length} day${dailyPts.length === 1 ? '' : 's'} tracked</span>
            </div>
            ${buildLineSvg(dailyPts, {
              color: '#2563EB',
              fmtY: v => `¥${v.toFixed(1)}万`,
              refVal: mlitLatest > 0 ? mlitLatest : null,
              refLabel: mlitLatest > 0 ? `MLIT 2026: ¥${mlitLatest.toFixed(1)}万/m²` : '',
              aria: `${tower.name} daily asking median`,
            })}
          </div>
        </div>

        ${towerDrops.length ? `
          <div class="mt-3">
            <div class="kwi-eyebrow mb-1.5">Active Price Cuts in ${esc(tower.name)} (${towerDrops.length})</div>
            <div class="flex flex-col gap-1.5">
              ${towerDrops.slice(0, 6).map(d => `
                <div class="mp-drop-row">
                  <div>
                    <strong>${esc(d.l || '—')} · ${d.a} m²${d.fl ? ` · Floor ${esc(d.fl)}${d.tf ? '/' + d.tf + 'F' : ''}` : ''}</strong>
                    <span class="ml-2" style="color:var(--kwi-ink-muted);">${KWI.priceHistory ? esc(KWI.priceHistory.formatTimeline(d.h)) : ''}</span>
                  </div>
                  <div class="flex items-center gap-2 tabular-nums">
                    <span style="text-decoration:line-through;color:var(--kwi-ink-muted);">${fmtMoney(d.p0)}</span>
                    <strong>${fmtMoney(d.pc)}</strong>
                    <span class="mp-pill-good">📉 ${d.pct}%</span>
                    <a href="${esc(d.url)}" target="_blank" rel="noopener noreferrer" class="kwi-btn kwi-btn-compact">SUUMO ↗</a>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : `<div class="text-xs mt-2" style="color:var(--kwi-ink-muted);">No active units in <strong>${esc(tower.name)}</strong> have cut price since ${fmtShortDate((hist.dates || [])[0])}. Daily 06:00 JST tracking will flag cuts automatically.</div>`}
      </section>
    `;
  }

  function renderLeaderboard(hist) {
    const towers = (KWI.data && KWI.data.tier1 && KWI.data.tier1.towers) || [];
    const cities = (KWI.data && KWI.data.tier1 && KWI.data.tier1.coastalCities) || [];

    let rows = [];
    if (ui.lbTab === 'towers') {
      const tt = hist.towerTrends || {};
      rows = towers.map(t => {
        const s = tt[t.id] || { active: 0, drops: 0, cutRate: 0, avgCut: 0, medAskPsqm: 0, absorptionPct: 0, medDom: 0 };
        const mlit = Number(t.pLatest || t.medRecent || 0);
        const spread = (mlit > 0 && s.medAskPsqm > 0) ? Math.round(((s.medAskPsqm - mlit) / mlit) * 1000) / 10 : null;
        return {
          id: t.id, kind: 'tower', name: t.name, sub: t.area,
          active: s.active, drops: s.drops, cutRate: s.cutRate, avgCut: s.avgCut,
          spread, absorption: s.absorptionPct, askStr: s.medAskPsqm ? fmtPsqm(s.medAskPsqm) : '—',
        };
      });
    } else if (ui.lbTab === 'coastal') {
      const ct = hist.coastalTrends || {};
      rows = cities.map(c => {
        const s = ct[c.code] || { active: 0, drops: 0, cutRate: 0, avgCut: 0, medAskTsubo: 0, absorptionPct: 0 };
        const mlit = Number(c.medTsubo || 0);
        const spread = (mlit > 0 && s.medAskTsubo > 0) ? Math.round(((s.medAskTsubo - mlit) / mlit) * 1000) / 10 : null;
        return {
          id: c.code, kind: 'coastal', name: c.name, sub: c.region,
          active: s.active, drops: s.drops, cutRate: s.cutRate, avgCut: s.avgCut,
          spread, absorption: s.absorptionPct, askStr: s.medAskTsubo ? `¥${s.medAskTsubo.toFixed(1)}万/t` : '—',
        };
      });
    } else {
      const ht = hist.houseTrends || {};
      const mapName = { shonan: 'Shonan Coast', yokohama: 'Yokohama Bay & Bluff', 'tokyo-bay': 'Tokyo Bay Designer', chiba: 'Chiba / Boso Coast' };
      rows = Object.keys(ht).map(rk => {
        const s = ht[rk];
        return {
          id: rk, kind: 'house', name: mapName[rk] || rk, sub: 'Detached Houses',
          active: s.active, drops: s.drops, cutRate: s.cutRate, avgCut: s.avgCut,
          spread: null, absorption: s.absorptionPct, askStr: s.medAskPrice ? fmtMoney(s.medAskPrice) : '—',
        };
      });
    }

    rows.sort((a, b) => {
      if (ui.lbSort === 'avgCut') return b.avgCut - a.avgCut || b.drops - a.drops;
      if (ui.lbSort === 'spread') return (a.spread ?? 999) - (b.spread ?? 999);
      if (ui.lbSort === 'absorption') return b.absorption - a.absorption;
      if (ui.lbSort === 'active') return b.active - a.active;
      return b.cutRate - a.cutRate || b.drops - a.drops;
    });

    return `
      <section class="kwi-card" data-testid="softening-leaderboard">
        <div class="kwi-card-header">
          <div>
            <div class="kwi-eyebrow">Softening &amp; Buyer-Leverage Leaderboard</div>
            <h3 class="kwi-card-title">Where Buyers Have Negotiation Leverage Now</h3>
          </div>
          <div class="flex flex-wrap items-center gap-1.5">
            <button type="button" class="kwi-pill${ui.lbTab === 'towers' ? ' is-active' : ''}" data-mp-lbtab="towers">33 High-Rise Towers</button>
            <button type="button" class="kwi-pill${ui.lbTab === 'coastal' ? ' is-active' : ''}" data-mp-lbtab="coastal">11 Coastal Cities</button>
            <button type="button" class="kwi-pill${ui.lbTab === 'houses' ? ' is-active' : ''}" data-mp-lbtab="houses">Waterfront / Designer Houses</button>
            <select id="mp-lb-sort" class="kwi-select" aria-label="Sort leaderboard">
              <option value="cutRate"${ui.lbSort === 'cutRate' ? ' selected' : ''}>Sort: Highest Cut Rate %</option>
              <option value="avgCut"${ui.lbSort === 'avgCut' ? ' selected' : ''}>Sort: Deepest Avg Cut %</option>
              <option value="spread"${ui.lbSort === 'spread' ? ' selected' : ''}>Sort: Lowest Ask vs. MLIT Spread</option>
              <option value="absorption"${ui.lbSort === 'absorption' ? ' selected' : ''}>Sort: Fastest 7d Absorption</option>
              <option value="active"${ui.lbSort === 'active' ? ' selected' : ''}>Sort: Most Active Inventory</option>
            </select>
          </div>
        </div>
        <div class="mp-table-wrap">
          <table class="mp-table tabular-nums">
            <thead>
              <tr>
                <th>Asset / Market</th>
                <th>Active</th>
                <th>Price Cuts</th>
                <th>Cut Rate</th>
                <th>Avg Cut</th>
                <th>Live Ask</th>
                <th>Ask vs. MLIT</th>
                <th>7d Absorption</th>
              </tr>
            </thead>
            <tbody>
              ${rows.slice(0, 20).map(r => {
                const cutCls = r.cutRate >= 10 ? 'mp-pill-good' : (r.cutRate >= 4 ? 'mp-pill-warn' : '');
                const spCls = r.spread === null ? '' : (r.spread <= 0 ? 'mp-pill-good' : (r.spread <= 10 ? 'mp-pill-warn' : 'mp-pill-risk'));
                return `
                  <tr data-mp-row="${r.kind}:${esc(r.id)}" title="Click to analyze ${esc(r.name)}">
                    <td><strong>${esc(r.name)}</strong> <span style="font-size:0.7rem;color:var(--kwi-ink-muted);">${esc(r.sub)}</span></td>
                    <td>${r.active}</td>
                    <td>${r.drops}</td>
                    <td class="${cutCls}">${r.cutRate}%</td>
                    <td>${r.avgCut ? `-${r.avgCut}%` : '—'}</td>
                    <td>${esc(r.askStr)}</td>
                    <td class="${spCls}">${r.spread !== null ? `${r.spread >= 0 ? '+' : ''}${r.spread}%` : '—'}</td>
                    <td>${r.absorption}%</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
        <div class="text-xs mt-2" style="color:var(--kwi-ink-muted);">Click any tower row to load it into the <strong>Specific High-Rise Trend Analyzer</strong> above, or click a coastal city / house region to inspect listings.</div>
      </section>
    `;
  }

  function renderIntoTrends(root) {
    if (!root || !KWI.state || KWI.state.tab !== 'trends') return;
    injectStyles();

    let host = root.querySelector('#kwi-market-pulse-host');
    if (!host) {
      host = document.createElement('div');
      host.id = 'kwi-market-pulse-host';
      host.className = 'mp-section';
      host.setAttribute('data-testid', 'market-pulse-section');
      const firstChild = root.firstElementChild;
      if (firstChild) root.insertBefore(host, firstChild);
      else root.appendChild(host);
    }

    if (!cachedHist) {
      host.innerHTML = `<div class="mp-hero"><div class="kwi-eyebrow" style="color:#D4B475;">Live Leading Indicators</div><h3 class="kwi-card-title" style="color:#FFF;margin:0.2rem 0 0;">Loading Daily Price-Drop Velocity &amp; Specific Tower Trends…</h3></div>`;
      loadHistory().then(() => { if (KWI.state.tab === 'trends') renderIntoTrends(root); });
      return;
    }

    const sig = [
      cachedHist.updatedAt,
      ui.selectedTowerId,
      ui.lbTab,
      ui.lbSort,
      ui.pulseRegion,
      KWI.state.currency,
      KWI.state.fxRate,
    ].join('|');
    if (host.dataset.renderSig === sig && host.childElementCount > 0) return;
    host.dataset.renderSig = sig;

    const st = cachedHist.stats || {};
    const series = cachedHist.dailySeries || [];
    const cutSeriesPts = series.map(p => {
      const src = ui.pulseRegion === 'all' ? p : ((p.byRegion && p.byRegion[ui.pulseRegion]) || { cutRate: 0, drops: 0, avgCut: 0 });
      return {
        label: fmtShortDate(p.date),
        y: Number(src.cutRate || 0),
        note: `${src.drops || 0} cuts (avg -${src.avgCut || 0}%)`,
      };
    });
    const absSeriesPts = series.map(p => {
      const src = ui.pulseRegion === 'all' ? p : ((p.byRegion && p.byRegion[ui.pulseRegion]) || { new: 0, rem: 0 });
      return { label: fmtShortDate(p.date), newCnt: Number(src.new || 0), remCnt: Number(src.rem || 0) };
    });

    const totalNew = absSeriesPts.reduce((a, b) => a + b.newCnt, 0);
    const totalRem = absSeriesPts.reduce((a, b) => a + b.remCnt, 0);

    host.innerHTML = `
      <section class="mp-hero" data-testid="live-market-pulse-hero">
        <div class="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <div class="kwi-eyebrow" style="color:#D4B475;">Real-Time Leading Indicator · Daily 06:00 JST Scrapes (Before MLIT 3–6M Lag)</div>
            <h2 style="font-family:var(--font-serif,Georgia,serif);font-size:clamp(1.4rem,2.4vw,1.9rem);font-weight:600;margin:0.2rem 0 0;color:#FFF;">Live Market Pulse &amp; Price-Drop Trends</h2>
          </div>
          <div class="flex flex-wrap gap-1.5">
            ${[['all', 'All Kanto'], ['tokyo-bay', 'Tokyo Bay'], ['yokohama', 'Yokohama'], ['shonan', 'Shonan'], ['chiba', 'Chiba'], ['houses', 'Houses']].map(r => `
              <button type="button" class="kwi-pill${ui.pulseRegion === r[0] ? ' is-active' : ''}" data-mp-reg="${r[0]}" style="border-color:rgba(255,255,255,0.22);">${r[1]}</button>
            `).join('')}
          </div>
        </div>
        <div class="mp-kpi-grid">
          <div class="mp-kpi">
            <div class="mp-kpi-lbl">Active Tracked Inventory</div>
            <div class="mp-kpi-val">${(st.activeCount || 0).toLocaleString()}</div>
            <div class="mp-kpi-sub">${cachedHist.daysTracked || 1} days tracked (${(cachedHist.dates || [])[0] ? fmtShortDate(cachedHist.dates[0]) : ''}–${fmtShortDate(cachedHist.latestDate)})</div>
          </div>
          <div class="mp-kpi">
            <div class="mp-kpi-lbl">Price-Cut Velocity</div>
            <div class="mp-kpi-val" style="color:#4ADE80;">${st.cutRatePct || 0}% <span style="font-size:0.82rem;font-weight:600;">(${st.priceDrops || 0} cuts)</span></div>
            <div class="mp-kpi-sub">Avg cut depth: -${st.avgCutPct || 0}%</div>
          </div>
          <div class="mp-kpi">
            <div class="mp-kpi-lbl">Motivated / Deep Cuts</div>
            <div class="mp-kpi-val" style="color:#FCD34D;">${st.repeatCutters || 0}</div>
            <div class="mp-kpi-sub">Repeat cutters (2+) or ≥8% cut</div>
          </div>
          <div class="mp-kpi">
            <div class="mp-kpi-lbl">Net Flow (${cachedHist.daysTracked || 1}d)</div>
            <div class="mp-kpi-val">+${totalNew} / -${totalRem}</div>
            <div class="mp-kpi-sub">New listed vs. Delisted/Absorbed</div>
          </div>
        </div>
        <div class="mp-arb-banner">${computeArbitrageSignal(cachedHist)}</div>
      </section>

      <div class="mp-chart-grid">
        <div class="mp-chart-box">
          <div class="flex items-center justify-between gap-2 mb-1">
            <strong class="text-xs">Daily Price-Cut Rate (% of Active Inventory)</strong>
            <span class="text-xs" style="color:var(--kwi-ink-muted);">${esc(ui.pulseRegion === 'all' ? 'All Kanto' : (REGION_LABELS[ui.pulseRegion] || ui.pulseRegion))}</span>
          </div>
          ${buildLineSvg(cutSeriesPts, { color: '#15803D', fmtY: v => `${v.toFixed(1)}%`, aria: 'Daily price cut rate' })}
        </div>
        <div class="mp-chart-box">
          <div class="flex items-center justify-between gap-2 mb-1">
            <strong class="text-xs">Daily Inventory Flow: New Listed (Blue) vs. Absorbed/Delisted (Green)</strong>
            <span class="text-xs" style="color:var(--kwi-ink-muted);">Supply vs. Demand</span>
          </div>
          ${buildDualBarSvg(absSeriesPts)}
        </div>
      </div>

      ${renderTowerDeepDive(cachedHist)}
      ${renderLeaderboard(cachedHist)}
    `;

    // Bind controls
    host.querySelectorAll('[data-mp-reg]').forEach(b => {
      b.addEventListener('click', () => { ui.pulseRegion = b.dataset.mpReg; renderIntoTrends(root); });
    });
    const tSel = host.querySelector('#mp-tower-select');
    if (tSel) tSel.addEventListener('change', () => { ui.selectedTowerId = tSel.value; renderIntoTrends(root); });
    host.querySelectorAll('[data-mp-qt]').forEach(b => {
      b.addEventListener('click', () => { ui.selectedTowerId = b.dataset.mpQt; renderIntoTrends(root); });
    });
    const jBtn = host.querySelector('#mp-jump-dossier');
    if (jBtn) {
      jBtn.addEventListener('click', () => {
        const tw = KWI.data && KWI.data.getTower ? KWI.data.getTower(ui.selectedTowerId) : null;
        KWI.navigate('wangan', { selectedTowerId: ui.selectedTowerId, selectedWanganDistrict: (tw && tw.area) || 'toyosu' });
      });
    }
    host.querySelectorAll('[data-mp-lbtab]').forEach(b => {
      b.addEventListener('click', () => { ui.lbTab = b.dataset.mpLbtab; renderIntoTrends(root); });
    });
    const lbSort = host.querySelector('#mp-lb-sort');
    if (lbSort) lbSort.addEventListener('change', () => { ui.lbSort = lbSort.value; renderIntoTrends(root); });
    host.querySelectorAll('[data-mp-row]').forEach(tr => {
      tr.addEventListener('click', () => {
        const [kind, id] = tr.dataset.mpRow.split(':');
        if (kind === 'tower') {
          ui.selectedTowerId = id;
          renderIntoTrends(root);
          const sec = host.querySelector('[data-testid="specific-tower-trends"]');
          if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else if (kind === 'coastal') {
          KWI.navigate('coastal', { selectedCoastalCity: id, selectedCoastalDistrict: '' });
        } else {
          KWI.navigate('houses');
        }
      });
    });
  }

  function mountIfActive() {
    if (!KWI.state || KWI.state.tab !== 'trends') return;
    const root = document.getElementById('view-trends');
    if (root && root.children.length) renderIntoTrends(root);
  }

  function boot() {
    injectStyles();
    loadHistory().then(() => mountIfActive());
    if (KWI.subscribe) {
      KWI.subscribe((st, keys) => {
        if (st.tab === 'trends' || (keys && (keys.includes('tab') || keys.includes('currency')))) {
          setTimeout(mountIfActive, 100);
        }
      });
    }
    const viewEl = document.getElementById('view-trends');
    if (viewEl) {
      let timer = null;
      const obs = new MutationObserver((mutations) => {
        const allSelf = mutations.every(m => {
          const t = m.target && m.target.nodeType === 1 ? m.target : m.target && m.target.parentElement;
          return t && t.closest && t.closest('#kwi-market-pulse-host');
        });
        if (allSelf) return;
        clearTimeout(timer);
        timer = setTimeout(mountIfActive, 120);
      });
      obs.observe(viewEl, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  KWI.marketPulse = {
    openTower: (towerId) => {
      if (towerId) ui.selectedTowerId = towerId;
      KWI.navigate('trends');
      setTimeout(() => {
        const root = document.getElementById('view-trends');
        if (root) renderIntoTrends(root);
        const sec = document.querySelector('[data-testid="specific-tower-trends"]');
        if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 220);
    },
  };
})(window.KWI || (window.KWI = {}));
