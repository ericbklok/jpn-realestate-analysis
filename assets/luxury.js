/* ==========================================================================
   Kanto Waterfront Intelligence — Luxury Media, Real Leaflet Maps & Portfolio
   ========================================================================== */
(function (KWI) {
  'use strict';

  const IMG = {
    hero: 'assets/images/hero_tokyo_bay_dusk.jpg',
    kachidoki: 'assets/images/wangan_kachidoki_tower.jpg',
    toyosu: 'assets/images/wangan_toyosu_penthouse.jpg',
    harumi: 'assets/images/wangan_harumi_waterfront.jpg',
    shibaura: 'assets/images/wangan_shibaura_canal.jpg',
    shonanFuji: 'assets/images/coastal_shonan_fuji.jpg',
    enoshimaSurf: 'assets/images/coastal_enoshima_surf.jpg',
    hayamaMarina: 'assets/images/shonan_hayama_marina.jpg',
    bosoVilla: 'assets/images/coastal_boso_villa.jpg',
    chibaBluff: 'assets/images/chiba_pacific_bluff.jpg',
  };

  const TOWER_IDS = new Set([
    'branz-toyosu', 'park-city-toyosu', 'city-towers-twin', 'city-towers-symbol', 'skyz-toyosu', 'bayz-toyosu',
    'w-comfort', 'proud-shinonome', 'brillia-ariake', 'city-tower-ariake',
    'park-tower-kachidoki', 'the-tokyo-towers', 'kachidoki-the-tower',
    'harumi-flag', 'deux-tours', 'capital-gate', 'world-city', 'shibaura-island',
    'city-towers-tokyo-bay', 'parkhouse-harumi-tiaro', 'parkhouse-harumi-chrono',
    'park-tower-harumi', 'global-front-tower', 'mid-tower-grand', 'century-park-tower',
    'yokohama-kitanaka', 'yokohama-front', 'mm-brillia-grande', 'mm-towers',
    'mm-blue-harbor', 'mm-mid-square', 'yokohama-nabule', 'yokohama-towers',
  ]);

  function getTowerPhoto(tower) {
    if (!tower) return IMG.hero;
    const id = String(tower.id || '').toLowerCase();
    if (TOWER_IDS.has(id)) return 'assets/images/towers/' + id + '.jpg';
    const area = String(tower.area || '').toLowerCase();
    if (area === 'minatomirai') return 'assets/images/towers/mm-mid-square.jpg';
    if (area === 'kitanaka' || area === 'yamashita') return 'assets/images/towers/yokohama-kitanaka.jpg';
    if (area === 'portside') return 'assets/images/towers/yokohama-nabule.jpg';
    if (area === 'yokohama-eki') return 'assets/images/towers/yokohama-front.jpg';
    if (area === 'kachidoki' || area === 'tsukishima' || area === 'tsukuda') return IMG.kachidoki;
    if (area === 'harumi') return IMG.harumi;
    if (area === 'shibaura' || area === 'konan') return IMG.shibaura;
    if (area === 'toyosu' || area === 'shinonome') return IMG.toyosu;
    return IMG.hero;
  }

  function getDistrictPhoto(distId) {
    const d = String(distId || '').toLowerCase();
    if (d === 'minatomirai') return 'assets/images/towers/mm-mid-square.jpg';
    if (d === 'kitanaka' || d === 'yamashita') return 'assets/images/towers/yokohama-kitanaka.jpg';
    if (d === 'portside') return 'assets/images/towers/yokohama-nabule.jpg';
    if (d === 'yokohama-eki') return 'assets/images/towers/yokohama-front.jpg';
    if (d === 'kachidoki' || d === 'tsukishima' || d === 'tsukuda') return IMG.kachidoki;
    if (d === 'harumi') return IMG.harumi;
    if (d === 'shibaura' || d === 'konan') return IMG.shibaura;
    if (d === 'toyosu' || d === 'shinonome' || d === 'tatsumi') return IMG.toyosu;
    return IMG.hero;
  }

  function getCityPhoto(city) {
    if (!city) return IMG.shonanFuji;
    const code = String(city.code || '');
    if (code === '14205') return IMG.enoshimaSurf;
    if (code === '14204') return IMG.shonanFuji;
    if (code === '14208' || code === '14301') return IMG.hayamaMarina;
    if (code === '12443' || code === '12205' || code === '12234' || code === '12226') return IMG.chibaBluff;
    return IMG.bosoVilla;
  }

  function getEntityPhoto(type, ent) {
    return type === 'tower' ? getTowerPhoto(ent) : getCityPhoto(ent);
  }

  KWI.media = {
    IMG,
    getTowerPhoto,
    getDistrictPhoto,
    getCityPhoto,
    getEntityPhoto,
  };

  /* ========================================================================
     Real Interactive Leaflet Cartography (Esri ArcGIS — Zero API Key)
     ======================================================================== */
  const BOUNDS = {
    all: [[34.93, 139.38], [35.73, 140.46]],
    wangan: [[35.622, 139.742], [35.675, 139.818]],
    yokohama: [[35.438, 139.612], [35.478, 139.652]],
    shonan: [[35.245, 139.44], [35.365, 139.63]],
    chiba: [[34.96, 139.78], [35.42, 140.45]],
  };

  const TOWER_SHORT = {
    'branz-toyosu': 'Branz Toyosu',
    'park-city-toyosu': 'PC Toyosu',
    'city-towers-twin': 'CT Twin',
    'city-towers-symbol': 'CT Symbol',
    'skyz-toyosu': 'SKYZ',
    'bayz-toyosu': 'BAYZ',
    'w-comfort': 'W-Comfort',
    'proud-shinonome': 'Proud Shinonome',
    'brillia-ariake': 'Brillia Mare',
    'city-tower-ariake': 'CT Ariake',
    'park-tower-kachidoki': 'PT Kachidoki',
    'the-tokyo-towers': 'Tokyo Towers',
    'kachidoki-the-tower': 'Kachidoki TT',
    'harumi-flag': 'HARUMI FLAG',
    'deux-tours': 'DEUX TOURS',
    'capital-gate': 'Capital Gate',
    'world-city': 'World City',
    'shibaura-island': 'Shibaura Island',
    'city-towers-tokyo-bay': 'CT Tokyo Bay',
    'parkhouse-harumi-tiaro': 'Harumi Tiaro',
    'parkhouse-harumi-chrono': 'Harumi Chrono',
    'park-tower-harumi': 'PT Harumi',
    'global-front-tower': 'Global Front',
    'mid-tower-grand': 'Mid Tower',
    'century-park-tower': 'Century Park',
    'yokohama-kitanaka': 'Kitanaka 58F',
    'yokohama-front': 'Yokohama Front',
    'mm-brillia-grande': 'Brillia MM',
    'mm-towers': 'M.M. Towers',
    'mm-blue-harbor': 'Blue Harbor',
    'mm-mid-square': 'MM Mid Square',
    'yokohama-nabule': 'Nabule 41F',
    'yokohama-towers': 'Yokohama Towers',
  };

  const TRANSIT_LINES = [
    { name: 'Tokyo Bay Aqua-Line', color: '#0284C7', weight: 3, dashArray: '7 5', coords: [[35.53, 139.77], [35.464, 139.874], [35.42, 139.92]] },
    { name: 'Shuto Bayshore Route', color: '#B08D57', weight: 2.5, dashArray: null, coords: [[35.45, 139.65], [35.55, 139.77], [35.628, 139.774], [35.635, 139.791], [35.646, 139.812], [35.64, 139.89], [35.65, 140.04]] },
    { name: 'JR Tokaido / Yokosuka Line', color: '#64748B', weight: 2, dashArray: '4 4', coords: [[35.681, 139.767], [35.628, 139.739], [35.466, 139.622], [35.354, 139.531], [35.339, 139.488]] },
    { name: 'JR Yokosuka Branch', color: '#64748B', weight: 2, dashArray: '4 4', coords: [[35.354, 139.531], [35.319, 139.55], [35.297, 139.58], [35.284, 139.665]] },
    { name: 'JR Uchibo Line', color: '#64748B', weight: 1.8, dashArray: '4 4', coords: [[35.613, 140.113], [35.58, 140.13], [35.381, 139.926], [35.302, 139.857], [35.043, 139.839], [34.996, 139.87], [35.115, 140.103]] },
    { name: 'JR Sotobo Line', color: '#64748B', weight: 1.8, dashArray: '4 4', coords: [[35.58, 140.13], [35.377, 140.369], [35.255, 140.386], [35.185, 140.352], [35.115, 140.103]] },
    { name: 'Tokyo Metro Yurakucho Line', color: '#C1A470', weight: 2.6, dashArray: null, coords: [[35.674, 139.77], [35.664, 139.784], [35.655, 139.796], [35.646, 139.826]] },
    { name: 'Toei Oedo Line', color: '#CE045B', weight: 2.4, dashArray: null, coords: [[35.663, 139.76], [35.659, 139.777], [35.664, 139.784], [35.672, 139.796]] },
    { name: 'Yurikamome Waterfront Line', color: '#00A4DB', weight: 2.4, dashArray: null, coords: [[35.622, 139.75], [35.628, 139.779], [35.634, 139.792], [35.641, 139.803], [35.646, 139.826]] },
    { name: 'Yokohama Minatomirai Line', color: '#0072BC', weight: 2.6, dashArray: null, coords: [[35.466, 139.622], [35.462, 139.627], [35.458, 139.632], [35.450, 139.636], [35.447, 139.642], [35.442, 139.650]] },
  ];

  function createTileLayer(style, isDark) {
    const L = window.L;
    if (style === 'satellite') {
      return L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 18,
        attribution: 'Imagery &copy; Esri, Maxar, Earthstar Geographics',
      });
    }
    if (style === 'voyager') {
      return L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 18,
        attribution: 'Map &copy; Esri, HERE, Garmin, OpenStreetMap',
      });
    }
    const baseName = isDark ? 'World_Dark_Gray_Base' : 'World_Light_Gray_Base';
    const refName = isDark ? 'World_Dark_Gray_Reference' : 'World_Light_Gray_Reference';
    return L.layerGroup([
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/' + baseName + '/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 16,
        attribution: 'Cartography &copy; Esri, HERE, Garmin',
      }),
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/' + refName + '/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 16,
      }),
    ]);
  }

  function pinColorAndText(type, ent, layer) {
    const F = KWI.fmt;
    const isT = type === 'tower';
    const p = isT ? +ent.medRecent : +ent.medSqm;
    const cnt = +ent.count || 0;
    const g = +ent.gain10y;

    let bg = '#12375C';
    if (layer === 'gain') {
      bg = !Number.isFinite(g) ? '#5A6572' : g < 0 ? '#B4342F' : g < 25 ? '#A6631E' : g < 60 ? '#146B65' : g < 95 ? '#12375C' : '#157355';
    } else if (layer === 'liquidity') {
      bg = cnt < 200 ? '#5A6572' : cnt < 350 ? '#146B65' : cnt < 600 ? '#12375C' : '#7C5821';
    } else {
      bg = p < 5 ? '#A6631E' : p < 50 ? '#146B65' : p < 195 ? '#1D4F80' : p < 245 ? '#0F2942' : '#7C5821';
    }

    let val = '';
    if (layer === 'gain') {
      val = F.signedDelta(g, 0);
    } else if (layer === 'liquidity') {
      val = F.num(cnt) + ' tx';
    } else {
      if (KWI.state && KWI.state.currency === 'USD') {
        const fx = KWI.state.fxRate || 150;
        const usdSf = (p * 10000) / fx / 10.7639;
        val = '$' + (usdSf >= 1000 ? (usdSf / 1000).toFixed(1) + 'k' : Math.round(usdSf));
      } else if (isT) {
        val = '¥' + (p / 100).toFixed(2) + 'M';
      } else {
        val = ent.medTsubo >= 100 ? '¥' + (ent.medTsubo / 100).toFixed(1) + 'M' : '¥' + Math.round(ent.medTsubo * 10) + 'k';
      }
    }
    return { bg, val };
  }

  function buildPopupHtml(type, ent) {
    const F = KWI.fmt;
    const esc = F.esc;
    const isT = type === 'tower';
    const bCls = isT ? 'kwi-badge-wangan' : ent.region === 'Shonan' ? 'kwi-badge-shonan' : 'kwi-badge-chiba';
    const sub = isT
      ? `${ent.ward} · Built ${ent.built} · ${ent.floors}F`
      : `${ent.districtCount} districts · ${ent.commute}`;
    const sv = KWI.watchlist && KWI.watchlist.has(type, isT ? ent.id : ent.code);
    const photo = getEntityPhoto(type, ent);

    return (
      `<div class="lux-popup-card">` +
        `<img class="lux-pop-img" src="${esc(photo)}" alt="${esc(ent.name)}" loading="lazy" />` +
        `<div class="lux-pop-body">` +
          `<span class="kwi-badge ${bCls}">${isT ? 'Wangan Tower' : esc(ent.region + ' Coast')}</span>` +
          `<div class="lux-pop-title">${esc(ent.name)}</div>` +
          `<div class="lux-pop-sub">${esc(sub)}</div>` +
          `<div class="km-tk tabular-nums">` +
            `<div><div class="km-tkl">${isT ? 'Rate' : 'Land'}</div><div class="km-tkv">${esc(isT ? F.psqm(ent.medRecent) : F.ptsubo(ent.medTsubo))}</div></div>` +
            `<div><div class="km-tkl">10Y Gain</div><div class="km-tkv">${esc(F.signedDelta(ent.gain10y))}</div></div>` +
            `<div><div class="km-tkl">Sales</div><div class="km-tkv">${esc(F.num(ent.count))}</div></div>` +
          `</div>` +
          `<div class="km-ta">` +
            `<button type="button" class="kwi-btn kwi-btn-compact kwi-btn-primary" data-lpop="drill">Inspect →</button>` +
            `<button type="button" class="kwi-btn kwi-btn-compact${sv ? ' is-active' : ''}" data-lpop="wl">${sv ? '★ Saved' : '☆ Watchlist'}</button>` +
            `<button type="button" class="kwi-btn kwi-btn-compact" data-lpop="arb">Arbitrage →</button>` +
          `</div>` +
        `</div>` +
      `</div>`
    );
  }

  function buildLegendHtml(layer, showTransit) {
    const F = KWI.fmt;
    const esc = F.esc;
    const usd = KWI.state && KWI.state.currency === 'USD';
    const items = layer === 'price'
      ? (usd
        ? [['#A6631E', '<$31/sf'], ['#146B65', '$31–310'], ['#1D4F80', '$310–1.2k'], ['#0F2942', '$1.2k–1.5k'], ['#7C5821', '≥$1.5k']]
        : [['#A6631E', '<¥50k/m²'], ['#146B65', '¥50–500k'], ['#1D4F80', '¥0.5–1.95M'], ['#0F2942', '¥1.95–2.45M'], ['#7C5821', '≥¥2.45M']])
      : layer === 'gain'
        ? [['#B4342F', '<0%'], ['#A6631E', '0–25%'], ['#146B65', '+25–60%'], ['#12375C', '+60–95%'], ['#157355', '≥+95%']]
        : [['#5A6572', '<200 tx'], ['#146B65', '200–350'], ['#12375C', '350–600'], ['#7C5821', '≥600 tx']];

    let h = `<div class="km-lr"><strong>${layer === 'price' ? 'Valuation:' : layer === 'gain' ? '10Y Growth:' : 'Liquidity:'}</strong>` +
      items.map(i => `<span class="km-sw"><span class="km-ds" style="background:${i[0]}"></span>${esc(i[1])}</span>`).join('') +
      `</div>`;
    if (showTransit) {
      h += `<div class="km-lr"><strong>Transit:</strong>` +
        [['#0284C7', 'dashed', 'Aqua-Line'], ['#B08D57', 'solid', 'Shuto'], ['#64748B', 'dotted', 'JR Lines'], ['#CE045B', 'solid', 'Subways']].map(t =>
          `<span class="km-sw"><span class="km-ls" style="border-top-style:${t[1]};border-top-color:${t[0]}"></span>${t[2]}</span>`
        ).join('') + `</div>`;
    }
    return h;
  }

  // Upgrade KWI.map.render with real Leaflet cartography (retaining fallback to SVG if L is unavailable)
  const origMapRender = KWI.map && KWI.map.render;
  const mapState = {
    zoom: 'all',
    layer: 'price',
    basemap: 'editorial',
    showTransit: true,
    selected: { type: 'tower', id: 'branz-toyosu' },
  };
  let activeCtrl = null;

  function renderRealMap(el, opts) {
    if (!el) return null;
    if (!window.L) return origMapRender ? origMapRender(el, opts) : null;
    if (activeCtrl && activeCtrl.destroy) activeCtrl.destroy();

    const L = window.L;
    const o = opts || {};
    const t1 = KWI.data.tier1 || {};
    const towers = t1.towers || [];
    const cities = t1.coastalCities || [];
    if (o.selectedEntity && o.selectedEntity.type && o.selectedEntity.id) {
      mapState.selected = { type: o.selectedEntity.type, id: o.selectedEntity.id };
    }

    const zLabels = [
      ['all', 'All Kanto', 'map-zoom-all'],
      ['wangan', 'Tokyo Bay Wangan', 'map-zoom-wangan'],
      ['yokohama', 'Yokohama Bay', 'map-zoom-yokohama'],
      ['shonan', 'Shonan Coast', 'map-zoom-shonan'],
      ['chiba', 'Chiba / Boso', 'map-zoom-chiba'],
    ];
    const lLabels = [['price', 'Price Rate'], ['gain', '10Y Gain %'], ['liquidity', 'Liquidity']];
    const bLabels = [['editorial', 'Editorial'], ['satellite', 'Satellite'], ['voyager', 'Streets']];

    el.innerHTML =
      `<div class="km-sh">` +
        `<div class="km-bar">` +
          `<div class="km-g">${zLabels.map(x => `<button type="button" class="kwi-pill${mapState.zoom === x[0] ? ' is-active' : ''}" data-testid="${x[2]}" data-mz="${x[0]}">${x[1]}</button>`).join('')}</div>` +
          `<div class="km-g">${bLabels.map(x => `<button type="button" class="kwi-pill${mapState.basemap === x[0] ? ' is-active' : ''}" data-mb="${x[0]}">${x[1]}</button>`).join('')}</div>` +
        `</div>` +
        `<div class="km-bar">` +
          `<div class="km-g">${lLabels.map(x => `<button type="button" class="kwi-pill${mapState.layer === x[0] ? ' is-active' : ''}" data-ml="${x[0]}">${x[1]}</button>`).join('')}` +
            `<button type="button" class="kwi-pill${mapState.showTransit ? ' is-active' : ''}" data-mt="1" aria-pressed="${mapState.showTransit}">Transit Corridors</button>` +
          `</div>` +
          `<span class="ka-sub">Scroll or pinch to zoom · Click any marker for private dossier</span>` +
        `</div>` +
        `<div id="kwi-leaflet-canvas" class="lux-map-canvas" data-testid="kanto-map-leaflet" aria-label="Interactive Kanto Waterfront Real Map"></div>` +
        `<div class="km-leg" data-mleg="1">${buildLegendHtml(mapState.layer, mapState.showTransit)}</div>` +
      `</div>`;

    const canvas = el.querySelector('#kwi-leaflet-canvas');
    const legEl = el.querySelector('[data-mleg]');
    const map = L.map(canvas, {
      zoomControl: true,
      scrollWheelZoom: false,
      attributionControl: true,
    });

    let tileLayer = createTileLayer(mapState.basemap, KWI.state && KWI.state.theme === 'dark').addTo(map);
    const transitGroup = L.layerGroup();
    TRANSIT_LINES.forEach(t => {
      L.polyline(t.coords, {
        color: t.color,
        weight: t.weight,
        opacity: 0.78,
        dashArray: t.dashArray || undefined,
      }).bindTooltip(t.name, { sticky: true, direction: 'top' }).addTo(transitGroup);
    });
    if (mapState.showTransit) transitGroup.addTo(map);

    const markerMap = new Map();

    function makeIcon(type, ent) {
      const pc = pinColorAndText(type, ent, mapState.layer);
      const id = type === 'tower' ? ent.id : ent.code;
      const isSel = mapState.selected.type === type && mapState.selected.id === id;
      const showLbl = type === 'city' || isSel;
      const shortName = type === 'city'
        ? ent.name.split(' ')[0]
        : (TOWER_SHORT[id] || ent.name.slice(0, 14));
      const html =
        `<div class="lux-pin${isSel ? ' is-selected' : ''}" style="--pin-bg:${pc.bg}">` +
          `<span class="lux-pin-dot"></span>` +
          `<span>${KWI.fmt.esc(pc.val)}</span>` +
          (showLbl ? `<span class="lux-pin-lbl">${KWI.fmt.esc(shortName)}</span>` : '') +
        `</div>`;
      return L.divIcon({
        className: 'lux-pin-wrap',
        html,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });
    }

    function addEntityMarker(type, ent) {
      if (!Number.isFinite(+ent.lat) || !Number.isFinite(+ent.lng)) return;
      const id = type === 'tower' ? ent.id : ent.code;
      const key = `${type}:${id}`;
      const m = L.marker([+ent.lat, +ent.lng], {
        icon: makeIcon(type, ent),
        zIndexOffset: mapState.selected.type === type && mapState.selected.id === id ? 600 : (type === 'city' ? 200 : 100),
      }).addTo(map);

      m.bindTooltip(KWI.fmt.esc(ent.name), { direction: 'top', offset: [0, -14], opacity: 0.94 });

      m.bindPopup(() => buildPopupHtml(type, ent), {
        maxWidth: 300,
        minWidth: 270,
        offset: [0, -10],
      });

      m.on('click', () => {
        select(type, id);
        const navP = type === 'tower'
          ? { selectedTowerId: ent.id, selectedWanganDistrict: ent.area }
          : { selectedCoastalCity: ent.code, selectedCoastalDistrict: '' };
        KWI.setState(navP, { silentRender: true });
        if (typeof o.onSelect === 'function') o.onSelect({ type, id });
      });

      m.on('popupopen', (ev) => {
        const popEl = ev.popup.getElement();
        if (!popEl) return;
        const navP = type === 'tower'
          ? { selectedTowerId: ent.id, selectedWanganDistrict: ent.area }
          : { selectedCoastalCity: ent.code, selectedCoastalDistrict: '' };
        const drillBtn = popEl.querySelector('[data-lpop="drill"]');
        const wlBtn = popEl.querySelector('[data-lpop="wl"]');
        const arbBtn = popEl.querySelector('[data-lpop="arb"]');
        if (drillBtn) drillBtn.onclick = () => KWI.navigate(type === 'tower' ? 'wangan' : 'coastal', navP);
        if (wlBtn) wlBtn.onclick = () => {
          const added = KWI.watchlist.toggle(type, id);
          wlBtn.textContent = added ? '★ Saved' : '☆ Watchlist';
          wlBtn.classList.toggle('is-active', added);
        };
        if (arbBtn) arbBtn.onclick = () => KWI.navigate('arbitrage', navP);
      });

      markerMap.set(key, { marker: m, type, ent });
    }

    cities.forEach(c => addEntityMarker('city', c));
    towers.forEach(t => addEntityMarker('tower', t));

    function refreshIcons() {
      markerMap.forEach(({ marker, type, ent }) => {
        const id = type === 'tower' ? ent.id : ent.code;
        const isSel = mapState.selected.type === type && mapState.selected.id === id;
        marker.setIcon(makeIcon(type, ent));
        marker.setZIndexOffset(isSel ? 600 : (type === 'city' ? 200 : 100));
      });
    }

    function setZoom(k, anim) {
      if (!BOUNDS[k]) return;
      mapState.zoom = k;
      el.querySelectorAll('[data-mz]').forEach(b => b.classList.toggle('is-active', b.dataset.mz === k));
      refreshIcons();
      if (anim === false) {
        map.fitBounds(BOUNDS[k], { padding: [26, 26] });
      } else {
        map.flyToBounds(BOUNDS[k], { padding: [26, 26], duration: 0.85 });
      }
    }

    function setBasemap(style) {
      mapState.basemap = style;
      el.querySelectorAll('[data-mb]').forEach(b => b.classList.toggle('is-active', b.dataset.mb === style));
      if (tileLayer) map.removeLayer(tileLayer);
      tileLayer = createTileLayer(style, KWI.state && KWI.state.theme === 'dark').addTo(map);
    }

    function setLayer(l) {
      if (l !== 'price' && l !== 'gain' && l !== 'liquidity') return;
      mapState.layer = l;
      el.querySelectorAll('[data-ml]').forEach(b => b.classList.toggle('is-active', b.dataset.ml === l));
      refreshIcons();
      if (legEl) legEl.innerHTML = buildLegendHtml(mapState.layer, mapState.showTransit);
    }

    function setTransit(onV) {
      mapState.showTransit = Boolean(onV);
      const b = el.querySelector('[data-mt]');
      if (b) {
        b.classList.toggle('is-active', mapState.showTransit);
        b.setAttribute('aria-pressed', String(mapState.showTransit));
      }
      if (mapState.showTransit) transitGroup.addTo(map);
      else map.removeLayer(transitGroup);
      if (legEl) legEl.innerHTML = buildLegendHtml(mapState.layer, mapState.showTransit);
    }

    function select(a, b) {
      const tp = typeof a === 'object' && a ? a.type : a;
      const id = typeof a === 'object' && a ? a.id : b;
      if (!tp || !id) return;
      mapState.selected = { type: tp, id };
      refreshIcons();
      const entry = markerMap.get(`${tp}:${id}`);
      if (entry && entry.ent && Number.isFinite(+entry.ent.lat)) {
        map.panTo([+entry.ent.lat, +entry.ent.lng], { animate: true, duration: 0.5 });
      }
    }

    // Initial fit
    setZoom(mapState.zoom, false);
    setTimeout(() => map.invalidateSize(), 120);

    el.querySelectorAll('[data-mz]').forEach(b => b.addEventListener('click', () => setZoom(b.dataset.mz, true)));
    el.querySelectorAll('[data-mb]').forEach(b => b.addEventListener('click', () => setBasemap(b.dataset.mb)));
    el.querySelectorAll('[data-ml]').forEach(b => b.addEventListener('click', () => setLayer(b.dataset.ml)));
    const mtBtn = el.querySelector('[data-mt]');
    if (mtBtn) mtBtn.addEventListener('click', () => setTransit(!mapState.showTransit));

    const unsub = KWI.subscribe((_s, keys) => {
      if (keys.indexOf('theme') !== -1 && mapState.basemap === 'editorial') {
        setBasemap('editorial');
      }
      if (keys.indexOf('currency') !== -1) {
        refreshIcons();
        if (legEl) legEl.innerHTML = buildLegendHtml(mapState.layer, mapState.showTransit);
      }
    });

    activeCtrl = {
      setZoom,
      setLayer,
      setBasemap,
      setTransit,
      select,
      setSelected: select,
      getState: () => Object.assign({}, mapState),
      destroy: () => {
        if (typeof unsub === 'function') unsub();
        try { map.remove(); } catch (_e) {}
      },
    };
    return activeCtrl;
  }

  /* Embedded Mini Location Map for Tower & Coastal City Detail Heroes */
  function renderMiniMap(hostEl, cfg) {
    if (!hostEl || !window.L || !cfg || !Number.isFinite(+cfg.lat) || !Number.isFinite(+cfg.lng)) return null;
    if (hostEl._luxMiniMap) {
      try { hostEl._luxMiniMap.remove(); } catch (_e) {}
      hostEl._luxMiniMap = null;
    }
    const L = window.L;
    let mode = 'satellite';
    hostEl.innerHTML =
      `<div style="position:relative;width:100%;height:100%;min-height:235px;">` +
        `<div class="lux-mini-map" data-minimap-canvas="1"></div>` +
        `<button type="button" class="kwi-btn kwi-btn-compact" data-minimap-toggle="1" style="position:absolute;top:10px;right:10px;z-index:450;background:rgba(15,25,38,0.82);color:#FAF8F4;border-color:rgba(210,176,120,0.5);backdrop-filter:blur(6px);font-size:0.68rem;">Editorial Map</button>` +
      `</div>`;

    const canvas = hostEl.querySelector('[data-minimap-canvas]');
    const toggleBtn = hostEl.querySelector('[data-minimap-toggle]');
    const map = L.map(canvas, {
      center: [+cfg.lat, +cfg.lng],
      zoom: cfg.zoom || 15,
      zoomControl: true,
      scrollWheelZoom: false,
      attributionControl: false,
    });
    let tl = createTileLayer(mode, KWI.state && KWI.state.theme === 'dark').addTo(map);
    const pinIcon = L.divIcon({
      className: 'lux-pin-wrap',
      html: `<div class="lux-pin is-selected" style="--pin-bg:${cfg.accent || '#0F2942'}"><span class="lux-pin-dot"></span><span>${KWI.fmt.esc(cfg.label || cfg.title || 'Location')}</span></div>`,
      iconSize: [0, 0],
      iconAnchor: [0, 0],
    });
    L.marker([+cfg.lat, +cfg.lng], { icon: pinIcon }).addTo(map);

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        mode = mode === 'satellite' ? 'editorial' : 'satellite';
        toggleBtn.textContent = mode === 'satellite' ? 'Editorial Map' : 'Satellite View';
        if (tl) map.removeLayer(tl);
        tl = createTileLayer(mode, KWI.state && KWI.state.theme === 'dark').addTo(map);
      });
    }
    setTimeout(() => map.invalidateSize(), 120);
    hostEl._luxMiniMap = map;
    return map;
  }

  // Override KWI.map with Leaflet-powered implementation
  if (KWI.map) {
    KWI.map.render = renderRealMap;
    KWI.map.renderMiniMap = renderMiniMap;
  }

  /* ========================================================================
     Curated Sotheby's-Style Signature Portfolio Showcase
     ======================================================================== */
  const FEATURED_ITEMS = [
    { type: 'tower', id: 'park-tower-kachidoki', tag: 'Flagship Canal Tower' },
    { type: 'tower', id: 'branz-toyosu', tag: 'Toyosu Premier Landmark' },
    { type: 'tower', id: 'yokohama-kitanaka', tag: 'Yokohama 58F Flagship' },
    { type: 'tower', id: 'harumi-flag', tag: 'Bayfront Masterplan' },
    { type: 'city', id: '14204', tag: 'Shonan Cliffside Heritage' },
    { type: 'city', id: '14301', tag: 'Imperial Villa Enclave' },
    { type: 'city', id: '14205', tag: 'Enoshima Surf Promenade' },
    { type: 'city', id: '12443', tag: 'Pacific Bluff Arbitrage' },
  ];

  function renderPortfolio(hostEl, filter) {
    if (!hostEl) return;
    const F = KWI.fmt;
    const esc = F.esc;
    const activeFilter = filter || 'all';

    const cards = FEATURED_ITEMS.map(item => {
      const isT = item.type === 'tower';
      const ent = isT ? KWI.data.getTower(item.id) : KWI.data.getCoastalCity(item.id);
      if (!ent) return null;
      const seg = isT ? 'wangan' : String(ent.region || '').toLowerCase();
      if (activeFilter !== 'all' && activeFilter !== seg) return null;

      const photo = getEntityPhoto(item.type, ent);
      const loc = isT ? `${ent.ward} · ${ent.station}` : `${ent.region} Coast · ${ent.commute}`;
      const priceMain = isT ? F.money(ent.medRecent * 70) : F.money(ent.medTotalM * 100);
      const priceUnit = isT ? `${F.psqm(ent.medRecent)} (70m² est.)` : `${F.ptsubo(ent.medTsubo)} (${F.num(ent.medArea)}m² lot)`;
      const gainStr = F.signedDelta(ent.gain10y, 1) + ' 10Y';
      const sub = isT ? `Built ${ent.built} · ${ent.floors}F · ${F.num(ent.count)} MLIT sales` : ent.vibe;

      return (
        `<article class="lux-prop-card" data-lux-type="${item.type}" data-lux-id="${esc(item.id)}" tabindex="0" role="button" aria-label="Inspect ${esc(ent.name)}">` +
          `<div class="lux-prop-media">` +
            `<img src="${esc(photo)}" alt="${esc(ent.name)}" loading="lazy" />` +
            `<span class="lux-prop-tag">${esc(item.tag)}</span>` +
            `<span class="lux-prop-gain">${esc(gainStr)}</span>` +
          `</div>` +
          `<div class="lux-prop-body">` +
            `<div class="lux-prop-loc">${esc(loc)}</div>` +
            `<h3 class="lux-prop-name">${esc(ent.name)}</h3>` +
            `<div class="lux-prop-sub">${esc(sub)}</div>` +
            `<div class="lux-prop-foot">` +
              `<span class="lux-prop-price tabular-nums">${esc(priceMain)}</span>` +
              `<span class="lux-prop-unit tabular-nums">${esc(priceUnit)}</span>` +
            `</div>` +
          `</div>` +
        `</article>`
      );
    }).filter(Boolean).join('');

    hostEl.innerHTML = `<div class="lux-portfolio-grid">${cards}</div>`;
    hostEl.querySelectorAll('.lux-prop-card').forEach(card => {
      const go = () => {
        const tp = card.dataset.luxType;
        const id = card.dataset.luxId;
        if (tp === 'tower') {
          const tw = KWI.data.getTower(id);
          KWI.navigate('wangan', { selectedTowerId: id, selectedWanganDistrict: tw ? tw.area : 'toyosu' });
        } else {
          KWI.navigate('coastal', { selectedCoastalCity: id, selectedCoastalDistrict: '' });
        }
      };
      card.addEventListener('click', go);
      card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
  }

  KWI.luxury = {
    renderPortfolio,
  };
})(window.KWI || (window.KWI = {}));
