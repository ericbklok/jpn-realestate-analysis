/* ==========================================================================
   Kanto Waterfront Intelligence — Tower Facility Photos & Tenant Reviews
   Mounts inside [data-testid="wangan-property-dossier"] (above open listings)
   ========================================================================== */
(function (KWI) {
  'use strict';

  // Verified public resident review scores & links (Mansion Note / Yahoo! Real Estate / Mansion Review / Google)
  const TOWER_REVIEWS = {
    'branz-toyosu': {
      score: 4.27, count: 281, source: 'Mansion Note',
      subScores: { Design: 4.8, Management: 4.6, Living: 4.6, Safety: 4.4 },
      url: 'https://www.mansion-note.com/mansion/10429940',
      mrUrl: 'https://www.mansion-review.jp/mansion/1429597/review.html',
      praise: [
        'Residents consistently praise the 2021 modern lobby design, 33F sky lounge, and spotless building upkeep (4.6/5 management).',
        'On-site Daiei supermarket, nursery, and Toyosu Gururi Park promenade make daily family life effortless.',
      ],
      watchout: [
        'Peak morning elevator wait times on high-occupancy floors and busy weekend foot traffic near Toyosu Station.',
      ],
    },
    'park-city-toyosu': {
      score: 3.70, count: 1490, source: 'Mansion Note',
      subScores: { Access: 3.8, Facilities: 3.6, Shopping: 3.5, Safety: 3.3 },
      url: 'https://www.mansion-note.com/mansion/1163642',
      mrUrl: 'https://www.mansion-review.jp/mansion/13390/review.html',
      praise: [
        'Direct underground walkway to LaLaport Toyosu (groceries, cinema, dining) is cited as the #1 convenience perk.',
        'Resort-grade indoor pool, spa, and 50F sky lounge remain favorites for families.',
      ],
      watchout: [
        'Built in 2008 — residents note aging common-area finishes compared to newer Toyosu towers and crowded LaLaport weekends.',
      ],
    },
    'city-towers-twin': {
      score: 3.13, count: 1134, source: 'Mansion Note',
      url: 'https://www.mansion-note.com/mansion/1448569',
      praise: [
        'Floor-to-ceiling glass curtain walls and 4-minute proximity to Toyosu Station are top highlights.',
        '24/7 manned security and quiet carpeted hotel-like interior corridors.',
      ],
      watchout: [
        'Some tenants mention strict moving-truck/delivery scheduling rules and summer solar heat on direct-glaze windows.',
      ],
    },
    'city-towers-symbol': {
      score: 4.43, count: 825, source: 'Mansion Note',
      url: 'https://www.mansion-note.com/mansion/1210513',
      praise: [
        'Top-20 ranked around Toyosu Station (4.43/5 across 825 reviews) — loved for serene canal views and sleek Sumitomo architecture.',
        'Well-managed 24/7 concierge and quieter ambiance than station-front towers.',
      ],
      watchout: [
        'Slightly farther walk to Toyosu Station (6–7 min) than The Twin; direct-glaze glass needs good blinds in summer.',
      ],
    },
    'skyz-toyosu': {
      score: 4.10, count: 164, source: 'Google / Mansion Review',
      url: 'https://www.mansion-review.jp/mansion/536497/review.html',
      praise: [
        'Tenants highlight seismic resilience — during quakes when neighboring tower elevators stopped, SKYZ’s hybrid base-isolated system recovered rapidly.',
        'Reciprocal access to BAYZ lounge/bar plus rooftop observatory and indoor pool.',
      ],
      watchout: [
        '12-minute walk to Toyosu Metro; most commuters rely on Yurikamome or the resident shuttle bus.',
      ],
    },
    'bayz-toyosu': {
      score: 3.67, count: 172, source: 'Mansion Note',
      url: 'https://www.mansion-note.com/mansion/1631519',
      praise: [
        'Enjoy full access to SKYZ’s pool and gym while living in a quieter, more intimate canal-front building.',
        '30F bay lounge and waterfront jogging trails receive strong resident marks.',
      ],
      watchout: [
        'Fewer convenience stores and late-night restaurants immediately outside compared to Toyosu 2–5 chome.',
      ],
    },
    'w-comfort': {
      score: 4.20, count: 979, source: 'Mansion Review / Note',
      url: 'https://www.mansion-note.com/mansion/1337036',
      mrUrl: 'https://www.mansion-review.jp/mansion/13388/review.html',
      praise: [
        '24-hour AEON Shinonome directly next door and spacious family floor plans are praised by long-term residents.',
        'Strong value per square meter and high parking availability.',
      ],
      watchout: [
        'Older 2004–2005 build vintage and 6–8 min walk to Tatsumi/Shinonome stations.',
      ],
    },
    'proud-shinonome': {
      score: 4.43, count: 484, source: 'Mansion Note',
      url: 'https://www.mansion-note.com/mansion/1575257',
      mrUrl: 'https://www.mansion-review.jp/mansion/533783/review.html',
      praise: [
        'Rated 4.43/5 across 484 reviews — residents praise Nomura Proud build quality, quiet Canal Court streets, and Obayashi base isolation.',
        'Well-kept library lounge, kids room, and friendly family community.',
      ],
      watchout: [
        '10-minute walk to Toyosu Station; fewer luxury resort facilities like indoor pools.',
      ],
    },
    'brillia-ariake': {
      score: 4.32, count: 1589, source: 'Mansion Note',
      url: 'https://www.mansion-note.com/mansion/1222955',
      mrUrl: 'https://www.mansion-review.jp/mansion/17540.html',
      praise: [
        'Legendary 33F top-floor spa, open-air bath, 25m pool, gym, and THE BAR earn rave reviews from residents (4.32/5 across 1,589 reviews).',
        'Steps to Ariake Garden mall, supermarket, and Olympic parks.',
      ],
      watchout: [
        'Popular 33F facilities can get busy on weekends; Rinkai/Yurikamome commute adds a transfer for some central offices.',
      ],
    },
    'city-tower-ariake': {
      score: 3.80, count: 149, source: 'Google / Mansion Note',
      url: 'https://www.mansion-note.com/search?keyword=%E3%82%B7%E3%83%86%E3%82%A3%E3%82%BF%E3%83%AF%E3%83%BC%E6%9C%89%E6%98%8E',
      praise: [
        'Direct Rinkai Line commute to Osaki/Shibuya/Shinjuku and wide-open Odaiba/Mt. Fuji views.',
        'Quiet residential pocket with easy walking access to Ariake Garden.',
      ],
      watchout: [
        'Fewer dining options immediately at podium level; lower road-facing units note avenue noise.',
      ],
    },
    'park-tower-kachidoki': {
      score: 4.47, count: 716, source: 'Mansion Note',
      url: 'https://www.mansion-note.com/mansion/10566310',
      mrUrl: 'https://www.mansion-review.jp/mansion/1434087/review.html',
      praise: [
        'Rated 4.47/5 (716 reviews) & 4.9/5 on Mansion Review — direct underground Kachidoki Station link, 300-seat co-working lounge, and Life supermarket on site.',
        'Hotel-caliber 53F sky deck, golf simulator, and canal-front cafe.',
      ],
      watchout: [
        'Large 2,786-unit scale means busy Oedo Line platforms during 8–9 AM rush hour.',
      ],
    },
    'the-tokyo-towers': {
      score: 3.87, count: 3129, source: 'Mansion Note',
      url: 'https://www.mansion-note.com/mansion/1604417',
      mrUrl: 'https://www.mansion-review.jp/mansion/13216.html',
      praise: [
        'Over 3,100 resident reviews highlight the 24-hour Maruetsu supermarket, medical clinic, and full 3-story SEA Annex sports club (25m pool, sauna, golf range).',
        'Quick 5-min walk to Kachidoki Station and 10-min taxi to Ginza.',
      ],
      watchout: [
        '2008 vintage and massive 2,794-unit population mean occasional elevator waits during peak commute.',
      ],
    },
    'kachidoki-the-tower': {
      score: 3.86, count: 832, source: 'Mansion Note',
      url: 'https://www.mansion-note.com/mansion/1630630',
      mrUrl: 'https://www.mansion-review.jp/mansion/602993.html',
      praise: [
        'Distinctive tri-star layout maximizes corner views and sunlight; residents appreciate the 27F sky lounge and quiet park-side location.',
        'Strong Chuo Ward access to Ginza and Tsukiji.',
      ],
      watchout: [
        '6-minute walk to Kachidoki Station (slightly farther than Park Tower Kachidoki) and limited on-site retail.',
      ],
    },
    'harumi-flag': {
      score: 4.31, count: 2670, source: 'Mansion Note',
      url: 'https://www.mansion-note.com/mansion/10348690',
      praise: [
        'Rated 4.31/5 across 2,670 reviews — residents love the spacious 70–100m²+ layouts, wide car-free seaside parks, LaLa Terrace mall, and brand-new elementary school.',
        'Unmatched resort-like master-planned open space in Chuo Ward.',
      ],
      watchout: [
        '15–20 min walk to Kachidoki Station; daily commuters rely heavily on Tokyo BRT buses (which can queue at rush hour).',
      ],
    },
    'deux-tours': {
      score: 3.24, count: 921, source: 'Mansion Note',
      url: 'https://www.mansion-note.com/mansion/1616936',
      praise: [
        'Residents love the on-site large spa bath (24h sauna/bath), dramatic 2-story glass lobby, 24-hour Maruetsu Petit, and dedicated shuttle bus to Shinbashi.',
        'Google reviewers rate the East Tower 4.0/5 (180 reviews) for canal views and hotel luxury.',
      ],
      watchout: [
        '9-minute walk over the bridge to Kachidoki Station can feel windy in winter.',
      ],
    },
    'capital-gate': {
      score: 3.71, count: 418, source: 'Mansion Note',
      url: 'https://www.mansion-note.com/search?keyword=%E3%82%AD%E3%83%A3%E3%83%94%E3%82%BF%E3%83%AB%E3%82%B2%E3%83%BC%E3%83%88%E3%83%97%E3%83%AC%E3%82%A4%E3%82%B9',
      praise: [
        'Direct underground connection to Tsukishima Station (Yurakucho & Oedo lines) keeps commuters dry year-round.',
        'Podium shops, cafes, and iconic Monja Street dining right outside.',
      ],
      watchout: [
        'Lively Tsukishima street foot traffic around the base podium on weekends.',
      ],
    },
    'world-city': {
      score: 3.88, count: 2986, source: 'Mansion Note',
      url: 'https://www.mansion-note.com/mansion/1610183',
      mrUrl: 'https://www.mansion-review.jp/mansion/35716.html',
      praise: [
        'Nearly 3,000 resident reviews praise the 24-hour Maruetsu, full indoor pool/gym, resident shuttle bus to Shinagawa Station, and Minato Ward address.',
        'Strong Shinkansen & Haneda Airport convenience.',
      ],
      watchout: [
        '13–14 min walk to Shinagawa Station without the shuttle; older 2006–2007 interior specs unless renovated.',
      ],
    },
    'shibaura-island': {
      score: 3.95, count: 1435, source: 'Mansion Note',
      url: 'https://www.mansion-note.com/mansion/1149981',
      praise: [
        'Peaceful canal-ringed island promenade, on-site Peacock supermarket, fitness club, and 8-min walk to JR Tamachi Station (Yamanote Line).',
        'Very popular with international families and dog owners (3.94–3.95/5 across Grove/Air/Cape towers).',
      ],
      watchout: [
        'Island bridge entry creates a quiet residential bubble with fewer restaurants right inside the island.',
      ],
    },
    'city-towers-tokyo-bay': {
      score: 3.75, count: 413, source: 'Mansion Note',
      url: 'https://www.mansion-note.com/mansion/3235987',
      praise: [
        'Direct adjacency to Ariake Garden (200+ shops, Izumi Tenku Onsen spa, theater) and modern 2019 Sumitomo black-glass aesthetic.',
        'Easy access to both Rinkai Line and Yurikamome.',
      ],
      watchout: [
        'Large 1,539-unit complex and occasional event crowds on Ariake Arena concert days.',
      ],
    },
    'parkhouse-harumi-tiaro': {
      score: 3.85, count: 310, source: 'Mansion Note',
      url: 'https://www.mansion-note.com/mansion/1598283',
      praise: [
        'Refined Mitsubishi Jisho design, quiet green canal park frontage, and private shuttle bus to Marunouchi/Ginza.',
        'Well-regarded guest suites, sky lounge, and family-friendly atmosphere.',
      ],
      watchout: [
        '11–13 min walk to Tsukishima or Kachidoki stations when not taking the resident shuttle.',
      ],
    },
    'parkhouse-harumi-chrono': {
      score: 3.85, count: 310, source: 'Mansion Note',
      url: 'https://www.mansion-note.com/mansion/1598283',
      praise: [
        'Sister tower to Tiaro sharing serene canal-front gardens, concierge, and Marunouchi shuttle.',
        'Spacious hotel-style lobby and well-maintained common facilities.',
      ],
      watchout: [
        'Relies on walking or shuttle/BRT for rail access; check south-facing exposure vs. neighboring Harumi towers.',
      ],
    },
    'park-tower-harumi': {
      score: 4.10, count: 240, source: 'Mansion Note / Review',
      url: 'https://www.mansion-note.com/mansion/2591161',
      mrUrl: 'https://www.mansion-review.jp/mansion/753905/review.html',
      praise: [
        'Whimsical Oriental Land-supervised landscaped gardens, modern 2019 Mitsui build, and spacious resort lounges.',
        'Quiet waterfront setting with strong appeal to young families.',
      ],
      watchout: [
        '12-minute walk to Tsukishima Station; limited convenience stores on the immediate block.',
      ],
    },
    'global-front-tower': {
      score: 3.99, count: 643, source: 'Mansion Note',
      url: 'https://www.mansion-note.com/mansion/1619884',
      praise: [
        'Rated 3.99/5 across 643 reviews — praised for Minato Ward prestige, quiet canal setting, 29F Rainbow Lounge, and 10-min walk to JR Tamachi.',
        'Modern 2015 base-isolated construction with hotel-grade security.',
      ],
      watchout: [
        'Fewer late-night dining options immediately along the canal compared to Tamachi West Exit.',
      ],
    },
    'mid-tower-grand': {
      score: 4.20, count: 185, source: 'Mansion Note / Review',
      url: 'https://www.mansion-note.com/mansion/10089054',
      mrUrl: 'https://www.mansion-review.jp/mansion/772464/review.html',
      praise: [
        'Just 2 minutes from Tsukishima Station with sleek 2020 interiors, 32F sky lounge, and golf range/fitness amenities.',
        'Effortless commute to Ginza, Yurakucho, and Roppongi.',
      ],
      watchout: [
        'Compact urban footprint compared to sprawling park-side Harumi/Toyosu compounds.',
      ],
    },
    'century-park-tower': {
      score: 4.49, count: 520, source: 'Mansion Note',
      url: 'https://www.mansion-note.com/mansion/3431364',
      praise: [
        'Highest-rated vintage tower in our entire index (4.49/5 across 520 reviews, Top 37 in Tsukishima) — beloved for grand marble atrium, extra-large floor plans, and Sumida River cherry-blossom park.',
        'Impeccable long-term management and timeless prestige.',
      ],
      watchout: [
        '1999 build vintage — buyers should verify interior renovation history and monthly HOA/repair reserves.',
      ],
    },
    'yokohama-kitanaka': {
      score: 3.93, count: 501, source: 'Mansion Note',
      subScores: { Google: 4.3, Access: 4.7, Facilities: 4.5, Dining: 4.6 },
      url: 'https://www.mansion-note.com/mansion/3371330',
      mrUrl: 'https://www.mansion-review.jp/mansion/764136/review.html',
      praise: [
        'Direct underground Bashamichi Station link keeps you dry in rain; 1F Rincos supermarket, Billboard Live, and 2F dining are huge daily perks.',
        'Residents love the hotel-like 46F harbor observation deck, generous elevator banks, and hands-off third-party building management.',
      ],
      watchout: [
        'Some reviewers note interior unit specs feel clean/standard rather than ultra-bespoke; public visitors share the podium elevator to 46F observatory.',
      ],
    },
    'yokohama-front': {
      score: 4.00, count: 57, source: 'Google Reviews',
      url: 'https://www.mansion-note.com/search?keyword=THE+YOKOHAMA+FRONT+TOWER',
      praise: [
        'Unbeatable 3-minute pedestrian deck link to Yokohama Station’s 11 rail lines and 42F Vlag sky lounge.',
        'Brand-new 2023 construction with hotel, dining, and medical mall integrated in the podium.',
      ],
      watchout: [
        'Busy urban station-front surroundings with less quiet waterfront park greenery than Minato Mirai.',
      ],
    },
    'mm-brillia-grande': {
      score: 4.47, count: 343, source: 'Mansion Note',
      url: 'https://www.mansion-note.com/mansion/1490882',
      mrUrl: 'https://www.mansion-review.jp/mansion/37562.html',
      praise: [
        'Tied #1 highest-rated Yokohama tower (4.47/5 across 343 reviews) — residents love facing Takashima Central Park and the wide, resort-like Minato Mirai avenues.',
        'Clean management, spacious layouts, and easy walking distance to OK Supermarket and Mark Is.',
      ],
      watchout: [
        '2007 build vintage; 30F height cap means lower/mid units have park views rather than high-altitude harbor panoramas.',
      ],
    },
    'mm-towers': {
      score: 3.87, count: 290, source: 'Mansion Note',
      url: 'https://www.mansion-note.com/mansion/1487756',
      praise: [
        'Iconic rounded corner living rooms with wide glass panoramas and generous pre-2010 floor plans just 3 minutes from Minatomirai Station.',
        'Blue-chip Mitsubishi/Mitsui management and landscaped central courtyard.',
      ],
      watchout: [
        '2003 construction vintage — check unit renovation status and curved-wall furniture fit.',
      ],
    },
    'mm-blue-harbor': {
      score: 3.72, count: 171, source: 'Mansion Note / Yahoo!',
      url: 'https://www.mansion-note.com/mansion/2646359',
      mrUrl: 'https://www.mansion-review.jp/mansion/753978/review.html',
      praise: [
        'Flagship OK Supermarket directly on site plus immediate access to Rinko Park and Yokohama Port boardwalk.',
        'Newer 2017 base-isolated construction with quiet waterfront ambiance.',
      ],
      watchout: [
        '8–9 minute walk to Minatomirai Line stations (slightly farther from rail than Mid Square).',
      ],
    },
    'mm-mid-square': {
      score: 4.40, count: 138, source: 'Yahoo! / Mansion Review',
      subScores: { Safety: 4.7, Access: 4.6, Living: 4.4 },
      url: 'https://www.mansion-note.com/mansion/1487778',
      mrUrl: 'https://www.mansion-review.jp/mansion/38081/review.html',
      praise: [
        '1-minute walk to Minatomirai Station directly opposite MARK IS and Yokohama Museum of Art — top marks for safety (4.69) and transit convenience (4.59).',
        'Strong soundproofing and high-grade Takenaka build quality.',
      ],
      watchout: [
        'Busy weekend tourist/shopper foot traffic along Grand Mall Park outside.',
      ],
    },
    'yokohama-nabule': {
      score: 4.15, count: 326, source: 'Mansion Note',
      url: 'https://www.mansion-note.com/mansion/1296296',
      praise: [
        'Elevated deck connection through Yokohama Bay Quarter & Sogo directly to Yokohama Station East Exit.',
        'Quiet boutique 391-unit scale with carpeted hotel corridors, private spa, and strong resale momentum.',
      ],
      watchout: [
        'Compact inventory means fewer units hit the resale market at any given time.',
      ],
    },
    'yokohama-towers': {
      score: 3.82, count: 622, source: 'Mansion Note',
      url: 'https://www.mansion-note.com/mansion/1530056',
      mrUrl: 'https://www.mansion-review.jp/mansion/30810.html',
      praise: [
        'Unobstructed front-row Portside Park & Yokohama Bay views at half the ¥/m² of central Tokyo towers.',
        '622 resident reviews praise the peaceful bayside promenade and value for spacious 2LDK–4LDK layouts.',
      ],
      watchout: [
        '9-minute walk to Yokohama Station and 2001–2003 construction vintage.',
      ],
    },
  };

  let facilitiesData = null;
  let facPromise = null;

  function esc(s) {
    return (KWI.fmt && KWI.fmt.esc)
      ? KWI.fmt.esc(s)
      : String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function injectStyles() {
    if (document.getElementById('kwi-fac-rev-css')) return;
    const st = document.createElement('style');
    st.id = 'kwi-fac-rev-css';
    st.textContent = `
      .fr-wrap { margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--kwi-border); display: flex; flex-direction: column; gap: 1rem; }
      .fr-fac-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(175px, 1fr)); gap: 0.6rem; margin-top: 0.45rem; }
      .fr-fac-card { position: relative; border-radius: 9px; overflow: hidden; border: 1px solid var(--kwi-border); aspect-ratio: 4 / 3; background: #0D1B2A; cursor: pointer; }
      .fr-fac-card img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.25s ease; }
      .fr-fac-card:hover img { transform: scale(1.04); }
      .fr-fac-cap { position: absolute; left: 0; right: 0; bottom: 0; padding: 0.35rem 0.5rem; font-size: 0.68rem; font-weight: 600; color: #FAF6EE; background: linear-gradient(transparent, rgba(8,15,24,0.88)); }
      .fr-rev-box { border: 1px solid var(--kwi-border); border-radius: 10px; padding: 0.85rem 1rem; background: var(--kwi-surface-2, rgba(176,141,87,0.05)); }
      .fr-score-pill { display: inline-flex; align-items: center; gap: 0.35rem; padding: 0.22rem 0.65rem; border-radius: 999px; background: rgba(176, 141, 87, 0.16); border: 1px solid rgba(176, 141, 87, 0.45); font-weight: 700; font-size: 0.82rem; color: var(--kwi-ink); }
      .fr-rev-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; margin-top: 0.65rem; }
      @media (max-width: 680px) { .fr-rev-grid { grid-template-columns: 1fr; } }
      .fr-sub-chips { display: flex; flex-wrap: wrap; gap: 0.35rem; margin-top: 0.45rem; }
      .fr-sub-chip { font-size: 0.7rem; padding: 0.14rem 0.48rem; border-radius: 999px; background: var(--kwi-surface); border: 1px solid var(--kwi-border); color: var(--kwi-ink-muted); font-weight: 600; }
      .fr-zoom-bg { position: fixed; inset: 0; z-index: 99992; background: rgba(9, 17, 27, 0.82); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; padding: 1rem; }
      .fr-zoom-card { max-width: 780px; width: 100%; background: var(--kwi-surface); border-radius: 12px; padding: 1rem; border: 1px solid var(--kwi-border); }
      .fr-zoom-card img { width: 100%; max-height: 70vh; object-fit: contain; border-radius: 8px; background: #0D1B2A; display: block; }
    `;
    document.head.appendChild(st);
  }

  function loadFacilities() {
    if (facilitiesData) return Promise.resolve(facilitiesData);
    if (facPromise) return facPromise;
    facPromise = fetch('data/tower_facilities.json')
      .then(r => (r.ok ? r.json() : {}))
      .then(d => { facilitiesData = d || {}; return facilitiesData; })
      .catch(() => ({}));
    return facPromise;
  }

  function openPhotoZoom(photos, startIdx, towerName) {
    const existing = document.getElementById('kwi-fac-zoom');
    if (existing) existing.remove();
    const list = Array.isArray(photos) ? photos : [{ url: photos, label: towerName || '', jp: '' }];
    if (!list.length) return;
    let cur = Math.max(0, Math.min(list.length - 1, Number(startIdx) || 0));

    const hiOf = (u) => String(u || '').replace(/&w=\d+&h=\d+/, '&w=960&h=720');
    const titleOf = (p) => `${towerName ? towerName + ' — ' : ''}${p.label || ''}${p.jp ? ' (' + p.jp + ')' : ''}`;

    const bg = document.createElement('div');
    bg.id = 'kwi-fac-zoom';
    bg.className = 'fr-zoom-bg';
    bg.innerHTML =
      `<div class="fr-zoom-card" role="dialog" aria-modal="true" style="position:relative;">` +
        `<div class="flex items-center justify-between gap-2 mb-2">` +
          `<strong class="text-sm" id="fr-zoom-lbl">${esc(titleOf(list[cur]))}</strong>` +
          `<div class="flex items-center gap-2">` +
            (list.length > 1 ? `<span class="text-xs font-semibold" id="fr-zoom-cnt" style="color:var(--kwi-ink-muted);">${cur + 1} / ${list.length}</span>` : '') +
            `<button type="button" class="kwi-btn kwi-btn-compact" data-fr-close="1">✕</button>` +
          `</div>` +
        `</div>` +
        `<div id="fr-zoom-stage" style="position:relative;touch-action:pan-y;user-select:none;">` +
          (list.length > 1 ? `<button type="button" data-fr-prev="1" aria-label="Previous photo" style="position:absolute;left:10px;top:50%;transform:translateY(-50%);width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,255,255,0.45);background:rgba(10,18,28,0.78);color:#FFF;font-size:1.35rem;cursor:pointer;z-index:2;">‹</button>` : '') +
          `<img id="fr-zoom-img" src="${esc(hiOf(list[cur].url))}" alt="${esc(titleOf(list[cur]))}" referrerpolicy="no-referrer" />` +
          (list.length > 1 ? `<button type="button" data-fr-next="1" aria-label="Next photo" style="position:absolute;right:10px;top:50%;transform:translateY(-50%);width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,255,255,0.45);background:rgba(10,18,28,0.78);color:#FFF;font-size:1.35rem;cursor:pointer;z-index:2;">›</button>` : '') +
        `</div>` +
      `</div>`;
    document.body.appendChild(bg);

    const imgEl = bg.querySelector('#fr-zoom-img');
    const lblEl = bg.querySelector('#fr-zoom-lbl');
    const cntEl = bg.querySelector('#fr-zoom-cnt');
    const show = (next) => {
      cur = (next + list.length) % list.length;
      imgEl.src = hiOf(list[cur].url);
      lblEl.textContent = titleOf(list[cur]);
      if (cntEl) cntEl.textContent = `${cur + 1} / ${list.length}`;
    };
    const onKey = (e) => {
      if (!document.body.contains(bg)) { document.removeEventListener('keydown', onKey); return; }
      if (e.key === 'ArrowRight') show(cur + 1);
      else if (e.key === 'ArrowLeft') show(cur - 1);
      else if (e.key === 'Escape') close();
    };
    const close = () => { document.removeEventListener('keydown', onKey); bg.remove(); };
    document.addEventListener('keydown', onKey);
    bg.addEventListener('click', (e) => { if (e.target === bg || e.target.closest('[data-fr-close]')) close(); });
    const prev = bg.querySelector('[data-fr-prev]');
    const next = bg.querySelector('[data-fr-next]');
    if (prev) prev.addEventListener('click', (e) => { e.stopPropagation(); show(cur - 1); });
    if (next) next.addEventListener('click', (e) => { e.stopPropagation(); show(cur + 1); });
    if (list.length > 1) {
      const stage = bg.querySelector('#fr-zoom-stage');
      let sx = 0, sy = 0;
      stage.addEventListener('touchstart', (e) => { if (e.touches && e.touches.length) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; } }, { passive: true });
      stage.addEventListener('touchend', (e) => {
        if (!e.changedTouches || !e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
        if (Math.abs(dx) >= 36 && Math.abs(dx) > Math.abs(dy) * 1.2) show(dx < 0 ? cur + 1 : cur - 1);
      }, { passive: true });
    }
  }

  function mountInsideDossier() {
    if (!KWI.state || KWI.state.tab !== 'wangan') return;
    const dossier = document.querySelector('[data-testid="wangan-property-dossier"]');
    if (!dossier) return;

    const towerId = KWI.state.selectedTowerId || 'branz-toyosu';
    const tower = KWI.data && KWI.data.getTower ? KWI.data.getTower(towerId) : null;
    if (!tower) return;

    let wrap = dossier.querySelector('#kwi-dossier-fac-rev');
    if (wrap && wrap.dataset.towerId === tower.id && wrap.dataset.hasFac === String(Boolean(facilitiesData))) return;
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'kwi-dossier-fac-rev';
      wrap.className = 'fr-wrap';
      dossier.appendChild(wrap);
    }
    wrap.dataset.towerId = tower.id;
    wrap.dataset.hasFac = String(Boolean(facilitiesData));

    const photos = (facilitiesData && facilitiesData[tower.id]) || [];
    const rev = TOWER_REVIEWS[tower.id];

    const facHtml = photos.length
      ? `<div data-testid="tower-facility-photos">` +
          `<div class="flex items-center justify-between gap-2 flex-wrap">` +
            `<div class="kwi-eyebrow">Verified Building Facilities, Lobby &amp; View Photos (${photos.length})</div>` +
            `<span class="text-xs" style="color:var(--kwi-ink-muted);">Click any photo to zoom</span>` +
          `</div>` +
          `<div class="fr-fac-grid">` +
            photos.map((p, idx) =>
              `<div class="fr-fac-card" data-fac-idx="${idx}" title="Click to zoom ${esc(p.label)}">` +
                `<img src="${esc(p.url)}" alt="${esc(tower.name + ' ' + p.label)}" loading="lazy" referrerpolicy="no-referrer" />` +
                `<div class="fr-fac-cap">${esc(p.label)}</div>` +
              `</div>`
            ).join('') +
          `</div>` +
        `</div>`
      : '';

    const revHtml = rev
      ? `<div class="fr-rev-box" data-testid="tower-tenant-reviews">` +
          `<div class="flex items-center justify-between gap-2 flex-wrap">` +
            `<div>` +
              `<div class="kwi-eyebrow">Resident &amp; Tenant Sentiment</div>` +
              `<div class="flex items-center gap-2 flex-wrap mt-1">` +
                `<span class="fr-score-pill tabular-nums">★ ${rev.score.toFixed(2)} / 5.0</span>` +
                `<span class="text-xs" style="color:var(--kwi-ink-muted);">${rev.count.toLocaleString()} resident reviews (${esc(rev.source)})</span>` +
              `</div>` +
            `</div>` +
            `<div class="flex flex-wrap gap-1.5">` +
              `<a class="kwi-btn kwi-btn-compact" href="${esc(rev.url)}" target="_blank" rel="noopener noreferrer">Mansion Note Reviews ↗</a>` +
              (rev.mrUrl ? `<a class="kwi-btn kwi-btn-compact" href="${esc(rev.mrUrl)}" target="_blank" rel="noopener noreferrer">Mansion Review ↗</a>` : '') +
            `</div>` +
          `</div>` +
          (rev.subScores
            ? `<div class="fr-sub-chips">${Object.entries(rev.subScores).map(([k, v]) => `<span class="fr-sub-chip tabular-nums">${esc(k)}: ${v}/5</span>`).join('')}</div>`
            : '') +
          `<div class="fr-rev-grid">` +
            `<div>` +
              `<div class="text-xs font-bold mb-1" style="color:var(--kwi-alpha);">What Tenants Praise</div>` +
              `<ul class="text-xs space-y-1 pl-4" style="color:var(--kwi-ink-secondary);list-style:disc;">${rev.praise.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` +
            `</div>` +
            `<div>` +
              `<div class="text-xs font-bold mb-1" style="color:var(--kwi-chiba);">Candid Tenant Watch-Outs</div>` +
              `<ul class="text-xs space-y-1 pl-4" style="color:var(--kwi-ink-secondary);list-style:disc;">${rev.watchout.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` +
            `</div>` +
          `</div>` +
        `</div>`
      : '';

    wrap.innerHTML = facHtml + revHtml;

    wrap.querySelectorAll('[data-fac-idx]').forEach(el => {
      el.addEventListener('click', () => {
        openPhotoZoom(photos, Number(el.dataset.facIdx), tower.name);
      });
    });
  }

  function boot() {
    injectStyles();
    loadFacilities().then(() => mountInsideDossier());

    if (KWI.subscribe) {
      KWI.subscribe(() => setTimeout(mountInsideDossier, 140));
    }

    const viewEl = document.getElementById('view-wangan');
    if (viewEl) {
      let timer = null;
      const obs = new MutationObserver((mutations) => {
        const allSelf = mutations.every(m => {
          const t = m.target && m.target.nodeType === 1 ? m.target : m.target && m.target.parentElement;
          return t && t.closest && (t.closest('#kwi-dossier-fac-rev') || t.closest('#kwi-tower-live-listings'));
        });
        if (allSelf) return;
        clearTimeout(timer);
        timer = setTimeout(mountInsideDossier, 140);
      });
      obs.observe(viewEl, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window.KWI || (window.KWI = {}));
