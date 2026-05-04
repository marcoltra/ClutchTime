'use strict';

const EVT_ICONS = {
  'All-Star Game': '⭐', 'Draft': '📋', 'Finals': '🏆',
  'Playoffs': '🔥', 'Summer League': '☀️', 'Regular Season': '🏀', 'Otro': '📅'
};
const NIVEL_ICONS = { 'Conferencia': '🌐', 'División': '📊', 'Grupo': '👥' };
const EVT_GRADS   = ['#1a0900','#001408','#00091a','#1a001a','#0a0a1a'];

function fmtDate(d) {
  if (!d) return '';
  return new Date(d).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
}

function goShop(params) {
  const q = new URLSearchParams(params);
  window.location.href = 'index.php?page=tienda&op=view&' + q.toString();
}

/* ── Eventos ─────────────────────────────────────────────────── */
function loadEventos() {
  ajaxPromise('module/home/controller/ctrl_home.php?op=Carrousel_Eventos', 'GET', 'json')
    .then(function(data) {
      var wrapper = document.getElementById('slides-eventos');
      if (!Array.isArray(data) || !data.length) { wrapper.innerHTML = '<div class="swiper-slide" style="color:#555;padding:20px">Sin datos</div>'; return; }

      data.forEach(function(ev) {
        var icon = EVT_ICONS[ev.tipo] || '🏀';
        var bg   = EVT_GRADS[ev.id_evento % EVT_GRADS.length];
        var slide = document.createElement('div');
        slide.className = 'swiper-slide';
        slide.innerHTML =
          '<div class="slide-evento" style="background:' + bg + '">' +
            '<div class="slide-evento__bg" style="background-image:url(\'' + (ev.imagen_url || '') + '\');background-color:' + bg + '"></div>' +
            '<div class="slide-evento__overlay"></div>' +
            '<div class="slide-evento__icon">' + icon + '</div>' +
            '<span class="slide-evento__badge">' + ev.tipo + '</span>' +
            '<h3 class="slide-evento__title">' + ev.nombre + '</h3>' +
            '<div class="slide-evento__meta">' +
              '<span>📅 ' + fmtDate(ev.fecha_inicio) + '</span>' +
              (ev.nombre_ciudad ? '<span>📍 ' + ev.nombre_ciudad + '</span>' : '') +
              (ev.estadio_principal ? '<span>🏟 ' + ev.estadio_principal + '</span>' : '') +
            '</div>' +
            '<span class="slide-evento__cta">Ver entradas →</span>' +
          '</div>';
        var id = ev.id_evento;
        slide.querySelector('.slide-evento').addEventListener('click', function() {
          goShop({ filter_tipo: 'evento', filter_id: id });
        });
        wrapper.appendChild(slide);
      });

      new Swiper('.swiper-eventos', {
        slidesPerView: 1.1, spaceBetween: 14,
        pagination: { el: '.swiper-eventos .swiper-pagination', clickable: true },
        navigation: { prevEl: '.swiper-eventos .swiper-button-prev', nextEl: '.swiper-eventos .swiper-button-next' },
        breakpoints: { 600: { slidesPerView: 1.7 }, 900: { slidesPerView: 2.3 }, 1100: { slidesPerView: 3 } }
      });
    })
    .catch(function(e) { console.error('loadEventos', e); });
}

/* ── Partidos ────────────────────────────────────────────────── */
function loadPartidos() {
  ajaxPromise('module/home/controller/ctrl_home.php?op=homePagePartidos', 'GET', 'json')
    .then(function(data) {
      var wrapper = document.getElementById('slides-partidos');
      if (!Array.isArray(data) || !data.length) return;

      data.forEach(function(p) {
        var cL = p.color_local      || '#444';
        var cV = p.color_visitante  || '#444';
        var estadoClass = p.estado === 'Finalizado' ? 's-fin' : p.estado === 'En Juego' ? 's-live' : 's-prog';
        var centerHTML  = p.estado === 'Finalizado'
          ? '<div class="slide-partido__score">' + p.puntos_local + ' - ' + p.puntos_visitante + '</div>'
          : '<div class="slide-partido__vs">VS</div>';

        var slide = document.createElement('div');
        slide.className = 'swiper-slide';
        slide.innerHTML =
          '<div class="slide-partido">' +
            '<div class="slide-partido__teams">' +
              '<div class="slide-partido__team">' +
                '<div class="slide-partido__badge" style="background:' + cL + '">' + (p.abrev_local || '') + '</div>' +
                '<div class="slide-partido__team-name">' + (p.nombre_local || '') + '</div>' +
              '</div>' +
              '<div class="slide-partido__center">' + centerHTML + '</div>' +
              '<div class="slide-partido__team">' +
                '<div class="slide-partido__badge" style="background:' + cV + '">' + (p.abrev_visitante || '') + '</div>' +
                '<div class="slide-partido__team-name">' + (p.nombre_visitante || '') + '</div>' +
              '</div>' +
            '</div>' +
            '<div class="slide-partido__meta">' +
              '<span>📅 ' + fmtDate(p.fecha) + '</span>' +
              '<span class="slide-partido__estado ' + estadoClass + '">' + (p.estado || '') + '</span>' +
            '</div>' +
            '<div class="slide-partido__cta">Ver entradas →</div>' +
          '</div>';

        var id = p.id_partido;
        slide.querySelector('.slide-partido').addEventListener('click', function() {
          goShop({ filter_tipo: 'partido', filter_id: id });
        });
        wrapper.appendChild(slide);
      });

      new Swiper('.swiper-partidos', {
        slidesPerView: 1.1, spaceBetween: 14,
        navigation: { prevEl: '.swiper-partidos .swiper-button-prev', nextEl: '.swiper-partidos .swiper-button-next' },
        breakpoints: { 600: { slidesPerView: 1.8 }, 900: { slidesPerView: 2.6 }, 1100: { slidesPerView: 3.4 } }
      });
    })
    .catch(function(e) { console.error('loadPartidos', e); });
}

/* ── Equipos ─────────────────────────────────────────────────── */
function loadEquipos() {
  ajaxPromise('module/home/controller/ctrl_home.php?op=homePageEquipos', 'GET', 'json')
    .then(function(data) {
      var wrapper = document.getElementById('slides-equipos');
      if (!Array.isArray(data) || !data.length) return;

      data.forEach(function(eq) {
        var color = eq.color_principal || '#FF5C00';
        var slide = document.createElement('div');
        slide.className = 'swiper-slide';
        slide.innerHTML =
          '<div class="slide-equipo" style="background:linear-gradient(135deg,' + color + '1a,' + color + '08)">' +
            '<div class="slide-equipo__logo" style="background:' + color + ';border-color:' + color + '">' +
              '<img src="' + (eq.imagen_logo || '') + '" alt="' + eq.abreviacion + '" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'">' +
              '<span class="fb" style="color:#fff">' + eq.abreviacion + '</span>' +
            '</div>' +
            '<div class="slide-equipo__name">' + eq.nombre + '</div>' +
            '<div class="slide-equipo__conf">' + eq.conferencia + ' · ' + (eq.division || '').replace('División ', '') + '</div>' +
          '</div>';

        var nombre = eq.nombre;
        slide.querySelector('.slide-equipo').addEventListener('click', function() {
          goShop({ filter_equipo: nombre });
        });
        wrapper.appendChild(slide);
      });

      new Swiper('.swiper-equipos', {
        slidesPerView: 2.2, spaceBetween: 12,
        navigation: { prevEl: '.swiper-equipos .swiper-button-prev', nextEl: '.swiper-equipos .swiper-button-next' },
        breakpoints: { 500: { slidesPerView: 3.2 }, 800: { slidesPerView: 4.5 }, 1100: { slidesPerView: 5.5 } }
      });
    })
    .catch(function(e) { console.error('loadEquipos', e); });
}

/* ── Jugadores ───────────────────────────────────────────────── */
function loadJugadores() {
  ajaxPromise('module/home/controller/ctrl_home.php?op=homePageJugadores', 'GET', 'json')
    .then(function(data) {
      var wrapper = document.getElementById('slides-jugadores');
      if (!Array.isArray(data) || !data.length) return;

      data.forEach(function(j) {
        var color    = j.color_principal || '#FF5C00';
        var initials = ((j.nombre || ' ')[0] + (j.apellido || ' ')[0]).toUpperCase();
        var slide = document.createElement('div');
        slide.className = 'swiper-slide';
        slide.innerHTML =
          '<div class="slide-jugador" style="border-left:4px solid ' + color + '">' +
            '<div class="slide-jugador__avatar" style="background:' + color + '22;border-color:' + color + '55">' +
              '<img src="' + (j.imagen_url || '') + '" alt="' + initials + '" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'">' +
              '<span class="jfb" style="color:' + color + '">' + initials + '</span>' +
            '</div>' +
            '<div class="slide-jugador__info">' +
              '<div class="slide-jugador__num" style="color:' + color + '">#' + (j.numero_camiseta ?? '') + '</div>' +
              '<div class="slide-jugador__name">' + j.nombre + ' ' + j.apellido + '</div>' +
              '<div class="slide-jugador__pos">' + j.posicion + '</div>' +
              '<div class="slide-jugador__team">' + (j.nombre_equipo || '') + '</div>' +
            '</div>' +
          '</div>';

        var team = j.nombre_equipo;
        slide.querySelector('.slide-jugador').addEventListener('click', function() {
          goShop({ filter_equipo: team });
        });
        wrapper.appendChild(slide);
      });

      new Swiper('.swiper-jugadores', {
        slidesPerView: 1.2, spaceBetween: 12,
        navigation: { prevEl: '.swiper-jugadores .swiper-button-prev', nextEl: '.swiper-jugadores .swiper-button-next' },
        breakpoints: { 500: { slidesPerView: 2 }, 800: { slidesPerView: 3 }, 1100: { slidesPerView: 4 } }
      });
    })
    .catch(function(e) { console.error('loadJugadores', e); });
}

/* ── Categorías ──────────────────────────────────────────────── */
function loadCategorias() {
  ajaxPromise('module/home/controller/ctrl_home.php?op=homePageCategorias', 'GET', 'json')
    .then(function(data) {
      var wrapper = document.getElementById('slides-categorias');
      if (!Array.isArray(data) || !data.length) return;

      data.forEach(function(cat) {
        var icon = NIVEL_ICONS[cat.nivel] || '🏀';
        var slide = document.createElement('div');
        slide.className = 'swiper-slide';
        slide.innerHTML =
          '<div class="slide-categoria">' +
            '<div class="slide-categoria__icon">' + icon + '</div>' +
            '<div class="slide-categoria__name">' + cat.nombre + '</div>' +
            '<div class="slide-categoria__nivel">' + cat.nivel + '</div>' +
          '</div>';

        var nombre = cat.nombre;
        slide.querySelector('.slide-categoria').addEventListener('click', function() {
          goShop({ filter_tipo: 'todos' });
        });
        wrapper.appendChild(slide);
      });

      new Swiper('.swiper-categorias', {
        slidesPerView: 2.2, spaceBetween: 12,
        navigation: { prevEl: '.swiper-categorias .swiper-button-prev', nextEl: '.swiper-categorias .swiper-button-next' },
        breakpoints: { 500: { slidesPerView: 3 }, 800: { slidesPerView: 4.5 }, 1100: { slidesPerView: 6 } }
      });
    })
    .catch(function(e) { console.error('loadCategorias', e); });
}

/* ── Init ────────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', function() {
  loadEventos();
  loadPartidos();
  loadEquipos();
  loadJugadores();
  loadCategorias();
});
