/* ==========================================================================
   Kanto Waterfront Intelligence — Advanced Macro Projection & Quant Lab
   Mounts inside Workspace 5 (10Y Macro Trends)
   ========================================================================== */
(function (KWI) {
  'use strict';

  const PRESETS = {
    base: { label: 'Base Soft Landing', horizon: 10, boj: 1.0, fx: 145, cpi: 2.0, impulse: 1.0, vol: 6.5 },
    bull: { label: 'Global Capital Bull', horizon: 10, boj: 0.75, fx: 160, cpi: 2.4, impulse: 3.0, vol: 7.5 },
    bear: { label: 'BoJ Rate Shock Bear', horizon: 10, boj: 2.25, fx: 120, cpi: 1.2, impulse: -1.5, vol: 10.5 },
    stag: { label: 'Weak-Yen Stagflation', horizon: 10, boj: 1.5, fx: 175, cpi: 3.5, impulse: 0.5, vol: 9.0 },
  };

  const sim = {
    target: 'agg:wangan',
    basis: 'nominal', // nominal | real | usd
    preset: 'base',
    horizon: 10,
    boj: 1.0,
    fx: 145,
    cpi: 2.0,
    impulse: 1.0,
    vol: 6.5,
    hmCurrency: 'USD',
  };

  // Register plain-English (i) explainers for the new macro/quant tools
  function registerExplainers() {
    if (!KWI.explainers) return;
    Object.assign(KWI.explainers, {
      'macro-cone': {
        cat: 'Forward Projection',
        title: 'Forward Price Projection & P10/P50/P90 Fan Cone',
        plain: 'Projects where Tokyo Bay or coastal property prices could head over the next 3–15 years using a shaded probability cone: P50 is the central Base Path, P90 is the Bull upper band, and P10 is the Bear downside stress band.',
        why: 'Single-line forecasts pretend the future is certain. A probability cone shows both expected growth and realistic upside/downside ranges under different Bank of Japan rate and Yen scenarios.',
        how: 'Pick any region, tower, or coastal city, click a macro preset (Base, Bull, Bear, Stagflation) or drag the sliders, and switch between Nominal JPY, Real (CPI), and USD (FX-Adjusted) views.',
        related: ['boj-sensitivity', 'cagr', 'quant-risk-return'],
      },
      'boj-sensitivity': {
        cat: 'Stress Testing',
        title: 'BoJ Rate × USD/JPY FX Sensitivity Matrix',
        plain: 'A 5×5 stress-test grid showing your projected 5-year total return across combinations of Bank of Japan interest rates (0.5% to 2.5%) and USD/JPY exchange rates (¥120 to ¥180).',
        why: 'For international buyers, a stronger Yen (e.g., ¥148 → ¥125) boosts your USD return even if JPY prices stay flat, whereas higher BoJ mortgage rates put downward pressure on local buyer affordability.',
        how: 'Toggle between USD Return and JPY Return at the top right of the matrix to stress-test your exact currency exposure.',
        related: ['macro-cone', 'cagr'],
      },
      'quant-risk-return': {
        cat: 'Quantitative Analytics',
        title: 'Risk-Return Efficiency, Volatility & Max Drawdown',
        plain: 'Evaluates all 27 Kanto waterfront markets (Tokyo Bay, Yokohama, Shonan & Chiba) like institutional financial assets—comparing 10-year annualized growth (CAGR) against price volatility (σ), worst historical dip (Max Drawdown), and risk-adjusted return (Sharpe Proxy).',
        why: 'High growth with smooth, steady appreciation (top-left of the scatter plot) is far superior to choppy, illiquid markets with steep drawdowns.',
        how: 'Hover any dot on the efficiency scatter or sort the table by Sharpe Proxy, CAGR, Volatility, or Trend Z-Score to spot the most attractive risk-adjusted markets.',
        related: ['cagr', 'sharpe-ratio', 'max-drawdown'],
      },
      'cagr': {
        cat: 'Finance Metric',
        title: 'CAGR — Compound Annual Growth Rate',
        plain: 'The smooth yearly percentage growth rate that would take a property from its starting price to its ending price over a multi-year period.',
        why: 'Makes it easy to compare a 5-year projection against a 10-year historical track record or against stock/bond yields.',
        how: 'Example: +7.2% CAGR doubles a property’s value in roughly 10 years (Rule of 72).',
        related: ['sharpe-ratio', 'macro-cone'],
      },
      'sharpe-ratio': {
        cat: 'Quant Metric',
        title: 'Risk-Adjusted Return (Sharpe Proxy)',
        plain: 'Measures how much annualized growth (CAGR) a market delivered per unit of yearly price volatility (σ). Higher numbers mean smoother, more reliable compounding.',
        why: 'A market returning +8%/yr with low 5% swings (Sharpe ~1.4) is much safer to leverage with a mortgage than one swinging ±20% per year.',
        how: 'Above 1.0 = institutional-grade smooth compounder; 0.4–1.0 = solid growth; below 0 = volatile or declining.',
        related: ['cagr', 'max-drawdown'],
      },
      'max-drawdown': {
        cat: 'Risk Metric',
        title: 'Max Drawdown (Peak-to-Trough Dip)',
        plain: 'The largest percentage drop from a historical peak to a subsequent trough observed in official MLIT data between 2016 and 2026.',
        why: 'Shows realistic downside pain during slow quarters or sparse-volume coastal periods before the market recovered.',
        how: 'Prime Wangan districts show shallow drawdowns (-2% to -8%), while thinner rural Chiba towns show wider dips.',
        related: ['sharpe-ratio', 'liquidity'],
      },
    });
  }

  function getTargetSeries(t1) {
    const TSUBO = KWI.CONST.TSUBO_SQM;
    const wDists = t1.wanganDistricts || [];
    const cities = t1.coastalCities || [];
    const shonan = cities.filter(c => c.region === 'Shonan');
    const chiba = cities.filter(c => c.region === 'Chiba');
    const S = KWI.stats;

    const years = [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];
    let name = 'Tokyo Bay Wangan (Composite)';
    let unit = 'jpy_sqm';
    let color = 'var(--kwi-wangan)';
    let hist = [];
    let betaRate = -2.2; // sensitivity of annual % growth per +1% BoJ rate above 0.5%
    let betaFx = 0.08;   // sensitivity of JPY demand to weak yen

    if (sim.target === 'agg:wangan') {
      years.forEach(y => {
        const vals = wDists.map(d => d.curve && +d.curve[y]).filter(v => Number.isFinite(v) && v > 0);
        if (vals.length) hist.push({ x: y, y: S.median(vals) });
      });
    } else if (sim.target === 'agg:shonan') {
      name = 'Shonan Coast Land (Composite)';
      unit = 'jpy_tsubo';
      color = 'var(--kwi-shonan)';
      betaRate = -1.6;
      betaFx = 0.05;
      years.forEach(y => {
        const vals = shonan.map(c => c.curve && +c.curve[y]).filter(v => Number.isFinite(v) && v > 0);
        if (vals.length) hist.push({ x: y, y: S.median(vals) });
      });
    } else if (sim.target === 'agg:chiba') {
      name = 'Chiba / Boso Land (Composite)';
      unit = 'jpy_tsubo';
      color = 'var(--kwi-chiba)';
      betaRate = -1.1;
      betaFx = 0.03;
      years.forEach(y => {
        const vals = chiba.map(c => c.curve && +c.curve[y]).filter(v => Number.isFinite(v) && v > 0);
        if (vals.length) hist.push({ x: y, y: S.median(vals) });
      });
    } else if (sim.target.startsWith('tower:')) {
      const tw = KWI.data.getTower(sim.target.slice(6));
      if (tw) {
        name = tw.name;
        unit = 'jpy_sqm';
        color = 'var(--kwi-wangan)';
        betaRate = -2.4;
        betaFx = 0.09;
        Object.keys(tw.curve || {}).map(Number).sort((a, b) => a - b).forEach(y => {
          const v = +tw.curve[y];
          if (Number.isFinite(v) && v > 0) hist.push({ x: y, y: v });
        });
      }
    } else if (sim.target.startsWith('city:')) {
      const ct = KWI.data.getCoastalCity(sim.target.slice(5));
      if (ct) {
        name = ct.name + ' (' + ct.region + ')';
        unit = 'jpy_tsubo';
        color = ct.region === 'Shonan' ? 'var(--kwi-shonan)' : 'var(--kwi-chiba)';
        betaRate = ct.region === 'Shonan' ? -1.6 : -1.1;
        betaFx = ct.region === 'Shonan' ? 0.05 : 0.03;
        Object.keys(ct.curve || {}).map(Number).sort((a, b) => a - b).forEach(y => {
          const v = +ct.curve[y];
          if (Number.isFinite(v) && v > 0) hist.push({ x: y, y: v });
        });
      }
    }

    const base26 = hist.length ? hist[hist.length - 1].y : 180;
    const base16 = hist.length ? hist[0].y : base26;
    const spanY = hist.length > 1 ? Math.max(1, hist[hist.length - 1].x - hist[0].x) : 10;
    const histCagr = base16 > 0 ? (Math.pow(base26 / base16, 1 / spanY) - 1) * 100 : 3.5;

    return { name, unit, color, hist, base26, histCagr, betaRate, betaFx, TSUBO };
  }

  function computeDriftPct(meta, boj, fxTarget, cpi, impulse) {
    // Anchor drift: damped historical trend + inflation pass-through + BoJ rate sensitivity + FX inbound demand + structural impulse
    const fx0 = (KWI.state && KWI.state.fxRate) || 148.2;
    const histAnchor = Math.max(-1.0, Math.min(4.2, meta.histCagr * 0.38));
    const rateDrag = (boj - 0.75) * meta.betaRate;
    const fxBoost = ((fxTarget - fx0) / 10) * meta.betaFx * 3.0;
    const cpiPass = (cpi - 1.5) * 0.65;
    return histAnchor + rateDrag + fxBoost + cpiPass + impulse;
  }

  function buildFanSvg(meta, proj) {
    const esc = KWI.fmt.esc;
    const W = 720, H = 265, pad = { t: 18, r: 22, b: 30, l: 74 };
    const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;

    const allX = meta.hist.map(p => p.x).concat(proj.p50.map(p => p.x));
    const allY = meta.hist.map(p => p.v).concat(proj.p90.map(p => p.v), proj.p10.map(p => p.v));
    const xMin = Math.min(...allX), xMax = Math.max(...allX);
    const yLo = Math.max(0, Math.min(...allY) * 0.88);
    const yHi = Math.max(...allY) * 1.08 || 100;
    const sx = x => pad.l + ((x - xMin) / Math.max(1, xMax - xMin)) * iw;
    const sy = y => pad.t + ih - ((y - yLo) / Math.max(0.01, yHi - yLo)) * ih;

    const fmtY = v => {
      if (sim.basis === 'usd') return '$' + Math.round(v).toLocaleString('en-US');
      return v >= 100 ? '¥' + (v / 100).toFixed(1) + 'M' : '¥' + Math.round(v * 10) + 'k';
    };

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map(f => yLo + (yHi - yLo) * f);
    const xNow = sx(2026);
    const conePts = proj.p90.map(p => `${sx(p.x).toFixed(1)},${sy(p.v).toFixed(1)}`)
      .concat(proj.p10.slice().reverse().map(p => `${sx(p.x).toFixed(1)},${sy(p.v).toFixed(1)}`)).join(' ');
    const histLine = meta.hist.map(p => `${sx(p.x).toFixed(1)},${sy(p.v).toFixed(1)}`).join(' ');
    const p50Line = proj.p50.map(p => `${sx(p.x).toFixed(1)},${sy(p.v).toFixed(1)}`).join(' ');
    const p90Line = proj.p90.map(p => `${sx(p.x).toFixed(1)},${sy(p.v).toFixed(1)}`).join(' ');
    const p10Line = proj.p10.map(p => `${sx(p.x).toFixed(1)},${sy(p.v).toFixed(1)}`).join(' ');

    const xTicks = [];
    for (let y = xMin; y <= xMax; y += (xMax - xMin > 16 ? 4 : 2)) xTicks.push(y);
    if (xTicks[xTicks.length - 1] !== xMax) xTicks.push(xMax);

    const endP90 = proj.p90[proj.p90.length - 1];
    const endP50 = proj.p50[proj.p50.length - 1];
    const endP10 = proj.p10[proj.p10.length - 1];

    return (
      `<svg viewBox="0 0 ${W} ${H}" class="kwi-chart-svg" role="img" aria-label="${esc(meta.name)} forward projection fan chart">` +
        yTicks.map(v => `<line x1="${pad.l}" y1="${sy(v).toFixed(1)}" x2="${W - pad.r}" y2="${sy(v).toFixed(1)}" stroke="var(--kwi-border)" stroke-dasharray="3 3"/><text x="${pad.l - 8}" y="${(sy(v) + 4).toFixed(1)}" text-anchor="end" font-size="10" fill="var(--kwi-ink-muted)" class="tabular-nums">${esc(fmtY(v))}</text>`).join('') +
        `<line x1="${xNow.toFixed(1)}" y1="${pad.t}" x2="${xNow.toFixed(1)}" y2="${H - pad.b}" stroke="var(--lux-gold)" stroke-width="1.4" stroke-dasharray="4 3"/>` +
        `<text x="${(xNow + 4).toFixed(1)}" y="${pad.t + 11}" font-size="9.5" font-weight="700" fill="var(--lux-gold)">2026 Forecast Start →</text>` +
        `<polygon points="${conePts}" fill="var(--lux-gold)" fill-opacity="0.16"/>` +
        `<polyline fill="none" stroke="var(--kwi-alpha)" stroke-width="1.6" stroke-dasharray="4 3" points="${p90Line}"/>` +
        `<polyline fill="none" stroke="var(--kwi-risk)" stroke-width="1.6" stroke-dasharray="4 3" points="${p10Line}"/>` +
        `<polyline fill="none" stroke="var(--lux-gold)" stroke-width="2.6" stroke-dasharray="6 3" points="${p50Line}"/>` +
        `<polyline fill="none" stroke="${meta.color}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" points="${histLine}"/>` +
        `<circle cx="${sx(endP50.x).toFixed(1)}" cy="${sy(endP50.v).toFixed(1)}" r="4.5" fill="var(--lux-gold)" stroke="var(--kwi-surface)" stroke-width="1.6"/>` +
        `<text x="${(sx(endP90.x) - 4).toFixed(1)}" y="${(sy(endP90.v) - 5).toFixed(1)}" text-anchor="end" font-size="9.5" font-weight="700" fill="var(--kwi-alpha)">P90 ${esc(fmtY(endP90.v))}</text>` +
        `<text x="${(sx(endP10.x) - 4).toFixed(1)}" y="${(sy(endP10.v) + 12).toFixed(1)}" text-anchor="end" font-size="9.5" font-weight="700" fill="var(--kwi-risk)">P10 ${esc(fmtY(endP10.v))}</text>` +
        xTicks.map(y => `<text x="${sx(y).toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="10" fill="var(--kwi-ink-muted)" class="tabular-nums">${y}</text>`).join('') +
      `</svg>`
    );
  }

  function computeQuantRows(t1) {
    const TSUBO = KWI.CONST.TSUBO_SQM;
    const fx16 = 108.8, fx26 = (KWI.state && KWI.state.fxRate) || 148.2;
    const rows = [];

    function analyze(kind, id, name, reg, curveObj, count) {
      const yrs = Object.keys(curveObj || {}).map(Number).filter(y => +curveObj[y] > 0).sort((a, b) => a - b);
      if (yrs.length < 3) return;
      const vals = yrs.map(y => +curveObj[y]);
      const p0 = vals[0], pN = vals[vals.length - 1];
      const span = Math.max(1, yrs[yrs.length - 1] - yrs[0]);
      const cagr = (Math.pow(pN / p0, 1 / span) - 1) * 100;
      const usdCagr = (Math.pow((pN / fx26) / (p0 / fx16), 1 / span) - 1) * 100;

      // Annualized log-return volatility
      const rets = [];
      for (let i = 1; i < vals.length; i++) {
        const dt = Math.max(1, yrs[i] - yrs[i - 1]);
        rets.push(((vals[i] / vals[i - 1]) - 1) / Math.sqrt(dt) * 100);
      }
      const meanR = rets.reduce((a, b) => a + b, 0) / rets.length;
      const variance = rets.reduce((a, r) => a + Math.pow(r - meanR, 2), 0) / Math.max(1, rets.length - 1);
      const vol = Math.sqrt(variance);
      const sharpe = vol > 0.5 ? (cagr - 0.5) / vol : 0;

      // Max Drawdown
      let peak = vals[0], maxDd = 0;
      vals.forEach(v => {
        if (v > peak) peak = v;
        const dd = ((v - peak) / peak) * 100;
        if (dd < maxDd) maxDd = dd;
      });

      // Trendline Z-score (current price vs linear trend of log-prices)
      const meanV = vals.reduce((a, b) => a + b, 0) / vals.length;
      const sdV = Math.sqrt(vals.reduce((a, v) => a + Math.pow(v - meanV, 2), 0) / vals.length) || 1;
      const zNow = (pN - meanV) / sdV;

      rows.push({ kind, id, name, reg, cagr, usdCagr, vol, sharpe, maxDd, zNow, count: count || 0, pN, unit: kind === 'wangan' ? 'sqm' : 'tsubo' });
    }

    (t1.wanganDistricts || []).forEach(d => analyze('wangan', d.id, d.name, 'Wangan', d.curve, d.count));
    (t1.coastalCities || []).forEach(c => analyze('coastal', c.code, c.name, c.region, c.curve, c.count));
    return rows.sort((a, b) => b.sharpe - a.sharpe);
  }

  function buildEfficiencyScatter(rows) {
    const esc = KWI.fmt.esc;
    const W = 700, H = 250, pad = { t: 18, r: 24, b: 36, l: 58 };
    const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
    const maxV = Math.max(20, ...rows.map(r => r.vol)) * 1.08;
    const minC = Math.min(-3, ...rows.map(r => r.cagr)) - 1;
    const maxC = Math.max(10, ...rows.map(r => r.cagr)) + 1;
    const sx = v => pad.l + (v / maxV) * iw;
    const sy = c => pad.t + ih - ((c - minC) / (maxC - minC)) * ih;
    const col = r => r.reg === 'Wangan' ? 'var(--kwi-wangan)' : r.reg === 'Shonan' ? 'var(--kwi-shonan)' : 'var(--kwi-chiba)';

    const y0 = sy(0);
    return (
      `<svg viewBox="0 0 ${W} ${H}" class="kwi-chart-svg" role="img" aria-label="Risk vs Return Efficiency Scatter">` +
        `<rect x="${pad.l}" y="${pad.t}" width="${(iw * 0.45).toFixed(1)}" height="${Math.max(0, y0 - pad.t).toFixed(1)}" fill="var(--kwi-alpha)" fill-opacity="0.06"/>` +
        `<text x="${pad.l + 8}" y="${pad.t + 14}" font-size="9.5" font-weight="700" fill="var(--kwi-alpha)">Sweet Spot: High Return / Lower Volatility</text>` +
        `<line x1="${pad.l}" y1="${y0.toFixed(1)}" x2="${W - pad.r}" y2="${y0.toFixed(1)}" stroke="var(--kwi-border-strong)" stroke-dasharray="4 3"/>` +
        [0, 0.25, 0.5, 0.75, 1].map(f => {
          const c = minC + (maxC - minC) * f;
          return `<line x1="${pad.l}" y1="${sy(c).toFixed(1)}" x2="${W - pad.r}" y2="${sy(c).toFixed(1)}" stroke="var(--kwi-border)" stroke-dasharray="2 3"/><text x="${pad.l - 7}" y="${(sy(c) + 4).toFixed(1)}" text-anchor="end" font-size="10" fill="var(--kwi-ink-muted)">${c.toFixed(0)}%</text>`;
        }).join('') +
        [0, 0.25, 0.5, 0.75, 1].map(f => {
          const v = maxV * f;
          return `<text x="${sx(v).toFixed(1)}" y="${H - 16}" text-anchor="middle" font-size="10" fill="var(--kwi-ink-muted)">${v.toFixed(0)}% σ</text>`;
        }).join('') +
        `<text x="${(pad.l + iw / 2).toFixed(1)}" y="${H - 3}" text-anchor="middle" font-size="9.5" font-weight="600" fill="var(--kwi-ink-muted)">Annualized Volatility (σ) →</text>` +
        rows.map(r => {
          const cx = sx(r.vol).toFixed(1), cy = sy(r.cagr).toFixed(1);
          const rad = (4.5 + Math.min(5, Math.sqrt(r.count) / 14)).toFixed(1);
          return `<g class="lux-q-dot" data-q-kind="${r.kind}" data-q-id="${esc(r.id)}" style="cursor:pointer;"><circle cx="${cx}" cy="${cy}" r="${rad}" fill="${col(r)}" fill-opacity="0.86" stroke="var(--kwi-surface)" stroke-width="1.5"><title>${esc(r.name)} (${esc(r.reg)}) · CAGR ${r.cagr.toFixed(1)}% · Vol ${r.vol.toFixed(1)}% · Sharpe ${r.sharpe.toFixed(2)} · MaxDD ${r.maxDd.toFixed(1)}%</title></circle><text x="${(Number(cx) + 6).toFixed(1)}" y="${(Number(cy) + 3).toFixed(1)}" font-size="8.5" fill="var(--kwi-ink-secondary)">${esc(r.name.split(' ')[0])}</text></g>`;
        }).join('') +
      `</svg>`
    );
  }

  function renderMacroLab(hostEl) {
    if (!hostEl) return;
    registerExplainers();
    const F = KWI.fmt, esc = F.esc;
    const t1 = KWI.data.tier1 || {};
    const towers = t1.towers || [], cities = t1.coastalCities || [];

    const targetOpts =
      `<optgroup label="Regional Composites">` +
        `<option value="agg:wangan"${sim.target === 'agg:wangan' ? ' selected' : ''}>Tokyo Bay &amp; Yokohama (All 16 Districts)</option>` +
        `<option value="agg:shonan"${sim.target === 'agg:shonan' ? ' selected' : ''}>Shonan Coast Land (4 Cities)</option>` +
        `<option value="agg:chiba"${sim.target === 'agg:chiba' ? ' selected' : ''}>Chiba / Boso Land (7 Cities)</option>` +
      `</optgroup>` +
      `<optgroup label="Tokyo Bay &amp; Yokohama Towers (33)">` +
        towers.map(t => `<option value="tower:${esc(t.id)}"${sim.target === 'tower:' + t.id ? ' selected' : ''}>${esc(t.name)}</option>`).join('') +
      `</optgroup>` +
      `<optgroup label="Coastal Cities (11)">` +
        cities.map(c => `<option value="city:${esc(c.code)}"${sim.target === 'city:' + c.code ? ' selected' : ''}>${esc(c.name)} (${esc(c.region)})</option>`).join('') +
      `</optgroup>`;

    const qRows = computeQuantRows(t1);

    hostEl.innerHTML =
      `<div class="kwi-stack">` +
        /* MODULE 1: Forward Projection & Monte Carlo Fan Cone */
        `<section class="kwi-card lux-dossier-card" data-testid="macro-projection-lab">` +
          `<div class="kwi-card-header">` +
            `<div><div class="kwi-eyebrow">Forward Scenario Engine · 2026–2041</div><h3 class="kwi-card-title">Forward Price Projection &amp; P10/P50/P90 Fan Cone ${KWI.makeInfoBtn ? KWI.makeInfoBtn('macro-cone') : ''}</h3></div>` +
            `<div class="flex gap-1.5 flex-wrap">` +
              Object.keys(PRESETS).map(k => `<button type="button" class="kwi-pill${sim.preset === k ? ' is-active' : ''}" data-ml-preset="${k}">${esc(PRESETS[k].label)}</button>`).join('') +
            `</div>` +
          `</div>` +
          `<div class="flex justify-between items-center gap-2 flex-wrap mb-3">` +
            `<select id="ml-target" class="kwi-select kwi-select-inline" style="min-width:260px;" aria-label="Select projection target">${targetOpts}</select>` +
            `<div class="flex gap-1 flex-wrap">` +
              [['nominal', 'Nominal JPY'], ['real', 'Real JPY (CPI)'], ['usd', 'USD (FX-Adjusted)']].map(b =>
                `<button type="button" class="kwi-pill${sim.basis === b[0] ? ' is-active' : ''}" data-ml-basis="${b[0]}">${b[1]}</button>`
              ).join('') +
            `</div>` +
          `</div>` +
          `<div class="lux-macro-grid">` +
            `<div class="lux-macro-controls">` +
              `<div><div class="flex justify-between text-xs mb-1"><span>Projection Horizon</span><strong class="tabular-nums" id="ml-o-horizon"></strong></div><input id="ml-horizon" type="range" class="kwi-slider" min="3" max="15" step="1" value="${sim.horizon}"/></div>` +
              `<div><div class="flex justify-between text-xs mb-1"><span>BoJ Policy Rate Target</span><strong class="tabular-nums" id="ml-o-boj"></strong></div><input id="ml-boj" type="range" class="kwi-slider" min="0.25" max="3.0" step="0.05" value="${sim.boj}"/></div>` +
              `<div><div class="flex justify-between text-xs mb-1"><span>Target USD/JPY Rate</span><strong class="tabular-nums" id="ml-o-fx"></strong></div><input id="ml-fx" type="range" class="kwi-slider" min="110" max="180" step="1" value="${sim.fx}"/></div>` +
              `<div><div class="flex justify-between text-xs mb-1"><span>Japan CPI Inflation</span><strong class="tabular-nums" id="ml-o-cpi"></strong></div><input id="ml-cpi" type="range" class="kwi-slider" min="0" max="4.5" step="0.1" value="${sim.cpi}"/></div>` +
              `<div><div class="flex justify-between text-xs mb-1"><span>Demand / Supply Impulse</span><strong class="tabular-nums" id="ml-o-impulse"></strong></div><input id="ml-impulse" type="range" class="kwi-slider" min="-3" max="4" step="0.25" value="${sim.impulse}"/></div>` +
              `<div><div class="flex justify-between text-xs mb-1"><span>Annual Volatility (σ)</span><strong class="tabular-nums" id="ml-o-vol"></strong></div><input id="ml-vol" type="range" class="kwi-slider" min="3" max="16" step="0.5" value="${sim.vol}"/></div>` +
            `</div>` +
            `<div class="flex flex-col gap-3">` +
              `<div id="ml-kpis" class="kwi-grid-4"></div>` +
              `<div id="ml-fan-host" class="kwi-chart-wrap"></div>` +
            `</div>` +
          `</div>` +
        `</section>` +

        /* MODULE 2: BoJ Rate x USD/JPY FX Sensitivity Matrix */
        `<section class="kwi-card" data-testid="macro-sensitivity-matrix">` +
          `<div class="kwi-card-header">` +
            `<div><div class="kwi-eyebrow">Cross-Factor Stress Test · 5-Year Horizon</div><h3 class="kwi-card-title">BoJ Rate × USD/JPY FX Sensitivity Matrix ${KWI.makeInfoBtn ? KWI.makeInfoBtn('boj-sensitivity') : ''}</h3></div>` +
            `<div class="flex gap-1">` +
              `<button type="button" class="kwi-pill${sim.hmCurrency === 'USD' ? ' is-active' : ''}" data-ml-hm="USD">USD Total Return</button>` +
              `<button type="button" class="kwi-pill${sim.hmCurrency === 'JPY' ? ' is-active' : ''}" data-ml-hm="JPY">JPY Total Return</button>` +
            `</div>` +
          `</div>` +
          `<div id="ml-heatmap-host"></div>` +
        `</section>` +

        /* MODULE 3: Quantitative Risk-Return, Volatility & Sharpe Matrix */
        `<section class="kwi-card" data-testid="macro-quant-matrix">` +
          `<div class="kwi-card-header">` +
            `<div><div class="kwi-eyebrow">Institutional Quant Benchmark · 27 Kanto Markets</div><h3 class="kwi-card-title">Risk-Return Efficiency, Volatility &amp; Max Drawdown ${KWI.makeInfoBtn ? KWI.makeInfoBtn('quant-risk-return') : ''}</h3></div>` +
            `<span class="kwi-badge kwi-badge-neutral">2016–2026 MLIT Series</span>` +
          `</div>` +
          `<div class="kwi-chart-wrap mb-3">${buildEfficiencyScatter(qRows)}</div>` +
          `<div id="ml-quant-table-host"></div>` +
        `</section>` +
      `</div>`;

    function updateSim() {
      const meta = getTargetSeries(t1);
      const fx0 = (KWI.state && KWI.state.fxRate) || 148.2;
      const driftNom = computeDriftPct(meta, sim.boj, sim.fx, sim.cpi, sim.impulse);
      const driftReal = driftNom - sim.cpi;
      const rNom = driftNom / 100;
      const sig = sim.vol / 100;

      const convVal = (valJpy, yrOffset) => {
        if (sim.basis === 'real') return valJpy / Math.pow(1 + sim.cpi / 100, yrOffset);
        if (sim.basis === 'usd') {
          const fxY = fx0 + (sim.fx - fx0) * (yrOffset / Math.max(1, sim.horizon));
          const sqmJpy = meta.unit === 'jpy_tsubo' ? valJpy / meta.TSUBO : valJpy;
          return (sqmJpy * 10000) / fxY / KWI.CONST.SQFT_PER_SQM;
        }
        return valJpy;
      };

      const histConv = meta.hist.map(p => {
        let v = p.y;
        if (sim.basis === 'usd') {
          const fxH = 108.8 + (fx0 - 108.8) * Math.max(0, Math.min(1, (p.x - 2016) / 10));
          const sqmJpy = meta.unit === 'jpy_tsubo' ? v / meta.TSUBO : v;
          v = (sqmJpy * 10000) / fxH / KWI.CONST.SQFT_PER_SQM;
        } else if (sim.basis === 'real') {
          const cpiH = 100 + 14.6 * Math.max(0, Math.min(1, (p.x - 2016) / 10));
          v = v * (114.6 / cpiH);
        }
        return { x: p.x, v };
      });

      const p50 = [], p90 = [], p10 = [];
      for (let t = 0; t <= sim.horizon; t++) {
        const medJpy = meta.base26 * Math.exp((rNom - 0.5 * sig * sig * 0.25) * t);
        const hiJpy = meta.base26 * Math.exp(rNom * t + 1.2816 * sig * Math.sqrt(t));
        const loJpy = meta.base26 * Math.exp(rNom * t - 1.2816 * sig * Math.sqrt(t));
        p50.push({ x: 2026 + t, v: convVal(medJpy, t), jpy: medJpy });
        p90.push({ x: 2026 + t, v: convVal(hiJpy, t), jpy: hiJpy });
        p10.push({ x: 2026 + t, v: convVal(loJpy, t), jpy: loJpy });
      }

      const end50 = p50[p50.length - 1], end90 = p90[p90.length - 1], end10 = p10[p10.length - 1];
      const startV = p50[0].v;
      const cagrOut = startV > 0 ? (Math.pow(end50.v / startV, 1 / sim.horizon) - 1) * 100 : 0;
      const totPct = startV > 0 ? ((end50.v / startV) - 1) * 100 : 0;
      const impliedMort = (sim.boj + 0.45).toFixed(2);
      const stressLbl = sim.boj >= 2.0 ? 'Tight' : sim.boj >= 1.25 ? 'Moderate' : 'Accommodative';

      const setTxt = (id, v) => { const n = hostEl.querySelector('#' + id); if (n) n.textContent = v; };
      setTxt('ml-o-horizon', sim.horizon + ' yrs (to ' + (2026 + sim.horizon) + ')');
      setTxt('ml-o-boj', sim.boj.toFixed(2) + '%');
      setTxt('ml-o-fx', '¥' + sim.fx + '/USD');
      setTxt('ml-o-cpi', sim.cpi.toFixed(1) + '%/yr');
      setTxt('ml-o-impulse', (sim.impulse >= 0 ? '+' : '') + sim.impulse.toFixed(2) + '%/yr');
      setTxt('ml-o-vol', sim.vol.toFixed(1) + '% σ');

      const fmtUnit = v => sim.basis === 'usd'
        ? '$' + Math.round(v).toLocaleString('en-US') + '/sf'
        : (meta.unit === 'jpy_tsubo' ? F.ptsubo(v) : F.psqm(v));

      const kpiHost = hostEl.querySelector('#ml-kpis');
      if (kpiHost) {
        kpiHost.innerHTML =
          `<div class="lux-spec-cell"><div class="lux-spec-lbl">${2026 + sim.horizon} P50 Target</div><div class="lux-spec-val tabular-nums" style="font-size:1.05rem;color:var(--lux-gold);">${esc(fmtUnit(end50.v))}</div><div class="text-xs" style="color:var(--kwi-ink-muted);">${esc(F.signedDelta(totPct, 1))} total</div></div>` +
          `<div class="lux-spec-cell"><div class="lux-spec-lbl">Projected CAGR ${KWI.makeInfoBtn ? KWI.makeInfoBtn('cagr') : ''}</div><div class="lux-spec-val tabular-nums" style="font-size:1.05rem;color:${cagrOut >= 0 ? 'var(--kwi-alpha)' : 'var(--kwi-risk)'};">${esc(F.signedDelta(cagrOut, 1))}/yr</div><div class="text-xs" style="color:var(--kwi-ink-muted);">Real: ${esc(F.signedDelta(driftReal, 1))}/yr</div></div>` +
          `<div class="lux-spec-cell"><div class="lux-spec-lbl">P10 – P90 Range</div><div class="lux-spec-val tabular-nums" style="font-size:0.86rem;">${esc(fmtUnit(end10.v))} – ${esc(fmtUnit(end90.v))}</div><div class="text-xs" style="color:var(--kwi-ink-muted);">80% confidence cone</div></div>` +
          `<div class="lux-spec-cell"><div class="lux-spec-lbl">Implied Var. Mortgage</div><div class="lux-spec-val tabular-nums" style="font-size:1.05rem;">${impliedMort}%</div><div class="text-xs" style="color:var(--kwi-ink-muted);">Regime: ${stressLbl}</div></div>`;
      }

      const fanHost = hostEl.querySelector('#ml-fan-host');
      if (fanHost) {
        fanHost.innerHTML = buildFanSvg(Object.assign({}, meta, { hist: histConv }), { p50, p90, p10 });
      }

      // Update 5x5 Sensitivity Heatmap
      const hmHost = hostEl.querySelector('#ml-heatmap-host');
      if (hmHost) {
        const rates = [0.5, 1.0, 1.5, 2.0, 2.5];
        const fxs = [120, 135, 150, 165, 180];
        let tbl = `<div class="kwi-table-wrap"><table class="kwi-table lux-hm-table"><thead><tr><th>BoJ Rate \\ USD/JPY</th>${fxs.map(f => `<th class="align-center tabular-nums">¥${f}</th>`).join('')}</tr></thead><tbody>`;
        rates.forEach(r => {
          tbl += `<tr><td class="tabular-nums"><strong>${r.toFixed(2)}%</strong></td>`;
          fxs.forEach(fxT => {
            const dPct = computeDriftPct(meta, r, fxT, sim.cpi, sim.impulse);
            const jpy5 = (Math.pow(1 + dPct / 100, 5) - 1) * 100;
            const ret = sim.hmCurrency === 'USD' ? (((1 + jpy5 / 100) * (fx0 / fxT)) - 1) * 100 : jpy5;
            const bg = ret >= 25 ? 'rgba(21,115,85,0.28)' : ret >= 10 ? 'rgba(21,115,85,0.14)' : ret >= 0 ? 'rgba(176,141,87,0.14)' : ret >= -12 ? 'rgba(166,99,30,0.18)' : 'rgba(180,52,47,0.24)';
            const tc = ret >= 0 ? 'var(--kwi-alpha)' : 'var(--kwi-risk)';
            tbl += `<td class="align-center tabular-nums" style="background:${bg};color:${tc};font-weight:700;">${ret >= 0 ? '+' : ''}${ret.toFixed(1)}%</td>`;
          });
          tbl += `</tr>`;
        });
        tbl += `</tbody></table></div>`;
        hmHost.innerHTML = tbl;
      }
    }

    // Quant Table
    const qTableHost = hostEl.querySelector('#ml-quant-table-host');
    if (qTableHost && KWI.ui && KWI.ui.renderSortableTable) {
      KWI.ui.renderSortableTable(qTableHost, {
        testId: 'macro-quant-table',
        batchSize: 30,
        initialSort: { key: 'sharpe', dir: 'desc' },
        rows: qRows,
        columns: [
          { key: 'name', label: 'Market', sortType: 'string', render: r => `<strong>${esc(r.name)}</strong>` },
          { key: 'reg', label: 'Segment', sortType: 'string', render: r => `<span class="kwi-badge ${r.reg === 'Wangan' ? 'kwi-badge-wangan' : r.reg === 'Shonan' ? 'kwi-badge-shonan' : 'kwi-badge-chiba'}">${esc(r.reg)}</span>` },
          { key: 'cagr', label: '10Y CAGR', align: 'right', sortType: 'number', render: r => `<strong class="tabular-nums" style="color:${r.cagr >= 0 ? 'var(--kwi-alpha)' : 'var(--kwi-risk)'};">${esc(F.signedDelta(r.cagr, 1))}/yr</strong>` },
          { key: 'usdCagr', label: 'USD CAGR', align: 'right', sortType: 'number', render: r => `<span class="tabular-nums" style="color:${r.usdCagr >= 0 ? 'var(--kwi-alpha)' : 'var(--kwi-risk)'};">${esc(F.signedDelta(r.usdCagr, 1))}/yr</span>` },
          { key: 'vol', label: 'Volatility (σ)', align: 'right', sortType: 'number', render: r => `<span class="tabular-nums">${r.vol.toFixed(1)}%</span>` },
          { key: 'sharpe', label: 'Sharpe Proxy', align: 'right', sortType: 'number', render: r => `<span class="kwi-badge ${r.sharpe >= 0.8 ? 'kwi-badge-alpha' : r.sharpe >= 0 ? 'kwi-badge-neutral' : 'kwi-badge-risk'} tabular-nums">${r.sharpe.toFixed(2)}</span>` },
          { key: 'maxDd', label: 'Max Drawdown', align: 'right', sortType: 'number', render: r => `<span class="tabular-nums" style="color:${r.maxDd < -10 ? 'var(--kwi-risk)' : 'var(--kwi-ink-secondary)'};">${r.maxDd.toFixed(1)}%</span>` },
          { key: 'zNow', label: 'Trend Z-Score', align: 'right', sortType: 'number', render: r => `<span class="tabular-nums">${r.zNow >= 0 ? '+' : ''}${r.zNow.toFixed(2)}σ</span>` },
        ],
        onRowClick: r => KWI.navigate(r.kind, r.kind === 'wangan' ? { selectedWanganDistrict: r.id } : { selectedCoastalCity: r.id, selectedCoastalDistrict: '' }),
      });
    }

    // Bind controls
    const tSel = hostEl.querySelector('#ml-target');
    if (tSel) tSel.addEventListener('change', () => { sim.target = tSel.value; updateSim(); });

    hostEl.querySelectorAll('[data-ml-preset]').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.mlPreset;
      const pr = PRESETS[k];
      if (!pr) return;
      sim.preset = k;
      sim.horizon = pr.horizon; sim.boj = pr.boj; sim.fx = pr.fx; sim.cpi = pr.cpi; sim.impulse = pr.impulse; sim.vol = pr.vol;
      ['horizon', 'boj', 'fx', 'cpi', 'impulse', 'vol'].forEach(f => {
        const inp = hostEl.querySelector('#ml-' + f);
        if (inp) inp.value = sim[f];
      });
      hostEl.querySelectorAll('[data-ml-preset]').forEach(x => x.classList.toggle('is-active', x.dataset.mlPreset === k));
      updateSim();
    }));

    hostEl.querySelectorAll('[data-ml-basis]').forEach(b => b.addEventListener('click', () => {
      sim.basis = b.dataset.mlBasis;
      hostEl.querySelectorAll('[data-ml-basis]').forEach(x => x.classList.toggle('is-active', x.dataset.mlBasis === sim.basis));
      updateSim();
    }));

    hostEl.querySelectorAll('[data-ml-hm]').forEach(b => b.addEventListener('click', () => {
      sim.hmCurrency = b.dataset.mlHm;
      hostEl.querySelectorAll('[data-ml-hm]').forEach(x => x.classList.toggle('is-active', x.dataset.mlHm === sim.hmCurrency));
      updateSim();
    }));

    ['horizon', 'boj', 'fx', 'cpi', 'impulse', 'vol'].forEach(f => {
      const inp = hostEl.querySelector('#ml-' + f);
      if (inp) inp.addEventListener('input', () => {
        sim[f] = Number(inp.value);
        sim.preset = '';
        hostEl.querySelectorAll('[data-ml-preset]').forEach(x => x.classList.remove('is-active'));
        updateSim();
      });
    });

    hostEl.querySelectorAll('.lux-q-dot').forEach(g => g.addEventListener('click', () => {
      const k = g.dataset.qKind, id = g.dataset.qId;
      KWI.navigate(k, k === 'wangan' ? { selectedWanganDistrict: id } : { selectedCoastalCity: id, selectedCoastalDistrict: '' });
    }));

    updateSim();
  }

  KWI.macroLab = { render: renderMacroLab };
})(window.KWI || (window.KWI = {}));
