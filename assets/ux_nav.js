/* ==========================================================================
   Kanto Waterfront Intelligence — Consensus UX Navigation Layer
   - Sticky In-Page Section Jump Bar (.kwi-subnav) with Active-Asset Switcher
   - Floating Back-to-Top Button (#kwi-back-to-top)
   - Mobile Bottom Navigation Bar (.kwi-mobile-nav, <= 768px)
   ========================================================================== */
(function (KWI) {
  'use strict';

  const SECTION_MAP = {
    wangan: [
      { label: 'Overview', sel: '#view-wangan > .kwi-stack > section:first-child, #view-wangan > section:first-child' },
      { label: 'Dossier', sel: '[data-testid="wangan-property-dossier"]' },
      { label: 'Facilities & Reviews', sel: '#kwi-dossier-fac-rev' },
      { label: 'Live Listings', sel: '#kwi-tower-live-listings' },
      { label: 'Evaluator', sel: '#wg-deal-price' },
      { label: 'Ledger', sel: '[data-testid="wangan-ledger-table"], [data-kwi-table-host]' },
    ],
    coastal: [
      { label: 'Overview', sel: '#view-coastal > .kwi-stack > section:first-child, #view-coastal > section:first-child' },
      { label: 'Live Land', sel: '#kwi-coastal-live-listings' },
      { label: 'Build Calc', sel: '[data-testid="coastal-build-card"], #co-lot-tsubo' },
      { label: 'Ledger', sel: '[data-testid="coastal-ledger-table"], [data-kwi-table-host]' },
    ],
    houses: [
      { label: 'Overview', sel: '[data-testid="houses-hero"]' },
      { label: 'Filters', sel: '[data-testid="houses-toolbar"]' },
      { label: 'Listings', sel: '[data-testid="houses-grid"]' },
    ],
    trends: [
      { label: 'Market Pulse', sel: '[data-testid="live-market-pulse-hero"]' },
      { label: 'Tower Trends', sel: '[data-testid="specific-tower-trends"]' },
      { label: 'Softening', sel: '[data-testid="softening-leaderboard"]' },
      { label: '10Y Curves', sel: '[data-testid="trends-multiline-card"]' },
      { label: 'Macro Lab', sel: '[data-testid="macro-lab-section"], #kwi-macro-lab-host' },
    ],
    arbitrage: [
      { label: 'Equity Swap', sel: '#view-arbitrage section:first-child' },
      { label: 'Dual-Living', sel: '#view-arbitrage section:nth-of-type(2)' },
    ],
  };

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function getActiveAssetChip() {
    const st = KWI.state || {};
    if (st.tab === 'wangan' && KWI.data && KWI.data.getTower) {
      const tw = KWI.data.getTower(st.selectedTowerId || 'branz-toyosu');
      if (tw) return { label: tw.name, title: 'Click to search & switch tower (⌘K)' };
    }
    if (st.tab === 'coastal' && KWI.data && KWI.data.getCoastalCity) {
      const c = KWI.data.getCoastalCity(st.selectedCoastalCity || '14204');
      if (c) return { label: `${c.name} (${c.region})`, title: 'Click to search & switch coastal city (⌘K)' };
    }
    return null;
  }

  function ensureSubnav() {
    let bar = document.getElementById('kwi-subnav');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'kwi-subnav';
      bar.className = 'kwi-subnav hidden';
      bar.setAttribute('data-testid', 'inpage-subnav');
      bar.setAttribute('aria-label', 'In-page section navigation');
      const main = document.getElementById('app-root');
      if (main && main.parentNode) {
        main.parentNode.insertBefore(bar, main);
      }
    }
    return bar;
  }

  function syncSubnavOffset(bar) {
    if (!bar) return;
    const hdr = document.querySelector('.kwi-masthead');
    if (window.innerWidth > 900 && hdr) {
      bar.style.top = Math.round(hdr.getBoundingClientRect().height) + 'px';
    } else {
      bar.style.top = '0px';
    }
  }

  function updateSubnav() {
    const bar = ensureSubnav();
    const tab = (KWI.state && KWI.state.tab) || 'atlas';
    const items = SECTION_MAP[tab];
    if (!items || !items.length) {
      bar.classList.add('hidden');
      bar.innerHTML = '';
      return;
    }

    const asset = getActiveAssetChip();
    bar.classList.remove('hidden');
    syncSubnavOffset(bar);
    bar.innerHTML =
      `<div class="kwi-container kwi-subnav-inner no-scrollbar">` +
        (asset
          ? `<button type="button" class="kwi-subnav-asset" id="kwi-subnav-switch" title="${esc(asset.title)}"><span>${esc(asset.label)}</span><span style="opacity:0.65;font-size:0.68rem;">Switch ▾</span></button>`
          : '') +
        `<div class="kwi-subnav-links">` +
          items.map((it, idx) => `<button type="button" class="kwi-subnav-pill" data-subnav-idx="${idx}">${esc(it.label)}</button>`).join('') +
        `</div>` +
      `</div>`;

    const sw = bar.querySelector('#kwi-subnav-switch');
    if (sw) {
      sw.addEventListener('click', () => {
        if (KWI.setState) KWI.setState({ cmdkOpen: true });
      });
    }

    bar.querySelectorAll('[data-subnav-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const spec = items[Number(btn.dataset.subnavIdx)];
        if (!spec) return;
        const target = document.querySelector(spec.sel);
        if (target) {
          const el = target.closest('section') || target;
          const y = el.getBoundingClientRect().top + window.scrollY - 120;
          window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
        }
      });
    });
  }

  function ensureBackToTop() {
    if (document.getElementById('kwi-back-to-top')) return;
    const btn = document.createElement('button');
    btn.id = 'kwi-back-to-top';
    btn.type = 'button';
    btn.className = 'kwi-btt hidden';
    btn.setAttribute('data-testid', 'back-to-top-btn');
    btn.setAttribute('aria-label', 'Back to top');
    btn.textContent = '↑ Top';
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    document.body.appendChild(btn);

    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        btn.classList.toggle('hidden', window.scrollY < 420);
        ticking = false;
      });
    }, { passive: true });
  }

  function ensureMobileBottomNav() {
    let nav = document.getElementById('kwi-mobile-nav');
    if (!nav) {
      nav = document.createElement('nav');
      nav.id = 'kwi-mobile-nav';
      nav.className = 'kwi-mobile-nav';
      nav.setAttribute('data-testid', 'mobile-bottom-nav');
      nav.setAttribute('aria-label', 'Mobile quick navigation');
      nav.innerHTML = [
        { tab: 'atlas', icon: '🗺️', label: 'Atlas' },
        { tab: 'wangan', icon: '🏙️', label: 'Towers' },
        { tab: 'houses', icon: '🏡', label: 'Houses' },
        { tab: 'trends', icon: '📈', label: 'Trends' },
        { action: 'alerts', icon: '🔔', label: 'Alerts' },
      ].map(item =>
        `<button type="button" class="kwi-mnav-btn" ${item.tab ? `data-mnav-tab="${item.tab}"` : `data-mnav-action="${item.action}"`}>` +
          `<span class="kwi-mnav-ico" aria-hidden="true">${item.icon}</span>` +
          `<span class="kwi-mnav-lbl">${item.label}</span>` +
        `</button>`
      ).join('');
      document.body.appendChild(nav);

      nav.querySelectorAll('[data-mnav-tab]').forEach(b => {
        b.addEventListener('click', () => {
          KWI.navigate(b.dataset.mnavTab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      });
      const alertBtn = nav.querySelector('[data-mnav-action="alerts"]');
      if (alertBtn) {
        alertBtn.addEventListener('click', () => {
          if (KWI.dealAlerts && KWI.dealAlerts.open) {
            const drops = KWI.dealAlerts.getPriceDrops ? KWI.dealAlerts.getPriceDrops() : [];
            KWI.dealAlerts.open(drops.length > 0 ? 'drops' : 'value');
          }
        });
      }
    }

    const activeTab = (KWI.state && KWI.state.tab) || 'atlas';
    nav.querySelectorAll('[data-mnav-tab]').forEach(b => {
      b.classList.toggle('is-active', b.dataset.mnavTab === activeTab);
    });
  }

  function boot() {
    ensureBackToTop();
    ensureMobileBottomNav();
    updateSubnav();

    if (KWI.subscribe) {
      KWI.subscribe((_st, keys) => {
        if (!keys || keys.includes('tab') || keys.includes('selectedTowerId') || keys.includes('selectedCoastalCity')) {
          setTimeout(() => {
            updateSubnav();
            ensureMobileBottomNav();
            const activeBtn = document.querySelector('.kwi-tab.is-active');
            if (activeBtn && window.innerWidth <= 900 && activeBtn.scrollIntoView) {
              activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
            }
          }, 80);
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window.KWI || (window.KWI = {}));
