/* ==========================================================================
   Kanto Waterfront Intelligence — Simple Personal Passphrase Gate
   Lightweight client-side entrance screen for personal use.
   To change the passphrase, update PASSPHRASE below.
   ========================================================================== */
(function () {
  'use strict';

  // Simple personal passphrase (case-insensitive, whitespace-trimmed)
  const PASSPHRASE = 'kanto';
  const STORAGE_KEY = 'kwi_personal_unlocked_v1';

  function isUnlocked() {
    try {
      return localStorage.getItem(STORAGE_KEY) === '1';
    } catch (_) {
      return false;
    }
  }

  function setUnlocked(val) {
    try {
      if (val) localStorage.setItem(STORAGE_KEY, '1');
      else localStorage.removeItem(STORAGE_KEY);
    } catch (_) {}
  }

  function injectStyles() {
    if (document.getElementById('kwi-gate-styles')) return;
    const st = document.createElement('style');
    st.id = 'kwi-gate-styles';
    st.textContent = `
      #kwi-personal-gate {
        position: fixed;
        inset: 0;
        z-index: 99999;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 1.5rem;
        background:
          radial-gradient(circle at 20% 20%, rgba(176, 141, 87, 0.16), transparent 55%),
          radial-gradient(circle at 80% 80%, rgba(18, 55, 92, 0.35), transparent 55%),
          rgba(9, 17, 27, 0.96);
        backdrop-filter: blur(18px);
        -webkit-backdrop-filter: blur(18px);
        color: #F6F2EA;
        font-family: var(--lux-sans, 'Plus Jakarta Sans', system-ui, sans-serif);
        transition: opacity 0.3s ease;
      }
      #kwi-personal-gate.is-hidden {
        opacity: 0;
        pointer-events: none;
      }
      .kwi-gate-card {
        width: 100%;
        max-width: 430px;
        background: linear-gradient(160deg, rgba(19, 32, 48, 0.96), rgba(11, 20, 31, 0.98));
        border: 1px solid rgba(210, 176, 120, 0.34);
        border-radius: 14px;
        padding: 2.25rem 2rem 2rem;
        box-shadow: 0 28px 80px rgba(0, 0, 0, 0.55);
        text-align: center;
      }
      .kwi-gate-monogram {
        width: 52px;
        height: 52px;
        margin: 0 auto 1.1rem;
        border-radius: 10px;
        background: linear-gradient(135deg, #12375C, #0B1F35);
        border: 1px solid rgba(210, 176, 120, 0.55);
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: var(--lux-serif, 'Cormorant Garamond', Georgia, serif);
        font-size: 1.45rem;
        font-weight: 700;
        letter-spacing: 0.06em;
        color: #E5C892;
      }
      .kwi-gate-kicker {
        font-size: 0.68rem;
        letter-spacing: 0.2em;
        text-transform: uppercase;
        color: #D2B078;
        margin-bottom: 0.45rem;
        font-weight: 600;
      }
      .kwi-gate-title {
        font-family: var(--lux-serif, 'Cormorant Garamond', Georgia, serif);
        font-size: 1.95rem;
        font-weight: 600;
        line-height: 1.15;
        color: #FAF6EE;
        margin: 0 0 0.55rem;
      }
      .kwi-gate-sub {
        font-size: 0.84rem;
        color: rgba(246, 242, 234, 0.72);
        line-height: 1.5;
        margin: 0 0 1.4rem;
      }
      .kwi-gate-form {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }
      .kwi-gate-input {
        width: 100%;
        padding: 0.82rem 1rem;
        border-radius: 8px;
        border: 1px solid rgba(210, 176, 120, 0.32);
        background: rgba(7, 14, 23, 0.82);
        color: #FAF6EE;
        font-size: 0.96rem;
        text-align: center;
        letter-spacing: 0.08em;
        outline: none;
        transition: border-color 0.2s, box-shadow 0.2s;
      }
      .kwi-gate-input:focus {
        border-color: #D2B078;
        box-shadow: 0 0 0 3px rgba(210, 176, 120, 0.18);
      }
      .kwi-gate-btn {
        width: 100%;
        padding: 0.82rem 1.2rem;
        border-radius: 8px;
        border: 1px solid #D2B078;
        background: linear-gradient(135deg, #C7A264, #A67F42);
        color: #0B1522;
        font-weight: 700;
        font-size: 0.86rem;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        cursor: pointer;
        transition: filter 0.18s, transform 0.12s;
      }
      .kwi-gate-btn:hover { filter: brightness(1.08); }
      .kwi-gate-btn:active { transform: translateY(1px); }
      .kwi-gate-err {
        min-height: 1.15rem;
        font-size: 0.78rem;
        color: #F08A84;
        margin-top: 0.15rem;
      }
      .kwi-gate-foot {
        margin-top: 0.9rem;
        font-size: 0.72rem;
        color: rgba(246, 242, 234, 0.45);
      }
      @keyframes kwiGateShake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-7px); }
        75% { transform: translateX(7px); }
      }
      .kwi-gate-shake { animation: kwiGateShake 0.26s ease; }
    `;
    document.head.appendChild(st);
  }

  function showGate() {
    injectStyles();
    if (document.getElementById('kwi-personal-gate')) return;

    const el = document.createElement('div');
    el.id = 'kwi-personal-gate';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Personal Access Passphrase');
    el.innerHTML =
      `<div class="kwi-gate-card">` +
        `<div class="kwi-gate-monogram">KW</div>` +
        `<div class="kwi-gate-kicker">Private Personal Edition</div>` +
        `<h1 class="kwi-gate-title">Kanto Waterfront Intelligence</h1>` +
        `<p class="kwi-gate-sub">Enter your personal passphrase to access MLIT comps, live open listings, and macro valuation models.</p>` +
        `<form class="kwi-gate-form" id="kwi-gate-form" autocomplete="off">` +
          `<input id="kwi-gate-input" class="kwi-gate-input" type="password" placeholder="Enter passphrase…" aria-label="Passphrase" autofocus />` +
          `<button type="submit" class="kwi-gate-btn" data-testid="gate-unlock-btn">Enter Workspace →</button>` +
          `<div id="kwi-gate-err" class="kwi-gate-err" aria-live="polite"></div>` +
        `</form>` +
        `<div class="kwi-gate-foot">Personal Use Only · Tokyo Bay · Yokohama · Shonan · Boso</div>` +
      `</div>`;
    document.body.appendChild(el);
    document.body.style.overflow = 'hidden';

    const form = el.querySelector('#kwi-gate-form');
    const input = el.querySelector('#kwi-gate-input');
    const err = el.querySelector('#kwi-gate-err');
    const card = el.querySelector('.kwi-gate-card');

    setTimeout(() => { try { input.focus(); } catch (_) {} }, 60);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = String(input.value || '').trim().toLowerCase();
      if (val === PASSPHRASE.toLowerCase()) {
        setUnlocked(true);
        el.classList.add('is-hidden');
        document.body.style.overflow = '';
        setTimeout(() => el.remove(), 320);
      } else {
        err.textContent = 'Incorrect passphrase — please try again.';
        card.classList.remove('kwi-gate-shake');
        void card.offsetWidth;
        card.classList.add('kwi-gate-shake');
        input.select();
      }
    });
  }

  function injectLockButton() {
    if (document.getElementById('kwi-lock-btn')) return;
    const themeBtn = document.getElementById('kwi-theme-toggle');
    if (!themeBtn || !themeBtn.parentNode) return;
    const btn = document.createElement('button');
    btn.id = 'kwi-lock-btn';
    btn.type = 'button';
    btn.className = 'kwi-btn kwi-btn-compact';
    btn.title = 'Lock personal workspace';
    btn.setAttribute('aria-label', 'Lock workspace');
    btn.textContent = '🔒';
    btn.style.padding = '0.35rem 0.55rem';
    btn.addEventListener('click', () => {
      setUnlocked(false);
      showGate();
    });
    themeBtn.parentNode.appendChild(btn);
  }

  function boot() {
    if (!isUnlocked()) {
      showGate();
    }
    injectLockButton();
    setTimeout(injectLockButton, 800);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.KWI = window.KWI || {};
  window.KWI.gate = { show: showGate, lock: () => { setUnlocked(false); showGate(); }, isUnlocked };
})();
