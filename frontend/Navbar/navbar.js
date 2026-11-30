// frontend/Navbar/navbar.js
// Reusable navbar loader & behavior for Record Vault pages

(function loadNavbar() {
  const mount = document.getElementById('navbar');
  if (!mount) return;

  fetch('../Navbar/navbar.html')
    .then(response => {
      if (!response.ok) throw new Error(`Navbar fetch error: ${response.status}`);
      return response.text();
    })
    .then(html => {
      mount.innerHTML = html;
      initNavbar();
    })
    .catch(err => console.error('Navbar load failed:', err));
})();

function getStoredAuth() {
  let auth = null;
  try {
    auth = JSON.parse(localStorage.getItem('auth') || 'null');
  } catch (_) {}

  // If active auth session exists, check for matching scoped custom profile updates
  if (auth && (auth.uid || auth.email)) {
    const userKey = `user_profile_custom_${auth.uid || auth.email}`;
    let custom = null;
    try {
      custom = JSON.parse(localStorage.getItem(userKey) || 'null');
    } catch (_) {}

    // Check legacy key only if it belongs to the EXACT same user
    if (!custom) {
      try {
        const legacy = JSON.parse(localStorage.getItem('user_profile_custom') || 'null');
        if (legacy && ((legacy.uid && legacy.uid === auth.uid) || (legacy.email && legacy.email === auth.email))) {
          custom = legacy;
        } else if (legacy && legacy.email && auth.email && legacy.email !== auth.email) {
          // Stale data from previous user — remove immediately
          localStorage.removeItem('user_profile_custom');
        }
      } catch (_) {}
    }

    if (custom) {
      if (custom.name) auth.name = custom.name;
      if (custom.avatar_url) auth.photoURL = custom.avatar_url;
    }
    return auth;
  }

  // Check Firebase auth if available on page
  if (typeof firebase !== 'undefined' && firebase.auth) {
    const fbUser = firebase.auth().currentUser;
    if (fbUser) {
      auth = {
        uid: fbUser.uid,
        name: fbUser.displayName || (fbUser.email ? fbUser.email.split('@')[0] : 'User'),
        email: fbUser.email || '',
        photoURL: fbUser.photoURL || ''
      };
      try {
        localStorage.setItem('auth', JSON.stringify(auth));
      } catch (_) {}
      return auth;
    }
  }

  return auth;
}

function updateNavbarAuth() {
  const auth = getStoredAuth();
  const desktopAuth = document.getElementById('nav-auth-desktop');
  const mobileAuth = document.getElementById('nav-auth-mobile');

  if (!desktopAuth && !mobileAuth) return;

  if (auth && (auth.name || auth.email || auth.uid)) {
    const displayName = auth.name || (auth.email ? auth.email.split('@')[0] : 'User');
    const displayEmail = auth.email || '';
    const initials = displayName
      .split(' ')
      .filter(Boolean)
      .map(n => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase() || 'U';

    const photoSrc = auth.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=4f46e5&color=fff&size=128`;

    if (desktopAuth) {
      desktopAuth.innerHTML = `
        <div class="relative group flex items-center">
          <!-- Hover tab beside profile picture -->
          <div class="pointer-events-none group-hover:pointer-events-auto opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 invisible group-hover:visible transition-all duration-200 absolute right-full top-1/2 -translate-y-1/2 mr-3 pr-2 z-50">
            <div class="relative w-64 rounded-2xl border border-slate-200/90 bg-white/95 p-3.5 shadow-xl backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-900/95 dark:shadow-2xl dark:shadow-black/50">
              <!-- Pointer arrow pointing right toward the profile picture -->
              <div class="absolute -right-1.5 top-1/2 -translate-y-1/2 h-3 w-3 rotate-45 border-r border-t border-slate-200/90 bg-white dark:border-slate-800/90 dark:bg-slate-900"></div>
              
              <div class="relative z-10 flex flex-col gap-1">
                <div class="flex items-center gap-1.5 mb-0.5">
                  <span class="inline-block h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Active Account</span>
                </div>
                <p class="truncate text-sm font-bold text-slate-900 dark:text-white" title="${displayName}">
                  ${displayName}
                </p>
                <p class="truncate text-xs text-slate-500 dark:text-slate-400" title="${displayEmail}">
                  ${displayEmail || 'No email associated'}
                </p>

                <div class="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 dark:border-slate-800/80">
                  <a href="../Profile/profile.html" class="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300 transition">
                    View Profile
                    <svg class="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M9 5l7 7-7 7" /></svg>
                  </a>
                  <button id="nav-logout" type="button" class="rounded-md px-2 py-1 text-xs font-medium text-rose-500 hover:bg-rose-50 hover:text-rose-600 dark:text-rose-400 dark:hover:bg-rose-950/40 transition">
                    Sign Out
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- User Profile Photo trigger -->
          <a
            id="nav-user-photo-btn"
            href="../Profile/profile.html"
            aria-label="User profile"
            class="relative flex h-10 w-10 items-center justify-center rounded-full ring-2 ring-indigo-500/40 hover:ring-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition shadow-sm hover:scale-105 active:scale-95 bg-indigo-600 text-white font-bold text-xs overflow-hidden"
          >
            <img
              src="${photoSrc}"
              alt="${displayName}"
              class="h-full w-full rounded-full object-cover"
              onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
            />
            <span style="display:none;" class="h-full w-full items-center justify-center bg-gradient-to-tr from-indigo-600 to-indigo-700 text-white font-bold text-xs uppercase tracking-wider">
              ${initials}
            </span>
          </a>
        </div>
      `;
    }

    if (mobileAuth) {
      mobileAuth.innerHTML = `
        <div class="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800/80 dark:bg-slate-800/40">
          <div class="relative h-10 w-10 rounded-full ring-2 ring-indigo-500/30 overflow-hidden bg-indigo-600 flex items-center justify-center text-white font-bold text-xs">
            <img
              src="${photoSrc}"
              alt="${displayName}"
              class="h-full w-full rounded-full object-cover"
              onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
            />
            <span style="display:none;" class="h-full w-full items-center justify-center bg-indigo-600 text-white font-bold text-xs uppercase">
              ${initials}
            </span>
          </div>
          <div class="flex-1 min-w-0">
            <p class="truncate text-sm font-semibold text-slate-900 dark:text-white">${displayName}</p>
            <p class="truncate text-xs text-slate-500 dark:text-slate-400">${displayEmail}</p>
          </div>
        </div>
        <div class="mt-2 flex items-center gap-2">
          <a href="../Profile/profile.html" class="flex-1 rounded-xl bg-indigo-600 py-2 text-center text-xs font-semibold text-white shadow-sm hover:bg-indigo-500">
            View Profile
          </a>
          <button id="nav-logout-mobile" type="button" class="flex-1 rounded-xl border border-slate-200 py-2 text-center text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">
            Sign Out
          </button>
        </div>
      `;
    }

    const logout = (e) => {
      e?.preventDefault();
      try {
        const curAuth = JSON.parse(localStorage.getItem('auth') || 'null');
        if (curAuth) {
          const userKey = curAuth.uid || curAuth.email;
          localStorage.removeItem(`user_profile_custom_${userKey}`);
          localStorage.removeItem(`rv_transactions_${userKey}`);
          localStorage.removeItem(`rv_current_month_outflow_${userKey}`);
        }
      } catch (_) {}
      localStorage.removeItem('auth');
      localStorage.removeItem('user_profile_custom');
      localStorage.removeItem('rv_transactions');
      localStorage.removeItem('rv_current_month_outflow');
      if (window.RVStore && window.RVStore.clear) {
        window.RVStore.clear();
      }
      if (typeof firebase !== 'undefined' && firebase.auth) {
        firebase.auth().signOut().catch(() => {});
      }
      updateNavbarAuth();
      window.location.href = '../Auth/login.html';
    };

    document.getElementById('nav-logout')?.addEventListener('click', logout);
    document.getElementById('nav-logout-mobile')?.addEventListener('click', logout);
  } else {
    // Render standard Login / Register button
    if (desktopAuth) {
      desktopAuth.innerHTML = `
        <a
          id="nav-auth-btn"
          href="../Auth/login.html"
          class="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm
                 transition-all duration-150 hover:bg-indigo-500 focus:outline-none focus-visible:ring-2
                 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 active:scale-95
                 dark:focus-visible:ring-offset-slate-900"
        >
          <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
          </svg>
          <span>Login / Register</span>
        </a>
      `;
    }

    if (mobileAuth) {
      mobileAuth.innerHTML = `
        <a
          id="nav-auth-btn-mobile"
          href="../Auth/login.html"
          class="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-center text-sm font-semibold text-white shadow-sm
                 hover:bg-indigo-500 active:scale-[0.99]"
        >
          <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
          </svg>
          <span>Login / Register</span>
        </a>
      `;
    }
  }
}

function initNavbar() {
  /* ---------- THEME ---------- */
  const root = document.documentElement;
  const sunIcon = document.getElementById('theme-icon-sun');
  const moonIcon = document.getElementById('theme-icon-moon');
  const toggleBtn = document.getElementById('theme-toggle');

  function applyTheme(theme) {
    root.classList.toggle('dark', theme === 'dark');
    if (sunIcon) sunIcon.classList.toggle('hidden', theme !== 'dark');
    if (moonIcon) moonIcon.classList.toggle('hidden', theme === 'dark');
    localStorage.setItem('theme', theme);
  }

  const stored = localStorage.getItem('theme');
  const initial = stored
    ? stored
    : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  applyTheme(initial);

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      applyTheme(root.classList.contains('dark') ? 'light' : 'dark');
    });
  }

  /* ---------- ACTIVE LINK ---------- */
  const currentPage = document.body.dataset.page || '';
  document.querySelectorAll('[data-nav-link]').forEach(link => {
    if (link.dataset.navLink === currentPage) {
      link.classList.add(
        'bg-indigo-50', 'text-indigo-700',
        'dark:bg-indigo-500/10', 'dark:text-indigo-300'
      );
    }
  });

  /* ---------- MOBILE MENU ---------- */
  const hamburger = document.getElementById('nav-hamburger');
  const mobileMenu = document.getElementById('nav-mobile-menu');

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const open = mobileMenu.classList.toggle('hidden') === false;
      hamburger.setAttribute('aria-expanded', String(open));
    });
  }

  /* ---------- AUTH STATE ---------- */
  updateNavbarAuth();

  // Listen for login/logout events across tabs and dynamic updates
  window.addEventListener('storage', updateNavbarAuth);
  window.addEventListener('auth-changed', updateNavbarAuth);
  window.addEventListener('rv-store-updated', updateNavbarAuth);

  if (typeof firebase !== 'undefined' && firebase.auth) {
    firebase.auth().onAuthStateChanged(() => {
      updateNavbarAuth();
    });
  }
}

// Global hook
window.RVNavbar = {
  updateAuth: updateNavbarAuth
};

