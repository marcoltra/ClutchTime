'use strict';

var mainMap      = null; // mapa principal Leaflet
var detailMap    = null; // mapa de detalle
var currentPage  = 1;   // página activa en paginación
var activeFilter = {     // estado de filtros
  tipo:        'todos',
  search:      '',
  tiposEvento: [],
  equipos:     [],
  ciudades:    [],
  temporada:   '',
  estados:     [],
  precioMax:   250
};

/* ── Gestión de filtros en localStorage ────────────────────── */
function filter_button(action) {
  if (action === 'load') {
    if (localStorage.getItem('sf_tipo'))        activeFilter.tipo       = localStorage.getItem('sf_tipo');
    if (localStorage.getItem('sf_search'))      activeFilter.search     = localStorage.getItem('sf_search');
    if (localStorage.getItem('sf_tiposEvento')) try { activeFilter.tiposEvento = JSON.parse(localStorage.getItem('sf_tiposEvento')); } catch(e) {}
    if (localStorage.getItem('sf_equipos'))     try { activeFilter.equipos     = JSON.parse(localStorage.getItem('sf_equipos'));     } catch(e) {}
    if (localStorage.getItem('sf_ciudades'))    try { activeFilter.ciudades    = JSON.parse(localStorage.getItem('sf_ciudades'));    } catch(e) {}
    if (localStorage.getItem('sf_temporada'))   activeFilter.temporada  = localStorage.getItem('sf_temporada');
    if (localStorage.getItem('sf_estados'))     try { activeFilter.estados     = JSON.parse(localStorage.getItem('sf_estados'));     } catch(e) {}
    if (localStorage.getItem('sf_precioMax'))   activeFilter.precioMax  = parseInt(localStorage.getItem('sf_precioMax'), 10);
  }
  if (action === 'save') {
    localStorage.setItem('sf_tipo',        activeFilter.tipo);
    localStorage.setItem('sf_search',      activeFilter.search);
    localStorage.setItem('sf_tiposEvento', JSON.stringify(activeFilter.tiposEvento));
    localStorage.setItem('sf_equipos',     JSON.stringify(activeFilter.equipos));
    localStorage.setItem('sf_ciudades',    JSON.stringify(activeFilter.ciudades));
    localStorage.setItem('sf_temporada',   activeFilter.temporada);
    localStorage.setItem('sf_estados',     JSON.stringify(activeFilter.estados));
    localStorage.setItem('sf_precioMax',   activeFilter.precioMax);
  }
  if (action === 'clear') {
    ['sf_tipo','sf_search','sf_tiposEvento','sf_equipos','sf_ciudades','sf_temporada','sf_estados','sf_precioMax']
      .forEach(function(k) { localStorage.removeItem(k); });
  }
}

const EVT_ICONS = {
  'All-Star Game':'⭐','Draft':'📋','Finals':'🏆',
  'Playoffs':'🔥','Summer League':'☀️','Regular Season':'🏀','Otro':'📅'
};

function fmtDate(d) {
  if (!d) return '–';
  return new Date(d).toLocaleDateString('es-ES', { day:'numeric', month:'short', year:'numeric' });
}

/* ── Lee parámetros de la URL (venimos del home) ───────────── */
function readURLParams() {
  var params = new URLSearchParams(window.location.search);
  var tipo   = params.get('filter_tipo');
  var id     = params.get('filter_id');
  var equipo = params.get('filter_equipo');

  if (tipo === 'evento' || tipo === 'partido') {
    activeFilter.tipo = tipo;
    setTipoTab(tipo);
  }
  if (equipo) {
    /* El equipo se pre-marcará cuando se construya la lista de checkboxes */
    activeFilter._pendingEquipo = equipo;
  }
  if (id) {
    activeFilter._pendingId   = parseInt(id, 10);
    activeFilter._pendingTipo = tipo;
  }
}

/* ── Petición AJAX con filtros activos ─────────────────────── */
var ITEMS_PAGE = 9;

function buildFilterQuery(f) {
  return '&tipo='        + encodeURIComponent(f.tipo) +
    '&search='      + encodeURIComponent(f.search) +
    '&tiposEvento=' + encodeURIComponent(JSON.stringify(f.tiposEvento)) +
    '&equipos='     + encodeURIComponent(JSON.stringify(f.equipos)) +
    '&ciudades='    + encodeURIComponent(JSON.stringify(f.ciudades)) +
    '&temporada='   + encodeURIComponent(f.temporada) +
    '&estados='     + encodeURIComponent(JSON.stringify(f.estados)) +
    '&precioMax='   + f.precioMax;
}

function ajaxForSearch(limit, offset) {
  if (limit  === undefined) limit  = ITEMS_PAGE;
  if (offset === undefined) offset = 0;
  var url = 'module/1_shop/ctrl/ctrl_shop.php?op=shopAll' +
    buildFilterQuery(activeFilter) +
    '&limit='  + limit +
    '&offset=' + offset;

  ajaxPromise(url, 'GET', 'json')
    .then(function(data) {
      var tickets = Array.isArray(data) ? data : [];
      renderTickets(tickets);
      initMainMap(tickets);
      updateFiltersFromResults(tickets);
      var info = document.getElementById('shop-results-info');
      if (info) {
        info.textContent = tickets.length + ' entrada' + (tickets.length !== 1 ? 's' : '') +
          ' encontrada' + (tickets.length !== 1 ? 's' : '');
      }
    })
    .catch(function(e) {
      console.error('ajaxForSearch', e);
      document.getElementById('shop-tickets-grid').innerHTML =
        '<p class="shop-msg">Error al cargar las entradas.</p>';
    });
}

/* ── Carga opciones de filtros desde servidor ──────────────── */
function loadFilters() {
  ajaxPromise('module/1_shop/ctrl/ctrl_shop.php?op=shopFilters', 'GET', 'json')
    .then(function(f) {
      buildCheckList('sf-list-tipo-evento', f.tipos_evento || [], 'tiposEvento');
      buildEquipoList(f.equipos || []);
      buildCheckList('sf-list-ciudades', f.ciudades || [], 'ciudades');
      buildCheckList('sf-list-estados',  f.estados  || [], 'estados');
      buildTemporadaSelect(f.temporadas || []);

      /* Pre-marcar equipo desde URL */
      if (activeFilter._pendingEquipo) {
        var labels = document.querySelectorAll('#sf-list-equipos .sf-check-label');
        labels.forEach(function(lbl) {
          if (lbl.textContent.trim() === activeFilter._pendingEquipo) {
            lbl.querySelector('.sf-check').checked = true;
            activeFilter.equipos.push(activeFilter._pendingEquipo);
          }
        });
        delete activeFilter._pendingEquipo;
        applyFilters();
      }
    })
    .catch(function(e) { console.error('loadFilters', e); });
}

/* ── Construye una lista de checkboxes genérica ─────────────── */
function buildCheckList(containerId, items, filterKey) {
  var container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = '';
  items.forEach(function(item) {
    var label = document.createElement('label');
    label.className = 'sf-check-label';
    label.innerHTML =
      '<input type="checkbox" class="sf-check" value="' + escHtml(item) + '">' +
      '<span class="sf-check-box"></span>' +
      escHtml(item);
    container.appendChild(label);

    var chk = label.querySelector('.sf-check');
    chk.checked = activeFilter[filterKey].includes(item);
    label.classList.toggle('sf-check-active', chk.checked);
    chk.addEventListener('change', function() {
      var val = this.value;
      if (this.checked) {
        if (!activeFilter[filterKey].includes(val)) activeFilter[filterKey].push(val);
      } else {
        activeFilter[filterKey] = activeFilter[filterKey].filter(function(v) { return v !== val; });
      }
      label.classList.toggle('sf-check-active', this.checked);
      applyFilters();
    });
  });
}

/* ── Lista de equipos (con color) ──────────────────────────── */
function buildEquipoList(equipos) {
  var container = document.getElementById('sf-list-equipos');
  if (!container) return;
  container.innerHTML = '';
  equipos.forEach(function(eq) {
    var color = eq.color_principal || '#FF5C00';
    var label = document.createElement('label');
    label.className = 'sf-check-label';
    label.innerHTML =
      '<input type="checkbox" class="sf-check" value="' + escHtml(eq.nombre) + '">' +
      '<span class="sf-check-box"></span>' +
      '<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:' + color + ';margin-right:4px;flex-shrink:0"></span>' +
      escHtml(eq.nombre);
    container.appendChild(label);

    var chk = label.querySelector('.sf-check');
    chk.checked = activeFilter.equipos.includes(eq.nombre);
    label.classList.toggle('sf-check-active', chk.checked);
    chk.addEventListener('change', function() {
      var val = this.value;
      if (this.checked) {
        if (!activeFilter.equipos.includes(val)) activeFilter.equipos.push(val);
      } else {
        activeFilter.equipos = activeFilter.equipos.filter(function(v) { return v !== val; });
      }
      label.classList.toggle('sf-check-active', this.checked);
      applyFilters();
    });
  });
}

/* ── Select de temporada ───────────────────────────────────── */
function buildTemporadaSelect(temporadas) {
  var sel = document.getElementById('sf-sel-temporada');
  if (!sel) return;
  temporadas.forEach(function(t) {
    var opt = document.createElement('option');
    opt.value = t; opt.textContent = t;
    sel.appendChild(opt);
  });
  if (activeFilter.temporada) sel.value = activeFilter.temporada;
  sel.addEventListener('change', function() {
    activeFilter.temporada = this.value;
    applyFilters();
  });
}

/* ── Eventos de filtros (tabs, search, range, clear) ────────── */
function bindFilterEvents() {
  setTipoTab(activeFilter.tipo);

  /* Tipo tabs */
  document.querySelectorAll('.sf-tab').forEach(function(btn) {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.sf-tab').forEach(function(b) { b.classList.remove('sf-active'); });
      btn.classList.add('sf-active');
      activeFilter.tipo = btn.dataset.tipo;
      applyFilters();
    });
  });

  /* Precio range */
  var priceRange = document.getElementById('sf-price-range');
  var priceVal   = document.getElementById('sf-price-val');
  var priceFill  = document.getElementById('sf-price-fill');
  if (priceRange) {
    priceRange.value          = activeFilter.precioMax;
    priceVal.textContent      = activeFilter.precioMax + ' €';
    priceFill.style.width     = (activeFilter.precioMax / 250 * 100) + '%';
    priceRange.addEventListener('input', function() {
      activeFilter.precioMax = parseInt(this.value, 10);
      priceVal.textContent   = this.value + ' €';
      priceFill.style.width  = (this.value / 250 * 100) + '%';
      applyFilters();
    });
  }

  /* Limpiar */
  var btnClear = document.getElementById('sf-btn-clear');
  if (btnClear) {
    btnClear.addEventListener('click', function() {
      clearAllFilters();
    });
  }

  /* Botón volver al detalle */
  document.getElementById('btn-back-list').addEventListener('click', function() {
    showListView();
  });
}

function setTipoTab(tipo) {
  document.querySelectorAll('.sf-tab').forEach(function(btn) {
    btn.classList.toggle('sf-active', btn.dataset.tipo === tipo);
  });
  var hsSel = document.getElementById('hs-tipo-sel');
  if (hsSel) hsSel.value = tipo;
}

function clearAllFilters() {
  filter_button('clear');
  activeFilter = { tipo:'todos', search:'', tiposEvento:[], equipos:[], ciudades:[], temporada:'', estados:[], precioMax:250 };
  document.querySelectorAll('.sf-check').forEach(function(cb) { cb.checked = false; });
  var sel = document.getElementById('sf-sel-temporada');
  if (sel) sel.value = '';
  var hsInput = document.getElementById('hs-input');
  if (hsInput) hsInput.value = '';
  var hsSel = document.getElementById('hs-tipo-sel');
  if (hsSel) hsSel.value = 'todos';
  var pr  = document.getElementById('sf-price-range');
  if (pr) { pr.value = 250; document.getElementById('sf-price-val').textContent = '250 €'; document.getElementById('sf-price-fill').style.width = '100%'; }
  setTipoTab('todos');
  applyFilters();
}

/* ── Aplica filtros y re-renderiza ─────────────────────────── */
function applyFilters() {
  filter_button('save');
  ajaxForSearch();
  pagination();
}

/* ── Renderiza tarjetas ────────────────────────────────────── */
function renderTickets(list) {
  var grid = document.getElementById('shop-tickets-grid');
  if (!grid) return;

  if (!list.length) {
    grid.innerHTML = '<p class="shop-msg">No hay entradas con los filtros seleccionados.</p>';
    return;
  }

  grid.innerHTML = '';
  list.forEach(function(t) {
    var card = document.createElement('div');
    card.className = 'ticket-card' + (t.precio >= 150 ? ' destacado' : '');

    var headerHTML = buildCardHeader(t);
    var metaHTML   = buildCardMeta(t);

    card.innerHTML =
      headerHTML +
      '<div class="tc-top">' +
        '<span class="tc-tipo badge-pres">' + (t.tipo === 'evento' ? (EVT_ICONS[t.subtipo] || '🏀') + ' ' + t.subtipo : '⚡ Partido') + '</span>' +
        (t.precio >= 150 ? '<span class="tc-dest">Destacado</span>' : '') +
      '</div>' +
      '<div class="tc-title">' + escHtml(t.nombre) + '</div>' +
      '<div class="tc-meta">' + metaHTML + '</div>' +
      '<div class="tc-footer">' +
        '<span class="tc-price">' + t.precio + ' €</span>' +
        '<span class="tc-disp">Disponible</span>' +
        '<button class="tc-btn" data-id="' + t.id + '" data-tipo="' + t.tipo + '">Ver detalle</button>' +
      '</div>';

    card.querySelector('.tc-btn').addEventListener('click', function() {
      showDetail(parseInt(this.dataset.id), this.dataset.tipo);
    });

    grid.appendChild(card);
  });
}

function buildCardHeader(t) {
  if (t.tipo === 'partido') {
    var cL = t.color_local      || '#444';
    var cV = t.color_visitante  || '#444';
    return '<div class="tc-vs-header" style="background:linear-gradient(135deg,' + cL + '33,#111,' + cV + '33)">' +
      '<div class="tc-vs-team-blk">' +
        '<div class="tc-vs-badge" style="background:' + cL + '">' + (t.abrev_local || '') + '</div>' +
        '<div class="tc-vs-team-lbl">' + escHtml(t.equipo_local || '') + '</div>' +
      '</div>' +
      '<div class="tc-vs-sep">' + (t.estado === 'Finalizado' ? (t.puntos_local + '-' + t.puntos_visitante) : 'VS') + '</div>' +
      '<div class="tc-vs-team-blk">' +
        '<div class="tc-vs-badge" style="background:' + cV + '">' + (t.abrev_visitante || '') + '</div>' +
        '<div class="tc-vs-team-lbl">' + escHtml(t.equipo_visitante || '') + '</div>' +
      '</div>' +
    '</div>';
  }
  var icon = EVT_ICONS[t.subtipo] || '🏀';
  var grad = ['#1a0900','#001408','#00091a','#1a001a'][parseInt(t.id) % 4];
  if (t.imagen_url) {
    return '<div class="tc-img-header" style="background:' + grad + '">' +
      '<img src="' + escHtml(t.imagen_url) + '" alt="" onerror="this.parentElement.innerHTML=\'<div class=tc-img-fallback>' + icon + '</div>\'">' +
      '<div class="tc-img-overlay"></div>' +
    '</div>';
  }
  return '<div class="tc-img-header" style="background:' + grad + '">' +
    '<div class="tc-img-fallback">' + icon + '</div>' +
  '</div>';
}

function buildCardMeta(t) {
  var lines = [];
  lines.push('<span>📅 ' + fmtDate(t.fecha) + '</span>');
  if (t.ciudad)  lines.push('<span>📍 ' + escHtml(t.ciudad) + '</span>');
  if (t.estadio) lines.push('<span>🏟 ' + escHtml(t.estadio) + '</span>');
  if (t.tipo === 'partido' && t.estado) {
    var cls = t.estado === 'Finalizado' ? 'tc-tag-fin' : 'tc-tag-prog';
    lines.push('<span class="tc-tag ' + cls + '">' + t.estado + '</span>');
  }
  return lines.join('');
}

/* ── Vista detalle ─────────────────────────────────────────── */
function showDetail(id, tipo) {
  ajaxPromise('module/1_shop/ctrl/ctrl_shop.php?op=shopDetail&id=' + id + '&tipo=' + tipo, 'GET', 'json')
    .then(function(data) {
      if (!data) { alert('No se encontró el detalle.'); return; }

      var precios = { 'Finals':200,'All-Star Game':150,'Playoffs':120,'Draft':85,'Summer League':60,'Regular Season':50,'Otro':70 };
      var precio  = tipo === 'evento' ? (precios[data.tipo] || 70) : 75;

      document.getElementById('shop-detail-content').innerHTML = tipo === 'evento'
        ? buildEventoDetail(data, precio)
        : buildPartidoDetail(data, precio);

      document.getElementById('shop-list-view').style.display  = 'none';
      document.getElementById('shop-map-wrap').style.display   = 'none';
      document.getElementById('shop-detail-view').style.display = '';

      /* Reset sección de relacionados */
      var relSec = document.getElementById('related-tickets-section');
      if (relSec) {
        relSec.style.display = 'none';
        relSec.querySelector('.related-list').innerHTML    = '';
        relSec.querySelector('.related-more-wrap').innerHTML = '';
      }
      more_tickets_related(id, tipo);

      /* Destroy previous detail map */
      if (detailMap) { detailMap.remove(); detailMap = null; }

      /* Init detail Leaflet map */
      if (data.latitud && data.longitud) {
        initDetailMap(parseFloat(data.latitud), parseFloat(data.longitud),
                      data.estadio || data.ciudad, data);
      }

      window.scrollTo({ top: 0, behavior: 'smooth' });
    })
    .catch(function(e) { console.error('showDetail', e); });
}

function buildEventoDetail(d, precio) {
  var icon = EVT_ICONS[d.tipo] || '🏀';
  var imgHTML = d.imagen_url
    ? '<div class="detail-img-wrap"><img src="' + escHtml(d.imagen_url) + '" alt="" onerror="this.parentElement.innerHTML=\'<div class=detail-img-fb>' + icon + '</div>\'"><\/div>'
    : '<div class="detail-img-wrap"><div class="detail-img-fb">' + icon + '</div></div>';

  return imgHTML +
    '<div class="detail-card">' +
      '<span class="tc-tipo badge-pres detail-tipo-badge">' + icon + ' ' + escHtml(d.tipo) + '</span>' +
      '<h2 class="detail-title">' + escHtml(d.nombre) + '</h2>' +
      '<p class="detail-info">📅 ' + fmtDate(d.fecha_inicio) + (d.fecha_fin && d.fecha_fin !== d.fecha_inicio ? ' — ' + fmtDate(d.fecha_fin) : '') + '</p>' +
      '<p class="detail-info">📍 ' + escHtml(d.estadio || '') + ', ' + escHtml(d.ciudad || '') + '</p>' +
      (d.capacidad ? '<p class="detail-info">👥 Capacidad: ' + parseInt(d.capacidad).toLocaleString('es-ES') + ' espectadores</p>' : '') +
      (d.descripcion ? '<p class="detail-desc">' + escHtml(d.descripcion) + '</p>' : '') +
      '<div class="detail-buy">' +
        '<span class="detail-price">' + precio + ' €</span>' +
        '<button class="tc-btn-comprar">Comprar entrada</button>' +
      '</div>' +
    '</div>';
}

function buildPartidoDetail(d, precio) {
  var cL = d.color_local     || '#444';
  var cV = d.color_visitante || '#444';
  var estadoClass = d.estado === 'Finalizado' ? 'pd-estado-fin' : d.estado === 'En Juego' ? 'pd-estado-live' : 'pd-estado-prog';

  var jugadoresLocal = '';
  var jugadoresVisitante = '';
  if (d.jugadores_local) {
    d.jugadores_local.slice(0, 5).forEach(function(j) {
      jugadoresLocal += buildPlayerRow(j, cL);
    });
  }
  if (d.jugadores_visitante) {
    d.jugadores_visitante.slice(0, 5).forEach(function(j) {
      jugadoresVisitante += buildPlayerRow(j, cV);
    });
  }

  return '<div id="shop-ticket-detail">' +
    '<div class="pd-hero" style="background:linear-gradient(135deg,' + cL + '1a,#111,' + cV + '1a)">' +
      '<div class="pd-hero-team">' +
        logoHTML(d.logo_local, d.abrev_local, cL) +
        '<div class="pd-team-name">' + escHtml(d.equipo_local || '') + '</div>' +
        '<div class="pd-team-conf" style="color:' + cL + '">' + (d.abrev_local || '') + '</div>' +
      '</div>' +
      '<div class="pd-hero-center">' +
        (d.estado === 'Finalizado'
          ? '<div class="pd-score"><span>' + d.puntos_local + '</span><span class="pd-score-sep">-</span><span>' + d.puntos_visitante + '</span></div>'
          : '<div class="pd-vs">VS</div>') +
        '<span class="pd-estado ' + estadoClass + '">' + (d.estado || '') + '</span>' +
      '</div>' +
      '<div class="pd-hero-team">' +
        logoHTML(d.logo_visitante, d.abrev_visitante, cV) +
        '<div class="pd-team-name">' + escHtml(d.equipo_visitante || '') + '</div>' +
        '<div class="pd-team-conf" style="color:' + cV + '">' + (d.abrev_visitante || '') + '</div>' +
      '</div>' +
    '</div>' +

    '<div class="pd-info-bar">' +
      '<span>📅 ' + fmtDate(d.fecha) + (d.hora ? ' · ' + d.hora.substring(0,5) : '') + '</span>' +
      '<span>📍 ' + escHtml(d.estadio || '') + ', ' + escHtml(d.ciudad || '') + '</span>' +
      (d.capacidad ? '<span>👥 ' + parseInt(d.capacidad).toLocaleString('es-ES') + '</span>' : '') +
      (d.temporada ? '<span>🗓 Temp. ' + d.temporada + '</span>' : '') +
    '</div>' +

    '<div class="pd-players-section">' +
      '<div class="pd-team-col">' +
        '<div class="pd-team-header" style="border-color:' + cL + '">' + escHtml(d.equipo_local || '') + '</div>' +
        '<div class="pd-players-list">' + (jugadoresLocal || '<p class="pd-no-players">Sin jugadores</p>') + '</div>' +
      '</div>' +
      '<div class="pd-team-col">' +
        '<div class="pd-team-header" style="border-color:' + cV + '">' + escHtml(d.equipo_visitante || '') + '</div>' +
        '<div class="pd-players-list">' + (jugadoresVisitante || '<p class="pd-no-players">Sin jugadores</p>') + '</div>' +
      '</div>' +
    '</div>' +

    '<div class="pd-buy">' +
      '<span class="tc-tipo badge-pres pd-buy-badge">⚡ Partido</span>' +
      '<span class="pd-price">' + precio + ' €</span>' +
      '<button class="tc-btn-comprar">Comprar entrada</button>' +
    '</div>' +
  '</div>';
}

function logoHTML(url, abrev, color) {
  return '<div class="pd-logo-wrap" style="border-color:' + color + '">' +
    '<img class="pd-logo-img" src="' + escHtml(url || '') + '" alt="' + escHtml(abrev || '') + '" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'">' +
    '<div class="pd-logo-fb" style="color:' + color + '">' + escHtml(abrev || '') + '</div>' +
  '</div>';
}

function buildPlayerRow(j, color) {
  var initials = ((j.nombre || ' ')[0] + (j.apellido || ' ')[0]).toUpperCase();
  return '<div class="pd-player">' +
    '<div class="pd-player-avatar" style="border-color:' + color + '55">' +
      '<img class="pd-player-img" src="' + escHtml(j.imagen_url || '') + '" alt="' + initials + '" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'">' +
      '<div class="pd-player-initials" style="color:' + color + '">' + initials + '</div>' +
    '</div>' +
    '<div class="pd-player-data">' +
      '<span class="pd-player-num" style="color:' + color + '">#' + (j.numero_camiseta ?? '') + '</span>' +
      '<span class="pd-player-name">' + escHtml(j.nombre + ' ' + j.apellido) + '</span>' +
      '<span class="pd-player-pos">' + escHtml(j.posicion || '') + '</span>' +
    '</div>' +
  '</div>';
}

/* ── Volver a lista ────────────────────────────────────────── */
function showListView() {
  document.getElementById('shop-detail-view').style.display = 'none';
  document.getElementById('shop-list-view').style.display   = '';
  document.getElementById('shop-map-wrap').style.display    = '';
  if (detailMap) { detailMap.remove(); detailMap = null; }
  /* Re-renderizar mapa con los tickets filtrados actuales */
  applyFilters();
}

/* ── Mapa Leaflet principal — marcador por ticket ──────────── */
function initMainMap(tickets) {
  if (mainMap) { mainMap.remove(); mainMap = null; }

  var mapEl = document.getElementById('shop-main-map');
  if (!mapEl) return;

  /* Filtrar solo tickets con coordenadas válidas */
  var conCoords = tickets.filter(function(t) {
    return t.latitud && t.longitud &&
           !isNaN(parseFloat(t.latitud)) && !isNaN(parseFloat(t.longitud));
  });

  if (!conCoords.length) {
    mapEl.innerHTML = '<p style="text-align:center;color:#555;padding:40px 0">Sin entradas con ubicación para mostrar.</p>';
    return;
  }

  mainMap = L.map('shop-main-map').setView([37.5, -95.0], 4);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
  }).addTo(mainMap);

  var bounds = [];

  conCoords.forEach(function(t) {
    var lat  = parseFloat(t.latitud);
    var lng  = parseFloat(t.longitud);
    var esEvento  = t.tipo === 'evento';
    var color     = esEvento ? '#FF5C00' : '#3B9EFF';
    var iconHtml  =
      '<div style="width:15px;height:15px;background:' + color + ';border-radius:50%;' +
      'border:2.5px solid #fff;box-shadow:0 0 9px ' + color + '99"></div>';

    var icon = L.divIcon({ className:'', html: iconHtml, iconSize:[15,15], iconAnchor:[7,7] });

    var icon2 = esEvento ? (EVT_ICONS[t.subtipo] || '🏀') : '⚡';
    var titulo = escHtml(t.nombre);
    var popupContent =
      '<div style="min-width:180px">' +
      '<div style="font-family:\'Barlow Condensed\',sans-serif;font-size:1.05rem;font-weight:700;color:#F5F0E8;margin-bottom:4px">' +
        icon2 + ' ' + titulo +
      '</div>' +
      '<div style="color:#888;font-size:.78rem">📅 ' + fmtDate(t.fecha) + '</div>' +
      (t.estadio ? '<div style="color:#888;font-size:.78rem">🏟 ' + escHtml(t.estadio) + '</div>' : '') +
      (t.ciudad  ? '<div style="color:#888;font-size:.78rem">📍 ' + escHtml(t.ciudad)  + '</div>' : '') +
      '<div style="margin-top:6px;font-family:\'Barlow Condensed\',sans-serif;font-size:1rem;font-weight:900;color:' + color + '">' + t.precio + ' €</div>' +
      '<button onclick="showDetail(' + t.id + ',\'' + t.tipo + '\')" ' +
        'style="margin-top:6px;background:' + color + ';color:#fff;border:none;border-radius:6px;' +
        'padding:5px 12px;font-size:.78rem;cursor:pointer;font-weight:700">Ver detalle</button>' +
      '</div>';

    L.marker([lat, lng], { icon: icon })
      .addTo(mainMap)
      .bindPopup(popupContent);

    bounds.push([lat, lng]);
  });

  if (bounds.length > 1) {
    mainMap.fitBounds(bounds, { padding: [40, 40], maxZoom: 8 });
  } else if (bounds.length === 1) {
    mainMap.setView(bounds[0], 12);
  }
}

/* ── Mapa Leaflet de detalle ───────────────────────────────── */
function initDetailMap(lat, lng, nombre, data) {
  detailMap = L.map('detail-map').setView([lat, lng], 14);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
  }).addTo(detailMap);

  var orangeIcon = L.divIcon({
    className: '',
    html: '<div style="width:18px;height:18px;background:#FF5C00;border-radius:50%;border:3px solid #fff;box-shadow:0 0 12px rgba(255,92,0,.8)"></div>',
    iconSize: [18, 18],
    iconAnchor: [9, 9]
  });

  var popupContent = '<strong style="font-family:Barlow Condensed,sans-serif;font-size:1rem;color:#F5F0E8">' + escHtml(nombre || '') + '</strong>';
  if (data && data.ciudad) popupContent += '<br><span style="color:#888;font-size:.8rem">📍 ' + escHtml(data.ciudad) + '</span>';

  L.marker([lat, lng], { icon: orangeIcon })
    .addTo(detailMap)
    .bindPopup(popupContent)
    .openPopup();
}

/* ── Actualiza listas del sidebar con los resultados actuales ── */
function updateFiltersFromResults(tickets) {
  var ciudades = [], equipos = [];
  tickets.forEach(function(t) {
    if (t.ciudad && !ciudades.includes(t.ciudad)) ciudades.push(t.ciudad);
    if (t.tipo === 'partido') {
      if (t.equipo_local     && !equipos.includes(t.equipo_local))     equipos.push(t.equipo_local);
      if (t.equipo_visitante && !equipos.includes(t.equipo_visitante)) equipos.push(t.equipo_visitante);
    }
  });
  ciudades.sort();
  equipos.sort();
  buildCheckList('sf-list-ciudades', ciudades, 'ciudades');
  buildEquipoList(equipos.map(function(n) { return { nombre: n }; }));
}

function pagination() {
  var f = activeFilter;
  var hasFilters = f.search !== '' || f.tiposEvento.length > 0 || f.equipos.length > 0 ||
                   f.ciudades.length > 0 || f.temporada !== '' || f.estados.length > 0 ||
                   f.precioMax < 250;

  var url = hasFilters
    ? 'module/1_shop/ctrl/ctrl_shop.php?op=shopCountFiltros' + buildFilterQuery(f)
    : 'module/1_shop/ctrl/ctrl_shop.php?op=shopCountAll&tipo=' + encodeURIComponent(f.tipo);

  ajaxPromise(url, 'GET', 'json')
    .then(function(data) {
      var total     = data.total || 0;
      var num_pages = Math.ceil(total / ITEMS_PAGE);
      renderPagination(num_pages);
    })
    .catch(function(e) { console.error('pagination', e); });
}

function goToPage(page, numPages) {
  currentPage = page;
  document.querySelectorAll('.pag-btn[data-page]').forEach(function(b) { b.classList.remove('pag-active'); });
  var activeBtn = document.querySelector('.pag-btn[data-page="' + page + '"]');
  if (activeBtn) activeBtn.classList.add('pag-active');
  var prevBtn = document.getElementById('pag-prev');
  var nextBtn = document.getElementById('pag-next');
  if (prevBtn) prevBtn.style.display = page <= 1 ? 'none' : '';
  if (nextBtn) nextBtn.style.display = page >= numPages ? 'none' : '';
  ajaxForSearch(ITEMS_PAGE, ITEMS_PAGE * (page - 1));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderPagination(num_pages) {
  var container = document.getElementById('shop-pagination');
  if (!container) return;
  container.innerHTML = '';
  if (num_pages <= 1) return;
  currentPage = 1;

  var prevBtn = document.createElement('button');
  prevBtn.id = 'pag-prev';
  prevBtn.className = 'pag-btn pag-nav';
  prevBtn.textContent = '‹';
  prevBtn.style.display = 'none';
  prevBtn.addEventListener('click', function() {
    if (currentPage > 1) goToPage(currentPage - 1, num_pages);
  });
  container.appendChild(prevBtn);

  for (var i = 1; i <= num_pages; i++) {
    (function(page) {
      var btn = document.createElement('button');
      btn.className = 'pag-btn' + (page === 1 ? ' pag-active' : '');
      btn.setAttribute('data-page', page);
      btn.textContent = page;
      btn.addEventListener('click', function() { goToPage(page, num_pages); });
      container.appendChild(btn);
    })(i);
  }

  var nextBtn = document.createElement('button');
  nextBtn.id = 'pag-next';
  nextBtn.className = 'pag-btn pag-nav';
  nextBtn.textContent = '›';
  nextBtn.addEventListener('click', function() {
    if (currentPage < num_pages) goToPage(currentPage + 1, num_pages);
  });
  container.appendChild(nextBtn);
}

/* ── Tickets relacionados — estado ─────────────────────────── */
var _relTotal  = 0;
var _relLoaded = 0;
var _relId     = 0;
var _relTipo   = '';

function loadTicketsRelated(loaded) {
  ajaxPromise(
    'module/1_shop/ctrl/ctrl_shop.php?op=tickets_related',
    'POST', 'JSON',
    { ticket_tipo: _relTipo, id: _relId, loaded: loaded, items: 3 }
  ).then(function(data) {
    var section = document.getElementById('related-tickets-section');
    if (!section) return;
    var list    = section.querySelector('.related-list');
    var btnWrap = section.querySelector('.related-more-wrap');
    if (!list || !btnWrap) return;

    if (!Array.isArray(data) || !data.length) return;

    data.forEach(function(t) {
      var card = document.createElement('div');
      card.className = 'ticket-card related-card' + (t.precio >= 150 ? ' destacado' : '');
      card.innerHTML =
        buildCardHeader(t) +
        '<div class="tc-top">' +
          '<span class="tc-tipo badge-pres">' + (t.tipo === 'evento' ? (EVT_ICONS[t.subtipo] || '🏀') + ' ' + t.subtipo : '⚡ Partido') + '</span>' +
          (t.precio >= 150 ? '<span class="tc-dest">Destacado</span>' : '') +
        '</div>' +
        '<div class="tc-title">' + escHtml(t.nombre) + '</div>' +
        '<div class="tc-meta">' + buildCardMeta(t) + '</div>' +
        '<div class="tc-footer">' +
          '<span class="tc-price">' + t.precio + ' €</span>' +
          '<span class="tc-disp">Disponible</span>' +
          '<button class="tc-btn" data-id="' + t.id + '" data-tipo="' + t.tipo + '">Ver detalle</button>' +
        '</div>';
      card.querySelector('.tc-btn').addEventListener('click', function() {
        showDetail(parseInt(this.dataset.id), this.dataset.tipo);
      });
      list.appendChild(card);
    });

    _relLoaded = loaded + data.length;
    btnWrap.innerHTML = '';
    if (_relLoaded < _relTotal) {
      var btn = document.createElement('button');
      btn.className = 'related-more-btn tc-btn';
      btn.textContent = 'Ver más entradas relacionadas';
      btn.addEventListener('click', function() { loadTicketsRelated(_relLoaded); });
      btnWrap.appendChild(btn);
    }
  }).catch(function() { console.error('error tickets_related'); });
}

function more_tickets_related(id, tipo) {
  _relId     = id;
  _relTipo   = tipo;
  _relLoaded = 0;
  _relTotal  = 0;

  ajaxPromise(
    'module/1_shop/ctrl/ctrl_shop.php?op=count_related',
    'POST', 'JSON',
    { ticket_tipo: tipo, id: id }
  ).then(function(data) {
    _relTotal = data.total || 0;
    var section = document.getElementById('related-tickets-section');
    if (!section) return;
    section.style.display = _relTotal > 0 ? '' : 'none';
    section.querySelector('.related-list').innerHTML    = '';
    section.querySelector('.related-more-wrap').innerHTML = '';
    if (_relTotal > 0) loadTicketsRelated(0);
  }).catch(function() { console.error('error count_related'); });
}



/* ── Utilidad: escapar HTML ────────────────────────────────── */
function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;');
}
$(document).ready(function() {
    filter_button('load');
    readURLParams();
    bindFilterEvents();
    loadFilters();
    ajaxForSearch();
    pagination();
});