/* ==========================================================================
   Kanto Waterfront Intelligence — Waterfront & Designer Houses Workspace
   Curated real detached houses (used & new) across Shonan, Yokohama Bay,
   Tokyo Bay, and Chiba/Boso Coast, synced daily at 06:00 JST from SUUMO,
   with institutional Peer-IQR & MLIT Land-Floor Valuation Analysis.
   ========================================================================== */
(function (KWI) {
  'use strict';

  const REGION_META = {
    shonan: { label: 'Shonan Coast', sub: 'Kamakura · Zushi · Hayama · Enoshima' },
    yokohama: { label: 'Yokohama Bay & Bluff', sub: 'Naka · Nishi · Kanagawa' },
    'tokyo-bay': { label: 'Tokyo Bay Designer', sub: 'Minato · Koto · Shinagawa' },
    chiba: { label: 'Chiba / Boso Coast', sub: 'Ichinomiya · Onjuku · Kamogawa · Tateyama' },
  };

  // Map scraped house city names to official MLIT coastal city codes in KWI.data.tier1.coastalCities
  const CITY_TO_MLIT_CODE = {
    'Kamakura': '14204',
    'Fujisawa / Enoshima': '14205',
    'Zushi': '14208',
    'Hayama': '14301',
    'Ichinomiya': '12421',
    'Onjuku': '12443',
    'Isumi': '12238',
    'Kamogawa': '12223',
    'Tateyama': '12205',
    'Minamiboso': '12234',
    'Futtsu': '12226',
  };

  let housesData = null;
  let loadPromise = null;

  const ui = {
    category: 'all', // all | waterfront | designer | luxury | new
    value: 'all',    // all | good-or-strong | strong | fair | premium | overpriced
    region: 'all',
    budget: 'all',   // all | u50 | 50-100 | 100-200 | 200p
    sort: 'featured', // featured | value-best | value-worst | price-asc | price-desc | land-desc | bldg-desc | built-desc
    query: '',
    showAll: false,
    showMethod: false,
  };

  function esc(s) {
    return (KWI.fmt && KWI.fmt.esc)
      ? KWI.fmt.esc(s)
      : String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function hiResUrl(u) {
    return String(u || '').replace(/&w=\d+&h=\d+/, '&w=800&h=600');
  }

  function fmtMoneyMan(man) {
    if (!man || !isFinite(man)) return '—';
    if (KWI.fmt && typeof KWI.fmt.money === 'function') {
      return KWI.fmt.money(man, KWI.state.currency, KWI.state.fxRate);
    }
    if (KWI.state && KWI.state.currency === 'USD') {
      const usd = (man * 10000) / ((KWI.state && KWI.state.fxRate) || 152);
      return usd >= 1e6 ? '$' + (usd / 1e6).toFixed(2) + 'M' : '$' + Math.round(usd / 1000) + 'K';
    }
    return man >= 10000 ? '¥' + (man / 10000).toFixed(2) + '億' : '¥' + Math.round(man).toLocaleString() + '万';
  }

  function fmtFreshness(iso) {
    if (!iso) return { text: 'Daily 06:00 JST sync', cls: 'stale' };
    const t = Date.parse(iso);
    if (!isFinite(t)) return { text: 'Daily 06:00 JST sync', cls: 'stale' };
    const mins = Math.max(0, Math.round((Date.now() - t) / 60000));
    if (mins < 60) return { text: `Fresh · ${mins}m ago · Daily 06:00 JST`, cls: 'fresh' };
    const hrs = Math.round(mins / 60);
    if (hrs < 30) return { text: `Fresh · ${hrs}h ago · Daily 06:00 JST`, cls: 'fresh' };
    const days = Math.round(hrs / 24);
    return { text: `Updated ${days}d ago · Daily 06:00 JST`, cls: days <= 2 ? 'warm' : 'stale' };
  }

  function quantile(sortedArr, p) {
    if (!sortedArr.length) return 0;
    const idx = (sortedArr.length - 1) * p;
    const lo = Math.floor(idx);
    const hi = Math.min(sortedArr.length - 1, lo + 1);
    return sortedArr[lo] + (sortedArr[hi] - sortedArr[lo]) * (idx - lo);
  }

  function ageFactor(h) {
    const yr = h.builtYear || 0;
    if ((h.tags || []).includes('new') || yr >= 2024) return 1.0;
    if (yr <= 0) return 0.55;
    const age = Math.max(0, new Date().getFullYear() - yr);
    return Math.max(0.18, 1.0 - age * 0.032);
  }

  function effectiveArea(h) {
    const land = h.landSqm || 0;
    const bldg = h.bldgSqm || 0;
    return land * 0.6 + bldg * (0.4 + 0.6 * ageFactor(h));
  }

  function getMlitCityMedTsubo(cityName) {
    const code = CITY_TO_MLIT_CODE[cityName];
    if (!code) return 0;
    const cities = (KWI.data && KWI.data.tier1 && KWI.data.tier1.coastalCities) || [];
    const found = cities.find(c => c.code === code);
    return found && found.medTsubo ? found.medTsubo : 0;
  }

  function enrichValuations(houses) {
    const byCity = {};
    const byRegion = {};

    houses.forEach(h => {
      const eff = effectiveArea(h);
      const unit = eff > 10 && h.priceMan > 0 ? h.priceMan / eff : 0;
      h._effArea = eff;
      h._effUnit = unit;
      if (unit > 0) {
        (byCity[h.city] = byCity[h.city] || []).push(unit);
        (byRegion[h.region] = byRegion[h.region] || []).push(unit);
      }
    });

    const statsFor = arr => {
      const s = arr.slice().sort((a, b) => a - b);
      const p25 = quantile(s, 0.25);
      const p50 = quantile(s, 0.50);
      const p75 = quantile(s, 0.75);
      return { n: s.length, p25, p50, p75, iqr: Math.max(1e-6, p75 - p25) };
    };

    const cityStats = {};
    Object.keys(byCity).forEach(k => { cityStats[k] = statsFor(byCity[k]); });
    const regStats = {};
    Object.keys(byRegion).forEach(k => { regStats[k] = statsFor(byRegion[k]); });

    houses.forEach(h => {
      const useCity = cityStats[h.city] && cityStats[h.city].n >= 8;
      const cohort = useCity ? cityStats[h.city] : regStats[h.region];
      const cohortLabel = useCity ? `${h.city} peers (n=${cohort.n})` : `${(REGION_META[h.region] || {}).label || h.region} peers`;

      const mlitTsubo = getMlitCityMedTsubo(h.city);
      const mlitLandMan = mlitTsubo && h.landTsubo ? mlitTsubo * h.landTsubo : 0;

      if (!cohort || !h._effUnit) {
        h._val = {
          tier: 'fair',
          label: 'Live Ask',
          shortLabel: 'Live Ask',
          cls: 'hw-val-fair',
          deltaPct: 0,
          fairMan: h.priceMan,
          iqrPos: 'Insufficient comps',
          cohortLabel,
          mlitLandMan,
          verdict: 'Not enough area metadata to score against local detached house comps.',
        };
        return;
      }

      const deltaPct = ((h._effUnit - cohort.p50) / cohort.p50) * 100;
      const fairMan = cohort.p50 * h._effArea;
      const belowLandFloor = mlitLandMan > 0 && h.priceMan <= mlitLandMan * 1.05;

      let tier, label, shortLabel, cls, iqrPos, verdict;
      if ((h._effUnit < cohort.p25 && deltaPct <= -15) || (belowLandFloor && deltaPct <= -10)) {
        tier = 'strong';
        label = 'Strong Value';
        shortLabel = 'Strong Value';
        cls = 'hw-val-strong';
        iqrPos = 'Below P25 (Bottom Quartile)';
        verdict = belowLandFloor
          ? `Asking price sits near or below the official MLIT land-only median (~${fmtMoneyMan(mlitLandMan)}) — you are effectively getting the structure for free.`
          : `Priced ${Math.abs(Math.round(deltaPct))}% below age-adjusted ${cohortLabel}. Attractive discount vs comparable local detached homes.`;
      } else if (deltaPct <= -5) {
        tier = 'good';
        label = 'Good Value';
        shortLabel = 'Good Value';
        cls = 'hw-val-good';
        iqrPos = h._effUnit < cohort.p25 ? 'Below P25' : 'Lower Half of IQR';
        verdict = `Asking ${Math.abs(Math.round(deltaPct))}% below ${cohortLabel} fair value. Solid pricing relative to land size and building age.`;
      } else if (h._effUnit > cohort.p75 + 0.5 * cohort.iqr || deltaPct >= 35) {
        tier = 'overpriced';
        label = 'Overpriced';
        shortLabel = 'Overpriced';
        cls = 'hw-val-over';
        iqrPos = 'Upper Outlier (>P75 + 0.5×IQR)';
        verdict = `Asking +${Math.round(deltaPct)}% above ${cohortLabel}. Only justified by unobstructed oceanfront views, rare architect pedigree, or trophy micro-location — otherwise negotiate aggressively.`;
      } else if (h._effUnit > cohort.p75 || deltaPct >= 15) {
        tier = 'premium';
        label = 'Premium Ask';
        shortLabel = 'Premium Ask';
        cls = 'hw-val-premium';
        iqrPos = 'Above P75 (Top Quartile)';
        verdict = `Asking +${Math.round(deltaPct)}% above ${cohortLabel}. Reflects a designer, ocean-view, or turnkey premium; verify views and finishes justify the spread.`;
      } else {
        tier = 'fair';
        label = 'Fair Market';
        shortLabel = 'Fair Market';
        cls = 'hw-val-fair';
        iqrPos = 'Inside IQR (P25–P75)';
        verdict = `In line with ${cohortLabel} (${deltaPct >= 0 ? '+' : ''}${Math.round(deltaPct)}% vs fair value). Priced squarely within the local market band.`;
      }

      h._val = {
        tier,
        label,
        shortLabel,
        cls,
        deltaPct,
        fairMan,
        iqrPos,
        cohortLabel,
        mlitLandMan,
        belowLandFloor,
        verdict,
      };
    });
  }

  function loadData() {
    if (housesData) return Promise.resolve(housesData);
    if (!loadPromise) {
      loadPromise = fetch('data/houses_listings.json?t=' + Date.now(), { cache: 'no-store' })
        .then(r => (r.ok ? r.json() : null))
        .then(d => {
          housesData = d || { updatedAt: '', stats: {}, houses: [] };
          enrichValuations(housesData.houses || []);
          return housesData;
        })
        .catch(() => {
          housesData = { updatedAt: '', stats: {}, houses: [] };
          return housesData;
        });
    }
    return loadPromise;
  }

  function injectStyles() {
    if (document.getElementById('kwi-houses-styles')) return;
    const st = document.createElement('style');
    st.id = 'kwi-houses-styles';
    st.textContent = `
      .hw-hero {
        position: relative;
        background: linear-gradient(135deg, #0D1726 0%, #16243A 55%, #1B2D44 100%);
        color: #F8F6F0;
        border-radius: 16px;
        padding: 1.75rem 1.85rem;
        margin-bottom: 1.25rem;
        border: 1px solid rgba(197, 160, 89, 0.28);
        box-shadow: 0 18px 42px rgba(10, 18, 30, 0.14);
        overflow: hidden;
      }
      .hw-hero::after {
        content: "";
        position: absolute;
        inset: 0;
        background: radial-gradient(circle at 85% 20%, rgba(197, 160, 89, 0.18), transparent 55%);
        pointer-events: none;
      }
      .hw-hero-top {
        position: relative;
        z-index: 1;
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 1rem;
        flex-wrap: wrap;
        margin-bottom: 1.15rem;
      }
      .hw-eyebrow {
        font-size: 0.72rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.14em;
        color: #D4B475;
        margin-bottom: 0.3rem;
      }
      .hw-title {
        font-family: var(--kwi-font-serif, 'Cormorant Garamond', Georgia, serif);
        font-size: clamp(1.65rem, 2.8vw, 2.25rem);
        font-weight: 600;
        line-height: 1.12;
        margin: 0 0 0.45rem;
        color: #FFFFFF;
      }
      .hw-sub {
        font-size: 0.88rem;
        color: rgba(248, 246, 240, 0.78);
        max-width: 720px;
        line-height: 1.5;
        margin: 0;
      }
      .hw-fresh {
        display: inline-flex;
        align-items: center;
        gap: 0.45rem;
        padding: 0.38rem 0.75rem;
        border-radius: 999px;
        font-size: 0.74rem;
        font-weight: 600;
        background: rgba(255,255,255,0.08);
        border: 1px solid rgba(255,255,255,0.16);
        color: #E2E8F0;
        white-space: nowrap;
      }
      .hw-fresh .dot {
        width: 8px; height: 8px; border-radius: 50%; background: #34D399;
        box-shadow: 0 0 0 3px rgba(52, 211, 153, 0.22);
      }
      .hw-fresh.warm .dot { background: #FBBF24; }
      .hw-fresh.stale .dot { background: #94A3B8; }

      .hw-kpi-grid {
        position: relative;
        z-index: 1;
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 0.85rem;
      }
      @media (max-width: 820px) {
        .hw-kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      .hw-kpi {
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 12px;
        padding: 0.8rem 0.95rem;
      }
      .hw-kpi-lbl {
        font-size: 0.69rem;
        text-transform: uppercase;
        letter-spacing: 0.09em;
        color: rgba(248, 246, 240, 0.66);
        margin-bottom: 0.25rem;
      }
      .hw-kpi-val {
        font-size: 1.3rem;
        font-weight: 700;
        color: #FFFFFF;
        font-variant-numeric: tabular-nums;
      }
      .hw-kpi-note {
        font-size: 0.72rem;
        color: #D4B475;
        margin-top: 0.15rem;
      }

      .hw-method-box {
        background: var(--kwi-surface, #FFFFFF);
        border: 1px solid rgba(180, 138, 62, 0.4);
        border-left: 4px solid #B48A3E;
        border-radius: 12px;
        padding: 0.9rem 1.1rem;
        margin-bottom: 1rem;
        font-size: 0.8rem;
        line-height: 1.55;
        color: var(--kwi-ink, #0F172A);
      }
      .hw-method-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
        gap: 0.5rem;
        margin-top: 0.6rem;
      }
      .hw-method-item {
        background: var(--kwi-surface-subtle, #F8FAFC);
        border: 1px solid var(--kwi-border, rgba(15, 23, 42, 0.08));
        border-radius: 8px;
        padding: 0.45rem 0.6rem;
        font-size: 0.74rem;
      }

      .hw-toolbar {
        background: var(--kwi-surface, #FFFFFF);
        border: 1px solid var(--kwi-border, rgba(15, 23, 42, 0.1));
        border-radius: 14px;
        padding: 1rem 1.15rem;
        margin-bottom: 1.1rem;
        display: flex;
        flex-direction: column;
        gap: 0.85rem;
      }
      .hw-cat-row {
        display: flex;
        align-items: center;
        gap: 0.45rem;
        flex-wrap: wrap;
      }
      .hw-cat-pill {
        appearance: none;
        border: 1px solid var(--kwi-border, rgba(15, 23, 42, 0.14));
        background: var(--kwi-surface-subtle, #F8FAFC);
        color: var(--kwi-ink-muted, #475569);
        border-radius: 999px;
        padding: 0.42rem 0.85rem;
        font-size: 0.78rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.15s ease;
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
      }
      .hw-cat-pill:hover {
        border-color: var(--lux-gold, #B48A3E);
        color: var(--kwi-ink, #0F172A);
      }
      .hw-cat-pill.is-active {
        background: #0F172A;
        color: #FFFFFF;
        border-color: #0F172A;
      }
      [data-theme="dark"] .hw-cat-pill.is-active {
        background: #C5A059;
        color: #0B1220;
        border-color: #C5A059;
      }
      .hw-cat-cnt {
        font-size: 0.7rem;
        opacity: 0.78;
        font-variant-numeric: tabular-nums;
      }

      .hw-controls-row {
        display: grid;
        grid-template-columns: 1.15fr 0.95fr 0.85fr 0.85fr 1fr;
        gap: 0.6rem;
      }
      @media (max-width: 1020px) {
        .hw-controls-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        #hw-search { grid-column: 1 / -1; }
      }
      @media (max-width: 560px) {
        .hw-controls-row { grid-template-columns: 1fr; }
      }
      .hw-active-chips {
        display: flex; align-items: center; gap: 0.4rem; flex-wrap: wrap;
        padding-top: 0.25rem;
      }
      .hw-chip-rm {
        display: inline-flex; align-items: center; gap: 0.3rem;
        padding: 0.2rem 0.55rem; border-radius: 999px;
        border: 1px solid rgba(180, 138, 62, 0.45);
        background: rgba(180, 138, 62, 0.12);
        color: var(--kwi-ink, #0F172A);
        font-size: 0.72rem; font-weight: 600; cursor: pointer;
      }
      .hw-chip-clear {
        padding: 0.2rem 0.55rem; border-radius: 999px; border: none;
        background: transparent; color: #B91C1C;
        font-size: 0.72rem; font-weight: 700; cursor: pointer; text-decoration: underline;
      }
      .hw-input, .hw-select {
        width: 100%;
        padding: 0.5rem 0.72rem;
        border-radius: 9px;
        border: 1px solid var(--kwi-border, rgba(15, 23, 42, 0.15));
        background: var(--kwi-surface-subtle, #FFFFFF);
        color: var(--kwi-ink, #0F172A);
        font-size: 0.79rem;
        font-family: inherit;
      }

      .hw-meta-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
        flex-wrap: wrap;
        margin-bottom: 0.9rem;
        font-size: 0.8rem;
        color: var(--kwi-ink-muted, #64748B);
      }
      .hw-info-btn {
        appearance: none;
        border: 1px solid rgba(180, 138, 62, 0.45);
        background: rgba(180, 138, 62, 0.1);
        color: var(--kwi-ink, #0F172A);
        border-radius: 999px;
        padding: 0.22rem 0.65rem;
        font-size: 0.73rem;
        font-weight: 700;
        cursor: pointer;
        margin-left: 0.45rem;
      }
      .hw-info-btn:hover { background: rgba(180, 138, 62, 0.2); }

      .hw-portal-links {
        display: flex;
        align-items: center;
        gap: 0.45rem;
        flex-wrap: wrap;
      }
      .hw-portal-chip {
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
        padding: 0.28rem 0.65rem;
        border-radius: 7px;
        border: 1px solid var(--kwi-border, rgba(15, 23, 42, 0.14));
        background: var(--kwi-surface, #FFFFFF);
        color: var(--kwi-ink, #0F172A);
        font-size: 0.73rem;
        font-weight: 600;
        text-decoration: none;
        transition: border-color 0.15s ease;
      }
      .hw-portal-chip:hover {
        border-color: var(--lux-gold, #B48A3E);
      }

      .hw-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 1.05rem;
      }
      @media (max-width: 1080px) {
        .hw-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      @media (max-width: 660px) {
        .hw-grid { grid-template-columns: 1fr; }
      }

      .hw-card {
        background: var(--kwi-surface, #FFFFFF);
        border: 1px solid var(--kwi-border, rgba(15, 23, 42, 0.1));
        border-radius: 14px;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
      }
      .hw-card:hover {
        transform: translateY(-2px);
        border-color: rgba(180, 138, 62, 0.5);
        box-shadow: 0 12px 28px rgba(15, 23, 42, 0.09);
      }

      .hw-media {
        position: relative;
        width: 100%;
        aspect-ratio: 16 / 10;
        background: #0F172A;
        overflow: hidden;
        cursor: pointer;
        touch-action: pan-y;
        user-select: none;
      }
      .hw-media.is-plan {
        background: #FFFFFF;
        border-bottom: 1px solid rgba(15, 23, 42, 0.08);
      }
      .hw-media img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .hw-media.is-plan img {
        object-fit: contain;
        padding: 8px;
      }
      .hw-nav-btn {
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        width: 32px;
        height: 32px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.42);
        background: rgba(15, 23, 42, 0.74);
        color: #FFFFFF;
        font-size: 1.2rem;
        line-height: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        z-index: 3;
        opacity: 0;
        transition: background 0.15s ease, opacity 0.16s ease;
      }
      .hw-card:hover .hw-nav-btn, .hw-modal-stage .hw-nav-btn { opacity: 0.9; }
      @media (hover: none) { .hw-nav-btn { opacity: 0.85; } }
      .hw-nav-btn:hover { background: #C5A059; color: #0B1220; opacity: 1; border-color: transparent; }
      .hw-nav-prev { left: 8px; }
      .hw-nav-next { right: 8px; }
      .hw-img-cnt {
        position: absolute;
        bottom: 8px;
        left: 8px;
        background: rgba(15, 23, 42, 0.78);
        color: #F8FAFC;
        border-radius: 6px;
        padding: 0.2rem 0.5rem;
        font-size: 0.68rem;
        font-weight: 700;
        pointer-events: none;
      }
      .hw-badge-stack {
        position: absolute;
        top: 8px;
        left: 8px;
        display: flex;
        gap: 0.3rem;
        flex-wrap: wrap;
        max-width: calc(100% - 96px);
      }
      .hw-tag {
        padding: 0.2rem 0.5rem;
        border-radius: 6px;
        font-size: 0.66rem;
        font-weight: 700;
        letter-spacing: 0.03em;
        backdrop-filter: blur(6px);
      }
      .hw-tag-wf { background: rgba(14, 116, 144, 0.9); color: #FFFFFF; }
      .hw-tag-des { background: rgba(15, 23, 42, 0.9); color: #F5D58E; border: 1px solid rgba(212, 180, 117, 0.45); }
      .hw-tag-lux { background: rgba(180, 138, 62, 0.92); color: #FFFFFF; }
      .hw-tag-new { background: rgba(16, 185, 129, 0.9); color: #FFFFFF; }

      .hw-flip-btn {
        position: absolute;
        top: 8px;
        right: 8px;
        background: rgba(15, 23, 42, 0.84);
        color: #FFFFFF;
        border: 1px solid rgba(255, 255, 255, 0.24);
        border-radius: 7px;
        padding: 0.25rem 0.52rem;
        font-size: 0.69rem;
        font-weight: 600;
        cursor: pointer;
        z-index: 3;
      }
      .hw-flip-btn:hover { background: #0F172A; }

      .hw-plan-pill {
        position: absolute;
        bottom: 8px;
        right: 8px;
        background: rgba(15, 23, 42, 0.82);
        color: #F8FAFC;
        border: 1px solid rgba(255, 255, 255, 0.22);
        border-radius: 7px;
        padding: 0.22rem 0.52rem;
        font-size: 0.69rem;
        font-weight: 600;
        cursor: pointer;
        z-index: 3;
      }

      /* Valuation Pills & Analysis Strip */
      .hw-val-badge {
        display: inline-flex;
        align-items: center;
        gap: 0.28rem;
        padding: 0.2rem 0.55rem;
        border-radius: 999px;
        font-size: 0.7rem;
        font-weight: 700;
        letter-spacing: 0.01em;
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
      }
      .hw-val-strong { background: rgba(21, 128, 61, 0.14); color: #15803D; border: 1px solid rgba(21, 128, 61, 0.34); }
      .hw-val-good   { background: rgba(13, 148, 136, 0.13); color: #0F766E; border: 1px solid rgba(13, 148, 136, 0.32); }
      .hw-val-fair   { background: rgba(37, 99, 235, 0.11); color: #1D4ED8; border: 1px solid rgba(37, 99, 235, 0.28); }
      .hw-val-premium{ background: rgba(180, 83, 9, 0.13); color: #B45309; border: 1px solid rgba(180, 83, 9, 0.32); }
      .hw-val-over   { background: rgba(185, 28, 28, 0.13); color: #B91C1C; border: 1px solid rgba(185, 28, 28, 0.34); }
      [data-theme="dark"] .hw-val-strong { background: rgba(34, 197, 94, 0.2); color: #4ADE80; }
      [data-theme="dark"] .hw-val-good   { background: rgba(45, 212, 191, 0.18); color: #2DD4BF; }
      [data-theme="dark"] .hw-val-fair   { background: rgba(96, 165, 250, 0.18); color: #93C5FD; }
      [data-theme="dark"] .hw-val-premium{ background: rgba(251, 191, 36, 0.18); color: #FCD34D; }
      [data-theme="dark"] .hw-val-over   { background: rgba(248, 113, 113, 0.2); color: #FCA5A5; }

      .hw-val-strip {
        background: var(--kwi-surface-subtle, #F8FAFC);
        border: 1px solid var(--kwi-border, rgba(15, 23, 42, 0.08));
        border-radius: 9px;
        padding: 0.45rem 0.62rem;
        font-size: 0.73rem;
        display: flex;
        flex-direction: column;
        gap: 0.18rem;
      }
      .hw-val-strip-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.4rem;
      }
      .hw-val-floor {
        font-size: 0.7rem;
        color: var(--kwi-ink-muted, #64748B);
      }
      .hw-val-floor.is-steal {
        color: #15803D;
        font-weight: 700;
      }
      [data-theme="dark"] .hw-val-floor.is-steal { color: #4ADE80; }

      .hw-body {
        padding: 0.95rem 1.05rem 1rem;
        display: flex;
        flex-direction: column;
        gap: 0.52rem;
        flex: 1;
      }
      .hw-region-line {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
        font-size: 0.71rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: var(--lux-gold, #9A7328);
      }
      .hw-card-title {
        font-size: 0.91rem;
        font-weight: 700;
        line-height: 1.38;
        color: var(--kwi-ink, #0F172A);
        margin: 0;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .hw-price-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
        flex-wrap: wrap;
        padding-bottom: 0.4rem;
        border-bottom: 1px solid var(--kwi-border, rgba(15, 23, 42, 0.08));
      }
      .hw-price {
        font-size: 1.24rem;
        font-weight: 800;
        color: var(--kwi-ink, #0F172A);
        font-variant-numeric: tabular-nums;
      }
      .hw-unit-px {
        font-size: 0.72rem;
        color: var(--kwi-ink-muted, #64748B);
        font-variant-numeric: tabular-nums;
      }
      .hw-specs {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 0.32rem 0.6rem;
        font-size: 0.75rem;
      }
      .hw-spec-item {
        display: flex;
        justify-content: space-between;
        gap: 0.35rem;
      }
      .hw-spec-k { color: var(--kwi-ink-muted, #64748B); }
      .hw-spec-v { font-weight: 600; color: var(--kwi-ink, #0F172A); text-align: right; }

      .hw-loc {
        font-size: 0.73rem;
        color: var(--kwi-ink-muted, #64748B);
        line-height: 1.4;
        margin-top: auto;
        padding-top: 0.3rem;
      }
      .hw-actions {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-top: 0.35rem;
      }
      .hw-btn-primary {
        flex: 1;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.35rem;
        padding: 0.48rem 0.7rem;
        border-radius: 8px;
        background: #0F172A;
        color: #FFFFFF;
        font-size: 0.76rem;
        font-weight: 600;
        text-decoration: none;
        border: none;
        cursor: pointer;
      }
      [data-theme="dark"] .hw-btn-primary {
        background: #C5A059;
        color: #0B1220;
      }
      .hw-btn-sec {
        padding: 0.48rem 0.7rem;
        border-radius: 8px;
        border: 1px solid var(--kwi-border, rgba(15, 23, 42, 0.16));
        background: var(--kwi-surface-subtle, #F8FAFC);
        color: var(--kwi-ink, #0F172A);
        font-size: 0.75rem;
        font-weight: 600;
        cursor: pointer;
      }
      .hw-more-wrap {
        text-align: center;
        margin-top: 1.25rem;
      }
      .hw-more-btn {
        padding: 0.65rem 1.45rem;
        border-radius: 999px;
        border: 1px solid var(--kwi-border, rgba(15, 23, 42, 0.18));
        background: var(--kwi-surface, #FFFFFF);
        color: var(--kwi-ink, #0F172A);
        font-size: 0.84rem;
        font-weight: 700;
        cursor: pointer;
      }
      .hw-more-btn:hover {
        border-color: var(--lux-gold, #B48A3E);
      }

      /* Lightbox Modal */
      .hw-modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 99992;
        background: rgba(8, 15, 28, 0.8);
        backdrop-filter: blur(6px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 1rem;
      }
      .hw-modal {
        background: var(--kwi-surface, #FFFFFF);
        color: var(--kwi-ink, #0F172A);
        width: min(880px, 100%);
        max-height: 92vh;
        border-radius: 16px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        box-shadow: 0 28px 64px rgba(0, 0, 0, 0.45);
      }
      .hw-modal-hdr {
        padding: 0.9rem 1.15rem;
        border-bottom: 1px solid var(--kwi-border, rgba(15, 23, 42, 0.1));
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
      }
      .hw-modal-stage {
        position: relative;
        background: #FFFFFF;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 12px;
        min-height: 260px;
        max-height: 48vh;
        overflow: hidden;
        touch-action: pan-y;
        user-select: none;
      }
      .hw-modal-stage img {
        max-width: 100%;
        max-height: 45vh;
        object-fit: contain;
        border-radius: 8px;
      }
      .hw-modal-thumbs {
        display: flex;
        gap: 0.5rem;
        padding: 0.65rem 1.15rem;
        overflow-x: auto;
        border-top: 1px solid var(--kwi-border, rgba(15, 23, 42, 0.08));
        background: var(--kwi-surface-subtle, #F8FAFC);
      }
      .hw-thumb {
        width: 78px;
        height: 54px;
        border-radius: 7px;
        border: 2px solid transparent;
        overflow: hidden;
        cursor: pointer;
        flex-shrink: 0;
        background: #FFFFFF;
        padding: 0;
      }
      .hw-thumb.is-active { border-color: #B48A3E; }
      .hw-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .hw-modal-val {
        padding: 0.85rem 1.15rem;
        border-top: 1px solid var(--kwi-border, rgba(15, 23, 42, 0.08));
        background: var(--kwi-surface-subtle, #F8FAFC);
      }
      .hw-modal-val-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 0.55rem;
        margin: 0.55rem 0;
      }
      .hw-modal-val-cell {
        background: var(--kwi-surface, #FFFFFF);
        border: 1px solid var(--kwi-border, rgba(15, 23, 42, 0.08));
        border-radius: 9px;
        padding: 0.5rem 0.65rem;
      }
      .hw-modal-ftr {
        padding: 0.85rem 1.15rem;
        border-top: 1px solid var(--kwi-border, rgba(15, 23, 42, 0.1));
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
        flex-wrap: wrap;
      }
    `;
    document.head.appendChild(st);
  }

  function buildHouseGallery(item) {
    const imgs = [];
    const seenBase = new Set();
    if (item.planImg) {
      seenBase.add(item.planImg.split('&w=')[0]);
      imgs.push({ url: item.planImg, hi: hiResUrl(item.planImg), isPlan: true, label: '📐 Verified Floor Plan (間取り図)' });
    }
    const extras = [item.img].concat(item.imgs || []).filter(Boolean);
    extras.forEach((u, idx) => {
      const b = u.split('&w=')[0];
      if (!seenBase.has(b)) {
        seenBase.add(b);
        imgs.push({ url: u, hi: hiResUrl(u), isPlan: false, label: idx === 0 ? '🏠 Property Photo' : `📷 Photo ${imgs.length + 1}` });
      }
    });
    return imgs;
  }

  function attachSwipe(el, onNext, onPrev) {
    if (!el) return;
    let sx = 0, sy = 0;
    el.addEventListener('touchstart', e => {
      if (!e.touches || !e.touches.length) return;
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
    }, { passive: true });
    el.addEventListener('touchend', e => {
      if (!e.changedTouches || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) >= 36 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        el.dataset.hwSwipedAt = String(Date.now());
        if (dx < 0) onNext();
        else onPrev();
      }
    }, { passive: true });
  }

  function openGalleryModal(item) {
    const existing = document.getElementById('hw-gallery-modal');
    if (existing) existing.remove();

    const imgs = buildHouseGallery(item);
    if (!imgs.length) return;

    const v = item._val || { label: 'Live Ask', cls: 'hw-val-fair', deltaPct: 0, fairMan: item.priceMan, iqrPos: '—', cohortLabel: '', mlitLandMan: 0, verdict: '' };
    const deltaStr = `${v.deltaPct >= 0 ? '+' : ''}${Math.round(v.deltaPct)}%`;

    let activeIdx = 0;
    const backdrop = document.createElement('div');
    backdrop.id = 'hw-gallery-modal';
    backdrop.className = 'hw-modal-backdrop';
    backdrop.setAttribute('data-testid', 'house-gallery-modal');
    backdrop.innerHTML = `
      <div class="hw-modal" role="dialog" aria-modal="true">
        <div class="hw-modal-hdr">
          <div>
            <div style="display:flex;align-items:center;gap:0.45rem;flex-wrap:wrap;margin-bottom:0.15rem;">
              <span style="font-size:0.72rem;font-weight:700;color:#9A7328;text-transform:uppercase;letter-spacing:0.06em;">${esc(item.city)} · ${esc(item.layout)} · ${fmtMoneyMan(item.priceMan)}</span>
              <span class="hw-val-badge ${v.cls}">${esc(v.label)} (${deltaStr})</span>
            </div>
            <div style="font-size:0.95rem;font-weight:700;">${esc(item.title)}</div>
          </div>
          <button type="button" class="hw-btn-sec" id="hw-modal-close" aria-label="Close">✕ Close</button>
        </div>
        <div class="hw-modal-stage" id="hw-modal-stage">
          ${imgs.length > 1 ? `<button type="button" class="hw-nav-btn hw-nav-prev" data-hw-mprev="1" aria-label="Previous image">‹</button>` : ''}
          <img id="hw-modal-main-img" src="${esc(imgs[0].hi)}" alt="${esc(imgs[0].label)}" referrerpolicy="no-referrer" />
          ${imgs.length > 1 ? `<button type="button" class="hw-nav-btn hw-nav-next" data-hw-mnext="1" aria-label="Next image">›</button>` : ''}
        </div>
        <div style="text-align:center;font-size:0.76rem;font-weight:600;padding:0.35rem 1rem;color:var(--kwi-ink-muted,#64748B);" id="hw-modal-caption">${esc(imgs[0].label)}${imgs.length > 1 ? ` · 1 / ${imgs.length} (Swipe or ‹ ›)` : ''}</div>
        ${imgs.length > 1 ? `
          <div class="hw-modal-thumbs">
            ${imgs.map((im, i) => `
              <button type="button" class="hw-thumb${i === 0 ? ' is-active' : ''}" data-hw-thumb="${i}" title="${esc(im.label)}">
                <img src="${esc(im.url)}" alt="${esc(im.label)}" referrerpolicy="no-referrer" />
              </button>
            `).join('')}
          </div>
        ` : ''}
        <div class="hw-modal-val" data-testid="house-modal-valuation">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;flex-wrap:wrap;">
            <span style="font-size:0.74rem;font-weight:800;text-transform:uppercase;letter-spacing:0.08em;color:#9A7328;">Private Office Valuation Analysis</span>
            <span style="font-size:0.73rem;color:var(--kwi-ink-muted,#64748B);">Benchmark: ${esc(v.cohortLabel)}</span>
          </div>
          <div class="hw-modal-val-grid">
            <div class="hw-modal-val-cell">
              <div style="font-size:0.68rem;color:var(--kwi-ink-muted,#64748B);text-transform:uppercase;">Asking Price</div>
              <div style="font-size:1rem;font-weight:800;">${fmtMoneyMan(item.priceMan)}</div>
            </div>
            <div class="hw-modal-val-cell">
              <div style="font-size:0.68rem;color:var(--kwi-ink-muted,#64748B);text-transform:uppercase;">Est. Fair Value</div>
              <div style="font-size:1rem;font-weight:800;">${fmtMoneyMan(v.fairMan)} <span style="font-size:0.74rem;font-weight:700;">(${deltaStr})</span></div>
            </div>
            <div class="hw-modal-val-cell">
              <div style="font-size:0.68rem;color:var(--kwi-ink-muted,#64748B);text-transform:uppercase;">Peer IQR Position</div>
              <div style="font-size:0.84rem;font-weight:700;">${esc(v.iqrPos)}</div>
            </div>
            ${v.mlitLandMan > 0 ? `
              <div class="hw-modal-val-cell">
                <div style="font-size:0.68rem;color:var(--kwi-ink-muted,#64748B);text-transform:uppercase;">MLIT Land Floor</div>
                <div style="font-size:0.92rem;font-weight:800;">~${fmtMoneyMan(v.mlitLandMan)}</div>
              </div>
            ` : ''}
          </div>
          <div style="font-size:0.78rem;line-height:1.48;color:var(--kwi-ink,#0F172A);">${esc(v.verdict)}</div>
          ${(() => {
            const ph = KWI.priceHistory && KWI.priceHistory.get ? KWI.priceHistory.get(item.url) : null;
            if (!ph || !ph.h || !ph.h.length) return '';
            const tl = KWI.priceHistory.formatTimeline(ph.h);
            return `<div style="margin-top:0.45rem;font-size:0.74rem;padding:0.35rem 0.55rem;border-radius:7px;background:var(--kwi-surface,#FFFFFF);border:1px solid var(--kwi-border,rgba(15,23,42,0.08));" data-testid="house-modal-price-history">` +
              `<strong>Price History:</strong> ${esc(tl)}` +
              (ph.isDrop ? ` <span style="color:#15803D;font-weight:700;">(📉 -${fmtMoneyMan(Math.abs(ph.diff))} / ${ph.pct}%)</span>` : '') +
            `</div>`;
          })()}
        </div>
        <div class="hw-modal-ftr">
          <div style="font-size:0.78rem;color:var(--kwi-ink-muted,#64748B);">
            Land ${item.landSqm ? item.landSqm.toFixed(1) + ' m² (' + item.landTsubo + ' tsubo)' : '—'} ·
            Building ${item.bldgSqm ? item.bldgSqm.toFixed(1) + ' m²' : '—'} ·
            Built ${esc(item.built || '—')}
          </div>
          <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;">
            ${CITY_TO_MLIT_CODE[item.city] ? `<button type="button" class="hw-btn-sec" id="hw-modal-land" data-hw-land="${esc(CITY_TO_MLIT_CODE[item.city])}">🏖️ Compare ${esc(item.city)} Land →</button>` : ''}
            <a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer" class="hw-btn-primary" style="flex:0 0 auto;padding:0.52rem 1rem;">Open Official SUUMO Listing ↗</a>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);
    document.body.style.overflow = 'hidden';

    const showIdx = (idx) => {
      activeIdx = (idx + imgs.length) % imgs.length;
      backdrop.querySelector('#hw-modal-main-img').src = imgs[activeIdx].hi;
      backdrop.querySelector('#hw-modal-caption').textContent =
        imgs[activeIdx].label + (imgs.length > 1 ? ` · ${activeIdx + 1} / ${imgs.length} (Swipe or ‹ ›)` : '');
      backdrop.querySelectorAll('[data-hw-thumb]').forEach((b, j) => b.classList.toggle('is-active', j === activeIdx));
    };

    const onKey = e => {
      if (!document.body.contains(backdrop)) { document.removeEventListener('keydown', onKey); return; }
      if (e.key === 'ArrowRight') showIdx(activeIdx + 1);
      else if (e.key === 'ArrowLeft') showIdx(activeIdx - 1);
      else if (e.key === 'Escape') close();
    };
    const close = () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      backdrop.remove();
    };
    document.addEventListener('keydown', onKey);
    backdrop.addEventListener('click', e => {
      if (e.target === backdrop) close();
    });
    backdrop.querySelector('#hw-modal-close').addEventListener('click', close);
    const landBtn = backdrop.querySelector('#hw-modal-land');
    if (landBtn) {
      landBtn.addEventListener('click', () => {
        const code = landBtn.getAttribute('data-hw-land');
        close();
        if (KWI.navigate) KWI.navigate('coastal', { selectedCoastalCity: code, selectedCoastalDistrict: '' });
      });
    }
    const mPrev = backdrop.querySelector('[data-hw-mprev]');
    const mNext = backdrop.querySelector('[data-hw-mnext]');
    if (mPrev) mPrev.addEventListener('click', e => { e.stopPropagation(); showIdx(activeIdx - 1); });
    if (mNext) mNext.addEventListener('click', e => { e.stopPropagation(); showIdx(activeIdx + 1); });
    if (imgs.length > 1) attachSwipe(backdrop.querySelector('#hw-modal-stage'), () => showIdx(activeIdx + 1), () => showIdx(activeIdx - 1));
    backdrop.querySelectorAll('[data-hw-thumb]').forEach(btn => {
      btn.addEventListener('click', () => showIdx(Number(btn.getAttribute('data-hw-thumb'))));
    });
  }

  function filterAndSort(allHouses) {
    const q = ui.query.trim().toLowerCase();
    const filtered = allHouses.filter(h => {
      if (ui.category !== 'all' && !(h.tags || []).includes(ui.category)) return false;
      const t = h._val ? h._val.tier : 'fair';
      if (ui.value === 'good-or-strong' && t !== 'strong' && t !== 'good') return false;
      if (ui.value === 'strong' && t !== 'strong') return false;
      if (ui.value === 'fair' && t !== 'fair') return false;
      if (ui.value === 'premium' && t !== 'premium') return false;
      if (ui.value === 'overpriced' && t !== 'overpriced') return false;
      if (ui.region !== 'all' && h.region !== ui.region) return false;
      if (ui.budget === 'u50' && h.priceMan > 5000) return false;
      if (ui.budget === '50-100' && (h.priceMan < 5000 || h.priceMan > 10000)) return false;
      if (ui.budget === '100-200' && (h.priceMan < 10000 || h.priceMan > 20000)) return false;
      if (ui.budget === '200p' && h.priceMan < 20000) return false;
      if (q) {
        const hay = `${h.title} ${h.city} ${h.address} ${h.station} ${h.layout}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (ui.sort === 'value-best') return (a._val ? a._val.deltaPct : 0) - (b._val ? b._val.deltaPct : 0);
      if (ui.sort === 'value-worst') return (b._val ? b._val.deltaPct : 0) - (a._val ? a._val.deltaPct : 0);
      if (ui.sort === 'price-asc') return a.priceMan - b.priceMan;
      if (ui.sort === 'price-desc') return b.priceMan - a.priceMan;
      if (ui.sort === 'land-desc') return (b.landSqm || 0) - (a.landSqm || 0);
      if (ui.sort === 'bldg-desc') return (b.bldgSqm || 0) - (a.bldgSqm || 0);
      if (ui.sort === 'built-desc') return (b.builtYear || 0) - (a.builtYear || 0) || a.priceMan - b.priceMan;
      return (b.score || 0) - (a.score || 0) || (b.planImg ? 1 : 0) - (a.planImg ? 1 : 0) || a.priceMan - b.priceMan;
    });
    return filtered;
  }

  function median(nums) {
    if (!nums.length) return 0;
    const s = nums.slice().sort((a, b) => a - b);
    const m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }

  function renderCard(h, idx) {
    const gallery = buildHouseGallery(h);
    const firstSlide = gallery[0] || { url: '', isPlan: false };
    const hasPlan = firstSlide.isPlan;
    const photoCount = gallery.length;
    const regMeta = REGION_META[h.region] || { label: h.region };
    const tagsHtml = (h.tags || []).slice(0, 2).map(t => {
      if (t === 'waterfront') return '<span class="hw-tag hw-tag-wf">🌊 Waterfront</span>';
      if (t === 'designer') return '<span class="hw-tag hw-tag-des">🏛️ Designer</span>';
      if (t === 'luxury') return '<span class="hw-tag hw-tag-lux">✨ ¥100M+</span>';
      if (t === 'new') return '<span class="hw-tag hw-tag-new">🏗️ New</span>';
      return '';
    }).join('');

    const v = h._val || { label: 'Live Ask', cls: 'hw-val-fair', deltaPct: 0, fairMan: h.priceMan, mlitLandMan: 0, belowLandFloor: false };
    const deltaStr = `${v.deltaPct >= 0 ? '+' : ''}${Math.round(v.deltaPct)}%`;

    const unitPx = h.landSqm > 0
      ? `${fmtMoneyMan(h.priceMan / (h.landSqm / 3.305785))} / tsubo`
      : (h.bldgSqm > 0 ? `${fmtMoneyMan(h.priceMan / h.bldgSqm)} / m²` : '');

    return `
      <article class="hw-card" data-testid="house-card" data-house-idx="${idx}" data-val-tier="${esc(v.tier)}">
        <div class="hw-media${hasPlan ? ' is-plan' : ''}" data-hw-open="${idx}" data-showing="${hasPlan ? 'plan' : 'photo'}" title="Swipe or click to zoom">
          ${firstSlide.url
            ? `<img src="${esc(firstSlide.url)}" alt="${esc(h.title)}" loading="lazy" referrerpolicy="no-referrer" />`
            : `<div style="display:flex;align-items:center;justify-content:center;height:100%;color:#94A3B8;font-size:0.8rem;">No Preview Image</div>`}
          <div class="hw-badge-stack">${tagsHtml}</div>
          ${photoCount > 1
            ? `<button type="button" class="hw-nav-btn hw-nav-prev" data-hw-prev="${idx}" aria-label="Previous image">‹</button><button type="button" class="hw-nav-btn hw-nav-next" data-hw-next="${idx}" aria-label="Next image">›</button>`
            : ''}
          ${hasPlan && photoCount > 1
            ? `<button type="button" class="hw-flip-btn" data-hw-flip="${idx}" title="Switch between Floor Plan and Exterior/Interior Photo">📷 Photo ⇄</button>`
            : ''}
          ${photoCount > 1 ? `<span class="hw-img-cnt">1 / ${photoCount}</span>` : ''}
        </div>
        <div class="hw-body">
          <div class="hw-region-line">
            <span>${esc(regMeta.label)} · ${esc(h.city)}</span>
            <span class="hw-val-badge ${v.cls}" data-testid="house-val-badge">${esc(v.label)} · ${deltaStr}</span>
          </div>
          <h3 class="hw-card-title" title="${esc(h.title)}">${esc(h.title)}</h3>
          <div class="hw-price-row">
            <span class="hw-price">${fmtMoneyMan(h.priceMan)}</span>
            <span class="hw-unit-px">${esc(unitPx)}</span>
          </div>
          ${(() => {
            const ph = KWI.priceHistory && KWI.priceHistory.get ? KWI.priceHistory.get(h.url) : null;
            if (!ph) return '';
            if (ph.isDrop) {
              return `<div style="display:flex;align-items:center;gap:0.4rem;flex-wrap:wrap;font-size:0.72rem;" data-testid="house-price-drop">` +
                `<span style="text-decoration:line-through;color:var(--kwi-ink-muted,#64748B);">${fmtMoneyMan(ph.p0)}</span>` +
                `<span style="font-weight:700;padding:0.1rem 0.45rem;border-radius:999px;background:rgba(21,128,61,0.14);color:#15803D;">📉 -${fmtMoneyMan(Math.abs(ph.diff))} (${ph.pct}%)</span>` +
              `</div>`;
            }
            if (ph.isNewToday) {
              return `<div style="font-size:0.69rem;"><span style="font-weight:700;padding:0.08rem 0.45rem;border-radius:999px;background:rgba(37,99,235,0.13);color:#1D4ED8;">✨ New Today</span></div>`;
            }
            return '';
          })()}
          <div class="hw-val-strip" data-testid="house-val-strip">
            <div class="hw-val-strip-row">
              <span style="color:var(--kwi-ink-muted,#64748B);">Est. Fair Value</span>
              <span style="font-weight:700;color:var(--kwi-ink,#0F172A);">${fmtMoneyMan(v.fairMan)} <span style="opacity:0.78;">(${deltaStr})</span></span>
            </div>
            ${v.mlitLandMan > 0 ? `
              <div class="hw-val-floor${v.belowLandFloor ? ' is-steal' : ''}">
                ${v.belowLandFloor
                  ? `★ Priced near/below MLIT Land Floor (~${fmtMoneyMan(v.mlitLandMan)})`
                  : `MLIT Land Floor: ~${fmtMoneyMan(v.mlitLandMan)} (${esc(h.city)} median)`}
              </div>
            ` : `
              <div class="hw-val-floor">${esc(v.iqrPos)} · ${esc(v.cohortLabel)}</div>
            `}
          </div>
          <div class="hw-specs">
            <div class="hw-spec-item"><span class="hw-spec-k">Land</span><span class="hw-spec-v">${h.landSqm ? `${h.landSqm.toFixed(1)} m² (${h.landTsubo}t)` : '—'}</span></div>
            <div class="hw-spec-item"><span class="hw-spec-k">Building</span><span class="hw-spec-v">${h.bldgSqm ? `${h.bldgSqm.toFixed(1)} m²` : '—'}</span></div>
            <div class="hw-spec-item"><span class="hw-spec-k">Layout</span><span class="hw-spec-v">${esc(h.layout || '—')}</span></div>
            <div class="hw-spec-item"><span class="hw-spec-k">Built</span><span class="hw-spec-v">${esc(h.built || '—')}</span></div>
          </div>
          <div class="hw-loc">
            <div>📍 ${esc(h.address)}</div>
            ${h.station ? `<div>🚆 ${esc(h.station)}</div>` : ''}
          </div>
          <div class="hw-actions">
            <a href="${esc(h.url)}" target="_blank" rel="noopener noreferrer" class="hw-btn-primary">Official SUUMO Listing ↗</a>
            <button type="button" class="hw-btn-sec" data-hw-open="${idx}">${hasPlan ? '📐 Plan & Value' : '📊 Valuation'}</button>
          </div>
        </div>
      </article>
    `;
  }

  function renderWorkspace(root) {
    injectStyles();
    if (!housesData) {
      root.innerHTML = `
        <div class="hw-hero">
          <div class="hw-eyebrow">Private Office Curated Detached Inventory</div>
          <h2 class="hw-title">Waterfront &amp; Designer Houses</h2>
          <p class="hw-sub">Loading verified waterfront villas and architect-designed houses across Shonan, Yokohama Bay, Tokyo Bay, and Chiba/Boso Coast…</p>
        </div>
      `;
      loadData().then(() => {
        if (KWI.state.tab === 'houses') renderWorkspace(root);
      });
      return;
    }

    const all = housesData.houses || [];
    const stats = housesData.stats || {};
    const fresh = fmtFreshness(housesData.updatedAt);
    const filtered = filterAndSort(all);
    const visible = ui.showAll ? filtered : filtered.slice(0, 24);
    const medPrice = median(filtered.map(h => h.priceMan).filter(Boolean));

    const catCounts = {
      all: all.length,
      waterfront: all.filter(h => (h.tags || []).includes('waterfront')).length,
      designer: all.filter(h => (h.tags || []).includes('designer')).length,
      luxury: all.filter(h => (h.tags || []).includes('luxury')).length,
      new: all.filter(h => (h.tags || []).includes('new')).length,
    };

    const valCounts = {
      strong: all.filter(h => h._val && h._val.tier === 'strong').length,
      good: all.filter(h => h._val && h._val.tier === 'good').length,
      fair: all.filter(h => h._val && h._val.tier === 'fair').length,
      premium: all.filter(h => h._val && h._val.tier === 'premium').length,
      overpriced: all.filter(h => h._val && h._val.tier === 'overpriced').length,
    };
    const goodOrStrongTotal = valCounts.strong + valCounts.good;

    root.innerHTML = `
      <section class="hw-hero" data-testid="houses-hero">
        <div class="hw-hero-top">
          <div>
            <div class="hw-eyebrow">Private Office · Curated Detached Residences &amp; Valuation</div>
            <h2 class="hw-title">Waterfront &amp; Designer Houses</h2>
            <p class="hw-sub">Live detached residences across Shonan Coast, Yokohama Bay &amp; Bluff, Tokyo Bay designer wards, and Chiba/Boso Coast — scored against age-adjusted city peer IQR benchmarks and official MLIT coastal land floors.</p>
          </div>
          <div class="hw-fresh ${fresh.cls}" data-testid="houses-freshness"><span class="dot"></span><span>${esc(fresh.text)}</span></div>
        </div>
        <div class="hw-kpi-grid">
          <div class="hw-kpi">
            <div class="hw-kpi-lbl">Curated Inventory</div>
            <div class="hw-kpi-val">${(stats.total || all.length).toLocaleString()}</div>
            <div class="hw-kpi-note">${(stats.withFloorPlan || 0).toLocaleString()} verified floor plans</div>
          </div>
          <div class="hw-kpi">
            <div class="hw-kpi-lbl">Strong &amp; Good Value</div>
            <div class="hw-kpi-val" style="color:#4ADE80;">${goodOrStrongTotal.toLocaleString()}</div>
            <div class="hw-kpi-note">${valCounts.strong} Strong · ${valCounts.good} Good Value</div>
          </div>
          <div class="hw-kpi">
            <div class="hw-kpi-lbl">Overpriced / Premium</div>
            <div class="hw-kpi-val" style="color:#FCA5A5;">${valCounts.overpriced.toLocaleString()} <span style="font-size:0.85rem;color:#FCD34D;font-weight:600;">/ ${valCounts.premium}</span></div>
            <div class="hw-kpi-note">${valCounts.fair} Fair Market inside IQR</div>
          </div>
          <div class="hw-kpi">
            <div class="hw-kpi-lbl">Filtered Median Price</div>
            <div class="hw-kpi-val">${medPrice ? fmtMoneyMan(medPrice) : '—'}</div>
            <div class="hw-kpi-note">${filtered.length.toLocaleString()} matching homes</div>
          </div>
        </div>
      </section>

      ${ui.showMethod ? `
        <section class="hw-method-box" data-testid="houses-valuation-method">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
            <strong>ⓘ How Waterfront &amp; Designer House Valuation Works</strong>
            <button type="button" class="hw-btn-sec" id="hw-close-method" style="padding:0.2rem 0.55rem;font-size:0.72rem;">Hide</button>
          </div>
          <p style="margin:0.4rem 0 0;">Each house is scored against its <strong>city peer cohort</strong> (or regional cohort when fewer than 8 city comps exist) using an <strong>age-adjusted effective area</strong> (<code>60% land + 40–100% building</code> weighted by build year so new architect-designed homes are not unfairly penalized against old tear-downs). For all 11 Shonan &amp; Chiba coastal cities, we also show the official <strong>MLIT Land Floor</strong> (lot tsubo × real MLIT median ¥/tsubo).</p>
          <div class="hw-method-grid">
            <div class="hw-method-item"><span class="hw-val-badge hw-val-strong">Strong Value</span><div style="margin-top:0.25rem;">≥15% below fair value &amp; below P25 (or near/below MLIT land floor).</div></div>
            <div class="hw-method-item"><span class="hw-val-badge hw-val-good">Good Value</span><div style="margin-top:0.25rem;">5%–15% below age-adjusted local peer median.</div></div>
            <div class="hw-method-item"><span class="hw-val-badge hw-val-fair">Fair Market</span><div style="margin-top:0.25rem;">Within -5% to +15% of peer median (inside IQR).</div></div>
            <div class="hw-method-item"><span class="hw-val-badge hw-val-premium">Premium Ask</span><div style="margin-top:0.25rem;">+15% to +35% above peer median (above P75).</div></div>
            <div class="hw-method-item"><span class="hw-val-badge hw-val-over">Overpriced</span><div style="margin-top:0.25rem;">≥35% above peer median or upper IQR outlier.</div></div>
          </div>
        </section>
      ` : ''}

      <section class="hw-toolbar" data-testid="houses-toolbar">
        <div class="hw-cat-row" role="group" aria-label="House Categories">
          ${[
            ['all', 'All Curated'],
            ['waterfront', '🌊 Waterfront & Ocean View'],
            ['designer', '🏛️ Designer & Architect'],
            ['luxury', '✨ Luxury Villas (¥100M+)'],
            ['new', '🏗️ New Build'],
          ].map(([k, lbl]) => `
            <button type="button" class="hw-cat-pill${ui.category === k ? ' is-active' : ''}" data-hw-cat="${k}" data-testid="hw-cat-${k}">
              <span>${lbl}</span><span class="hw-cat-cnt">${catCounts[k]}</span>
            </button>
          `).join('')}
        </div>

        <div class="hw-controls-row">
          <input type="search" id="hw-search" class="hw-input" placeholder="Search city, station, keyword (e.g. Hayama, 鎌倉, ガレージ)…" value="${esc(ui.query)}" data-testid="hw-search" />
          <select id="hw-value" class="hw-select" data-testid="hw-value" aria-label="Valuation Filter">
            <option value="all"${ui.value === 'all' ? ' selected' : ''}>All Valuations (${all.length})</option>
            <option value="good-or-strong"${ui.value === 'good-or-strong' ? ' selected' : ''}>🟢 Strong &amp; Good Value (${goodOrStrongTotal})</option>
            <option value="strong"${ui.value === 'strong' ? ' selected' : ''}>💎 Strong Value Only (${valCounts.strong})</option>
            <option value="fair"${ui.value === 'fair' ? ' selected' : ''}>🔵 Fair Market (${valCounts.fair})</option>
            <option value="premium"${ui.value === 'premium' ? ' selected' : ''}>🟡 Premium Ask (${valCounts.premium})</option>
            <option value="overpriced"${ui.value === 'overpriced' ? ' selected' : ''}>🔴 Overpriced (${valCounts.overpriced})</option>
          </select>
          <select id="hw-region" class="hw-select" data-testid="hw-region" aria-label="Region">
            <option value="all"${ui.region === 'all' ? ' selected' : ''}>All Kanto Regions</option>
            <option value="shonan"${ui.region === 'shonan' ? ' selected' : ''}>Shonan Coast (Kamakura · Zushi · Hayama)</option>
            <option value="yokohama"${ui.region === 'yokohama' ? ' selected' : ''}>Yokohama Bay &amp; Bluff</option>
            <option value="tokyo-bay"${ui.region === 'tokyo-bay' ? ' selected' : ''}>Tokyo Bay Designer (Minato · Koto · Shinagawa)</option>
            <option value="chiba"${ui.region === 'chiba' ? ' selected' : ''}>Chiba / Boso Coast</option>
          </select>
          <select id="hw-budget" class="hw-select" data-testid="hw-budget" aria-label="Budget">
            <option value="all"${ui.budget === 'all' ? ' selected' : ''}>Any Budget</option>
            <option value="u50"${ui.budget === 'u50' ? ' selected' : ''}>Up to ¥50M</option>
            <option value="50-100"${ui.budget === '50-100' ? ' selected' : ''}>¥50M – ¥100M</option>
            <option value="100-200"${ui.budget === '100-200' ? ' selected' : ''}>¥100M – ¥200M</option>
            <option value="200p"${ui.budget === '200p' ? ' selected' : ''}>¥200M+ Trophy Villas</option>
          </select>
          <select id="hw-sort" class="hw-select" data-testid="hw-sort" aria-label="Sort">
            <option value="featured"${ui.sort === 'featured' ? ' selected' : ''}>Sort: Featured (Designer &amp; Waterfront)</option>
            <option value="value-best"${ui.sort === 'value-best' ? ' selected' : ''}>Best Value (Most Undervalued First)</option>
            <option value="value-worst"${ui.sort === 'value-worst' ? ' selected' : ''}>Most Overpriced First</option>
            <option value="price-asc"${ui.sort === 'price-asc' ? ' selected' : ''}>Price: Low → High</option>
            <option value="price-desc"${ui.sort === 'price-desc' ? ' selected' : ''}>Price: High → Low</option>
            <option value="land-desc"${ui.sort === 'land-desc' ? ' selected' : ''}>Land Area: Largest First</option>
            <option value="bldg-desc"${ui.sort === 'bldg-desc' ? ' selected' : ''}>Building Area: Largest First</option>
            <option value="built-desc"${ui.sort === 'built-desc' ? ' selected' : ''}>Newest Built First</option>
          </select>
        </div>
        ${(() => {
          const chips = [];
          if (ui.category !== 'all') chips.push(['category', `Category: ${ui.category}`]);
          if (ui.value !== 'all') chips.push(['value', `Value: ${ui.value}`]);
          if (ui.region !== 'all') chips.push(['region', `Region: ${(REGION_META[ui.region] || {}).label || ui.region}`]);
          if (ui.budget !== 'all') chips.push(['budget', `Budget: ${ui.budget}`]);
          if (ui.query.trim()) chips.push(['query', `Search: "${ui.query.trim()}"`]);
          if (!chips.length) return '';
          return `<div class="hw-active-chips" data-testid="hw-active-chips">` +
            chips.map(([k, lbl]) => `<button type="button" class="hw-chip-rm" data-hw-rm="${k}">${esc(lbl)} ✕</button>`).join('') +
            `<button type="button" class="hw-chip-clear" id="hw-clear-all-chips" data-testid="hw-clear-all">Clear All</button>` +
          `</div>`;
        })()}
      </section>

      <div class="hw-meta-bar">
        <div>
          Showing <strong>${visible.length}</strong> of <strong>${filtered.length}</strong> curated houses · Floor plan shown first when verified
          <button type="button" class="hw-info-btn" id="hw-toggle-method" data-testid="hw-method-btn">ⓘ How Value is Scored</button>
        </div>
        <button type="button" class="hw-portal-chip" id="hw-open-drops">📉 House Price Drops</button>
      </div>

      ${visible.length ? `
        <div class="hw-grid" data-testid="houses-grid">
          ${visible.map((h, i) => renderCard(h, i)).join('')}
        </div>
      ` : `
        <div class="kwi-card" style="text-align:center;padding:2.5rem 1.5rem;">
          <div style="font-size:1.1rem;font-weight:700;margin-bottom:0.4rem;">No houses match these filters</div>
          <div style="font-size:0.84rem;color:var(--kwi-ink-muted,#64748B);margin-bottom:1rem;">Try broadening your valuation, budget, region, or category selection.</div>
          <button type="button" class="hw-more-btn" id="hw-reset-filters">Reset All Filters</button>
        </div>
      `}

      ${!ui.showAll && filtered.length > 24 ? `
        <div class="hw-more-wrap">
          <button type="button" class="hw-more-btn" id="hw-show-all" data-testid="hw-show-all">Show All ${filtered.length} Houses ↓</button>
        </div>
      ` : ''}

      <div class="hw-portal-links" style="margin-top:1.25rem;padding-top:0.85rem;border-top:1px solid var(--kwi-border,rgba(15,23,42,0.1));">
        <span style="font-size:0.74rem;color:var(--kwi-ink-muted,#64748B);font-weight:700;">Official Portals:</span>
        <a class="hw-portal-chip" href="https://suumo.jp/chukoikkodate/kanagawa/sc_kamakura/" target="_blank" rel="noopener noreferrer">SUUMO Shonan ↗</a>
        <a class="hw-portal-chip" href="https://www.homes.co.jp/kodate/kanagawa/list/" target="_blank" rel="noopener noreferrer">LIFULL HOME'S ↗</a>
        <a class="hw-portal-chip" href="https://www.athome.co.jp/kodate/kanagawa/list/" target="_blank" rel="noopener noreferrer">At Home ↗</a>
        <a class="hw-portal-chip" href="https://www.rehouse.co.jp/buy/kodate/" target="_blank" rel="noopener noreferrer">Mitsui Rehouse ↗</a>
      </div>
    `;

    // Bind events
    const methBtn = root.querySelector('#hw-toggle-method');
    if (methBtn) methBtn.addEventListener('click', () => { ui.showMethod = !ui.showMethod; renderWorkspace(root); });
    const closeMeth = root.querySelector('#hw-close-method');
    if (closeMeth) closeMeth.addEventListener('click', () => { ui.showMethod = false; renderWorkspace(root); });
    const dropsBtn = root.querySelector('#hw-open-drops');
    if (dropsBtn) dropsBtn.addEventListener('click', () => { if (KWI.dealAlerts && KWI.dealAlerts.open) KWI.dealAlerts.open('drops'); });

    root.querySelectorAll('[data-hw-rm]').forEach(b => {
      b.addEventListener('click', () => {
        const k = b.getAttribute('data-hw-rm');
        if (k === 'query') ui.query = '';
        else ui[k] = 'all';
        ui.showAll = false;
        renderWorkspace(root);
      });
    });
    const clearChipsBtn = root.querySelector('#hw-clear-all-chips');
    if (clearChipsBtn) {
      clearChipsBtn.addEventListener('click', () => {
        ui.category = 'all'; ui.value = 'all'; ui.region = 'all'; ui.budget = 'all'; ui.query = ''; ui.showAll = false;
        renderWorkspace(root);
      });
    }

    root.querySelectorAll('[data-hw-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        ui.category = btn.getAttribute('data-hw-cat');
        ui.showAll = false;
        renderWorkspace(root);
      });
    });

    const valEl = root.querySelector('#hw-value');
    if (valEl) valEl.addEventListener('change', () => { ui.value = valEl.value; ui.showAll = false; renderWorkspace(root); });

    const regEl = root.querySelector('#hw-region');
    if (regEl) regEl.addEventListener('change', () => { ui.region = regEl.value; ui.showAll = false; renderWorkspace(root); });

    const budEl = root.querySelector('#hw-budget');
    if (budEl) budEl.addEventListener('change', () => { ui.budget = budEl.value; ui.showAll = false; renderWorkspace(root); });

    const sortEl = root.querySelector('#hw-sort');
    if (sortEl) sortEl.addEventListener('change', () => { ui.sort = sortEl.value; renderWorkspace(root); });

    const searchEl = root.querySelector('#hw-search');
    if (searchEl) {
      let timer = null;
      searchEl.addEventListener('input', () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          ui.query = searchEl.value;
          ui.showAll = false;
          renderWorkspace(root);
          const nextSearch = root.querySelector('#hw-search');
          if (nextSearch) {
            nextSearch.focus();
            nextSearch.setSelectionRange(nextSearch.value.length, nextSearch.value.length);
          }
        }, 160);
      });
    }

    const resetBtn = root.querySelector('#hw-reset-filters');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        ui.category = 'all'; ui.value = 'all'; ui.region = 'all'; ui.budget = 'all'; ui.query = ''; ui.showAll = false;
        renderWorkspace(root);
      });
    }

    const moreBtn = root.querySelector('#hw-show-all');
    if (moreBtn) {
      moreBtn.addEventListener('click', () => {
        ui.showAll = true;
        renderWorkspace(root);
      });
    }

    // Inline swipe, prev/next arrows, and flip button on every house card
    root.querySelectorAll('.hw-media[data-hw-open]').forEach(media => {
      const idx = Number(media.getAttribute('data-hw-open'));
      const item = visible[idx];
      if (!item) return;
      const gallery = buildHouseGallery(item);
      if (gallery.length <= 1) return;

      let cur = 0;
      const img = media.querySelector('img');
      const cnt = media.querySelector('.hw-img-cnt');
      const flipBtn = media.querySelector('[data-hw-flip]');

      const setSlide = (nextIdx) => {
        cur = (nextIdx + gallery.length) % gallery.length;
        const slide = gallery[cur];
        if (img) img.src = slide.url;
        media.classList.toggle('is-plan', slide.isPlan);
        media.setAttribute('data-showing', slide.isPlan ? 'plan' : 'photo');
        if (cnt) cnt.textContent = `${cur + 1} / ${gallery.length}`;
        if (flipBtn) flipBtn.textContent = slide.isPlan ? '📷 Photo ⇄' : '📐 Plan ⇄';
      };

      const prevBtn = media.querySelector('[data-hw-prev]');
      const nextBtn = media.querySelector('[data-hw-next]');
      if (prevBtn) prevBtn.addEventListener('click', e => { e.stopPropagation(); setSlide(cur - 1); });
      if (nextBtn) nextBtn.addEventListener('click', e => { e.stopPropagation(); setSlide(cur + 1); });
      if (flipBtn) flipBtn.addEventListener('click', e => { e.stopPropagation(); setSlide(cur === 0 ? 1 : 0); });
      attachSwipe(media, () => setSlide(cur + 1), () => setSlide(cur - 1));
    });

    // High-res Lightbox & Valuation Modal
    root.querySelectorAll('[data-hw-open]').forEach(el => {
      el.addEventListener('click', e => {
        if (e.target.closest('[data-hw-flip],[data-hw-prev],[data-hw-next]')) return;
        if (Date.now() - Number(el.dataset.hwSwipedAt || 0) < 350) return;
        const idx = Number(el.getAttribute('data-hw-open'));
        const item = visible[idx];
        if (item) openGalleryModal(item);
      });
    });
  }

  KWI.tabs = KWI.tabs || {};
  KWI.tabs.houses = {
    render: renderWorkspace,
    bind: function () {},
    onHydrated: function () {},
  };
  KWI.housesWorkspace = {
    focus: (region, query) => {
      if (region && REGION_META[region]) ui.region = region;
      if (typeof query === 'string') ui.query = query;
      ui.showAll = false;
      KWI.navigate('houses');
      setTimeout(() => {
        const root = document.getElementById('view-houses');
        if (root && KWI.state.tab === 'houses') renderWorkspace(root);
      }, 120);
    },
  };

  // Preload silently in background so switching to the tab feels instantaneous
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { setTimeout(loadData, 400); });
  } else {
    setTimeout(loadData, 400);
  }
})(window.KWI || (window.KWI = {}));
