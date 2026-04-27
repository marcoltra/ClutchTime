<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Header — Clutch Time</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,400;0,700;0,900;1,700&family=DM+Sans:wght@300;400;600&display=swap" rel="stylesheet" />
  <style>
    :root {
      --color-primary:    #FF5C00;
      --color-primary-dk: #CC4800;
      --color-dark:       #0d0d0d;
      --color-dark-mid:   #161616;
      --color-panel:      #1f1f1f;
      --color-border:     rgba(255,255,255,.08);
      --color-light:      #F5F0E8;
      --color-muted:      #888;
      --radius-pill: 999px;
      --transition: .22s cubic-bezier(.4,0,.2,1);
      --font-display: 'Barlow Condensed', sans-serif;
      --font-body:    'DM Sans', sans-serif;
      --header-h: 64px;
    }

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: var(--font-body);
      background: #111;
      color: var(--color-light);
      min-height: 200vh; /* scroll demo */
    }
    a { text-decoration: none; color: inherit; }

    /* ══════════════════════════════════════════════════════════
       HEADER
    ══════════════════════════════════════════════════════════ */
    #site-header {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 200;
      display: flex;
      flex-direction: column;
      transition: box-shadow var(--transition);
    }
    #site-header.scrolled {
      box-shadow: 0 4px 30px rgba(0,0,0,.7);
    }

    /* ── ① Banda superior de utilidades ─────────────────── */
    .header-topbar {
      background-color: var(--color-dark);
      border-bottom: 1px solid var(--color-border);
      height: 34px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 24px;
      font-size: .72rem;
      letter-spacing: .04em;
    }
    .header-topbar__left {
      display: flex;
      align-items: center;
      gap: 20px;
    }
    .header-topbar__left a {
      color: var(--color-muted);
      transition: color var(--transition);
      display: flex;
      align-items: center;
      gap: 5px;
    }
    .header-topbar__left a:hover { color: var(--color-light); }
    .topbar-live {
      display: flex;
      align-items: center;
      gap: 6px;
      font-family: var(--font-display);
      font-weight: 700;
      font-size: .72rem;
      letter-spacing: .1em;
      text-transform: uppercase;
      color: var(--color-primary) !important;
    }
    .topbar-live::before {
      content: '';
      width: 7px; height: 7px;
      border-radius: 50%;
      background: var(--color-primary);
      animation: pulse 1.4s ease-in-out infinite;
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50%       { opacity: .4; transform: scale(.7); }
    }
    .header-topbar__right {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .header-topbar__right a {
      color: var(--color-muted);
      transition: color var(--transition);
      display: flex;
      align-items: center;
      gap: 5px;
    }
    .header-topbar__right a:hover { color: var(--color-light); }
    .topbar-divider {
      width: 1px; height: 14px;
      background: var(--color-border);
    }
    .topbar-icon { width: 13px; height: 13px; fill: currentColor; }

    /* ── ② Barra principal ───────────────────────────────── */
    .header-main {
      background-color: var(--color-dark-mid);
      height: var(--header-h);
      display: flex;
      align-items: center;
      padding: 0 24px;
      gap: 0;
      border-bottom: 2px solid var(--color-primary);
      position: relative;
    }

    /* Logo */
    .header-logo {
      display: flex;
      align-items: center;
      gap: 11px;
      flex-shrink: 0;
      margin-right: 32px;
    }
    .header-logo__icon {
      width: 40px; height: 40px;
      transition: transform var(--transition);
    }
    .header-logo:hover .header-logo__icon { transform: rotate(-8deg) scale(1.08); }
    .header-logo__wordmark {
      font-family: var(--font-display);
      font-weight: 900;
      font-size: 1.35rem;
      letter-spacing: .04em;
      text-transform: uppercase;
      line-height: 1;
      color: var(--color-light);
    }
    .header-logo__wordmark em {
      color: var(--color-primary);
      font-style: normal;
      display: block;
      font-size: 1.05rem;
    }

    /* Nav links */
    .header-nav {
      display: flex;
      align-items: stretch;
      height: 100%;
      flex: 1;
      gap: 2px;
    }
    .nav-item {
      position: relative;
      display: flex;
      align-items: center;
    }
    .nav-item > a {
      display: flex;
      align-items: center;
      gap: 5px;
      height: 100%;
      padding: 0 15px;
      font-family: var(--font-display);
      font-weight: 700;
      font-size: .92rem;
      letter-spacing: .07em;
      text-transform: uppercase;
      color: var(--color-muted);
      transition: color var(--transition), background var(--transition);
      white-space: nowrap;
    }
    .nav-item > a .chevron {
      width: 10px; height: 10px;
      fill: currentColor;
      transition: transform var(--transition);
    }
    .nav-item:hover > a,
    .nav-item.active > a {
      color: var(--color-light);
      background: rgba(255,92,0,.06);
    }
    .nav-item.active > a {
      color: var(--color-primary);
    }
    .nav-item.active > a::after {
      content: '';
      position: absolute;
      bottom: -2px;
      left: 0; right: 0;
      height: 3px;
      background: var(--color-primary);
    }
    .nav-item:hover > a .chevron { transform: rotate(180deg); }

    /* Mega dropdown */
    .nav-dropdown {
      position: absolute;
      top: calc(100% + 2px);
      left: 0;
      min-width: 520px;
      background: var(--color-dark-mid);
      border: 1px solid var(--color-border);
      border-top: 2px solid var(--color-primary);
      box-shadow: 0 20px 50px rgba(0,0,0,.7);
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 0;
      opacity: 0;
      visibility: hidden;
      transform: translateY(-8px);
      transition: opacity var(--transition), transform var(--transition), visibility var(--transition);
      pointer-events: none;
    }
    .nav-item:hover .nav-dropdown {
      opacity: 1;
      visibility: visible;
      transform: translateY(0);
      pointer-events: all;
    }
    .nav-dropdown__col {
      padding: 20px;
      border-right: 1px solid var(--color-border);
    }
    .nav-dropdown__col:last-child { border-right: none; }
    .nav-dropdown__col h5 {
      font-family: var(--font-display);
      font-size: .68rem;
      font-weight: 900;
      letter-spacing: .14em;
      text-transform: uppercase;
      color: var(--color-primary);
      margin-bottom: 12px;
    }
    .nav-dropdown__col ul {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .nav-dropdown__col ul li a {
      font-size: .85rem;
      color: var(--color-muted);
      transition: color var(--transition), padding-left var(--transition);
      display: block;
    }
    .nav-dropdown__col ul li a:hover {
      color: var(--color-light);
      padding-left: 5px;
    }
    /* Dropdown simple (1 columna) */
    .nav-dropdown--sm {
      min-width: 180px;
      grid-template-columns: 1fr;
    }

    /* Acciones derecha */
    .header-actions {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-left: auto;
      flex-shrink: 0;
    }
    .btn-icon {
      width: 38px; height: 38px;
      border-radius: 50%;
      background: transparent;
      border: 1px solid var(--color-border);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: var(--color-muted);
      transition: background var(--transition), color var(--transition), border-color var(--transition);
    }
    .btn-icon:hover {
      background: var(--color-primary);
      color: #fff;
      border-color: var(--color-primary);
    }
    .btn-icon svg { width: 17px; height: 17px; fill: currentColor; }

    .btn-cta {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 9px 20px;
      background: var(--color-primary);
      color: #fff;
      border-radius: var(--radius-pill);
      font-family: var(--font-display);
      font-weight: 900;
      font-size: .85rem;
      letter-spacing: .07em;
      text-transform: uppercase;
      border: none;
      cursor: pointer;
      box-shadow: 0 0 20px rgba(255,92,0,.35);
      transition: background var(--transition), box-shadow var(--transition), transform var(--transition);
    }
    .btn-cta:hover {
      background: var(--color-primary-dk);
      box-shadow: 0 0 30px rgba(255,92,0,.55);
    }
    .btn-cta:active { transform: scale(.97); }

    /* ── ③ Subbarra de marcadores en vivo ─────────────────── */
    .header-ticker {
      background: #0a0a0a;
      height: 32px;
      display: flex;
      align-items: center;
      gap: 0;
      overflow: hidden;
      border-bottom: 1px solid var(--color-border);
    }
    .ticker-label {
      flex-shrink: 0;
      background: var(--color-primary);
      height: 100%;
      display: flex;
      align-items: center;
      padding: 0 14px;
      font-family: var(--font-display);
      font-weight: 900;
      font-size: .72rem;
      letter-spacing: .12em;
      text-transform: uppercase;
      color: #fff;
      white-space: nowrap;
      gap: 6px;
    }
    .ticker-label::before {
      content: '';
      width: 6px; height: 6px;
      border-radius: 50%;
      background: #fff;
      animation: pulse 1.2s ease-in-out infinite;
    }
    .ticker-track {
      flex: 1;
      overflow: hidden;
      position: relative;
    }
    .ticker-track::before,
    .ticker-track::after {
      content: '';
      position: absolute;
      top: 0; bottom: 0;
      width: 40px;
      z-index: 2;
      pointer-events: none;
    }
    .ticker-track::before { left: 0;  background: linear-gradient(to right, #0a0a0a, transparent); }
    .ticker-track::after  { right: 0; background: linear-gradient(to left,  #0a0a0a, transparent); }
    .ticker-scroll {
      display: flex;
      align-items: center;
      gap: 0;
      animation: ticker 28s linear infinite;
      white-space: nowrap;
    }
    .ticker-scroll:hover { animation-play-state: paused; }
    @keyframes ticker {
      0%   { transform: translateX(0); }
      100% { transform: translateX(-50%); }
    }
    .ticker-game {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 0 22px;
      font-family: var(--font-body);
      font-size: .75rem;
      border-right: 1px solid var(--color-border);
      height: 32px;
      cursor: pointer;
      transition: background var(--transition);
    }
    .ticker-game:hover { background: rgba(255,92,0,.08); }
    .ticker-game__teams {
      font-family: var(--font-display);
      font-weight: 700;
      font-size: .78rem;
      letter-spacing: .04em;
      color: var(--color-light);
    }
    .ticker-game__score {
      font-family: var(--font-display);
      font-weight: 900;
      font-size: .88rem;
      color: var(--color-primary);
    }
    .ticker-game__status {
      font-size: .68rem;
      color: var(--color-muted);
      font-style: italic;
    }
    .ticker-game__live {
      font-family: var(--font-display);
      font-size: .62rem;
      font-weight: 900;
      letter-spacing: .1em;
      color: #fff;
      background: var(--color-primary);
      padding: 1px 6px;
      border-radius: 3px;
    }

    /* ── Hamburguesa mobile ───────────────────────────────── */
    .btn-hamburger {
      display: none;
      flex-direction: column;
      gap: 5px;
      width: 36px; height: 36px;
      padding: 8px;
      background: none;
      border: none;
      cursor: pointer;
      margin-left: 8px;
    }
    .btn-hamburger span {
      display: block;
      height: 2px;
      background: var(--color-light);
      border-radius: 2px;
      transition: transform var(--transition), opacity var(--transition), width var(--transition);
    }
    .btn-hamburger span:nth-child(2) { width: 70%; }

    /* Mobile nav drawer */
    .mobile-nav {
      display: none;
      position: fixed;
      top: 0; left: 0; right: 0; bottom: 0;
      background: var(--color-dark);
      z-index: 300;
      flex-direction: column;
      padding: 80px 24px 32px;
      overflow-y: auto;
      transform: translateX(-100%);
      transition: transform .3s cubic-bezier(.4,0,.2,1);
    }
    .mobile-nav.open { transform: translateX(0); }
    .mobile-nav__close {
      position: absolute;
      top: 18px; right: 18px;
      width: 40px; height: 40px;
      background: var(--color-panel);
      border: none;
      border-radius: 50%;
      color: var(--color-light);
      font-size: 1.4rem;
      cursor: pointer;
      display: flex; align-items: center; justify-content: center;
    }
    .mobile-nav a {
      font-family: var(--font-display);
      font-weight: 900;
      font-size: 1.5rem;
      letter-spacing: .05em;
      text-transform: uppercase;
      color: var(--color-muted);
      padding: 14px 0;
      border-bottom: 1px solid var(--color-border);
      display: block;
      transition: color var(--transition), padding-left var(--transition);
    }
    .mobile-nav a:hover { color: var(--color-primary); padding-left: 8px; }

    /* Responsive */
    @media (max-width: 860px) {
      .header-nav       { display: none; }
      .btn-hamburger    { display: flex; }
      .mobile-nav       { display: flex; }
      .header-topbar    { display: none; }
      .btn-cta span     { display: none; }
      .btn-cta          { padding: 9px 12px; }
    }
    @media (max-width: 540px) {
      .header-main { padding: 0 14px; }
      .header-logo__wordmark { display: none; }
    }

    /* ── Demo content ─────────────────────────────────────── */
    .demo-body {
      padding-top: calc(34px + var(--header-h) + 32px + 24px);
      padding-left: 24px;
      padding-right: 24px;
      max-width: 860px;
      margin: 0 auto;
      color: rgba(255,255,255,.15);
      font-family: var(--font-display);
      font-size: 6rem;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: -.02em;
      line-height: 1.05;
      user-select: none;
    }
  </style>
</head>
<body>

<!-- ═══════════════════════════════════════════════════════════
     HEADER
═══════════════════════════════════════════════════════════ -->
<header id="site-header">

  <!-- ① Topbar de utilidades -->
  <div class="header-topbar">
    <div class="header-topbar__left">
      <a href="#" class="topbar-live">En vivo ahora · 3 partidos</a>
      <a href="#">
        <svg class="topbar-icon" viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>
        Noticias
      </a>
      <a href="#">
        <svg class="topbar-icon" viewBox="0 0 24 24"><path d="M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z"/></svg>
        Calendario
      </a>
    </div>
    <div class="header-topbar__right">
      <a href="#">Iniciar sesión</a>
      <div class="topbar-divider"></div>
      <a href="#">Registrarse</a>
      <div class="topbar-divider"></div>
      <a href="#">
        <svg class="topbar-icon" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/></svg>
        Watch
      </a>
    </div>
  </div>

  <!-- ② Barra principal -->
  <div class="header-main">

    <!-- Logo -->
    <a class="header-logo" href="index.php?page=controller_home">
      <svg class="header-logo__icon" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="20" cy="20" r="19" fill="#1f1f1f" stroke="#FF5C00" stroke-width="1.5"/>
        <circle cx="20" cy="20" r="13" stroke="#FF5C00" stroke-width="1.2" fill="none"/>
        <path d="M7 20 Q14 10 20 20 Q26 30 33 20" stroke="#FF5C00" stroke-width="1.2" fill="none"/>
        <path d="M20 7 Q10 14 20 20 Q30 26 20 33" stroke="#FF5C00" stroke-width="1.2" fill="none"/>
        <line x1="7" y1="20" x2="33" y2="20" stroke="#FF5C00" stroke-width="1.2"/>
        <line x1="20" y1="7" x2="20" y2="33" stroke="#FF5C00" stroke-width="1.2"/>
      </svg>
      <div class="header-logo__wordmark">
        <em>Clutch</em>
        Time
      </div>
    </a>

    <!-- Acciones -->
    <div class="header-actions">
      <!-- Search -->
      <button class="btn-icon" aria-label="Buscar">
        <svg viewBox="0 0 24 24"><path d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>
      </button>
      <!-- Notifications -->
      <button class="btn-icon" aria-label="Notificaciones">
        <svg viewBox="0 0 24 24"><path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>
      </button>
      <!-- CTA -->
      <a class="btn-cta" href="#">
        <svg style="width:15px;height:15px;fill:currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/></svg>
        <span>Ver en vivo</span>
      </a>
      <!-- Hamburger -->
      <button class="btn-hamburger" aria-label="Menú" onclick="document.querySelector('.mobile-nav').classList.toggle('open')">
        <span></span><span></span><span></span>
      </button>
    </div>

  </div>


</header>


<!-- Demo content (scroll para probar sticky) -->
<div class="demo-body">
  Basket Eventos — contenido de la página aquí
</div>

<script>
  // Scroll shadow
  const header = document.getElementById('site-header');
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 10);
  });
</script>

</body>
</html>