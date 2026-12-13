/* ==========================================================================
   Kanto Waterfront Intelligence — 24-Tower Architectural Dossiers &
   Universal (i) Plain-English Concept / Section Explainer System
   ========================================================================== */
(function (KWI) {
  'use strict';

  /* ========================================================================
     1. COMPREHENSIVE PROPERTY DOSSIERS FOR ALL 24 WANGAN HIGH-RISE TOWERS
     ======================================================================== */
  const TOWER_PROFILES = {
    'branz-toyosu': {
      developer: 'Tokyu Land Corporation · Nippo · Daikyo',
      contractor: 'Kumagai Gumi',
      heightM: 180,
      structure: 'RC · Base-Isolated (免震)',
      tenure: 'Freehold (所有権)',
      config: '48F / B1F · 1,152 Units · Single Iconic Waterfront Slab',
      elevator: 'High-speed zoned banks + freight elevator · Direct trash room every floor',
      parking: '412 spaces (mechanical & flat) · EV charging bays',
      amenities: ['33F Sky View Lounge', 'Bayfront Guest Suites', 'Fitness Studio', '24/7 Concierge', 'On-site Supermarket (Daiei)', 'Licensed Nursery & Kids Room', 'Party & Study Lounges', 'Canal Promenade Access'],
      views: 'Unobstructed Southwest Tokyo Bay, Rainbow Bridge & Mt. Fuji from upper floors; East Shinonome Canal.',
      transitDetail: '4 min walk to Toyosu Station (Tokyo Metro Yurakucho Line & Yurikamome); 8 min to Ginza-itchome.',
      buyerProfile: 'Affluent dual-income families & international executives seeking modern 2021 build quality with resort-like waterfront scale.',
      strengths: ['Flagship modern Toyosu build (2021) with base-isolated seismic engineering', 'Grocery store, nursery, and canal park integrated at podium level', 'Strongest liquidity and price-per-sqm leadership in Toyosu'],
      watchouts: ['High resale baseline (¥2.5M+/m²) leaves narrower yield (~3.4%)', 'Lower northeast units face neighboring towers rather than open bay'],
    },
    'park-city-toyosu': {
      developer: 'Mitsui Fudosan Residential · IHI',
      contractor: 'Kajima Corporation',
      heightM: 180,
      structure: 'RC · Vibration-Damped (制振)',
      tenure: 'Freehold (所有権)',
      config: '52F Tower A (1,481 units) + 32F Tower B · Master-Planned Landmark',
      elevator: 'Multi-bank high-speed · Underground direct walkway to LaLaport Toyosu',
      parking: 'Over 1,000 spaces (high ratio for Wangan) + car-share',
      amenities: ['50F Sky Lounge (Tower A)', 'Indoor Heated Pool & Sauna', 'Estate Spa & Esthetic Salon', 'Direct Underground Tunnel to LaLaport Mall', 'Private Marina Dock', 'Guest Suites', '24/7 Manned Security & Concierge', 'On-site Clinic & Preschool'],
      views: 'Panoramic Harumi Canal, Rainbow Bridge, Tokyo Tower, and Sumida River fireworks.',
      transitDetail: '6 min walk to Toyosu Station (Yurakucho & Yurikamome) via covered/park promenade.',
      buyerProfile: 'Families prioritizing zero-friction daily convenience (direct mall & cinema access) and proven blue-chip resale liquidity.',
      strengths: ['Unmatched direct underground tunnel to Urban Dock LaLaport Toyosu (180+ shops)', 'Iconic 50th-floor sky lounge and full resort pool/spa facility', 'Deepest historical transaction volume in Toyosu for reliable comps'],
      watchouts: ['2008 vintage means major planned long-term repair cycles are active', 'High foot traffic around LaLaport on weekends'],
    },
    'city-towers-twin': {
      developer: 'Sumitomo Realty & Development',
      contractor: 'Takenaka Corporation',
      heightM: 171,
      structure: 'RC · Vibration-Damped (制振)',
      tenure: 'Freehold (所有権)',
      config: '48F North & South Twin Towers · 1,063 Units (Toyosu 3-chome)',
      elevator: 'Direct-view glass curtain wall design · Trash station per floor',
      parking: '530+ tower-parking spaces + bicycle/motorcycle bays',
      amenities: ['36F Sky Lounge (South Tower)', '3-Story Dramatic Glass Lobby', 'Private Landscaped Garden & Plaza', 'Guest Suites', '24/7 Concierge & Security', 'Residents-Only Theater & Karaoke', 'On-site Convenience Store'],
      views: 'Signature Sumitomo floor-to-ceiling direct-window glass views of Toyosu Canal, Rainbow Bridge, and Central Tokyo skyline.',
      transitDetail: '4 min walk to Toyosu Station (Tokyo Metro Yurakucho Line & Yurikamome).',
      buyerProfile: 'Design-conscious professionals & investors drawn to Sumitomo’s sleek black-glass twin-tower aesthetic right next to Toyosu Station.',
      strengths: ['Floor-to-ceiling direct-glaze windows deliver dramatic skyline panoramas', 'Takenaka construction quality just 4 minutes from Toyosu Station', 'Consistently tight bid-ask spread and strong foreign buyer appeal'],
      watchouts: ['Direct-glaze glass without balconies on many units can run warm in summer (check HVAC)', 'MLIT XIT001 groups 2009 Toyosu builds together, so raw ledger includes sister 2009 Toyosu sales'],
    },
    'city-towers-symbol': {
      developer: 'Sumitomo Realty & Development',
      contractor: 'Takenaka Corporation',
      heightM: 159,
      structure: 'RC · Vibration-Damped (制振)',
      tenure: 'Freehold (所有権)',
      config: '44F Single Iconic Waterfront Tower · 850 Units (Toyosu 3-chome Canal Bend)',
      elevator: 'Signature Sumitomo black-glass monolith · Trash room on every floor',
      parking: '420+ mechanical & flat spaces + bicycle bays',
      amenities: ['32F Sky Lounge (Canal & Bay Views)', 'Double-Height Grand Glass Entrance Hall', 'Guest Suites', '24/7 Manned Security & Concierge', 'Canal-Side Promenade & Park Access', 'On-site Convenience Store & Nursery Nearby'],
      views: 'Unobstructed canal-bend views across Toyosu Canal toward Shinonome, Tokyo Skytree, and Tokyo Bay.',
      transitDetail: '6 min walk to Toyosu Station (Tokyo Metro Yurakucho Line & Yurikamome); direct pedestrian canal bridge.',
      buyerProfile: 'Buyers who love Sumitomo’s black-glass architectural aesthetic in a slightly quieter, canal-front single-tower setting than The Twin.',
      strengths: ['Iconic 44-story black-glass Takenaka tower sitting directly on the scenic Toyosu Canal bend', 'Quieter waterfront ambiance than station-front towers while remaining a 6-minute walk to Toyosu Station', 'Strong value relative to newer Toyosu builds with proven 10-year appreciation'],
      watchouts: ['2 minutes farther from Toyosu Station than sister tower The Twin', 'MLIT XIT001 anonymizes building names to (Toyosu, Built 2009), so transaction ledger reflects the verified 2009 Toyosu Sumitomo cohort'],
    },
    'skyz-toyosu': {
      developer: 'Mitsui Fudosan · Tokyo Tatemono · Mitsubishi Jisho · Tokyu Land · Sumitomo Realty · Nomura',
      contractor: 'Shimizu Corporation',
      heightM: 155,
      structure: 'RC · Base-Isolated + Damped Hybrid (免震＋制振)',
      tenure: 'Freehold (所有権)',
      config: '44F Tri-Star Shape · 1,110 Units · Shimizu Flagship Seismic Design',
      elevator: 'Tri-wing core layout minimizing corridor walks and maximizing corner units',
      parking: '550+ spaces + EV charging + bicycle rental',
      amenities: ['44F Rooftop Sky Deck & Astronomical Observatory', '44F View Lounge', 'Indoor Pool & Jet Bath', 'Gym & Kids Area', '4 Luxury Guest Suites', 'BBQ Terrace', '24/7 Concierge', 'Shuttle Bus to Toyosu'],
      views: '360-degree unobstructed water views from the rare Tri-Star footprint (Tokyo Bay, Odaiba, Rainbow Bridge, Skytree).',
      transitDetail: '5 min walk to Shin-Toyosu Station (Yurikamome); 12 min walk or shuttle to Toyosu Station.',
      buyerProfile: 'View-focused homeowners & families seeking maximum seismic safety, resort amenities, and waterfront tranquility.',
      strengths: ['Industry-benchmark hybrid Base-Isolated + Damped seismic structure by Shimizu', 'Unique Tri-Star geometry eliminates dark interior units and maximizes bay views', 'Full resort amenities (pool, observatory, BBQ deck) with strong community upkeep'],
      watchouts: ['12-minute walk to Yurakucho Line (Toyosu); most commuters rely on Yurikamome or shuttle', 'Surrounding Toyosu 6-chome is quieter with fewer late-night dining options'],
    },
    'bayz-toyosu': {
      developer: '6-Major Developer Consortium (Mitsui, Mitsubishi, Tokyu, Sumitomo, Nomura, Tokyo Tatemono)',
      contractor: 'Shimizu Corporation',
      heightM: 110,
      structure: 'RC · Base-Isolated (免震)',
      tenure: 'Freehold (所有権)',
      config: '31F Waterfront Slab · 550 Units · Sister Tower to SKYZ',
      elevator: 'Compact efficient core · Direct access to shared SKYZ amenities',
      parking: '275 spaces + car-share & EV chargers',
      amenities: ['30F Bay Lounge & Bar', '31F Rooftop Garden Terrace', 'Full Shared Access to SKYZ Pool, Gym & Observatory', 'Waterfront Cafe Lounge', 'Kids Garden', '24/7 Concierge'],
      views: 'Low-obstruction southeast canal & Tokyo Bay views; lush waterfront park directly in front.',
      transitDetail: '6 min walk to Shin-Toyosu Station (Yurikamome); 13 min walk to Toyosu Station.',
      buyerProfile: 'Families who want SKYZ’s full resort amenity ecosystem in a slightly more intimate, canal-front community.',
      strengths: ['Full reciprocal access to SKYZ’s pool, gym, and sky deck while keeping a smaller 550-unit scale', 'Base-isolated Shimizu engineering at a competitive price per sqm vs. Branz Toyosu', 'Quiet, green waterfront promenade ideal for jogging and pets'],
      watchouts: ['Slightly farther from Toyosu Metro station than central Toyosu towers', 'Smaller unit count means slightly fewer monthly resale listings'],
    },
    'w-comfort': {
      developer: 'Mitsubishi Jisho · Marubeni · Itochu · Tokyo Tatemono',
      contractor: 'Toda Corporation',
      heightM: 179,
      structure: 'RC · Vibration-Damped (制振)',
      tenure: 'Freehold (所有権)',
      config: '54F East Tower + 45F West Tower · 1,149 Units',
      elevator: 'Dual-tower high-speed banks · Wide family-friendly layouts',
      parking: 'High parking ratio (~70%+) ideal for car owners',
      amenities: ['East 41F & West 32F Sky Lounges', 'Guest Suites', 'Fitness Room', '24/7 Concierge', 'AEON Shinonome 24-Hour Mall Next Door', 'Landscaped Central Courtyard', 'Kids Playroom'],
      views: 'Expansive Tokyo Bay, Tatsumi Forest Park greenery, and Toyosu skyline.',
      transitDetail: '6 min walk to Tatsumi Station (Yurakucho Line) or 8 min to Shinonome Station (Rinkai Line).',
      buyerProfile: 'Value-driven families seeking generous 75–100m² floor plans at ~40–50% lower ¥/m² than Kachidoki or central Toyosu.',
      strengths: ['One of the highest value-per-square-meter entry points in Tokyo Bay Wangan', '24-hour AEON Mall directly adjacent for effortless family groceries & dining', 'Strong gross rental yields (~4.5%+) and large family-sized 3LDK/4LDK stock'],
      watchouts: ['2004–2005 construction vintage requires reviewing repair reserve balance', 'Farther from Ginza/Marunouchi than Chuo Ward towers'],
    },
    'proud-shinonome': {
      developer: 'Nomura Real Estate Development',
      contractor: 'Obayashi Corporation',
      heightM: 175,
      structure: 'RC · Base-Isolated (免震)',
      tenure: 'Freehold (所有権)',
      config: '52F Single Landmark Tower · 672 Units',
      elevator: 'Obayashi DFS base-isolated core · Spacious double-height grand entrance',
      parking: '330+ spaces + EV bays & bicycle parking',
      amenities: ['Sky Lounge & Guest Suite', 'Library & Study Lounge', 'Multi-Purpose Hall', 'Kids Room & Nursery', '24/7 Concierge', 'Adjacent Canal Court Retail & AEON Mall'],
      views: 'High-floor west views over Toyosu Canal toward central Tokyo and Tokyo Tower.',
      transitDetail: '10 min walk to Toyosu Station (Yurakucho) or 11 min to Tatsumi Station.',
      buyerProfile: 'Quality-focused families seeking Nomura Proud’s renowned interior finishes and base-isolated safety at Shinonome pricing.',
      strengths: ['Nomura’s flagship Proud brand quality + Obayashi base-isolated seismic engineering (2012)', 'Quiet architectural Canal Court neighborhood designed by leading Japanese architects', 'Generous ~35–45% discount per sqm versus neighboring Toyosu towers'],
      watchouts: ['10–11 min walk to nearest Metro station (no direct station link)', 'Limited luxury resort amenities like indoor pools compared to SKYZ/Park City'],
    },
    'brillia-ariake': {
      developer: 'Tokyo Tatemono · Itochu Property Development',
      contractor: 'Mitsui Sumitomo Construction',
      heightM: 119,
      structure: 'RC · Vibration-Damped (制振)',
      tenure: 'Freehold (所有権)',
      config: '33F Single Grand Resort Slab · 1,085 Units',
      elevator: 'Resort-hotel inspired corridors · Top-floor consolidated amenity floor',
      parking: '560+ spaces + car-share',
      amenities: ['33F Entire Top Floor Resort Deck (THE BAR, Spa, Open-Air Bath, 25m Pool, Gym)', '4 Designer Guest Suites', '24/7 Concierge', 'On-site Supermarket & Childcare', 'Direct Ariake Park Access'],
      views: 'Sweeping Tokyo Bay, Odaiba Rainbow Bridge, and Olympic Ariake sports parks.',
      transitDetail: '5 min walk to Ariake Tennis-no-Mori Station (Yurikamome); 8 min to Kokusai-Tenjijo (Rinkai Line).',
      buyerProfile: 'Resort-lifestyle seekers & young families who love hotel-caliber sky spa/pool amenities at accessible Wangan pricing.',
      strengths: ['Legendary 33rd-floor full-floor resort deck with 25m pool, spa, open-air bath, and bar', 'Immediate proximity to Ariake Garden mall, theater, and tennis parks', 'Attractive ~4.3% rental yield and strong post-Ariake Garden revitalization momentum'],
      watchouts: ['Rinkai/Yurikamome commute adds a transfer for some Marunouchi/Otemachi offices', 'Popular 33F amenities carry active maintenance costs (check HOA schedule)'],
    },
    'city-tower-ariake': {
      developer: 'Sumitomo Realty & Development / Tokyo Tatemono (Brillia Sky)',
      contractor: 'Nishimatsu Construction / Mitsui Sumitomo',
      heightM: 117,
      structure: 'RC · Base-Isolated (免震)',
      tenure: 'Freehold (所有権)',
      config: '33F High-Rise Waterfront Residences · 483–1,089 Units',
      elevator: 'Glass-curtain direct-view elevation · Floor-level trash rooms',
      parking: 'High-capacity mechanical & flat parking',
      amenities: ['Top-Floor Sky Lounge', 'Luxury Guest Suites', '24/7 Concierge & Security', 'On-site Convenience Store', 'Steps to Ariake Garden & Onsen Spa', 'Kids & Study Rooms'],
      views: 'Wide-open western views toward Odaiba, Rainbow Bridge, and Mt. Fuji.',
      transitDetail: '7 min walk to Kokusai-Tenjijo (Rinkai Line, direct to Shibuya/Shinjuku) & 6 min to Yurikamome.',
      buyerProfile: 'Shibuya/Shinagawa commuters & investors seeking base-isolated newer stock at a discount to Toyosu.',
      strengths: ['Direct Rinkai Line link to Osaki, Shibuya, and Shinjuku without transfers', 'Base-isolated seismic protection + Sumitomo glass-wall architectural appeal', 'Strong upside catalyst from Ariake Arena & waterfront redevelopment'],
      watchouts: ['Lower floor units face surrounding avenues and elevated expressway noise on select sides', 'Smaller retail density immediately outside compared to Toyosu/Kachidoki'],
    },
    'park-tower-kachidoki': {
      developer: 'Mitsui Fudosan Residential · Shimizu Corporation · Kajima',
      contractor: 'Shimizu Corporation (Mid) / Kajima (South)',
      heightM: 165,
      structure: 'RC · Vibration-Damped (制振)',
      tenure: 'Freehold (所有権)',
      config: '45F Mid (1,121 units) + 58F South (1,665 units) · 2,786 Total Units',
      elevator: 'Direct underground subway connection · Multi-zone high-speed elevators',
      parking: '800+ spaces + EV charging & bike share',
      amenities: ['Direct Underground Link to Kachidoki Station (Mid)', '53F Sky Deck & Lounge (South)', 'Co-Working Grand Lounge (300+ seats)', 'Indoor Golf Simulator & Fitness Gym', '7+ Luxury Guest Suites', 'Canal-Front Cafe & Supermarket (Life)', 'Medical Mall & Nursery'],
      views: 'Unrivaled panoramic views of Ginza, Tokyo Tower, Hamarikyu Gardens, Rainbow Bridge, and Tokyo Bay.',
      transitDetail: '1 min direct underground access (Mid) / 2 min (South) to Kachidoki Station (Toei Oedo Line); 5 min to Shiodome, 12 min to Roppongi.',
      buyerProfile: 'Ultra-prime Wangan buyers, Ginza/Marunouchi executives, and institutional-minded global investors.',
      strengths: ['Crown jewel of modern Wangan (2023) — highest resale ¥/m² (¥3.07M/m²) in Tokyo Bay', 'Direct station connection + 300-seat designer co-working hub + canal-front supermarket', 'Exceptional resale liquidity and global prestige in Chuo Ward'],
      watchouts: ['Premium entry price (¥215M+ for a typical 70m² unit) compresses gross rental yield (~3.0%)', 'Very large 2,786-unit community means busy station escalators at peak rush hour'],
    },
    'the-tokyo-towers': {
      developer: 'Orix Real Estate · Tokyu Land · Sumitomo Realty',
      contractor: 'Maeda Corporation · Taisei Corporation',
      heightM: 193,
      structure: 'RC · Vibration-Damped (制振)',
      tenure: 'Freehold (所有権)',
      config: '58F Mid Tower + 58F Sea Tower · 2,794 Total Units (Among Japan’s Tallest)',
      elevator: 'Separate residential & amenity wing (SEA TOWER Annex)',
      parking: '1,200+ spaces + car wash & visitor bays',
      amenities: ['Dedicated 3-Story SEA Annex Sports Club (25m Pool, Jacuzzi, Sauna, Golf Range, Full Gym)', '49F Sky Lounges (Both Towers)', '24-Hour Maruetsu Supermarket On-Site', 'Medical Clinic & Dental Clinic', '24/7 Concierge & Security', 'Guest Suites & Theater'],
      views: 'Soaring 193m altitude with commanding views over Tokyo Bay, Odaiba, Rainbow Bridge, and Ginza.',
      transitDetail: '5 min walk to Kachidoki Station (Toei Oedo Line); 10 min taxi to Ginza/Tokyo Station.',
      buyerProfile: 'Buyers seeking maximum resort scale, Chuo Ward address, and deep liquidity at a ~35% discount to Park Tower Kachidoki.',
      strengths: ['Unmatched private athletic club (25m pool, golf range, sauna) included for residents', '24-hour Maruetsu grocery store right in the podium', 'One of Japan’s most liquid condo complexes — easy to price, finance, and exit'],
      watchouts: ['2008 build means older interior finishes unless renovated', 'High unit count creates competition when multiple similar units list simultaneously'],
    },
    'kachidoki-the-tower': {
      developer: 'Kajima · Mitsui Fudosan · Mitsubishi Jisho · Sumitomo · Nomura',
      contractor: 'Kajima Corporation',
      heightM: 179,
      structure: 'RC · Vibration-Damped (制振 VD-Core Frame)',
      tenure: 'Freehold (所有権)',
      config: '53F Tri-Star Shape · 1,420 Units · Kajima Iconic Tri-Wing Design',
      elevator: 'Tri-wing core layout with 40F Sky View Lounge',
      parking: '530+ spaces + bicycle & motorcycle parking',
      amenities: ['40F Sky View Lounge', '27F Guest Suites (Japanese & Western)', 'Forest Lounge & Library', 'Music Studio & Kids Room', '24/7 Concierge', 'On-site Convenience Store & Nursery', 'Direct Canal Boardwalk'],
      views: 'Three-direction panoramic sightlines across Tokyo Bay, Rainbow Bridge, Tokyo Tower, and Tsukiji/Ginza.',
      transitDetail: '6 min walk to Kachidoki Station (Toei Oedo Line); Tokyo BRT stop nearby.',
      buyerProfile: 'Families & Chuo Ward upgraders wanting newer 2016 Kajima engineering and quieter canal-side ambiance than the station core.',
      strengths: ['Kajima’s patented VD-Core Tri-Star seismic structure maximizes corner-unit light and views', 'Newer 2016 vintage positioned between The Tokyo Towers (2008) and Park Tower Kachidoki (2023)', 'Strong Chuo Ward school district and direct waterfront promenade'],
      watchouts: ['6-minute walk to Kachidoki Station is uncovered in rain', 'No indoor swimming pool (unlike neighboring The Tokyo Towers)'],
    },
    'harumi-flag': {
      developer: '11-Major Developer Consortium (Mitsui, Mitsubishi, Nomura, Sumitomo, Tokyu, Tokyo Tatemono, etc.)',
      contractor: 'Haseko · Maeda · Mitsui Sumitomo · Tokyu Construction',
      heightM: 180,
      structure: 'RC · Base-Isolated (Sky Duo Towers) & Seismic RC (Villages)',
      tenure: 'Freehold (所有権)',
      config: '24 Residential Buildings + Two 50F Sky Duo Towers · ~5,632 Total Units (13-Hectare Masterplan)',
      elevator: 'Resort-village scale · Underground hydrogen fuel-cell energy grid',
      parking: '2,500+ underground parking spaces + EV & car-share',
      amenities: ['51 Shared Common Facilities Across 3 Villages (SEA, PARK, SUN)', '48F Sky Lounges (Sky Duo)', 'LaLa Terrace HARUMI FLAG Mall', 'New Elementary & Junior High Schools On-Site', 'Tokyo BRT Multi-Mobility Terminal', 'Waterfront Park Encircling 3 Sides', 'Guest Suites, Footbaths, Co-Working & Craft Rooms'],
      views: 'Three-sided unobstructed Tokyo Bay waterfront — Rainbow Bridge, Odaiba, Toyosu, and Mt. Fuji.',
      transitDetail: 'Tokyo BRT rapid transit directly to Shimbashi (10 min) & Toranomon; 16–20 min walk to Kachidoki Station.',
      buyerProfile: 'Space-hungry families (average 85m²+ layouts!) and long-term Chuo Ward investors capitalizing on Tokyo’s once-in-a-century Olympic Village masterplan.',
      strengths: ['Generous 80–120m²+ floor plans rare in central Tokyo, surrounded by sea on three sides', 'Brand-new 2023–2025 smart-city infrastructure, schools, and LaLa Terrace mall', 'Strong price appreciation since lottery launch with massive international demand'],
      watchouts: ['Relies on Tokyo BRT or 16–20 min walk to Kachidoki Station (no subway station on-site yet)', 'High resale supply from initial lottery investors creates temporary listing waves'],
    },
    'deux-tours': {
      developer: 'Sumitomo Realty & Development',
      contractor: 'Sumitomo Mitsui Construction',
      heightM: 177,
      structure: 'RC · Base-Isolated (免震)',
      tenure: 'Freehold (所有権)',
      config: '52F East & West Twin Towers · 1,450 Units',
      elevator: 'Hotel-like grand atrium entrance · Dedicated shuttle bus to Shimbashi',
      parking: '680+ spaces',
      amenities: ['Natural-Style Residents Spa (Large Public Bath & Dry Sauna)', '44F Sky View Lounge', 'Grand Double-Height Hotel Lobby', '24-Hour Maruetsu Petit Supermarket', 'Private Shuttle Bus to Shimbashi Station', 'Fitness Gym & Guest Suites', '24/7 Concierge'],
      views: 'Sumitomo floor-to-ceiling glass views over Asashio Canal, Ginza skyline, Tokyo Tower, and Tokyo Bay.',
      transitDetail: '9 min walk to Kachidoki Station + residents-only shuttle bus directly to Shimbashi.',
      buyerProfile: 'Executives and luxury investors who prize a dramatic black-glass silhouette, private spa bath, and base-isolated peace of mind.',
      strengths: ['One of the most visually striking luxury twin towers in Wangan with hotel-grade grand lobby', 'Base-isolated (免震) seismic safety + residents-only spa & sauna + Shimbashi shuttle', '24-hour supermarket in the base and strong Chuo Ward resale resilience'],
      watchouts: ['9-minute walk to Kachidoki Station (mitigated by private shuttle bus)', 'Some inner-facing units look toward the opposite twin tower'],
    },
    'capital-gate': {
      developer: 'Mitsui Fudosan Residential · Nomura Real Estate',
      contractor: 'Shimizu Corporation',
      heightM: 187,
      structure: 'RC · Vibration-Damped (制振)',
      tenure: 'Freehold (所有権)',
      config: '53F The Tower + 11F The Residence · 702 Units',
      elevator: 'Direct underground subway connection · Shimizu landmark build',
      parking: '250+ tower parking spaces',
      amenities: ['Direct Underground Link to Tsukishima Station (Yurakucho & Oedo Lines)', '40F Sky Lounge', 'Library & Wellness Gym', 'Guest Suites & Party Room', '24/7 Concierge', 'On-site Retail, Cafe & Clinic Podium', 'Steps to Historic Monja Street'],
      views: 'Commanding views of Ginza, Marunouchi, Sumida River, Tokyo Skytree, and Tokyo Bay.',
      transitDetail: '1 min direct underground access to Tsukishima Station (2 lines: Yurakucho + Oedo); 3 min to Ginza-itchome!',
      buyerProfile: 'Marunouchi/Ginza finance & tech executives who demand two-line direct station access and top-tier Chuo Ward prestige.',
      strengths: ['Direct underground connection to TWO major subway lines (Yurakucho + Oedo) — 3 mins to Ginza', 'Blue-chip Mitsui + Nomura + Shimizu pedigree commanding ¥2.67M+/m²', 'Blend of ultra-modern tower luxury with beloved historic Tsukishima neighborhood charm'],
      watchouts: ['High price-per-sqm and limited inventory make competitive bidding common', 'Lower parking ratio (~35%) since residents primarily rely on direct dual-line transit'],
    },
    'world-city': {
      developer: 'Sumitomo Realty & Development',
      contractor: 'Shimizu Corporation',
      heightM: 145,
      structure: 'RC · Vibration-Damped (制振)',
      tenure: 'Freehold (所有権)',
      config: '42F Aqua + 40F Breeze + 42F Capital Towers · 2,090 Units (Minato Ward)',
      elevator: 'Dedicated residents-only shuttle bus to Shinagawa Station every 5–10 mins',
      parking: '1,100+ spaces (excellent for Minato Ward)',
      amenities: ['Private 24-Hour Fitness Gym & 25m Heated Pool', 'Jacuzzi & Kids Pool', '24-Hour Maruetsu Supermarket On-Site', '26F Sky Lounge & Guest Suites', 'Private Shuttle Bus to Shinagawa Station (Shinkansen Hub)', 'Medical Clinic, Bank & Nursery', '24/7 Concierge'],
      views: 'East Tokyo Bay & Rainbow Bridge water vistas; West Shinagawa skyline and Mt. Fuji.',
      transitDetail: '4 min walk to Tennozu Isle (Monorail to Haneda in 13m + Rinkai Line); 6 min private shuttle to Shinagawa Station.',
      buyerProfile: 'Frequent flyers (Haneda/Shinkansen), Minato Ward families, and investors seeking Minato prestige at Wangan value.',
      strengths: ['Prestigious Minato Ward address at ~30–40% lower ¥/m² than inland Minato', 'Direct Shinkansen & Haneda Airport access + private shuttle to Shinagawa', 'Self-contained city: 25m pool, gym, 24h grocery, clinic, and nursery all on-site'],
      watchouts: ['2006–2007 vintage; check interior renovation status and repair reserve schedule', '14-minute walk to Shinagawa if not taking the residents shuttle'],
    },
    'shibaura-island': {
      developer: 'Mitsui Fudosan · Mitsubishi Jisho · Sumitomo · Orix · Itochu',
      contractor: 'Kajima · Shimizu · Takenaka',
      heightM: 169,
      structure: 'RC · Vibration-Damped (制振)',
      tenure: 'Freehold (Grove & Cape Towers) · Leasehold (Air & Bloom)',
      config: '49F Grove (833 units) + 48F Cape (1,095 units) · Canal-Encircled Private Island',
      elevator: 'Island perimeter jogging boardwalk · Bridge access to Tamachi',
      parking: '1,000+ island spaces + private marina boat slips nearby',
      amenities: ['360° Canal-Side Promenade & Tennis Courts', 'NAS Shibaura Sports Club & Pool', 'Peacock Supermarket & Medical Mall', 'Sky Lounges & BBQ Garden', 'Guest Suites', '24/7 Concierge & Security', 'Elementary School & Nursery on Island'],
      views: 'Serene Minato canals, Rainbow Bridge, Tokyo Bay, and Tokyo Tower.',
      transitDetail: '8–12 min walk to Tamachi Station (JR Yamanote & Keihin-Tohoku) and Mita Station (Mita/Asakusa Lines).',
      buyerProfile: 'Expat & Japanese families wanting a safe, car-calmed Minato Ward waterfront island on the JR Yamanote Line.',
      strengths: ['Rare Minato Ward waterfront island walking distance to the JR Yamanote Line (Tamachi)', 'Grove & Cape Towers are full Freehold (所有権) with strong international rental demand', 'Tranquil resort-like canals, tennis courts, and high walkability'],
      watchouts: ['Verify exact building tenure — Grove & Cape are Freehold while neighboring Air & Bloom are rental/leasehold', '10–12 min walk across canal bridge to JR Tamachi Station'],
    },
    'city-towers-tokyo-bay': {
      developer: 'Sumitomo Realty & Development',
      contractor: 'Maeda Corporation',
      heightM: 119,
      structure: 'RC · Base-Isolated (免震)',
      tenure: 'Freehold (所有権)',
      config: '33F Central + West + East Tri-Tower Complex · 1,539 Units',
      elevator: 'Integrated directly with Ariake Garden Mega-Complex (10.7 Hectares)',
      parking: '750+ spaces + EV charging',
      amenities: ['Direct Access to Ariake Garden (200+ Shops, Izumi Tenku Natural Onsen Spa, Hotel Villa Fontaine, 8,000-Seat Theater)', 'Library & Kids Lounge', 'Party Rooms', '24/7 Concierge', 'Base-Isolated Safety'],
      views: 'Open views over Ariake Garden Park, Odaiba, Rainbow Bridge, and Tokyo Bay.',
      transitDetail: '4 min walk to Ariake Station (Yurikamome); 6 min to Kokusai-Tenjijo (Rinkai Line).',
      buyerProfile: 'Modern families & investors wanting brand-new 2019 base-isolated Sumitomo towers attached to a full-scale lifestyle mall & natural hot spring.',
      strengths: ['Integrated into the massive 10.7ha Ariake Garden complex with natural onsen spa, shopping, and concert hall', 'Newer 2019 base-isolated (免震) build with Sumitomo’s sleek glass architecture', 'Strong appreciation momentum as Ariake matures into a full residential hub'],
      watchouts: ['Event crowds on concert nights at Tokyo Garden Theater', 'Slightly longer subway commute to Otemachi/Marunouchi than Chuo Ward'],
    },
    'parkhouse-harumi-tiaro': {
      developer: 'Mitsubishi Jisho Residence · Kajima Corporation',
      contractor: 'Kajima Corporation',
      heightM: 167,
      structure: 'RC · Base-Isolated (免震)',
      tenure: 'Freehold (所有権)',
      config: '49F Twin-Sister Tower (Tiaro Residence) · 861 Units',
      elevator: 'Richard Meier-inspired crisp white architectural facade · Floor trash rooms',
      parking: '400+ spaces + car-share & EV',
      amenities: ['30F Sky Lounge & Guest Suites', 'Fitness Room & Golf Range', 'Café Lounge & Kids Room', 'Shared Reciprocal Amenities with Sister Chrono Residence', 'Residents Shuttle Bus to Ginza/Marunouchi', '24/7 Concierge'],
      views: 'Luminous west/south views over Harumi Canal, Rainbow Bridge, and central Tokyo.',
      transitDetail: '13 min walk to Kachidoki or Tsukishima Station + private residents shuttle bus to Marunouchi/Ginza.',
      buyerProfile: 'Architectural purists and families drawn to Mitsubishi Jisho’s timeless white-facade design, base-isolated safety, and quiet canal-side park setting.',
      strengths: ['Iconic crisp white architectural facade designed with Richard Meier & Partners as master advisor', 'Base-isolated (免震) Kajima construction with reciprocal amenity sharing with Chrono Residence', 'Strong value per sqm (~¥1.85M/m²) for a modern 2016 Chuo Ward tower'],
      watchouts: ['12–13 minute walk to subway (offset by convenient residents shuttle to Marunouchi)', 'Harumi 2-chome has fewer ground-level restaurants than Kachidoki station front'],
    },
    'parkhouse-harumi-chrono': {
      developer: 'Mitsubishi Jisho Residence · Kajima Corporation',
      contractor: 'Kajima Corporation',
      heightM: 169,
      structure: 'RC · Base-Isolated (免震)',
      tenure: 'Freehold (所有権)',
      config: '49F Twin-Sister Tower (Chrono Residence) · 883 Units',
      elevator: 'Matching white architectural grid · Direct canal park frontage',
      parking: '410+ spaces + bike rental',
      amenities: ['30F Sky Lounge (Chrono Lounge)', 'Luxury Guest Suites', 'Fitness Gym & Study Lounge', 'Shared Access to Tiaro Residence Amenities', 'Private Shuttle Bus to Marunouchi', '24/7 Concierge', 'On-site Nursery'],
      views: 'Panoramic Toyosu Canal, Tokyo Bay, and Ginza sunset views.',
      transitDetail: '11 min walk to Kachidoki or Tsukishima Station + private shuttle to Marunouchi.',
      buyerProfile: 'Families and executives seeking Mitsubishi Jisho’s flagship Harumi quality with slightly shorter walk to Tsukishima than Tiaro.',
      strengths: ['First tower of the iconic white Harumi twin pair (2013) with full base-isolation', 'Reciprocal amenity access with Tiaro doubles lounges and guest suites', 'Attractive Chuo Ward entry pricing with proven 10-year liquidity'],
      watchouts: ['11-minute walk to Kachidoki/Tsukishima stations', 'Check facing direction carefully (some units face sister Tiaro or Park Tower Harumi)'],
    },
    'park-tower-harumi': {
      developer: 'Mitsui Fudosan Residential · SK Engineering',
      contractor: 'Obayashi Corporation',
      heightM: 178,
      structure: 'RC · Base-Isolated (免震)',
      tenure: 'Freehold (所有権)',
      config: '48F Waterfront Landmark · 1,076 Units · Oriental Land (Disney) Landscape Design',
      elevator: 'Obayashi base-isolated core · Resort-themed botanical gardens',
      parking: '450+ spaces + EV & car-share',
      amenities: ['Oriental Land-Designed Resort Park & Adventure Gardens', '36F Sky Lounge', 'Outdoor BBQ & Glamping Zone', 'Guest Suites & Kids Space', 'On-site Convenience Store', '24/7 Concierge', 'Private Shuttle to Ginza/Tokyo Station'],
      views: 'Expansive Toyosu Canal, Rainbow Bridge, Tokyo Bay, and Ginza skyline.',
      transitDetail: '12 min walk to Tsukishima Station (Yurakucho/Oedo) + dedicated shuttle bus.',
      buyerProfile: 'Young families who adore lush resort landscaping, modern 2019 Mitsui quality, and base-isolated peace of mind in Chuo Ward.',
      strengths: ['Landscaped by Oriental Land (Tokyo Disney Resort creators) — unmatched lush family gardens', 'Modern 2019 Obayashi base-isolated engineering with strong resale demand (~¥2.00M/m²)', 'Direct canal-front promenade and shuttle link to Ginza'],
      watchouts: ['12-minute walk to Tsukishima/Kachidoki stations', 'Active family atmosphere may feel lively for buyers seeking quiet adult-only solitude'],
    },
    'global-front-tower': {
      developer: 'Mitsui Fudosan · Nippon Steel Kowa · Mitsubishi Jisho · Meiji Yasuda',
      contractor: 'Shimizu Corporation',
      heightM: 120,
      structure: 'RC · Base-Isolated (免震)',
      tenure: 'Freehold (所有権)',
      config: '34F Boutique-Scale Minato Landmark · 883 Units',
      elevator: 'Shimizu base-isolated core · Sleek glass & stone podium',
      parking: '340+ spaces + EV bays',
      amenities: ['29F Rainbow Lounge (Direct Rainbow Bridge View)', 'Fitness Gym & Study Lounge', 'Guest Suites & Kids Room', '24/7 Concierge', 'Canal-Side Garden', 'On-site Nursery'],
      views: 'Dramatic framed views of Rainbow Bridge, Tokyo Tower, and Shibaura canals.',
      transitDetail: '8 min walk to Hinode (Yurikamome) and 10 min to JR Tamachi & Hamamatsucho (Haneda Monorail)!',
      buyerProfile: 'High-earning Minato executives and global investors wanting 2016 base-isolated Minato Ward freehold near Hamamatsucho & Tamachi redevelopment.',
      strengths: ['Prime Minato Ward Freehold (2016) with Shimizu base-isolated engineering', 'Walking distance to both JR Tamachi and Hamamatsucho (direct Haneda Airport Monorail)', 'Strong capital growth beneficiary of the massive Hamamatsucho/Shibaura redevelopment'],
      watchouts: ['High resale pricing (~¥2.59M/m²) reflects prime Minato scarcity', 'Adjacent Shuto Expressway side requires checking window glazing on lower units'],
    },
    'mid-tower-grand': {
      developer: 'Mitsui Fudosan · Marubeni · Daikyo · Shimizu',
      contractor: 'Maeda Corporation',
      heightM: 122,
      structure: 'RC · Base-Isolated (免震)',
      tenure: 'Freehold (所有権)',
      config: '32F Boutique Station-Front Tower · 503 Units',
      elevator: 'Refined mid-scale tower with top-floor sky spa & lounge',
      parking: '140+ spaces',
      amenities: ['32F Top-Floor Natural-Style Sky Spa & Open-Air Bath', '32F Sky Lounge & Party Suite', 'Fitness Room & Golf Range', 'Guest Suites', '24/7 Concierge', 'Direct Access to Tsukishima Monja Street & Cafes'],
      views: '360-degree Chuo Ward skyline — Ginza, Tokyo Tower, Sumida River, and Tokyo Bay.',
      transitDetail: '2 min walk to Tsukishima Station (Tokyo Metro Yurakucho & Toei Oedo Lines).',
      buyerProfile: 'Discerning urbanites & executives who want a newer 2020 base-isolated luxury tower 2 minutes from dual subway lines without mega-tower crowds.',
      strengths: ['Just 2 minutes from Tsukishima Station (3 mins to Ginza) with base-isolated 2020 construction', 'Intimate 503-unit scale featuring a rare 32nd-floor rooftop sky spa and open-air bath', 'Surrounded by vibrant Tsukishima dining, bakeries, and Sumida Riverfront'],
      watchouts: ['Compact 32F height means lower/mid floors have more urban neighbors than open-bay Harumi', 'Strong demand keeps entry pricing near ¥2.44M+/m²'],
    },
    'century-park-tower': {
      developer: 'Mitsui Fudosan (Okawabata River City 21 Flagship)',
      contractor: 'Kajima · Shimizu · Taisei',
      heightM: 180,
      structure: 'SRC/RC · Heritage Landmark Tower',
      tenure: 'Freehold (所有権)',
      config: '54F Iconic Sumida Riverfront Tower · 756 Units (Average Unit ~95m²+!)',
      elevator: 'Grand marble atrium lobby · Extra-large classic floor plans',
      parking: 'Generous underground parking',
      amenities: ['33F Library & Sky Lounge', 'Grand Hotel-Style Marble Atrium & Piano', 'Sumida Riverfront Park & Cherry Blossom Promenade', 'Guest Suites', '24/7 Concierge & Doorman Service', 'Supermarket & Clinic in River City 21'],
      views: 'Timeless Sumida River bends, Eitai Bridge, Ginza/Nihonbashi skyline, and Tokyo Skytree.',
      transitDetail: '8 min walk to Tsukishima Station (Yurakucho/Oedo) & 10 min to Hatchobori (JR Keiyo/Hibiya).',
      buyerProfile: 'Affluent Japanese families, legacy buyers, and renovators who prize ultra-spacious 90–150m² classic floor plans and Tokyo’s original prestige riverfront enclave.',
      strengths: ['Legendary "VINTAGE" Tokyo tower — among the largest average floor plans in Chuo Ward', 'Unbeatable Sumida River cherry-blossom park setting just minutes from Nihonbashi & Ginza', 'Holds value extraordinarily well (¥2.06M+/m²) despite 1999 build due to irreplaceable prestige'],
      watchouts: ['1999 construction vintage means older plumbing/HVAC unless unit has been full-scale renovated', 'Higher total monthly management + repair fees on large 100m²+ units'],
    },
    'yokohama-kitanaka': {
      developer: 'Mitsui Fudosan Residential · Marubeni',
      contractor: 'Kajima Corporation',
      heightM: 200,
      structure: 'RC · Base-Isolated (免震)',
      tenure: 'Freehold (所有権)',
      config: '58F / B1F · 1,176 Units · Tallest Residential Tower in Yokohama (199.95m)',
      elevator: 'Direct underground link to Bashamichi Station · Zoned high-speed banks · Trash room every floor',
      parking: '590+ tower & flat spaces · EV charging & car-share',
      amenities: ['46F Free 360° Harbor Observation Floor', '46F–51F Oakwood Suites Yokohama Serviced Residences', 'Harbor-View Fitness Room & Guest Suites', 'Party Room & Study Lounge', 'Podium Retail Mall (KITANAKA BRICK & WHITE) & Supermarket', '24/7 Concierge & Manned Security'],
      views: 'Commanding 360-degree panoramas over Minato Mirai 21, Yokohama Bay Bridge, Red Brick Warehouse, Yamashita Park, and Mt. Fuji.',
      transitDetail: '1 min direct underground access to Bashamichi Station (Minatomirai Line); 5 min to Yokohama Station, 32 min direct to Shibuya.',
      buyerProfile: 'Affluent Kanagawa/Tokyo executives, international buyers, and trophy-asset collectors seeking Yokohama’s undisputed flagship landmark.',
      strengths: ['Yokohama’s tallest residential tower (58F / 200m) with Kajima base-isolated engineering and Mitsui prestige', 'Direct station integration + upscale KITANAKA BRICK & WHITE dining and supermarket at podium level', 'Strong ~30–40% price-per-sqm value discount versus comparable Chuo Ward Tokyo Bay flagships'],
      watchouts: ['46F observation deck brings public visitors to the dedicated observatory elevator bank (residential elevators remain strictly separate)', 'Lower east/south units face neighboring Kitanaka redevelopment parcels'],
    },
    'yokohama-front': {
      developer: 'Sotetsu Urban Creates · Tokyu Corporation',
      contractor: 'Obayashi Corporation',
      heightM: 178,
      structure: 'RC · Vibration-Damped (制振)',
      tenure: 'Freehold (所有権)',
      config: '43F / B2F · 459 Residential Units + Sotetsu Hotels The Splaisir + Retail Podium',
      elevator: 'Direct pedestrian deck to Yokohama Station North-West Exit · High-speed residential bank',
      parking: 'Mechanical tower parking + bicycle/motorcycle bays',
      amenities: ['42F Sky Lounge & Bar (Vlag yokohama)', 'Hotel-Integrated Podium (Sotetsu Hotels The Splaisir)', 'Medical Mall, Childcare & Upscale Dining Podium', 'Guest Suites & Co-Working Lounge', '24/7 Concierge & Triple-Layer Security'],
      views: 'Sweeping west views toward Mt. Fuji and Tanzawa mountains; east/south views over Yokohama Port and Minato Mirai skyline.',
      transitDetail: '3 min direct deck walk to Yokohama Station (11 rail lines: JR Tokaido, Yokosuka, Shonan-Shinjuku, Tokyu Toyoko, Keikyu, Minatomirai).',
      buyerProfile: 'Ultra-prime commuters & institutional-minded investors prioritizing direct connection to Japan’s busiest multi-line rail hub.',
      strengths: ['Newest flagship tower (2023) directly linked to Yokohama Station — commands Yokohama’s highest ¥/m² (¥2.55M/m²)', 'Unmatched 11-line rail connectivity (25 min to Shinagawa/Tokyo, 28 min to Shibuya, 22 min to Haneda Airport)', 'Scarce 459-unit station-direct supply supports exceptional long-term resale resilience'],
      watchouts: ['Premium entry valuation (~¥178M for 70m²) rivals Toyosu and narrows gross rental yield (~3.3%)', 'Dense urban station-front surroundings offer less quiet park greenery than Minato Mirai'],
    },
    'mm-brillia-grande': {
      developer: 'Tokyo Tatemono · Sekisui House · Itochu',
      contractor: 'Taisei Corporation',
      heightM: 100,
      structure: 'RC · Vibration-Damped (制振)',
      tenure: 'Freehold (所有権)',
      config: '30F Twin Towers (Ocean & Park) · 555 Units · Takashima Central Park Frontage',
      elevator: 'Dual-tower core · Direct access to Filmee retail & cultural podium',
      parking: 'High-ratio underground & mechanical parking',
      amenities: ['30F Sky Lounge & View Bar', 'Private Guest Suites', '24/7 Concierge & Security', 'Takashima Central Park Directly Across Street', 'Podium Retail & Dining', 'Short Walk to OK Supermarket & Mark Is'],
      views: 'Lush green park views over Takashima Central Park and open east views toward Yokohama Port and Rinko Park.',
      transitDetail: '5 min walk to Minatomirai Station (Minatomirai Line) & 6 min to Shin-Takashima Station.',
      buyerProfile: 'Families and Minato Mirai corporate executives wanting wide resort-style avenues, park frontage, and deep resale liquidity.',
      strengths: ['Deepest historical MLIT resale volume in Minato Mirai (310 verified sales) — tightest comps & liquidity', 'Prime park-front location on Minato Mirai 5-chome with Taisei construction quality', 'Strong +55.5% 10-year appreciation with accessible ¥1.60M/m² pricing'],
      watchouts: ['2007 vintage means long-term repair reserve plans and elevator modernization schedules should be reviewed', '30F height cap in this Minato Mirai zone limits ultra-high altitude views compared to Kitanaka 58F'],
    },
    'mm-towers': {
      developer: 'Mitsubishi Jisho · Mitsui Fudosan · Tokyo Tatemono · Taisei',
      contractor: 'Taisei · Kajima · Shimizu Consortium',
      heightM: 100,
      structure: 'RC · Vibration-Damped (制振)',
      tenure: 'Freehold (所有権)',
      config: '30F Tri-Tower Enclave (The East, The West, The South) · 862 Units',
      elevator: 'Signature curved panoramic corner layouts · Spacious landscaped courtyard',
      parking: 'Generous underground parking (~75% ratio)',
      amenities: ['Top-Floor Sky Lounges across Towers', 'Guest Suites & Multi-Purpose Rooms', '24/7 Manned Security & Concierge', 'Lush Tree-Lined Central Plaza', 'Immediate Proximity to Grand Mall Park & MARK IS'],
      views: 'Iconic curved glass living rooms looking out over Grand Mall Park, Landmark Tower, and Yokohama Harbor.',
      transitDetail: '3 min walk to Minatomirai Station (Minatomirai Line); 12 min walk to Yokohama Station.',
      buyerProfile: 'Space-seeking families and design lovers drawn to generous 80–120m² floor plans and Minato Mirai’s signature boulevard lifestyle.',
      strengths: ['Blue-chip 4-major developer pedigree (Mitsubishi Jisho & Mitsui) with iconic rounded architectural silhouette', 'Generous pre-2010 unit layouts at ~¥1.50M/m² — compelling value vs. Tokyo Wangan equivalents', 'Strong +19.4% YoY momentum as buyers rotate into spacious Minato Mirai residences'],
      watchouts: ['2003 construction vintage requires inspecting individual unit renovation status and HOA reserve health', 'Curved walls in select corner units require thoughtful furniture placement'],
    },
    'mm-blue-harbor': {
      developer: 'Kintetsu Real Estate · Mitsui Fudosan Residential',
      contractor: 'Taisei Corporation',
      heightM: 98,
      structure: 'RC · Base-Isolated (免震)',
      tenure: 'Freehold (所有権)',
      config: '27F Waterfront Residential Tower · 355 Units (Pryme Coast Mixed-Use Complex)',
      elevator: 'Base-isolated Taisei core · Direct internal convenience to supermarket & hotel',
      parking: 'Mechanical tower parking + EV bays',
      amenities: ['Top-Floor Bayfront Sky Lounge', 'On-Site OK Supermarket Flagship Store', 'Adjacent Hotel Vista Premio & Medical Clinics', 'Guest Suite & Kids Lounge', 'Steps to Rinko Park & Yokohama Bay Promenade', '24/7 Concierge'],
      views: 'Closest residential frontage to Rinko Park and open Yokohama Bay water with unobstructed harbor breezes.',
      transitDetail: '8 min walk to Shin-Takashima Station or 9 min to Minatomirai Station; 14 min flat walk to Yokohama Station.',
      buyerProfile: 'Modern families & retirees wanting newer 2017 base-isolated build quality, true bayfront park access, and daily supermarket convenience.',
      strengths: ['Rare newer-vintage (2017) base-isolated tower in Minato Mirai with Taisei + Mitsui pedigree', 'Flagship OK Supermarket directly on-site plus Rinko Park waterfront right across the avenue', 'Strong scarcity value (only 355 units) in the most waterfront-facing block of Minato Mirai'],
      watchouts: ['8–9 min walk to Minatomirai Line stations (slightly farther from the station than Mid Square)', 'Lower south/west units face neighboring office towers rather than open water'],
    },
    'mm-mid-square': {
      developer: 'Mitsubishi Jisho · Mitsui Fudosan · Sumitomo Realty',
      contractor: 'Takenaka Corporation',
      heightM: 100,
      structure: 'RC · Vibration-Damped (制振)',
      tenure: 'Freehold (所有権)',
      config: '31F Landmark Tower · 650 Units · Directly Opposite MARK IS & Museum of Art',
      elevator: 'High-speed Takenaka core · Direct Grand Mall Park pedestrian access',
      parking: 'High-capacity mechanical & flat parking',
      amenities: ['Top-Floor Sky View Lounge', 'Luxury Guest Suites', 'Fitness & Relaxation Studio', '24/7 Concierge & Security', '1-Minute Walk to MARK IS Mall & Yokohama Museum of Art', 'On-Site Convenience & Dining'],
      views: 'Framed views of Grand Mall Park, Landmark Tower, Yokohama Museum of Art, and upper-floor harbor vistas.',
      transitDetail: '1 min walk to Minatomirai Station (Minatomirai Line); seamless rain-protected access to MARK IS & Queens Square.',
      buyerProfile: 'Convenience-first professionals and families who want a 1-minute station commute in the cultural heart of Minato Mirai.',
      strengths: ['Unbeatable 1-minute proximity to Minatomirai Station and MARK IS shopping mall', 'Top-tier developer trio (Mitsubishi, Mitsui, Sumitomo) + Takenaka construction', 'Outperforming 10-year appreciation (+62.0%) driven by irreplaceable station-front location'],
      watchouts: ['Busy weekend pedestrian traffic along Grand Mall Park & MARK IS plaza', '2006 vintage calls for verifying planned long-term repair fee step-ups'],
    },
    'yokohama-nabule': {
      developer: 'Nippon Landic · Mitsubishi Jisho',
      contractor: 'Obayashi Corporation',
      heightM: 150,
      structure: 'RC · Vibration-Damped (制振)',
      tenure: 'Freehold (所有権)',
      config: '41F Iconic Portside Tower · 391 Units · Direct Deck to Yokohama Bay Quarter',
      elevator: 'Hotel-style carpeted internal corridors · 24-hour trash room per floor',
      parking: 'Mechanical tower parking + visitor bays',
      amenities: ['Sky Lounge & Party Deck', 'Residents-Only Private Spa & Relaxation Room', 'Guest Suites', '24/7 Concierge & Porter Service', 'Direct Pedestrian Deck to Yokohama Bay Quarter & Sogo Department Store'],
      views: 'Elevated 150m views over Yokohama Port, Minato Mirai illuminated skyline, Bay Bridge, and Yokohama Station canal.',
      transitDetail: '5 min walk to Yokohama Station East Exit via elevated Bay Quarter pedestrian deck (minimal street crossings).',
      buyerProfile: 'Upscale Tokyo commuters and empty-nesters seeking quiet hotel-like luxury just 5 minutes from Yokohama Station.',
      strengths: ['Elevated deck link via Bay Quarter to Yokohama Station East Exit & Sogo (rain-friendly commute)', 'Quiet, prestigious 391-unit boutique scale with interior corridors and strong ¥2.11M/m² valuation', 'Surged +19.5% YoY as demand spilled over from THE YOKOHAMA FRONT TOWER'],
      watchouts: ['Smaller 391-unit count means fewer active resale listings at any given time', 'East-facing lower floors sit close to the Portside canal road'],
    },
    'yokohama-towers': {
      developer: 'Mitsubishi Jisho · Mitsui Fudosan · Sumitomo Realty · Nomura · Tokyu',
      contractor: 'Kajima · Obayashi · Takenaka',
      heightM: 140,
      structure: 'RC · High-Strength Seismic Frame',
      tenure: 'Freehold (所有権)',
      config: '42F Twin Waterfront Towers (Tower East & Tower West) · 850 Units · Portside Park',
      elevator: 'Dual-tower high-speed banks · Direct waterfront boardwalk',
      parking: 'Generous resident parking + marina/park access',
      amenities: ['Top-Floor Sky Lounges (East & West)', 'Waterfront Portside Park Directly Adjacent', 'Guest Suites & Community Hall', '24/7 Security & Concierge', 'Short Walk to Yokohama Bay Quarter & Sea Bass Water Bus'],
      views: 'Direct front-row water views across Yokohama Port toward Minato Mirai, Pacifico, and Yokohama Bay Bridge.',
      transitDetail: '9 min walk to Yokohama Station East Exit via Portside promenade & Bay Quarter deck.',
      buyerProfile: 'Value-oriented buyers, renovators, and yield investors seeking true 42F bayfront views at half the ¥/m² of Tokyo Wangan.',
      strengths: ['Exceptional waterfront value (~¥1.23M/m² — ~50–60% below Kachidoki/Toyosu) with +21.2% YoY catch-up rally', 'Unobstructed Portside waterfront park frontage and solid ~4.25% gross rental yield', 'Major 5-developer consortium build with deep 119-sale MLIT liquidity'],
      watchouts: ['2001–2003 construction vintage requires budgeting for modern interior renovation', '9-minute walk to Yokohama Station is slightly longer than Nabule or Front Tower'],
    },
  };

  /* ========================================================================
     2. PLAIN-ENGLISH (i) CONCEPT & SECTION EXPLAINER ENCYCLOPEDIA
     ======================================================================== */
  const EXPLAINERS = {
    'yokohama-bay': {
      cat: 'Market Region',
      title: 'Yokohama Bay High-Rises (Minato Mirai, Kitanaka & Portside)',
      plain: 'Yokohama’s premier waterfront skyline spans three interconnected hubs: Minato Mirai 21 (master-planned resort avenues), Kitanaka / Bashamichi (home to 58F The Tower Yokohama Kitanaka), and Yokohama Station / Portside (direct 11-line rail access to Tokyo & Haneda).',
      why: 'Yokohama flagship towers trade at a 25%–50% discount per square meter compared to Tokyo’s Kachidoki and Toyosu towers—while offering larger floor plans, wider harbor parks, and a 25–30 minute commute to Shinagawa, Tokyo, and Shibuya.',
      how: 'Use the "Yokohama Bay" zoom preset on the Interactive Map, or filter by Yokohama Nishi / Naka / Kanagawa Wards in the Budget & Unit Finder to compare all 8 flagship Yokohama towers against Tokyo Bay.',
      related: ['wangan-overview', 'iqr', 'mlit-data'],
    },
    'atlas-hero': {
      cat: 'Workspace Guide',
      title: 'Kanto Waterfront Atlas — Executive Overview',
      plain: 'This is your high-level command view comparing Tokyo Bay ("Wangan") and Yokohama’s premier high-rise waterfront condos against coastal buildable land in Shonan (Kamakura, Zushi, Hayama, Enoshima) and Chiba’s Boso Peninsula.',
      why: 'Tokyo Bay and Yokohama towers have surged over the last decade while coastal land just 45–90 minutes away trades at 1/10th to 1/40th the price per unit area—creating a unique equity-rotation and dual-living arbitrage.',
      how: 'Use the 4 headline KPI plinths to benchmark median prices and 10-year gains at a glance, then toggle JPY ¥ / USD $ in the top bar to view everything in your preferred currency.',
      related: ['mlit-data', 'tsubo', 'iqr'],
    },
    'signature-portfolio': {
      cat: 'Workspace Guide',
      title: 'Signature Waterfront Collection',
      plain: 'A curated showcase of 8 flagship markets—4 landmark Tokyo Bay residential towers and 4 iconic coastal enclaves—giving you an instant visual feel for each lifestyle and price tier.',
      why: 'Numbers alone never tell the full real estate story. Seeing the physical setting alongside live 10-year appreciation and typical ticket prices helps you match your lifestyle goals to actual market pricing.',
      how: 'Filter by region (Tokyo Bay, Shonan, Chiba) and click any property card to jump straight into its full interactive dossier, satellite map, and historical sales ledger.',
      related: ['wangan-overview', 'coastal-overview'],
    },
    'interactive-map': {
      cat: 'Workspace Guide',
      title: 'Live Satellite & Editorial Cartography',
      plain: 'An interactive real-world map plotting all 24 Wangan high-rise towers and 11 coastal cities on their exact GPS coordinates, layered with major rail and highway corridors.',
      why: 'Proximity to canals, beaches, train lines, and the Tokyo Bay Aqua-Line directly drives property values, commute times, and tsunami/elevation profiles.',
      how: 'Switch between Editorial, Satellite (real aerial imagery), and Streets basemaps. Color-code pins by Price Rate, 10Y Gain %, or Liquidity (sales volume), and click any pin for a photo dossier popup.',
      related: ['liquidity', 'mlit-data'],
    },
    'dossier-inspector': {
      cat: 'Workspace Guide',
      title: 'Private Dossier Inspector',
      plain: 'A synchronized side-panel summary of whichever tower or coastal city you select on the map or dropdown, showing median pricing, 10-year price curve, transit, and key neighborhood notes.',
      why: 'Lets you rapidly compare multiple properties side-by-side without leaving the map, and pin favorites to your Watchlist (★) for later comparison.',
      how: 'Click any map marker or choose from the dropdown to update the inspector instantly. Click "Full Dossier →" for transaction-level analytics or "Equity Swap →" to model selling a condo to buy coastal land.',
      related: ['iqr', 'gross-yield', 'bcr-far'],
    },
    'peak-sales': {
      cat: 'Market Signal',
      title: 'Top 2025–2026 Wangan Record Sales',
      plain: 'The highest verified individual condo transactions recorded in official MLIT registry filings across Tokyo Bay towers in 2025–2026.',
      why: 'Record sales reveal the ceiling of buyer willingness-to-pay for penthouses, corner units, and trophy towers—often acting as a leading indicator for broader building valuations.',
      how: 'Click any record sale row to jump straight to that exact tower’s full dossier and see how the record compares to the building’s typical median price.',
      related: ['mlit-data', 'reins'],
    },
    'ocean-pockets': {
      cat: 'Arbitrage Signal',
      title: 'Verified MLIT Ocean Pockets (Shonan vs. Chiba)',
      plain: 'Specific coastal neighborhoods ("chome/aza" districts) closest to the water in Shonan and Chiba, ranked by verified MLIT land transaction volume and price per tsubo.',
      why: 'City-wide averages can hide huge price differences between inland hillside lots and prime beachside enclaves. Ocean pockets isolate the exact coastal neighborhoods buyers actually target.',
      how: 'Notice the multiplier (e.g., "14x vs Shonan") on Chiba pockets—showing how much more land your capital buys on the Boso Peninsula compared to Kamakura or Hayama.',
      related: ['tsubo', 'bcr-far', 'uca-road'],
    },
    'regional-scorecard': {
      cat: 'Workspace Guide',
      title: 'Unified Regional Scorecard',
      plain: 'A sortable master table comparing all 11 Tokyo Bay Wangan districts alongside all 11 Shonan and Chiba coastal cities on one standardized benchmark.',
      why: 'Makes it effortless to spot markets with the strongest 10-year appreciation, deepest transaction liquidity, or lowest price-per-square-meter entry point.',
      how: 'Click any column header (Median Rate, Typical Ticket, 10Y Gain, MLIT Sales) to sort ascending or descending, or click any row to drill straight into that district or city.',
      related: ['iqr', 'liquidity'],
    },
    'wangan-dossier': {
      cat: 'Property Intelligence',
      title: 'Landmark Tower Private Dossier & Architectural Specs',
      plain: 'A comprehensive architectural, structural, and lifestyle profile for each of the 24 major Tokyo Bay high-rises—combining real MLIT sales data with developer, seismic, amenity, and ownership details.',
      why: 'Two towers next door to each other can trade ¥500k+/m² apart because of seismic engineering (Base-Isolated vs. Damped), direct subway access, land tenure, or amenity quality.',
      how: 'Switch between individual Landmark Towers (24) or District-Wide (11 Districts) at the top. Inspect the satellite mini-map to see exact canal orientation and station proximity.',
      related: ['seismic', 'tenure', 'gross-yield'],
    },
    'wangan-scatter': {
      cat: 'Chart Guide',
      title: 'Sales Scatter Zoom & Median/IQR Trend',
      plain: 'Every dot on this chart is a real, individual condo sale recorded by the Japanese government (MLIT) between 2016 and 2026. The solid line tracks the median price and the shaded band shows the middle 50% (IQR).',
      why: 'Averages can be skewed by a single ¥800M penthouse. Plotting every transaction alongside the median and P25–P75 band lets you see the true market range and spot bargains vs. trophy units.',
      how: 'Use the timeframe buttons (All 10Y / 2022–26 / Last 12M) to zoom in, switch units (¥/m², ¥/Tsubo, USD/sqft), and hover or tap any dot to inspect that exact sale.',
      related: ['iqr', 'mlit-data', 'reins'],
    },
    'deal-evaluator': {
      cat: 'Buyer Tool',
      title: 'Asking Price Deal Evaluator (Percentile & Z-Score)',
      plain: 'Enter the asking price and floor area of any real listing you see on SUUMO, Homes, or from a broker, and this tool instantly grades whether it is a bargain, fair value, or overpriced.',
      why: 'Asking prices in Japan are often 5–15% above actual closed transaction prices. Benchmarking an asking price against real MLIT closed sales gives you concrete negotiation leverage.',
      how: 'Drag the Asking Price and Floor Area sliders. Below P25 (negative Z-Score) signals strong value; above P75 signals a premium unit (justified only for high floors, corner views, or full renovations).',
      related: ['iqr', 'mlit-data'],
    },
    'budget-finder': {
      cat: 'Buyer Tool',
      title: '24-Tower Visual Budget & Unit Finder',
      plain: 'A visual screener covering all 24 Tokyo Bay high-rise towers that estimates what your target floor area would cost in each building and marks it Within Budget, Stretch, or Over.',
      why: 'Helps you immediately discover which landmark towers fit your budget and compare trade-offs between station walk time, building age, rental yield, and 10-year capital growth.',
      how: 'Set your Max Budget, Target Area (e.g., 70m² for a 2–3LDK), Ward filter, and Sort order. Click "Full Dossier →" on any tower photo card to inspect its full profile.',
      related: ['gross-yield', 'wangan-dossier'],
    },
    'rc-vs-src': {
      cat: 'Japanese Construction',
      title: 'RC vs. SRC Structural Premium',
      plain: 'Compares prices of Reinforced Concrete (RC) buildings against Steel-Reinforced Concrete (SRC) buildings across all 11 Wangan districts.',
      why: 'Modern Japanese super-high-rises (post-2000) almost exclusively use high-strength RC combined with seismic dampers/isolators, whereas SRC was common in 1980s–1990s towers. The spread reflects the modern-engineering premium.',
      how: 'Positive percentages mean RC units trade at a premium over SRC units in that district. Always verify seismic engineering (Base-Isolated vs. Damped) alongside structure type.',
      related: ['seismic', 'age-curve'],
    },
    'age-curve': {
      cat: 'Valuation Concept',
      title: 'Building Age Depreciation Curve',
      plain: 'Shows how median condo prices per square meter vary by construction year (from 1970s vintage buildings to brand-new 2024–2026 towers).',
      why: 'Unlike typical suburban Japanese homes that depreciate steadily, prime Tokyo Bay landmark towers hold value remarkably well—and buildings post-1981 meet Japan’s strict New Earthquake Resistance Standard (Shin-Taishin).',
      how: 'Look for the "sweet spot" where 10–15 year old towers trade at a 20–30% discount to brand-new launches while offering similar locations and amenities.',
      related: ['rc-vs-src', 'seismic'],
    },
    'floorplan-mix': {
      cat: 'Market Structure',
      title: 'Floor-Plan Breakdown (1K–4LDK / +S)',
      plain: 'Shows what share of sales fall into Japanese layout types: 1K/1R (studio), 1LDK (1-bed + living/dining/kitchen), 2LDK, 3LDK, 4LDK, and "+S" (extra service room/den).',
      why: 'Layout mix reveals buyer liquidity: 2LDK and 3LDK (60–85m²) are the most liquid family layouts in Wangan and qualify smoothly for Japanese residential mortgages.',
      how: 'Use this to see which layouts dominate Tokyo Bay resale demand before choosing a unit size.',
      related: ['liquidity'],
    },
    'multi-compare': {
      cat: 'Chart Guide',
      title: 'Multi-Tower Trajectory Overlay',
      plain: 'Plots the 10-year median price-per-m² curves of 2 to 4 towers directly on the same chart so you can compare appreciation trajectories apples-to-apples.',
      why: 'Reveals which towers outperformed after transit or mall openings (like Kachidoki or Toyosu) and whether a lagging tower represents a catch-up value opportunity.',
      how: 'Toggle tower pills above the chart to add or remove up to 4 towers simultaneously.',
      related: ['wangan-dossier', 'iqr'],
    },
    'whatif-sim': {
      cat: 'Financial Model',
      title: 'What-If Ownership & Buy-to-Let Simulator',
      plain: 'An interactive 35-year Japanese mortgage and equity calculator that estimates your monthly loan payment, net rental cashflow (after HOA fees & taxes), and projected net equity at exit.',
      why: 'Japan offers some of the lowest mortgage interest rates in the developed world (often 0.4%–1.0% variable for residents), making leverage and net monthly cashflow dramatically different from US/EU markets.',
      how: 'Adjust Purchase Price, Down Payment, Mortgage Rate, Holding Horizon, Appreciation, and Gross Yield. Net Equity automatically deducts ~3.3% Japanese brokerage selling fees.',
      related: ['gross-yield', 'tenure'],
    },
    'sales-ledger': {
      cat: 'Data Source',
      title: 'Official MLIT + REINS Sales Transaction Ledger',
      plain: 'The complete, searchable table of individual closed real estate transactions backing every chart on this page—combining official MLIT government registry surveys and REINS broker contract records.',
      why: 'Zero black-box estimates: you can verify every median, percentile, and trend line directly against raw government-published closed sales and export them to CSV for your own spreadsheet.',
      how: 'Filter by Year, Layout, Data Source (Registry vs. REINS), Structure, or FAR, click any column to sort, or click "Export CSV" to download.',
      related: ['mlit-data', 'reins'],
    },
    'coastal-overview': {
      cat: 'Workspace Guide',
      title: 'Coastal Land & Custom Build Intelligence',
      plain: 'Analyzes 5,731 real MLIT residential land sales across 11 coastal cities in Shonan (Fujisawa, Kamakura, Zushi, Hayama) and Chiba/Boso (Ichinomiya, Onjuku, Isumi, Kamogawa, Tateyama, Minamiboso, Futtsu).',
      why: 'Buying coastal land and building a bespoke architect-designed home is often far cheaper—and delivers vastly more space and ocean views—than buying a small urban condo.',
      how: 'Select a city, explore its Verified Ocean Pockets, inspect the live satellite map, and use the Custom Build Calculator below to price out an all-in land + house project.',
      related: ['tsubo', 'bcr-far', 'uca-road'],
    },
    'coastal-scatter': {
      cat: 'Buyer Tool',
      title: 'Lot Scatter Zoom & Buildability Filters',
      plain: 'Plots individual coastal land sales by price per tsubo/m² over time, with one-click legal buildability filters for Road Width (≥4m) and Urbanization Control Areas (UCA).',
      why: 'In Japan, super-cheap land listings often hide legal traps—like a road narrower than 4 meters (requiring setback or preventing rebuilding) or UCA agricultural zoning where new homes are restricted.',
      how: 'Check "Road ≥ 4m only" and "Exclude UCA" to see true, hassle-free buildable coastal land pricing.',
      related: ['uca-road', 'bcr-far', 'tsubo'],
    },
    'coastal-build-calc': {
      cat: 'Financial Model',
      title: 'All-In Coastal Custom Build Calculator (BCR & FAR)',
      plain: 'Models the total turnkey cost of buying a coastal lot and constructing a custom house—automatically checking your design against Japanese legal Building Coverage Ratio (BCR) and Floor Area Ratio (FAR) limits.',
      why: 'Land price is only half the budget. Construction specs (Standard Wood vs. Architect Custom vs. Salt-Resistant Luxury RC), site prep, retaining walls, and design fees determine your real all-in cost.',
      how: 'Adjust Lot Size, House Size, and Build Spec. Watch the BCR and FAR legal compliance bars—if either turns red, your house footprint exceeds local zoning limits.',
      related: ['bcr-far', 'tsubo'],
    },
    'coastal-valuation': {
      cat: 'Valuation Concept',
      title: 'Coastal Valuation Lab',
      plain: 'Breaks down how coastal land prices vary across lot sizes, road access quality, and neighborhood tiers within your selected city.',
      why: 'Helps you understand whether larger estate lots trade at a per-tsubo discount (common in Chiba) or a trophy premium (common in prime Hayama/Kamakura ridges).',
      how: 'Compare median land rates across sub-segments before bidding on a coastal parcel.',
      related: ['tsubo', 'uca-road'],
    },
    'coastal-risk': {
      cat: 'Due Diligence',
      title: 'Coastal Hazard, Zoning & Road Risk Scorecard',
      plain: 'A side-by-side due-diligence matrix showing narrow-road share (<4m), UCA zoning share, outside City Planning Area share, and tsunami/landslide watch-outs across all 11 coastal cities.',
      why: 'Coastal Japan combines breathtaking ocean views with real physical and legal risks (tsunami zones on flat beaches, steep-slope landslide zones on cliffs, salt-air corrosion, and rural septic/propane utilities).',
      how: 'Lower risk percentages mean smoother bank financing and permitting. Always cross-check exact parcels on the official MLIT Hazard Map Portal before making an offer.',
      related: ['uca-road', 'bcr-far'],
    },
    'arb-swap': {
      cat: 'Strategy Engine',
      title: 'Equity Swap Calculator (Sell 1 Wangan Condo → Coastal Estate)',
      plain: 'Simulates selling a Tokyo Bay tower condo you bought between 2016 and 2025, paying off remaining mortgage and capital gains tax (with Japan’s ¥30M Primary Residence Deduction), and deploying the net cash into coastal land + a custom villa.',
      why: 'Many Wangan owners are sitting on ¥40M–¥100M+ in unrealized appreciation. This calculator shows whether your net proceeds can buy a debt-free Shonan or Chiba ocean-view home with cash left over.',
      how: 'Pick your Wangan tower, unit size, entry year, and remaining mortgage, then choose a coastal build spec to compare outcomes across all 11 coastal cities.',
      related: ['tax-deduction', 'tsubo', 'bcr-far'],
    },
    'arb-dual': {
      cat: 'Strategy Engine',
      title: 'Dual-Living 2-Base Portfolio Simulator',
      plain: 'Models owning BOTH a compact Tokyo Bay weekday pied-à-terre and a Shonan or Chiba weekend coastal retreat, including mortgage costs, weekend vacation-rental offset income, and 10-year blended equity.',
      why: 'Dual-living ("Nikyoten Seikatsu" / 二拠点生活) is one of Japan’s fastest-growing luxury lifestyle trends—combining weekday urban convenience with weekend surf, nature, and space.',
      how: 'Adjust urban unit size, coastal lot/house size, mortgage rate, and weekend rental nights to see net monthly carrying cost and 10-year projected wealth.',
      related: ['gross-yield', 'whatif-sim'],
    },
    'arb-matrix': {
      cat: 'Cross-Market Benchmark',
      title: 'Cross-Market ROI & Liquidity Matrix',
      plain: 'Ranks all Wangan, Shonan, and Chiba markets side-by-side on 10-year capital growth, transaction volume (liquidity), typical ticket size, and price level.',
      why: 'Lets you compare urban capital appreciation and liquidity directly against coastal lifestyle value in a single unified table.',
      how: 'Filter by Wangan, Shonan, or Chiba and click any column header to rank markets by your priority metric.',
      related: ['liquidity', 'iqr'],
    },
    'macro-trends': {
      cat: 'Macro Intelligence',
      title: '10-Year Macro Trends & Split Liquidity (2016–2026)',
      plain: 'Tracks quarterly price indices and transaction volumes across Tokyo Bay Wangan, Shonan Coast, and Chiba/Boso over a full 10-year market cycle.',
      why: 'Shows how ultra-low Bank of Japan rates, remote-work migration (2020–2022), inbound foreign capital, and weak-yen tailwinds reshaped Kanto waterfront pricing differently across urban vs. coastal markets.',
      how: 'Toggle indexed growth (2016 = 100) vs. absolute price rates, and inspect the Split Liquidity bars below to see whether rising prices are backed by strong buyer volume.',
      related: ['liquidity', 'mlit-data'],
    },
    'spread-tracker': {
      cat: 'Macro Intelligence',
      title: 'Wangan vs. Coastal Valuation Spread Tracker',
      plain: 'Measures the exact price ratio between Tokyo Bay urban condos and Shonan / Chiba coastal land over time.',
      why: 'When the urban-to-coastal spread widens to historic highs, rotating capital from city condos into coastal land buys significantly more physical space per yen.',
      how: 'Review the 10-year performance table to compare cumulative gain, volatility, and current spread multiples.',
      related: ['arb-swap', 'tsubo'],
    },

    /* ---- CORE JAPANESE REAL ESTATE CONCEPTS ---- */
    'mlit-data': {
      cat: 'Core Concept',
      title: 'MLIT REINFOLIB (XIT001) Official Data',
      plain: 'Real closed transaction data published directly by Japan’s Ministry of Land, Infrastructure, Transport and Tourism (国土交通省) through its Real Estate Information Library.',
      why: 'Unlike listing portals that show aspirational asking prices, MLIT records reflect actual completed real estate sales—making it the gold standard for objective valuation in Japan.',
      how: 'Every chart, median, and table on this platform is computed directly from 20,361 verified MLIT records (14,630 Wangan condo sales + 5,731 priced coastal land sales).',
      related: ['reins', 'iqr'],
    },
    'reins': {
      cat: 'Core Concept',
      title: 'MLIT Registry vs. REINS Contract Records',
      plain: 'MLIT XIT001 combines two official feeds: buyer-verified Registry surveys (c=0) and broker-reported REINS MLS contract closings (c=1).',
      why: 'Including REINS contracts dramatically increases recent 2024–2026 sample depth so you see up-to-the-quarter market pricing rather than lagging survey averages.',
      how: 'In the Sales Transaction Ledger, you can filter specifically by Registry or REINS records to cross-verify pricing.',
      related: ['mlit-data'],
    },
    'iqr': {
      cat: 'Statistical Concept',
      title: 'Median & P25–P75 IQR (Interquartile Range)',
      plain: 'The Median is the exact middle sale price (half sold higher, half sold lower). The P25–P75 IQR band represents the middle 50% of all sales, filtering out extreme outliers.',
      why: 'A single ultra-luxury penthouse or distressed family transfer can distort a simple average. The Median + IQR band shows what normal, arm’s-length units actually trade for.',
      how: 'Think of P25 as lower-floor / unrenovated value territory, Median as standard fair market value, and P75+ as high-floor, corner-view, or newly renovated premium units.',
      related: ['deal-evaluator'],
    },
    'tsubo': {
      cat: 'Japanese Unit',
      title: 'Tsubo (坪) — Traditional Japanese Area Unit',
      plain: '1 tsubo equals 3.30579 square meters (about 35.58 square feet, or roughly the size of two traditional tatami mats).',
      why: 'Japanese land and custom construction are almost universally quoted in "¥ per tsubo" (坪単価), while condos are often quoted in ¥/m² or ¥/tsubo.',
      how: 'Quick mental math: divide square meters by 3.3 to get tsubo (e.g., a 165 m² coastal lot is 50 tsubo; a 70 m² condo is ~21.2 tsubo).',
      related: ['bcr-far'],
    },
    'bcr-far': {
      cat: 'Japanese Zoning',
      title: 'BCR (建ぺい率) & FAR (容積率) Building Limits',
      plain: 'BCR (Building Coverage Ratio) caps how much of your lot’s ground footprint a house can cover. FAR (Floor Area Ratio) caps the total combined floor area across all stories.',
      why: 'Two identical 200 m² lots can support completely different homes: a 40% BCR / 80% FAR scenic Kamakura lot allows an 80 m² footprint and 160 m² total home, whereas a 60% / 200% lot allows far more.',
      how: 'Always check BCR and FAR before buying coastal land—our Coastal Build Calculator validates your target house size against both limits automatically.',
      related: ['uca-road', 'coastal-build-calc'],
    },
    'uca-road': {
      cat: 'Japanese Zoning',
      title: 'UCA Zoning & the 4-Meter Road Frontage Rule',
      plain: 'In Japan’s Building Standards Act, a residential lot generally must touch a legal road at least 4 meters wide (by at least 2m) to rebuild. UCA (市街化調整区域) is an Urbanization Control Area where new residential building is strictly restricted to preserve farmland/nature.',
      why: 'Lots on roads narrower than 4m require "setback" (giving up land to widen the road) or may be "non-rebuildable" (再建築不可), making bank mortgages very difficult to obtain.',
      how: 'Use our "Road ≥ 4m only" and "Exclude UCA" filters on the Coastal Land tab to isolate cleanly financeable, buildable lots.',
      related: ['bcr-far', 'coastal-risk'],
    },
    'seismic': {
      cat: 'Engineering',
      title: 'Base-Isolated (免震) vs. Vibration-Damped (制振)',
      plain: 'Base-Isolated (Menshin / 免震) buildings sit on giant rubber/lead seismic isolators that decouple the tower from ground shaking. Vibration-Damped (Seishin / 制振) towers use internal oil/steel dampers inside the frame to absorb sway.',
      why: 'Both systems exceed Japan’s world-leading earthquake codes, but Base-Isolated towers experience noticeably gentler shaking during major quakes and often command a prestige resale premium in Tokyo Bay.',
      how: 'Check the Structure field in each tower’s Private Dossier to see whether the building uses Base-Isolation (免震), Damping (制振), or a hybrid.',
      related: ['wangan-dossier', 'rc-vs-src'],
    },
    'tenure': {
      cat: 'Legal Ownership',
      title: 'Freehold (所有権) vs. Leasehold (借地権)',
      plain: 'Freehold (Shoyuken / 所有権) means you own both your condo unit and a permanent share of the underlying land forever. Fixed-Term Leasehold (Teiki Shakuchiken) grants usage rights for a set period (e.g., 50–70 years).',
      why: 'Freehold properties are far easier to finance, hold resale value better over decades, and carry zero ground-lease expiration risk. All 24 landmark Wangan towers tracked here are Freehold.',
      how: 'Foreigners can buy Freehold Japanese real estate with the exact same legal ownership rights as Japanese citizens—no residency visa required.',
      related: ['wangan-dossier', 'tax-deduction'],
    },
    'gross-yield': {
      cat: 'Investment Metric',
      title: 'Gross Rental Yield & Monthly HOA / Repair Fees',
      plain: 'Gross Yield = (Annual Rent ÷ Purchase Price). Net Yield deducts monthly Management Fees (管理費), Repair Reserve Fund (修繕積立金), property taxes, and leasing costs.',
      why: 'Prime Tokyo Bay towers typically yield 3.0%–4.5% gross—lower than older suburban apartments—because buyers price in superior liquidity, capital appreciation, and ultra-low vacancy.',
      how: 'In Japan, monthly HOA + Repair Reserve fees typically run ¥350–¥550 per m² (roughly ¥25k–¥40k/month for a 70m² unit). Factor these into your net cashflow in the What-If Simulator.',
      related: ['whatif-sim', 'arb-dual'],
    },
    'tax-deduction': {
      cat: 'Japanese Tax',
      title: '¥30M Primary Residence Capital Gains Deduction',
      plain: 'Under Japanese tax law (居住用財産の3,000万円特別控除), homeowners selling their primary residence can deduct up to ¥30 million from their taxable capital gain.',
      why: 'For a Wangan condo owner who bought in 2018 and gained ¥45M, this deduction slashes taxable profit from ¥45M to ¥15M—saving ~¥6M in capital gains tax (at the 20.315% long-term rate for homes held >5 years).',
      how: 'Toggle the ¥30M Primary Residence Deduction checkbox in the Equity Swap Calculator to see its immediate impact on your net coastal buying power.',
      related: ['arb-swap'],
    },
    'liquidity': {
      cat: 'Market Signal',
      title: 'Market Liquidity (MLIT Sales Volume)',
      plain: 'Liquidity measures how frequently properties actually sell in a building or city. High transaction volume means a deep pool of active buyers and transparent comparable pricing.',
      why: 'Large landmark Wangan towers (500–2,700 units) trade dozens of times per year, making them easy to sell quickly at fair market value—whereas rural coastal land can take 6–12+ months to sell.',
      how: 'Switch the map layer to "Liquidity" or sort the Regional Scorecard by MLIT Sales to identify the deepest, easiest-to-exit markets.',
      related: ['mlit-data', 'regional-scorecard'],
    },
    'median': {
      cat: 'Pricing Metric',
      title: 'Median Price / Median Rate',
      plain: 'The exact middle sale price when all closed transactions are lined up from lowest to highest—half of all units sold for more, and half sold for less.',
      why: 'Unlike a simple average, a median isn’t distorted by one ultra-expensive ¥800M penthouse or one unusually cheap family transfer.',
      how: 'Use the Median Rate as your baseline "fair market" benchmark for a standard unit in that tower or city.',
      related: ['iqr', 'percentile'],
    },
    'percentile': {
      cat: 'Deal Grading',
      title: 'Price Percentile (0th–100th)',
      plain: 'Shows where a listing’s price per square meter ranks out of 100 real closed sales in that building. For example, the 25th percentile means it is cheaper than 75% of recent sales.',
      why: 'Instantly tells you whether a broker’s asking price is a bargain (below 30th percentile), fair market (35th–65th), or priced like a trophy penthouse (above 80th).',
      how: 'If a normal mid-floor unit is priced above the 75th percentile, use the real MLIT comps to negotiate.',
      related: ['iqr', 'z-score', 'deal-evaluator'],
    },
    'z-score': {
      cat: 'Deal Grading',
      title: 'Z-Score (Price Deviation)',
      plain: 'Measures how far a listing’s price sits above or below the building’s typical market price in standard steps. 0.0 means right at market; negative means cheaper; positive means pricier.',
      why: 'Gives a standardized "cheapness / expensiveness" score across buildings with different price spreads.',
      how: 'Below -0.7σ = strong value; between -0.7σ and +0.7σ = fair market; above +1.2σ = steep premium (only justified for top floors, corner views, or full renovations).',
      related: ['percentile', 'iqr'],
    },
    'yoy': {
      cat: 'Growth Metric',
      title: 'YoY (Year-over-Year Change)',
      plain: 'The percentage change in median price over the past 12 months compared to the same period one year earlier.',
      why: 'Captures short-term market momentum—showing whether a tower or coastal city is still accelerating, stabilizing, or cooling off right now.',
      how: 'Compare YoY alongside 10Y Gain to separate steady long-term compounders from short-term spikes.',
      related: ['gain-10y', 'macro-trends'],
    },
    'gain-10y': {
      cat: 'Growth Metric',
      title: '10Y / Since-Launch Appreciation',
      plain: 'The cumulative percentage increase in median price per m² (or per tsubo) from 2016—or from the tower’s first resale year—through 2025–2026.',
      why: 'Reveals long-term wealth compounding across a full 10-year Tokyo cycle, smoothing out single-quarter noise.',
      how: 'Prime Wangan towers have gained +70% to +130% over 10 years, while Shonan land rose +20% to +35%.',
      related: ['yoy', 'median'],
    },
    'ticket': {
      cat: 'Budget Metric',
      title: 'Typical Ticket (70 m² Condo / Median Lot)',
      plain: 'The estimated total purchase price for a standard-sized property—calculated as a 70 m² family condo (2LDK–3LDK) for Wangan towers, or the median lot size for coastal cities.',
      why: 'Price per m² tells you unit value, while Typical Ticket tells you the actual check size (and mortgage amount) required to buy in.',
      how: 'Toggle JPY ¥ / USD $ in the top header to view every ticket price in Yen or US Dollars.',
      related: ['median', 'tsubo'],
    },
    'hoa': {
      cat: 'Ownership Cost',
      title: 'Monthly HOA & Repair Reserve (管理費・修繕積立金)',
      plain: 'Every Japanese condo owner pays two monthly building fees: Management Fee (kanrihi) for concierge/cleaning/amenities, plus Repair Reserve (shuzen tsumitatekin) saved for long-term exterior/elevator overhauls.',
      why: 'These fees directly reduce net rental yield and gradually step up every 5–10 years as a building ages. Well-funded repair reserves protect resale value.',
      how: 'Multiply the ¥/m² fee by your unit size (e.g., ¥500/m² × 70m² = ¥35,000/month, or ~$235/mo).',
      related: ['gross-yield', 'whatif-sim'],
    },
    'envelope': {
      cat: 'Japanese Zoning',
      title: 'Buildable Envelope (BCR / FAR)',
      plain: 'The maximum legal 3D box you are allowed to build on a piece of land—set by the lot’s Building Coverage Ratio (footprint cap) and Floor Area Ratio (total floor area cap).',
      why: 'Determines whether a coastal lot can hold a spacious 2-story ocean-view villa or only a modest cottage.',
      how: 'Check BCR % and FAR % on any coastal city or district, and test your target house size in the Coastal Build Calculator.',
      related: ['bcr-far', 'uca-road'],
    },
    'bcr-only': {
      cat: 'Japanese Zoning',
      title: 'BCR — Building Coverage Ratio (建ぺい率)',
      plain: 'The maximum percentage of your land lot that the house’s ground-floor footprint is legally allowed to cover (leaving the rest as garden, terrace, or parking).',
      why: 'Scenic coastal zones like Kamakura often enforce a 40% BCR to preserve greenery and ocean sightlines.',
      how: 'Example: On a 200 m² lot with 40% BCR, your ground-floor footprint can be at most 80 m².',
      related: ['far-only', 'bcr-far'],
    },
    'far-only': {
      cat: 'Japanese Zoning',
      title: 'FAR — Floor Area Ratio (容積率)',
      plain: 'The maximum total combined floor area across all stories of your house, expressed as a percentage of your land lot size.',
      why: 'Caps how large a house you can legally build—an 80% FAR means total interior space across all floors cannot exceed 80% of the lot area.',
      how: 'Example: On a 200 m² lot with 80% FAR, you can build up to 160 m² total (e.g., 80 m² on Floor 1 + 80 m² on Floor 2).',
      related: ['bcr-only', 'bcr-far'],
    },
    'road-4m': {
      cat: 'Japanese Zoning',
      title: '4-Meter Road Frontage Rule (<4m rd)',
      plain: 'Under Japan’s Building Standards Act, a residential plot generally must front a legally recognized road at least 4 meters wide (for at least 2m) to allow emergency vehicles and rebuilding.',
      why: 'Lots on narrow <4m lanes require a "setback" (giving up edge land) or may be legally non-rebuildable, which blocks standard bank mortgages.',
      how: 'Check "Road ≥ 4m only" in the Coastal Land filters to focus exclusively on clean, bank-financeable parcels.',
      related: ['uca-road', 'coastal-risk'],
    },
    'cpa': {
      cat: 'Japanese Zoning',
      title: 'Outside CPA / Non-Divided Planning Area',
      plain: 'Under Japan’s City Planning Act, rural coastal areas (like parts of Minamiboso or Isumi) may sit Outside the City Planning Area (都市計画区域外) or in Non-Divided zones with looser zoning rules.',
      why: 'Looser zoning can allow unique custom builds, but often comes with rural infrastructure (septic tanks, propane gas, wells) and stricter bank mortgage underwriting.',
      how: 'Check the Coastal Risk Scorecard to compare Outside CPA and Non-Divided shares across all 11 coastal cities.',
      related: ['uca-road', 'coastal-risk'],
    },
    'layout-codes': {
      cat: 'Japanese Layouts',
      title: 'Japanese Floor-Plan Codes (1K–4LDK / +S)',
      plain: 'The number is the bedroom count; L = Living, D = Dining, K = Kitchen, R = Studio room, and +S = Service Room / Den (a bonus room that doesn’t legally count as a bedroom due to window size).',
      why: 'Helps you immediately decode Japanese listings: 1LDK (~40–55m²) suits singles/couples; 2LDK–3LDK (~60–85m²) are the most liquid family units in Tokyo Bay.',
      how: 'Example: "3LDK+S" means 3 bedrooms, a combined living/dining/kitchen area, plus an extra study or walk-in den.',
      related: ['floorplan-mix', 'ticket'],
    },
    'net-cf': {
      cat: 'Financial Model',
      title: 'Net Monthly Cashflow (CF)',
      plain: 'Estimated monthly rental income minus your monthly mortgage payment, building HOA/repair fees, and estimated property taxes.',
      why: 'Shows whether a buy-to-let condo pays for itself every month (positive CF) or requires a monthly out-of-pocket contribution (negative CF) in exchange for equity paydown & appreciation.',
      how: 'Test different down payments and mortgage rates in the What-If Simulator to see where cashflow turns positive.',
      related: ['gross-yield', 'exit-equity', 'whatif-sim'],
    },
    'exit-equity': {
      cat: 'Financial Model',
      title: 'Exit Net Equity (-3.3% Brokerage)',
      plain: 'The net cash you would walk away with if you sold the property at the end of your holding horizon—calculated as Projected Value minus Remaining Loan minus ~3.3% Japanese selling fees.',
      why: 'In Japan, statutory broker commission is 3% + ¥60,000 + 10% consumption tax (~3.3%). Deducting it upfront gives a realistic net wealth projection.',
      how: 'Compare Exit Net Equity against your initial Down Payment to judge total leveraged return on equity.',
      related: ['net-cf', 'tax-deduction'],
    },
    'wangan-term': {
      cat: 'Kanto Region',
      title: 'Tokyo Bay Wangan (湾岸エリア)',
      plain: 'Tokyo’s modern reclaimed waterfront district spanning Chuo, Koto, and Minato wards—including Kachidoki, Harumi, Tsukishima, Toyosu, Shinonome, Ariake, and Shibaura.',
      why: 'Known for wide boulevards, canal parks, modern seismic high-rises, and 5–15 minute commutes to Ginza, Marunouchi, and Shinagawa.',
      how: 'Explore all 24 landmark towers and 11 Wangan districts on the Wangan Towers tab.',
      related: ['shonan-term', 'boso-term'],
    },
    'shonan-term': {
      cat: 'Kanto Region',
      title: 'Shonan Coast (湘南)',
      plain: 'Japan’s iconic luxury seaside corridor along Sagami Bay (Fujisawa/Enoshima, Kamakura, Zushi, and Hayama), famous for surf culture, Mt. Fuji sunsets, yacht marinas, and historic hillside villas.',
      why: 'Just 55–70 minutes from Tokyo Station by direct JR train—making it Kanto’s premier high-end beachside & dual-living enclave.',
      how: 'Compare Shonan’s 4 cities and verified ocean pockets on the Coastal Land & Build tab.',
      related: ['boso-term', 'wangan-term'],
    },
    'boso-term': {
      cat: 'Kanto Region',
      title: 'Chiba / Boso Peninsula (房総半島)',
      plain: 'Chiba’s lush Pacific and Tokyo Bay peninsula (Ichinomiya, Onjuku, Isumi, Kamogawa, Tateyama, Minamiboso, Futtsu), connected to Tokyo/Haneda via the Tokyo Bay Aqua-Line tunnel/bridge.',
      why: 'Offers dramatic ocean bluffs, Olympic surf breaks, and huge 300–500 m² coastal lots at 1/10th to 1/15th the price of Shonan.',
      how: 'Use the Arbitrage Lab to see how selling one Tokyo Bay condo can fund a debt-free Boso oceanfront estate.',
      related: ['shonan-term', 'arb-swap'],
    },
    'arbitrage-term': {
      cat: 'Strategy Concept',
      title: 'Cross-Market Real Estate Arbitrage',
      plain: 'Taking advantage of the huge valuation gap between expensive urban Tokyo Bay condos (~¥2.0M–¥3.1M/m²) and affordable Kanto coastal land (~¥15k–¥260k/m²) just 60–90 minutes away.',
      why: 'Allows urban owners to lock in 10-year tower gains and rotate into dramatically larger coastal land + custom architecture, or fund a 2-base lifestyle.',
      how: 'Model your exact scenario on the Arbitrage & Dual-Living tab.',
      related: ['arb-swap', 'arb-dual', 'tax-deduction'],
    },
  };

  /* ========================================================================
     3. COMPACT ANCHORED POPOVER + FULL GUIDE MODAL
     ======================================================================== */
  let activePopover = null;
  let activeAnchor = null;

  function closePopover() {
    if (activePopover) {
      activePopover.remove();
      activePopover = null;
      activeAnchor = null;
    }
  }

  function openPopover(key, anchorEl) {
    const item = EXPLAINERS[key];
    if (!item) return;
    if (activePopover && activeAnchor === anchorEl) {
      closePopover();
      return;
    }
    closePopover();

    const esc = KWI.fmt ? KWI.fmt.esc : s => String(s || '');
    const pop = document.createElement('div');
    pop.id = 'lux-popover';
    pop.className = 'lux-popover';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', item.title || 'Explanation');
    pop.innerHTML =
      `<div class="lux-pop-head">` +
        `<div>` +
          `<div class="lux-pop-cat">${esc(item.cat || 'Concept')}</div>` +
          `<h4 class="lux-pop-h">${esc(item.title)}</h4>` +
        `</div>` +
        `<button type="button" class="lux-pop-x" data-pop-close="1" aria-label="Close">&times;</button>` +
      `</div>` +
      `<p class="lux-pop-p">${esc(item.plain)}</p>` +
      `<div class="lux-pop-ex"><strong>Takeaway:</strong> ${esc(item.how || item.why)}</div>` +
      `<div class="lux-pop-foot">` +
        `<span style="font-size:0.68rem;color:var(--kwi-ink-muted);">Tap outside or Esc to close</span>` +
        `<button type="button" class="lux-pop-more" data-pop-full="${esc(key)}">Full guide &rarr;</button>` +
      `</div>`;

    document.body.appendChild(pop);
    activePopover = pop;
    activeAnchor = anchorEl;

    // Smart viewport-clamped positioning next to the clicked element
    const rect = anchorEl && anchorEl.getBoundingClientRect ? anchorEl.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2, bottom: window.innerHeight / 2, width: 0 };
    const pw = pop.offsetWidth || 320;
    const ph = pop.offsetHeight || 200;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let left = rect.left + rect.width / 2 - pw / 2;
    left = Math.max(12, Math.min(vw - pw - 12, left));
    let top = rect.bottom + 10;
    if (top + ph > vh - 12) {
      top = Math.max(12, rect.top - ph - 10);
    }
    pop.style.left = Math.round(left) + 'px';
    pop.style.top = Math.round(top) + 'px';
    requestAnimationFrame(() => pop.classList.add('is-open'));

    pop.addEventListener('click', ev => {
      ev.stopPropagation();
      if (ev.target.closest('[data-pop-close]')) closePopover();
      const more = ev.target.closest('[data-pop-full]');
      if (more) {
        const k = more.getAttribute('data-pop-full');
        closePopover();
        openInfo(k);
      }
    });
  }

  function ensureModal() {
    let modal = document.getElementById('lux-info-modal');
    if (modal) return modal;
    modal = document.createElement('div');
    modal.id = 'lux-info-modal';
    modal.className = 'kwi-modal lux-info-modal hidden';
    modal.setAttribute('hidden', '');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Concept Explanation');
    modal.innerHTML =
      `<div class="kwi-modal-backdrop" data-lux-info-close="1"></div>` +
      `<div class="lux-info-panel">` +
        `<div class="lux-info-head">` +
          `<div>` +
            `<div id="lux-info-cat" class="kwi-eyebrow"></div>` +
            `<h3 id="lux-info-title" class="font-editorial lux-info-title"></h3>` +
          `</div>` +
          `<button type="button" class="kwi-btn kwi-btn-icon" data-lux-info-close="1" aria-label="Close explanation">&times;</button>` +
        `</div>` +
        `<div id="lux-info-body" class="lux-info-body"></div>` +
      `</div>`;
    document.body.appendChild(modal);

    modal.addEventListener('click', e => {
      if (e.target.closest('[data-lux-info-close]')) closeInfo();
      const rel = e.target.closest('[data-info-key]');
      if (rel) openInfo(rel.getAttribute('data-info-key'));
    });
    return modal;
  }

  function openInfo(key) {
    const item = EXPLAINERS[key];
    if (!item) return;
    closePopover();
    const modal = ensureModal();
    const esc = KWI.fmt ? KWI.fmt.esc : s => String(s || '');
    modal.querySelector('#lux-info-cat').textContent = item.cat || 'Guide';
    modal.querySelector('#lux-info-title').textContent = item.title || '';

    const relHtml = (item.related || []).filter(k => EXPLAINERS[k]).length
      ? `<div class="lux-info-rel">` +
          `<div class="kwi-eyebrow" style="margin-bottom:0.4rem;">Related Concepts</div>` +
          `<div class="flex gap-1.5 flex-wrap">` +
            item.related.filter(k => EXPLAINERS[k]).map(k =>
              `<button type="button" class="kwi-pill" data-info-key="${esc(k)}"><span class="lux-info-mini-i">i</span> ${esc(EXPLAINERS[k].title.split('—')[0].split('(')[0].trim())}</button>`
            ).join('') +
          `</div>` +
        `</div>`
      : '';

    modal.querySelector('#lux-info-body').innerHTML =
      `<div class="lux-info-block">` +
        `<div class="lux-info-label">In Plain English</div>` +
        `<p>${esc(item.plain)}</p>` +
      `</div>` +
      `<div class="lux-info-block">` +
        `<div class="lux-info-label">Why It Matters</div>` +
        `<p>${esc(item.why)}</p>` +
      `</div>` +
      `<div class="lux-info-block lux-info-tip">` +
        `<div class="lux-info-label">How to Use This</div>` +
        `<p>${esc(item.how)}</p>` +
      `</div>` +
      relHtml;

    modal.classList.remove('hidden');
    modal.removeAttribute('hidden');
  }

  function closeInfo() {
    const modal = document.getElementById('lux-info-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.setAttribute('hidden', '');
  }

  function makeInfoBtn(key, label) {
    const esc = KWI.fmt ? KWI.fmt.esc : s => String(s || '');
    const title = (EXPLAINERS[key] && EXPLAINERS[key].title) || label || 'Explain this concept';
    return `<button type="button" class="lux-info-btn" data-info-key="${esc(key)}" title="Explain: ${esc(title)}" aria-label="Explain ${esc(title)}">i</button>`;
  }

  // Global delegated click handler: clicking any (i) button or dotted .lux-term opens the compact anchored popover
  document.addEventListener('click', e => {
    const trigger = e.target.closest('.lux-info-btn[data-info-key], .lux-term[data-info-key]');
    if (trigger) {
      e.preventDefault();
      e.stopPropagation();
      openPopover(trigger.getAttribute('data-info-key'), trigger);
      return;
    }
    if (activePopover && !e.target.closest('#lux-popover')) {
      closePopover();
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closePopover();
      closeInfo();
    }
  });

  window.addEventListener('scroll', () => { if (activePopover) closePopover(); }, { passive: true });

  /* ========================================================================
     4. AUTOMATIC (i) ATTACHMENT + INLINE CLICKABLE TERMINOLOGY LINKER
     ======================================================================== */
  const HEADING_RULES = [
    ['Tokyo Bay Towers', 'atlas-hero'],
    ['Signature Waterfront Collection', 'signature-portfolio'],
    ['Kanto Waterfront Interactive Map', 'interactive-map'],
    ['Private Dossier Inspector', 'dossier-inspector'],
    ['Top 2025', 'peak-sales'],
    ['Shonan vs. Chiba Arbitrage Spread', 'ocean-pockets'],
    ['Unified Regional Scorecard', 'regional-scorecard'],
    ['Sales Scatter Zoom', 'wangan-scatter'],
    ['Asking Price Deal Evaluator', 'deal-evaluator'],
    ['Budget & Unit Finder', 'budget-finder'],
    ['RC vs. SRC Premium', 'rc-vs-src'],
    ['Age Depreciation Curve', 'age-curve'],
    ['Floor-Plan Breakdown', 'floorplan-mix'],
    ['Multi-Tower Compare', 'multi-compare'],
    ['What-If Ownership', 'whatif-sim'],
    ['Sales Transaction Ledger', 'sales-ledger'],
    ['Lot Scatter Zoom', 'coastal-scatter'],
    ['Lot Transaction Ledger', 'sales-ledger'],
    ['Custom Build', 'coastal-build-calc'],
    ['Valuation Lab', 'coastal-valuation'],
    ['Risk Scorecard', 'coastal-risk'],
    ['Hazard', 'coastal-risk'],
    ['Equity Swap Calculator', 'arb-swap'],
    ['Dual-Living Cashflow', 'arb-dual'],
    ['ROI & Liquidity Matrix', 'arb-matrix'],
    ['10-Year Macro Trends', 'macro-trends'],
    ['Split Liquidity', 'liquidity'],
    ['Spread Tracker', 'spread-tracker'],
    ['Arbitrage & Dual-Living Lab', 'arb-swap'],
    /* KPI & Control Labels */
    ['P25 – P75 IQR', 'iqr'],
    ['IQR Band', 'iqr'],
    ['Recent Median Unit', 'median'],
    ['Median Rate', 'median'],
    ['Median Land', 'tsubo'],
    ['Median / Tsubo', 'tsubo'],
    ['70 m² Ticket', 'ticket'],
    ['Typical Ticket', 'ticket'],
    ['Typical Lot', 'ticket'],
    ['10Y / Since-Launch', 'gain-10y'],
    ['10Y Gain', 'gain-10y'],
    ['MLIT Volume', 'liquidity'],
    ['Verified MLIT', 'mlit-data'],
    ['Official MLIT', 'mlit-data'],
    ['Legal BCR / FAR', 'bcr-far'],
    ['BCR Limit', 'bcr-only'],
    ['FAR Limit', 'far-only'],
    ['Envelope', 'envelope'],
    ['Percentile', 'percentile'],
    ['Z-Score', 'z-score'],
    ['Gross Yield', 'gross-yield'],
    ['Net Monthly CF', 'net-cf'],
    ['Exit Net Equity', 'exit-equity'],
    ['¥30M Primary Residence Deduction', 'tax-deduction'],
    ['Road ≥ 4m only', 'road-4m'],
    ['Exclude UCA', 'uca-road'],
  ];

  // Inline clickable glossary patterns (matched safely inside prose/subtext nodes)
  const INLINE_TERMS = [
    [/\b(P25\s*[–-]\s*P75|IQR)\b/g, 'iqr'],
    [/\b(BCR)\b/g, 'bcr-only'],
    [/\b(FAR)\b/g, 'far-only'],
    [/\b(UCA)\b/g, 'uca-road'],
    [/\b(Tsubo)\b/gi, 'tsubo'],
    [/\b(REINS)\b/g, 'reins'],
    [/\b(MLIT)\b/g, 'mlit-data'],
    [/\b(YoY)\b/g, 'yoy'],
    [/\b(Z-Score)\b/gi, 'z-score'],
    [/\b(HOA)\b/g, 'hoa'],
    [/\b(SRC)\b/g, 'rc-vs-src'],
    [/\b(Yield)\b/g, 'gross-yield'],
    [/\b(Freehold)\b/g, 'tenure'],
    [/\b(Base-Isolated|Vibration-Damped)\b/g, 'seismic'],
    [/\b(<4m rd)\b/g, 'road-4m'],
    [/\b(Outside CPA|Non-Divided)\b/g, 'cpa'],
    [/\b(1K–4LDK|1LDK|2LDK|3LDK|4LDK)\b/g, 'layout-codes'],
    [/\b(Wangan)\b/g, 'wangan-term'],
    [/\b(Shonan)\b/g, 'shonan-term'],
    [/\b(Boso)\b/g, 'boso-term'],
    [/\b(Arbitrage)\b/g, 'arbitrage-term'],
  ];

  const SKIP_TAGS = new Set(['BUTTON', 'A', 'SELECT', 'OPTION', 'INPUT', 'TEXTAREA', 'SVG', 'SCRIPT', 'STYLE', 'CODE', 'H1', 'H2', 'H3', 'H4']);

  function linkInlineTerms(root) {
    if (!root) return;
    const containers = root.querySelectorAll('.ka-ms, .ka-sub, .ka-ctx, .text-xs, .lux-dossier-detail, .kwi-card p, .kr-ts');
    containers.forEach(el => {
      if (el.dataset.luxTermsLinked) return;
      if (el.closest('button, a, select, svg, #lux-popover, #lux-info-modal')) return;
      el.dataset.luxTermsLinked = '1';

      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
      const textNodes = [];
      let n;
      while ((n = walker.nextNode())) {
        if (!n.nodeValue || !n.nodeValue.trim()) continue;
        const p = n.parentElement;
        if (!p || SKIP_TAGS.has(p.tagName) || p.classList.contains('lux-term') || p.closest('button, a, svg')) continue;
        textNodes.push(n);
      }

      textNodes.forEach(tn => {
        const orig = tn.nodeValue;
        // Find first matching glossary term in this text node (keeps UI clean and scannable)
        for (let i = 0; i < INLINE_TERMS.length; i++) {
          const [rx, key] = INLINE_TERMS[i];
          rx.lastIndex = 0;
          const m = rx.exec(orig);
          if (!m) continue;
          const before = orig.slice(0, m.index);
          const matchTxt = m[0];
          const after = orig.slice(m.index + matchTxt.length);
          const frag = document.createDocumentFragment();
          if (before) frag.appendChild(document.createTextNode(before));
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'lux-term';
          btn.setAttribute('data-info-key', key);
          btn.title = 'Click to explain: ' + ((EXPLAINERS[key] && EXPLAINERS[key].title) || matchTxt);
          btn.textContent = matchTxt;
          frag.appendChild(btn);
          if (after) frag.appendChild(document.createTextNode(after));
          tn.parentNode.replaceChild(frag, tn);
          break;
        }
      });
    });
  }

  function attachInfoButtons(root) {
    if (!root) return;
    const nodes = root.querySelectorAll('h2, h3, .kwi-eyebrow, .kwi-card-title, .ka-ml, .kr-tl, label, .flex.justify-between.text-xs > span');
    nodes.forEach(el => {
      if (el.dataset.luxInfoAttached) return;
      if (el.querySelector('.lux-info-btn')) { el.dataset.luxInfoAttached = '1'; return; }
      if (el.closest('button, a, #lux-popover, #lux-info-modal')) return;
      const txt = (el.textContent || '').trim();
      if (!txt) return;
      for (let i = 0; i < HEADING_RULES.length; i++) {
        if (txt.indexOf(HEADING_RULES[i][0]) !== -1) {
          const key = HEADING_RULES[i][1];
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'lux-info-btn';
          b.setAttribute('data-info-key', key);
          b.setAttribute('aria-label', 'Explain ' + ((EXPLAINERS[key] && EXPLAINERS[key].title) || txt));
          b.title = 'Click for plain-English explanation';
          b.textContent = 'i';
          el.appendChild(b);
          el.dataset.luxInfoAttached = '1';
          break;
        }
      }
    });
    linkInlineTerms(root);
  }

  /* ========================================================================
     4. RICH PRIVATE OFFICE ARCHITECTURAL DOSSIER RENDERER FOR WANGAN TOWERS
     ======================================================================== */
  function renderTowerDossier(tower) {
    if (!tower) return '';
    const p = TOWER_PROFILES[tower.id];
    if (!p) return '';
    const esc = KWI.fmt ? KWI.fmt.esc : s => String(s || '');
    const F = KWI.fmt;
    const estHoa70 = Math.round((tower.fee || 420) * 70);

    return (
      `<section class="kwi-card lux-dossier-card" data-testid="wangan-property-dossier">` +
        `<div class="kwi-card-header" style="margin-bottom:0.85rem;">` +
          `<div>` +
            `<div class="kwi-eyebrow">Private Office Architectural &amp; Lifestyle Dossier</div>` +
            `<h3 class="kwi-card-title">${esc(tower.name)} — Comprehensive Property Profile ${makeInfoBtn('wangan-dossier', 'Landmark Tower Dossier')}</h3>` +
          `</div>` +
          `<div class="flex gap-1.5 flex-wrap">` +
            `<span class="kwi-badge kwi-badge-wangan">${esc(p.tenure)}</span>` +
            `<span class="kwi-badge kwi-badge-alpha">${esc(p.structure)}</span>` +
          `</div>` +
        `</div>` +

        `<div class="lux-spec-grid">` +
          `<div class="lux-spec-cell"><div class="lux-spec-lbl">Developer Consortium</div><div class="lux-spec-val">${esc(p.developer)}</div></div>` +
          `<div class="lux-spec-cell"><div class="lux-spec-lbl">General Contractor</div><div class="lux-spec-val">${esc(p.contractor)}</div></div>` +
          `<div class="lux-spec-cell"><div class="lux-spec-lbl">Scale &amp; Height</div><div class="lux-spec-val tabular-nums">${esc(p.heightM)}m · ${esc(tower.floors)}F · ${esc(F.num(tower.units))} Units (Built ${esc(tower.built)})</div></div>` +
          `<div class="lux-spec-cell"><div class="lux-spec-lbl">Seismic Engineering ${makeInfoBtn('seismic')}</div><div class="lux-spec-val">${esc(p.structure)}</div></div>` +
          `<div class="lux-spec-cell"><div class="lux-spec-lbl">Land Tenure ${makeInfoBtn('tenure')}</div><div class="lux-spec-val">${esc(p.tenure)}</div></div>` +
          `<div class="lux-spec-cell"><div class="lux-spec-lbl">Est. Monthly HOA + Reserve (70m²) ${makeInfoBtn('gross-yield')}</div><div class="lux-spec-val tabular-nums">~¥${esc(F.num(estHoa70))}/mo (¥${esc(F.num(tower.fee))}/m²)</div></div>` +
          `<div class="lux-spec-cell"><div class="lux-spec-lbl">Building Configuration</div><div class="lux-spec-val">${esc(p.config)}</div></div>` +
          `<div class="lux-spec-cell"><div class="lux-spec-lbl">Parking &amp; Mobility</div><div class="lux-spec-val">${esc(p.parking)}</div></div>` +
        `</div>` +

        `<div class="lux-dossier-cols">` +
          `<div class="lux-dossier-box">` +
            `<div class="kwi-eyebrow" style="margin-bottom:0.45rem;">Signature Amenities &amp; Resident Facilities</div>` +
            `<div class="flex gap-1.5 flex-wrap">${p.amenities.map(a => `<span class="lux-amenity-chip">${esc(a)}</span>`).join('')}</div>` +
            `<div class="lux-dossier-detail"><strong>Views &amp; Orientation:</strong> ${esc(p.views)}</div>` +
            `<div class="lux-dossier-detail"><strong>Transit &amp; Access:</strong> ${esc(p.transitDetail)}</div>` +
            `<div class="lux-dossier-detail"><strong>Core &amp; Elevators:</strong> ${esc(p.elevator)}</div>` +
          `</div>` +

          `<div class="lux-dossier-box">` +
            `<div class="kwi-eyebrow" style="margin-bottom:0.45rem;">Private Client Advisory Assessment</div>` +
            `<div class="lux-dossier-detail" style="margin-top:0;"><strong>Typical Buyer Profile:</strong> ${esc(p.buyerProfile)}</div>` +
            `<div class="lux-adv-list lux-adv-pro">` +
              `<div class="lux-adv-hd">Key Strengths</div>` +
              `<ul>${p.strengths.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` +
            `</div>` +
            `<div class="lux-adv-list lux-adv-con">` +
              `<div class="lux-adv-hd">Buyer Watch-Outs</div>` +
              `<ul>${p.watchouts.map(w => `<li>${esc(w)}</li>`).join('')}</ul>` +
            `</div>` +
          `</div>` +
        `</div>` +
      `</section>`
    );
  }

  // Automatically observe #app-root so every tab render gets (i) buttons attached cleanly
  function startObserver() {
    const root = document.getElementById('app-root');
    if (!root) return;
    attachInfoButtons(root);
    const mo = new MutationObserver(() => {
      attachInfoButtons(root);
    });
    mo.observe(root, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startObserver);
  } else {
    startObserver();
  }

  KWI.towerProfiles = TOWER_PROFILES;
  KWI.explainers = EXPLAINERS;
  KWI.openInfo = openInfo;
  KWI.makeInfoBtn = makeInfoBtn;
  KWI.renderTowerDossier = renderTowerDossier;
  KWI.attachInfoButtons = attachInfoButtons;
})(window.KWI || (window.KWI = {}));
