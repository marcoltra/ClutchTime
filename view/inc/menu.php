<?php $p = isset($_GET['page']) ? $_GET['page'] : ''; ?>

<nav class="nav-links">
  <a href="index.php?page=tienda"
     class="nav-link <?= $p === 'tienda' ? 'active' : '' ?>">Tienda</a>
</nav>

<div id="hs-wrap">
  <div class="hs-pill">

    <div class="hs-section hs-section--tipo">
      <span class="hs-label">Tipo</span>
      <select id="hs-tipo-sel">
        <option value="todos">Todos</option>
        <option value="evento">Eventos</option>
        <option value="partido">Partidos</option>
      </select>
    </div>

    <div class="hs-sep"></div>

    <div class="hs-section" onclick="document.getElementById('hs-input').focus()">
      <span class="hs-label">Evento</span>
      <input type="text" id="hs-input" placeholder="Buscar evento…" autocomplete="off">
    </div>

    <button id="hs-btn" type="button">
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none">
        <path d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
      </svg>
      Buscar
    </button>

  </div>

  <div id="hs-suggestions"></div>
</div>

<script>
(function() {
  var _hsTimer  = null;
  var _sugTimer = null;
  var sel       = document.getElementById('hs-tipo-sel');
  var inp       = document.getElementById('hs-input');
  var sugBox    = document.getElementById('hs-suggestions');

  /* ── Tipo select ────────────────────────────────────── */
  if (sel) {
    sel.addEventListener('change', function() {
      if (typeof activeFilter !== 'undefined' && typeof applyFilters === 'function') {
        activeFilter.tipo = this.value;
        if (typeof setTipoTab === 'function') setTipoTab(this.value);
        applyFilters();
      }
    });
  }

  /* ── Buscar ─────────────────────────────────────────── */
  function doSearch() {
    var val  = inp ? inp.value.trim() : '';
    var tipo = sel ? sel.value : 'todos';
    hideSuggestions();
    if (typeof activeFilter !== 'undefined' && typeof applyFilters === 'function') {
      activeFilter.search = val.toLowerCase();
      activeFilter.tipo   = tipo;
      if (typeof setTipoTab === 'function') setTipoTab(tipo);
      applyFilters();
    } else {
      localStorage.setItem('sf_search', val.toLowerCase());
      localStorage.setItem('sf_tipo',   tipo);
      window.location.href = 'index.php?page=tienda';
    }
  }

  var btn = document.getElementById('hs-btn');
  if (btn) btn.addEventListener('click', doSearch);

  /* ── Autocomplete ───────────────────────────────────── */
  function fetchSuggestions(val) {
    var tipo = sel ? sel.value : 'todos';
    var url  = 'module/1_shop/ctrl/ctrl_shop.php?op=shopAll' +
      '&search='      + encodeURIComponent(val) +
      '&tipo='        + encodeURIComponent(tipo) +
      '&tiposEvento=%5B%5D&equipos=%5B%5D&ciudades=%5B%5D&temporada=&estados=%5B%5D&precioMax=250';
    fetch(url)
      .then(function(r) { return r.json(); })
      .then(function(data) {
        showSuggestions(Array.isArray(data) ? data.slice(0, 5) : []);
      })
      .catch(hideSuggestions);
  }

  function showSuggestions(items) {
    if (!sugBox) return;
    if (!items.length) { hideSuggestions(); return; }
    sugBox.innerHTML = '';
    items.forEach(function(t) {
      var div  = document.createElement('div');
      div.className = 'hs-sugg-item';
      var icon = t.tipo === 'partido' ? '⚡' : '🏀';
      div.innerHTML =
        '<span class="hs-sugg-icon">' + icon + '</span>' +
        '<span class="hs-sugg-name">' + escStr(t.nombre || '') + '</span>' +
        '<span class="hs-sugg-meta">' + escStr(t.ciudad  || '') + '</span>';
      div.addEventListener('mousedown', function(e) {
        e.preventDefault();
        if (inp) inp.value = t.nombre || '';
        hideSuggestions();
        doSearch();
      });
      sugBox.appendChild(div);
    });
    sugBox.style.display = 'block';
  }

  function hideSuggestions() {
    if (sugBox) sugBox.style.display = 'none';
  }

  function escStr(s) {
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  /* ── Input listeners ────────────────────────────────── */
  if (inp) {
    inp.addEventListener('keydown', function(e) {
      if (e.key === 'Enter') doSearch();
      if (e.key === 'Escape') hideSuggestions();
    });

    inp.addEventListener('input', function() {
      var val = this.value.toLowerCase().trim();

      if (typeof activeFilter !== 'undefined' && typeof applyFilters === 'function') {
        activeFilter.search = val;
        clearTimeout(_hsTimer);
        _hsTimer = setTimeout(applyFilters, 350);
      }

      if (val.length >= 1) {
        clearTimeout(_sugTimer);
        _sugTimer = setTimeout(function() { fetchSuggestions(val); }, 300);
      } else {
        hideSuggestions();
      }
    });

    inp.addEventListener('blur', function() {
      setTimeout(hideSuggestions, 150);
    });
  }

  document.addEventListener('click', function(e) {
    if (sugBox && !sugBox.contains(e.target) && e.target !== inp) hideSuggestions();
  });
})();
</script>
