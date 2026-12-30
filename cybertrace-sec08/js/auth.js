/**
 * CyberTrace X · Client-Side Demo Login & Session Controller
 * Matches the Deep Sapphire-Indigo frosted glass UI of CyberTrace X.
 */
(function () {
  'use strict';

  const SESSION_KEY = 'cybertrace_sec08_session';

  const DEMO_USERS = [
    {
      username: 'investigator',
      password: 'CyberTrace@2026',
      name: 'Maya Chen',
      role: 'Lead Investigator',
      badge: 'INVESTIGATOR',
      accent: 'blue',
      initials: 'MC',
      desc: 'Full log forensics, proof check & reports'
    },
    {
      username: 'analyst',
      password: 'Analyst@2026',
      name: 'Rohan Kulkarni',
      role: 'SOC Analyst',
      badge: 'ANALYST',
      accent: 'sky',
      initials: 'RK',
      desc: 'Log triage, alerts & noise filtering'
    },
    {
      username: 'admin',
      password: 'Admin@2026',
      name: 'Alex Rivera',
      role: 'Security Admin',
      badge: 'ADMIN',
      accent: 'purple',
      initials: 'AR',
      desc: 'Platform administrator access'
    },
    {
      username: 'guest',
      password: 'Guest@2026',
      name: 'Demo Judge',
      role: 'Guest Reviewer',
      badge: 'GUEST',
      accent: 'green',
      initials: 'DJ',
      desc: 'Quick read-only evaluation account'
    }
  ];

  function loadSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.username ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  function saveSession(user, remember) {
    const payload = JSON.stringify({
      username: user.username,
      name: user.name,
      role: user.role,
      badge: user.badge,
      initials: user.initials,
      accent: user.accent,
      loginAt: new Date().toISOString()
    });
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    if (remember) {
      localStorage.setItem(SESSION_KEY, payload);
    } else {
      sessionStorage.setItem(SESSION_KEY, payload);
    }
  }

  function clearSession() {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
  }

  function showToastMessage(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._authTimer);
    el._authTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }

  function applySessionToUI(session) {
    const loginScreen = document.getElementById('loginScreen');
    const appShell = document.getElementById('appShell');
    const chip = document.getElementById('userSessionChip');
    const nameEl = document.getElementById('userChipName');
    const roleEl = document.getElementById('userChipRole');
    const avatarEl = document.getElementById('userChipAvatar');

    if (session) {
      document.body.classList.remove('auth-locked');
      if (loginScreen) loginScreen.classList.add('hidden');
      if (appShell) appShell.style.display = '';
      if (chip) chip.style.display = 'flex';
      if (nameEl) nameEl.textContent = session.name || session.username;
      if (roleEl) roleEl.textContent = session.badge || session.role;
      if (avatarEl) {
        avatarEl.textContent = session.initials || (session.username || 'U').slice(0, 2).toUpperCase();
        avatarEl.dataset.accent = session.accent || 'blue';
      }
      window.CyberTraceAuthUser = session;
    } else {
      document.body.classList.add('auth-locked');
      if (loginScreen) loginScreen.classList.remove('hidden');
      if (appShell) appShell.style.display = 'none';
      if (chip) chip.style.display = 'none';
      window.CyberTraceAuthUser = null;
    }
  }

  function renderDemoCards() {
    const grid = document.getElementById('demoLoginGrid');
    if (!grid) return;

    grid.innerHTML = DEMO_USERS.map((u) => `
      <button type="button" class="demo-account-card accent-${u.accent}" data-demo-user="${u.username}" title="Click to sign in as ${u.name}">
        <div class="demo-avatar">${u.initials}</div>
        <div class="demo-meta">
          <div class="demo-meta-top">
            <span class="demo-name">${u.role}</span>
            <span class="demo-badge">${u.badge}</span>
          </div>
          <div class="demo-creds"><code>${u.username}</code> · <code>${u.password}</code></div>
          <div class="demo-desc">${u.desc}</div>
        </div>
        <span class="demo-go" aria-hidden="true">→</span>
      </button>
    `).join('');

    grid.querySelectorAll('[data-demo-user]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const uname = btn.getAttribute('data-demo-user');
        const user = DEMO_USERS.find((u) => u.username === uname);
        if (!user) return;
        const userInput = document.getElementById('loginUsername');
        const passInput = document.getElementById('loginPassword');
        const errBox = document.getElementById('loginError');
        if (userInput) userInput.value = user.username;
        if (passInput) passInput.value = user.password;
        if (errBox) { errBox.style.display = 'none'; errBox.textContent = ''; }
        completeLogin(user);
      });
    });
  }

  function completeLogin(user) {
    const rememberBox = document.getElementById('loginRemember');
    const remember = rememberBox ? rememberBox.checked : true;
    saveSession(user, remember);
    applySessionToUI(user);
    showToastMessage(`Signed in as ${user.name} (${user.role})`);
  }

  function init() {
    renderDemoCards();

    const form = document.getElementById('loginForm');
    const userInput = document.getElementById('loginUsername');
    const passInput = document.getElementById('loginPassword');
    const toggleBtn = document.getElementById('toggleLoginPass');
    const errBox = document.getElementById('loginError');
    const logoutBtn = document.getElementById('btnLogout');

    if (toggleBtn && passInput) {
      toggleBtn.addEventListener('click', () => {
        const isPass = passInput.type === 'password';
        passInput.type = isPass ? 'text' : 'password';
        toggleBtn.textContent = isPass ? 'Hide' : 'Show';
      });
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const uname = (userInput?.value || '').trim().toLowerCase();
        const pwd = passInput?.value || '';
        const match = DEMO_USERS.find(
          (u) => u.username.toLowerCase() === uname && u.password === pwd
        );
        if (!match) {
          if (errBox) {
            errBox.textContent = 'Invalid username or password. Use one of the demo accounts below.';
            errBox.style.display = 'block';
          }
          if (passInput) {
            passInput.focus();
            passInput.select();
          }
          return;
        }
        if (errBox) {
          errBox.style.display = 'none';
          errBox.textContent = '';
        }
        completeLogin(match);
      });
    }

    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        clearSession();
        if (passInput) passInput.value = '';
        if (errBox) { errBox.style.display = 'none'; errBox.textContent = ''; }
        applySessionToUI(null);
        showToastMessage('Signed out of CyberTrace X.');
      });
    }

    // Apply existing session (if any) on load
    const existing = loadSession();
    applySessionToUI(existing);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
