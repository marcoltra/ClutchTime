
var detailMap    = null;
var mainMap      = null;
var mainMapMarkers = [];
var cityGeoCache = {};

var currentFilters = {
    tipo:        'Todos',
    ciudades:    [],
    categorias:  [],
    equipos:     [],
    estados:     [],
    precio_min:  0,
    precio_max:  350,
    fecha_desde: '',
    fecha_hasta: '',
    solo_disp:   false,
    solo_dest:   false
};

var EVENT_STYLES = {
    'Finals':         { icon: '🏆', color: '#FFB800' },
    'Playoffs':       { icon: '🔥', color: '#FF5C00' },
    'All-Star Game':  { icon: '⭐', color: '#8B5CF6' },
    'Draft':          { icon: '📋', color: '#3B82F6' },
    'Summer League':  { icon: '☀️', color: '#10B981' },
    'Regular Season': { icon: '🏀', color: '#6B7280' },
    'Otro':           { icon: '📌', color: '#9CA3AF' }
};

function loadItems() {
    ajaxPromise(
        'module/1_shop/ctrl/ctrl_shop.php?op=all_items',
        'POST',
        'json',
        {
            offset:      0,
            limit:       50,
            filtro:      currentFilters.tipo,
            ciudades:    currentFilters.ciudades,
            categorias:  currentFilters.categorias,
            equipos:     currentFilters.equipos,
            estados:     currentFilters.estados,
            precio_min:  currentFilters.precio_min,
            precio_max:  currentFilters.precio_max,
            fecha_desde: currentFilters.fecha_desde,
            fecha_hasta: currentFilters.fecha_hasta,
            solo_disp:   currentFilters.solo_disp  ? 1 : 0,
            solo_dest:   currentFilters.solo_dest  ? 1 : 0
        }
    )
    .then(renderItems)
    .catch(function () {
        $('#shop-tickets-grid').html('<p class="shop-msg">Error al cargar las entradas. Inténtalo de nuevo.</p>');
    });
}

function buildLogoBox(logo, abr, color, size) {
    var sz = size || 64;
    return '<div class="tc-vs-logo-box" style="width:' + sz + 'px;height:' + sz + 'px;border-color:' + color + ';background:' + color + '18">' +
        '<img src="' + (logo || '') + '" alt="' + abr + '" ' +
             'onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'">' +
        '<span class="tc-logo-fb" style="color:' + color + ';font-family:\'Barlow Condensed\',sans-serif;font-weight:900;font-size:' + Math.round(sz * 0.27) + 'px;display:none">' + abr + '</span>' +
    '</div>';
}

function buildSlideVS(item) {
    var cl = item.color_local    || '#FF5C00';
    var cv = item.color_visitante || '#3B82F6';
    var abrl = item.abr_local    || (item.equipo_local    || '').substring(0, 3).toUpperCase();
    var abrv = item.abr_visitante || (item.equipo_visitante || '').substring(0, 3).toUpperCase();

    return '<div class="tc-slide">' +
        '<div class="tc-vs-cover" style="background:linear-gradient(135deg,' + cl + '44 0%,#0d0d0d 42%,#0d0d0d 58%,' + cv + '44 100%)">' +
            '<div class="tc-vs-team-block">' +
                buildLogoBox(item.logo_local, abrl, cl, 64) +
                '<span class="tc-vs-team-name" style="color:' + cl + '">' + abrl + '</span>' +
            '</div>' +
            '<span class="tc-vs-badge">VS</span>' +
            '<div class="tc-vs-team-block">' +
                buildLogoBox(item.logo_visitante, abrv, cv, 64) +
                '<span class="tc-vs-team-name" style="color:' + cv + '">' + abrv + '</span>' +
            '</div>' +
        '</div>' +
    '</div>';
}

function buildSlideTeam(nombre, abr, logo, color, role) {
    return '<div class="tc-slide">' +
        '<div class="tc-team-cover" style="background:linear-gradient(160deg,' + color + '22 0%,#141414 100%)">' +
            '<div class="tc-team-big-badge" style="border-color:' + color + ';background:' + color + '18">' +
                '<img src="' + (logo || '') + '" alt="' + abr + '" ' +
                     'onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'">' +
                '<span class="tc-logo-fb" style="color:' + color + ';font-family:\'Barlow Condensed\',sans-serif;font-weight:900;font-size:1.3rem;display:none">' + abr + '</span>' +
            '</div>' +
            '<span class="tc-team-full-name">' + nombre + '</span>' +
            '<span class="tc-team-role-tag">' + (role || 'Equipo') + '</span>' +
        '</div>' +
    '</div>';
}

function buildSlidePlayer(nombre, apellido, numero, posicion, imagen, color) {
    var initials = (nombre ? nombre.charAt(0) : '') + (apellido ? apellido.charAt(0) : '');
    return '<div class="tc-slide">' +
        '<div class="tc-player-cover" style="background:linear-gradient(135deg,' + color + '1a 0%,#141414 100%)">' +
            '<div class="tc-player-avatar-lg" style="border-color:' + color + ';background:' + color + '15">' +
                '<img src="' + (imagen || '') + '" alt="' + nombre + '" ' +
                     'onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'">' +
                '<span class="tc-logo-fb" style="color:' + color + ';font-family:\'Barlow Condensed\',sans-serif;font-weight:900;font-size:1.4rem;display:none">' + initials + '</span>' +
            '</div>' +
            '<div class="tc-player-info">' +
                '<span class="tc-player-num-lg" style="color:' + color + '">#' + numero + '</span>' +
                '<span class="tc-player-fullname">' + nombre + ' ' + apellido + '</span>' +
                '<span class="tc-player-posicion">' + posicion + '</span>' +
            '</div>' +
        '</div>' +
    '</div>';
}

function buildSlideEventType(tipoEvento, titulo) {
    var style = EVENT_STYLES[tipoEvento] || EVENT_STYLES['Otro'];
    return '<div class="tc-slide">' +
        '<div class="tc-event-cover" style="background:linear-gradient(160deg,' + style.color + '25 0%,#141414 100%)">' +
            '<span class="tc-event-icon">' + style.icon + '</span>' +
            '<span class="tc-event-type-name" style="color:' + style.color + '">' + tipoEvento + '</span>' +
            '<span class="tc-event-sub">' + (titulo || '') + '</span>' +
        '</div>' +
    '</div>';
}

function buildSlideEventImg(imgUrl, label) {
    return '<div class="tc-slide">' +
        '<div class="tc-img-slide-wrap">' +
            '<img src="' + imgUrl + '" class="tc-img-slide" alt="' + (label || '') + '" ' +
                 'onerror="this.closest(\'.tc-img-slide-wrap\').style.display=\'none\'">' +
            '<div class="tc-img-slide-overlay">' +
                '<span class="tc-img-slide-label">' + (label || '') + '</span>' +
            '</div>' +
        '</div>' +
    '</div>';
}

function buildCarousel(item) {
    var cid = 'car-' + item.id_item.replace(/-/g, '');
    var slides = [];

    if (item.id_item.indexOf('p-') === 0) {
        /* Partidos */
        slides.push(buildSlideVS(item));
        slides.push(buildSlideTeam(
            item.equipo_local, item.abr_local, item.logo_local, item.color_local || '#FF5C00', 'Local'
        ));
        slides.push(buildSlideTeam(
            item.equipo_visitante, item.abr_visitante, item.logo_visitante, item.color_visitante || '#3B82F6', 'Visitante'
        ));
        /* Jugadores: fotos_local y fotos_visitante son strings 'url|url|url' */
        var playerSlides = buildPlayerSlides(item);
        for (var i = 0; i < playerSlides.length; i++) slides.push(playerSlides[i]);

    } else {
        /* Eventos */
        if (item.imagen_url) {
            slides.push(buildSlideEventImg(item.imagen_url, item.tipo_evento || item.titulo));
        }
        slides.push(buildSlideEventType(item.tipo_evento || 'Otro', item.titulo));
    }

    if (slides.length === 0) return '';

    var navHtml = '';
    if (slides.length > 1) {
        var dotsHtml = slides.map(function (_, d) {
            return '<span class="tc-dot' + (d ? '' : ' tc-dot-active') + '" data-idx="' + d + '"></span>';
        }).join('');
        navHtml =
            '<button class="tc-nav-btn tc-btn-prev" data-car="' + cid + '">&#8249;</button>' +
            '<button class="tc-nav-btn tc-btn-next" data-car="' + cid + '">&#8250;</button>' +
            '<div class="tc-dots">' + dotsHtml + '</div>';
    }

    return '<div class="tc-carousel" id="' + cid + '" data-slide="0" data-count="' + slides.length + '">' +
        '<div class="tc-track">' + slides.join('') + '</div>' +
        navHtml +
    '</div>';
}

function buildPlayerSlides(item) {
    function parse(str, color) {
        if (!str) return [];
        return str.split('|').filter(Boolean).map(function (url, i) {
            return buildSlidePlayer('Jugador', '#' + (i + 1), i + 1, '', url, color);
        });
    }
    return parse(item.fotos_local,     item.color_local     || '#FF5C00')
        .concat(parse(item.fotos_visitante, item.color_visitante || '#3B82F6'))
        .slice(0, 6);
}

function goToSlide($car, idx) {
    var count = parseInt($car.data('count')) || 1;
    idx = ((idx % count) + count) % count;
    $car.data('slide', idx);
    $car.find('.tc-track').css('transform', 'translateX(-' + (idx * 100) + '%)');
    $car.find('.tc-dot').removeClass('tc-dot-active');
    $car.find('.tc-dot[data-idx="' + idx + '"]').addClass('tc-dot-active');
}

function renderItems(data) {
    var $grid = $('#shop-tickets-grid');
    $grid.empty();
    destroyDetailMap();
    $('#shop-ticket-detail').hide().empty();
    $('.shop-main-map-wrap').show();
    $grid.show();

    if (data === 'error' || data === 'empty' || !data || data.length === 0) {
        $grid.html('<p class="shop-msg">No hay entradas disponibles para este filtro.</p>');
        updateMainMapMarkers([]);
        return;
    }

    $.each(data, function (_i, t) {
        var tipoBadge = t.tipo_entrada === 'Streaming' ? 'badge-stream' : 'badge-pres';
        var tipoIcon  = t.tipo_entrada === 'Streaming' ? '📺' : '🏟️';
        var fechaStr  = t.fecha ? formatFecha(t.fecha) : '';
        var horaStr   = t.hora  ? ' · ' + t.hora.substring(0, 5) + 'h' : '';
        var lugarStr  = buildLugar(t.estadio, t.ciudad);
        var dispStr   = buildDisp(t.disponibles);

        var tagHtml = '';
        if (t.tipo_evento) {
            tagHtml = '<span class="tc-tag">' + t.tipo_evento + '</span>';
        } else if (t.estado) {
            var cls = t.estado === 'Finalizado' ? 'tc-tag-fin' : 'tc-tag-prog';
            tagHtml = '<span class="tc-tag ' + cls + '">' + t.estado + '</span>';
        }

        var carouselHtml = buildCarousel(t);

        var card =
            '<div class="ticket-card' + (t.destacado ? ' destacado' : '') + '">' +
                carouselHtml +
                '<div class="tc-top">' +
                    '<span class="tc-tipo ' + tipoBadge + '">' + tipoIcon + ' ' + t.tipo_entrada + '</span>' +
                    (t.destacado ? '<span class="tc-dest">★ Destacado</span>' : '') +
                    tagHtml +
                '</div>' +
                '<div class="tc-title">' + t.titulo + '</div>' +
                '<div class="tc-meta">' +
                    (fechaStr ? '<span>📅 ' + fechaStr + horaStr + '</span>' : '') +
                    (lugarStr ? '<span>📍 ' + lugarStr + '</span>' : '') +
                '</div>' +
                '<div class="tc-footer">' +
                    '<span class="tc-price">' + parseFloat(t.precio).toFixed(2) + ' €</span>' +
                    '<span class="tc-disp">' + dispStr + '</span>' +
                    '<button class="tc-btn btn-detail" data-id="' + t.id_item + '">Ver entrada</button>' +
                '</div>' +
            '</div>';

        $grid.append(card);
    });

    updateMainMapMarkers(data);
}

function loadDetail(id) {
    if (id.indexOf('p-') === 0) {
        var partidoId = id.substring(2);
        ajaxPromise(
            'module/1_shop/ctrl/ctrl_shop.php?op=partido_detalle&id=' + encodeURIComponent(partidoId),
            'GET', 'json'
        )
        .then(function (data) {
            if (data === 'error' || !data) return;
            renderDetailPartido(data);
        })
        .catch(function () {});
    } else {
        ajaxPromise(
            'module/1_shop/ctrl/ctrl_shop.php?op=details_item&id=' + encodeURIComponent(id),
            'GET', 'json'
        )
        .then(function (data) {
            if (data === 'error' || !data) return;
            renderDetail(data);
        })
        .catch(function () {});
    }
}

function renderDetail(t) {
    var tipoBadge = t.tipo_entrada === 'Streaming' ? 'badge-stream' : 'badge-pres';
    var tipoIcon  = t.tipo_entrada === 'Streaming' ? '📺' : '🏟️';
    var fechaStr  = t.fecha ? formatFecha(t.fecha) : '';
    var horaStr   = t.hora  ? ' a las ' + t.hora.substring(0, 5) + 'h' : '';
    var lugarStr  = buildLugar(t.estadio, t.ciudad);
    var descStr   = t.descripcion ||
        (t.tipo_entrada === 'Streaming'
            ? 'Disfruta de la retransmisión en directo o como replay desde cualquier dispositivo.'
            : 'Vive la experiencia en el estadio junto a miles de aficionados.');

    var showMap = t.tipo_entrada === 'Presencial' && (t.ciudad || t.estadio);

    var html =
        '<button class="tc-btn-back" id="btn-back-shop">← Volver al catálogo</button>' +
        '<div class="detail-card">' +
            '<span class="tc-tipo ' + tipoBadge + ' detail-tipo-badge">' + tipoIcon + ' ' + t.tipo_entrada + '</span>' +
            '<h2 class="detail-title">' + t.titulo + '</h2>' +
            (fechaStr ? '<p class="detail-info">📅 ' + fechaStr + horaStr + '</p>' : '') +
            (lugarStr ? '<p class="detail-info">📍 ' + lugarStr + '</p>' : '') +
            (t.tipo_evento ? '<p class="detail-info">🏆 ' + t.tipo_evento + '</p>' : '') +
            '<p class="detail-desc">' + descStr + '</p>' +
            '<p class="detail-disp">' + buildDispDetail(t.disponibles) + '</p>' +
            (showMap ? '<div class="detail-map-wrap"><p class="detail-map-label">🗺 Ubicación del estadio</p><div id="detail-map" class="detail-map"></div></div>' : '') +
            '<div class="detail-buy">' +
                '<span class="detail-price">' + parseFloat(t.precio).toFixed(2) + ' €</span>' +
                '<button class="tc-btn-comprar">🛒 Añadir al carrito</button>' +
            '</div>' +
        '</div>';

    showDetail(html, showMap ? t.ciudad : null, showMap ? t.estadio : null);
}

function renderDetailPartido(d) {
    var fechaStr     = d.fecha ? formatFecha(d.fecha) : '';
    var horaStr      = d.hora  ? ' · ' + d.hora.substring(0, 5) + 'h' : '';
    var capacidadStr = d.capacidad_estadio ? parseInt(d.capacidad_estadio).toLocaleString('es-ES') : 'N/D';
    var hasScore     = d.puntos_local !== null && d.puntos_local !== undefined;

    var scoreHtml = hasScore
        ? '<div class="pd-score">' + d.puntos_local + '<span class="pd-score-sep">–</span>' + d.puntos_visitante + '</div>'
        : '<div class="pd-vs">VS</div>';

    var estadoClass = { 'Finalizado': 'pd-estado-fin', 'En Juego': 'pd-estado-live', 'Programado': 'pd-estado-prog', 'Suspendido': 'pd-estado-sus' };
    var estadoBadge = d.estado
        ? '<div class="pd-estado ' + (estadoClass[d.estado] || '') + '">' + d.estado + '</div>'
        : '';

    var hero =
        '<div class="pd-hero" style="background:linear-gradient(135deg,' + d.color_local + '33 0%,#0d0d0d 42%,#0d0d0d 58%,' + d.color_visitante + '33 100%)">' +
            buildHeroTeam(d.nombre_local,    d.abr_local,    d.logo_local,    d.color_local,    d.conf_local) +
            '<div class="pd-hero-center">' + scoreHtml + estadoBadge + '</div>' +
            buildHeroTeam(d.nombre_visitante, d.abr_visitante, d.logo_visitante, d.color_visitante, d.conf_visitante) +
        '</div>';

    var infoBar =
        '<div class="pd-info-bar">' +
            (fechaStr    ? '<span>📅 ' + fechaStr + horaStr + '</span>' : '') +
            (d.estadio   ? '<span>🏟️ ' + d.estadio + ', ' + d.ciudad + '</span>' : '') +
            (d.temporada ? '<span>🗓 Temporada ' + d.temporada + '</span>' : '') +
        '</div>';

    var mapSection =
        '<div class="pd-map-section">' +
            '<div class="pd-map-label">🗺 Ubicación del estadio</div>' +
            '<div id="detail-map" class="detail-map"></div>' +
        '</div>';

    var stadiumSection =
        '<div class="pd-stadium-section">' +
            '<div class="pd-stadium-img-wrap">' +
                '<img src="' + (d.imagen_estadio || '') + '" alt="' + d.estadio + '" class="pd-stadium-img" ' +
                    'onerror="this.parentElement.classList.add(\'pd-no-img\')">' +
                '<div class="pd-stadium-placeholder">🏟️<br><span>' + d.estadio + '</span></div>' +
                '<div class="pd-stadium-overlay">' +
                    '<div class="pd-stadium-name">' + d.estadio + '</div>' +
                    '<div class="pd-stadium-cap">Capacidad: ' + capacidadStr + ' asientos</div>' +
                '</div>' +
            '</div>' +
            '<div class="pd-arena-wrap">' +
                '<div class="pd-arena-title">Mapa del estadio</div>' +
                buildArenaSVG(d.color_local, d.color_visitante, d.abr_local, d.abr_visitante) +
                '<div class="pd-arena-legend">' +
                    '<span style="color:' + d.color_local + '">■ ' + d.abr_local + ' Local</span>' +
                    '<span style="color:' + d.color_visitante + '">■ ' + d.abr_visitante + ' Visitante</span>' +
                '</div>' +
                '<div class="pd-arena-disp">🎟 ' + buildDispDetail(d.disponibles) + '</div>' +
            '</div>' +
        '</div>';

    var playersSection =
        '<div class="pd-players-section">' +
            buildTeamPlayers(d.nombre_local,    d.color_local,    d.jugadores_local) +
            buildTeamPlayers(d.nombre_visitante, d.color_visitante, d.jugadores_visitante) +
        '</div>';

    var buySection =
        '<div class="pd-buy">' +
            '<span class="tc-tipo badge-stream pd-buy-badge">📺 Streaming</span>' +
            '<span class="pd-price">' + parseFloat(d.precio).toFixed(2) + ' €</span>' +
            '<button class="tc-btn-comprar">🛒 Añadir al carrito</button>' +
        '</div>';

    var html =
        '<button class="tc-btn-back" id="btn-back-shop">← Volver al catálogo</button>' +
        hero + infoBar + mapSection + stadiumSection + playersSection + buySection;

    showDetail(html, d.ciudad, d.estadio);
}

function showDetail(html, ciudad, estadio) {
    var $detail = $('#shop-ticket-detail');
    $detail.html(html).show();
    $('#shop-tickets-grid').hide();
    $('.shop-main-map-wrap').hide();
    $(document).off('click.shopback').on('click.shopback', '#btn-back-shop', function () {
        destroyDetailMap();
        $detail.hide().empty();
        $('#shop-tickets-grid').show();
        $('.shop-main-map-wrap').show();
        if (mainMap) setTimeout(function () { mainMap.invalidateSize(); }, 200);
    });
    if (ciudad || estadio) leafletDetail(ciudad, estadio);
}

function buildHeroTeam(nombre, abr, logo, color, conf) {
    return '<div class="pd-hero-team">' +
        '<div class="pd-logo-wrap" style="border-color:' + color + ';box-shadow:0 0 22px ' + color + '55">' +
            '<img src="' + (logo || '') + '" alt="' + abr + '" class="pd-logo-img" ' +
                'onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'">' +
            '<span class="pd-logo-fb" style="background:' + color + '">' + abr + '</span>' +
        '</div>' +
        '<div class="pd-team-name">' + nombre + '</div>' +
        '<div class="pd-team-conf" style="color:' + color + '">' + conf + '</div>' +
    '</div>';
}

function buildArenaSVG(colorLocal, colorVis, abrLocal, abrVis) {
    var cl = colorLocal, cv = colorVis;
    return '<svg viewBox="0 0 360 240" xmlns="http://www.w3.org/2000/svg" class="pd-arena-svg">' +
        '<defs><clipPath id="pd-arena-clip"><ellipse cx="180" cy="120" rx="175" ry="112"/></clipPath></defs>' +
        '<ellipse cx="180" cy="120" rx="175" ry="112" fill="#141414" stroke="#2d2d2d" stroke-width="2"/>' +
        '<rect x="5" y="5" width="58" height="230" fill="' + cl + '" opacity="0.7" clip-path="url(#pd-arena-clip)"/>' +
        '<rect x="63" y="5" width="234" height="44" fill="' + cl + '" opacity="0.4" clip-path="url(#pd-arena-clip)"/>' +
        '<rect x="297" y="5" width="58" height="230" fill="' + cv + '" opacity="0.7" clip-path="url(#pd-arena-clip)"/>' +
        '<rect x="63" y="191" width="234" height="44" fill="' + cv + '" opacity="0.4" clip-path="url(#pd-arena-clip)"/>' +
        '<rect x="62" y="48" width="236" height="144" rx="5" fill="#C8A96E"/>' +
        '<rect x="62" y="48" width="236" height="144" rx="5" fill="none" stroke="#8B6914" stroke-width="1.5"/>' +
        '<line x1="180" y1="48" x2="180" y2="192" stroke="#8B6914" stroke-width="1.5"/>' +
        '<circle cx="180" cy="120" r="22" fill="none" stroke="#8B6914" stroke-width="1.5"/>' +
        '<circle cx="180" cy="120" r="3" fill="#8B6914"/>' +
        '<path d="M 62 65 A 55 55 0 0 1 62 175" fill="none" stroke="#8B6914" stroke-width="1.5"/>' +
        '<path d="M 298 65 A 55 55 0 0 0 298 175" fill="none" stroke="#8B6914" stroke-width="1.5"/>' +
        '<rect x="62" y="88" width="48" height="64" fill="none" stroke="#8B6914" stroke-width="1"/>' +
        '<rect x="250" y="88" width="48" height="64" fill="none" stroke="#8B6914" stroke-width="1"/>' +
        '<circle cx="110" cy="120" r="22" fill="none" stroke="#8B6914" stroke-width="1" stroke-dasharray="4,4"/>' +
        '<circle cx="250" cy="120" r="22" fill="none" stroke="#8B6914" stroke-width="1" stroke-dasharray="4,4"/>' +
        '<circle cx="88" cy="120" r="4" fill="none" stroke="#8B6914" stroke-width="1.5"/>' +
        '<circle cx="272" cy="120" r="4" fill="none" stroke="#8B6914" stroke-width="1.5"/>' +
        '<path d="M 88 108 A 12 12 0 0 1 88 132" fill="none" stroke="#8B6914" stroke-width="1"/>' +
        '<path d="M 272 108 A 12 12 0 0 0 272 132" fill="none" stroke="#8B6914" stroke-width="1"/>' +
        '<text x="31" y="125" text-anchor="middle" fill="white" font-size="10" font-weight="bold" font-family="Barlow Condensed,sans-serif">' + abrLocal + '</text>' +
        '<text x="329" y="125" text-anchor="middle" fill="white" font-size="10" font-weight="bold" font-family="Barlow Condensed,sans-serif">' + abrVis + '</text>' +
    '</svg>';
}

function buildTeamPlayers(nombre, color, players) {
    var cards = (!players || !players.length)
        ? '<p class="pd-no-players">Sin jugadores registrados</p>'
        : players.map(function (j) {
            var initials = (j.nombre ? j.nombre.charAt(0) : '') + (j.apellido ? j.apellido.charAt(0) : '');
            return '<div class="pd-player">' +
                '<div class="pd-player-avatar" style="border-color:' + color + '">' +
                    '<img src="' + (j.imagen_url || '') + '" alt="" class="pd-player-img" ' +
                        'onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'">' +
                    '<span class="pd-player-initials" style="background:' + color + '22;color:' + color + '">' + initials + '</span>' +
                '</div>' +
                '<div class="pd-player-data">' +
                    '<span class="pd-player-num" style="color:' + color + '">#' + j.numero_camiseta + '</span>' +
                    '<span class="pd-player-name">' + j.nombre + ' ' + j.apellido + '</span>' +
                    '<span class="pd-player-pos">' + j.posicion + '</span>' +
                '</div>' +
            '</div>';
        }).join('');
    return '<div class="pd-team-col">' +
        '<div class="pd-team-header" style="border-left-color:' + color + '">' + nombre + '</div>' +
        '<div class="pd-players-list">' + cards + '</div>' +
    '</div>';
}

function buildCheckboxGroup(id, items) {
    var html = '<div class="sf-check-list" id="' + id + '">';
    $.each(items, function (_, val) {
        html +=
            '<label class="sf-check-label">' +
                '<input type="checkbox" class="sf-check" value="' + val + '">' +
                '<span class="sf-check-box"></span>' +
                val +
            '</label>';
    });
    return html + '</div>';
}

function print_filters() {
    ajaxPromise('module/1_shop/ctrl/ctrl_shop.php?op=filter_options', 'GET', 'json')
    .then(function (opts) {
        var precioMax = opts.precio_max || 350;
        currentFilters.precio_max = precioMax;

        var html =
            '<div class="sf-row">' +

                /* Ciudad */
                '<div class="sf-group">' +
                    '<span class="sf-group-label">📍 Ciudad</span>' +
                    buildCheckboxGroup('sf-ciudades', opts.ciudades || []) +
                '</div>' +

                /* Categoría / tipo evento */
                '<div class="sf-group">' +
                    '<span class="sf-group-label">🏆 Categoría</span>' +
                    buildCheckboxGroup('sf-categorias', opts.tipos || []) +
                '</div>' +

                /* Equipo */
                '<div class="sf-group">' +
                    '<span class="sf-group-label">🏀 Equipo</span>' +
                    buildCheckboxGroup('sf-equipos', opts.equipos || []) +
                '</div>' +

                /* Estado partido */
                '<div class="sf-group">' +
                    '<span class="sf-group-label">📋 Estado</span>' +
                    buildCheckboxGroup('sf-estados', ['Programado', 'En Juego', 'Finalizado', 'Suspendido']) +
                '</div>' +

                /* Fecha + toggles */
                '<div class="sf-group">' +
                    '<span class="sf-group-label">📅 Fecha</span>' +
                    '<div class="sf-date-row">' +
                        '<input type="date" id="sf-fecha-desde" class="sf-date-input" title="Desde">' +
                        '<span style="color:#555;flex-shrink:0">–</span>' +
                        '<input type="date" id="sf-fecha-hasta" class="sf-date-input" title="Hasta">' +
                    '</div>' +
                    '<div class="sf-toggle-group">' +
                        '<label class="sf-toggle-label">' +
                            '<input type="checkbox" id="sf-solo-disp">' +
                            '<span class="sf-toggle-switch"></span>' +
                            'Solo disponibles' +
                        '</label>' +
                        '<label class="sf-toggle-label">' +
                            '<input type="checkbox" id="sf-solo-dest">' +
                            '<span class="sf-toggle-switch"></span>' +
                            'Solo destacados ★' +
                        '</label>' +
                    '</div>' +
                '</div>' +

                /* Precio */
                '<div class="sf-group sf-group-price">' +
                    '<span class="sf-group-label">💰 Precio</span>' +
                    '<div class="sf-price-vals">' +
                        '<span id="sf-pmin-val">0 €</span>' +
                        '<span id="sf-pmax-val">' + precioMax + ' €</span>' +
                    '</div>' +
                    '<div class="sf-price-slider">' +
                        '<div class="sf-track"></div>' +
                        '<div class="sf-fill" id="sf-fill"></div>' +
                        '<input type="range" class="sf-range" id="sf-pmin" min="0" max="' + precioMax + '" value="0" step="5">' +
                        '<input type="range" class="sf-range" id="sf-pmax" min="0" max="' + precioMax + '" value="' + precioMax + '" step="5">' +
                    '</div>' +
                    '<div class="sf-btns">' +
                        '<button class="sf-apply" id="sf-apply-btn">Aplicar filtros</button>' +
                        '<button class="sf-clear" id="sf-clear-btn">✕ Limpiar</button>' +
                    '</div>' +
                '</div>' +

            '</div>';

        $('<div class="div-filters"></div>').appendTo('.filters').html(html);
        updatePriceSlider(precioMax);
    })
    .catch(function () {
        console.warn('[Tienda] No se pudieron cargar las opciones de filtro');
    });
}

function updatePriceSlider(maxVal) {
    var min   = parseInt($('#sf-pmin').val());
    var max   = parseInt($('#sf-pmax').val());
    var range = maxVal || parseInt($('#sf-pmax').attr('max')) || 350;
    if (min > max) { min = max; $('#sf-pmin').val(min); }
    var leftPct  = (min / range) * 100;
    var rightPct = ((range - max) / range) * 100;
    $('#sf-fill').css({ left: leftPct + '%', right: rightPct + '%' });
    $('#sf-pmin-val').text(min + ' €');
    $('#sf-pmax-val').text(max + ' €');
}

function getChecked(groupId) {
    var vals = [];
    $('#' + groupId + ' .sf-check:checked').each(function () {
        vals.push($(this).val());
    });
    return vals;
}

function applyFilters() {
    currentFilters.ciudades    = getChecked('sf-ciudades');
    currentFilters.categorias  = getChecked('sf-categorias');
    currentFilters.equipos     = getChecked('sf-equipos');
    currentFilters.estados     = getChecked('sf-estados');
    currentFilters.precio_min  = parseInt($('#sf-pmin').val()) || 0;
    currentFilters.precio_max  = parseInt($('#sf-pmax').val()) || 350;
    currentFilters.fecha_desde = $('#sf-fecha-desde').val() || '';
    currentFilters.fecha_hasta = $('#sf-fecha-hasta').val() || '';
    currentFilters.solo_disp   = $('#sf-solo-disp').is(':checked');
    currentFilters.solo_dest   = $('#sf-solo-dest').is(':checked');
    loadItems();
}

function filter_button() {
    /* Slider de precio en tiempo real */
    $(document).on('input', '#sf-pmin, #sf-pmax', function () {
        updatePriceSlider(parseInt($('#sf-pmax').attr('max')));
    });

    /* Aplicar */
    $(document).on('click', '#sf-apply-btn', applyFilters);

    /* Limpiar */
    $(document).on('click', '#sf-clear-btn', function () {
        var maxVal = parseInt($('#sf-pmax').attr('max')) || 350;
        currentFilters = {
            tipo: 'Todos', ciudades: [], categorias: [], equipos: [], estados: [],
            precio_min: 0, precio_max: maxVal,
            fecha_desde: '', fecha_hasta: '',
            solo_disp: false, solo_dest: false
        };
        $('.sf-check').prop('checked', false);
        $('#sf-pmin').val(0);
        $('#sf-pmax').val(maxVal);
        $('#sf-fecha-desde, #sf-fecha-hasta').val('');
        $('#sf-solo-disp, #sf-solo-dest').prop('checked', false);
        updatePriceSlider(maxVal);
        loadItems();
    });

    /* Navegación carousel – prev/next */
    $(document).on('click', '.tc-btn-prev, .tc-btn-next', function (e) {
        e.stopPropagation();
        var $car = $(this).closest('.tc-carousel');
        var current = parseInt($car.data('slide')) || 0;
        var dir = $(this).hasClass('tc-btn-next') ? 1 : -1;
        goToSlide($car, current + dir);
    });

    /* Navegación carousel – dots */
    $(document).on('click', '.tc-dot', function (e) {
        e.stopPropagation();
        var $car = $(this).closest('.tc-carousel');
        goToSlide($car, parseInt($(this).data('idx')));
    });
}

function formatFecha(dateStr) {
    var d     = dateStr.split('-');
    var meses = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
    return parseInt(d[2]) + ' ' + meses[parseInt(d[1]) - 1] + ' ' + d[0];
}

function buildLugar(estadio, ciudad) {
    if (estadio && ciudad) return estadio + ', ' + ciudad;
    return ciudad || estadio || '';
}

function buildDisp(n) {
    if (n >= 9999) return 'Ilimitado';
    if (n <= 0)    return '<span class="sold-out">Agotado</span>';
    return n + ' disponibles';
}

function buildDispDetail(n) {
    if (n >= 9999) return 'Disponibilidad ilimitada';
    if (n <= 0)    return 'Entradas agotadas';
    return n + ' entradas disponibles';
}

function initMainMap() {
    if (mainMap) return;
    mainMap = L.map('shop-main-map', { zoomControl: true }).setView([40.4168, -3.7038], 5);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(mainMap);
}

function clearMainMapMarkers() {
    mainMapMarkers.forEach(function (m) { if (mainMap) mainMap.removeLayer(m); });
    mainMapMarkers = [];
}

function updateMainMapMarkers(data) {
    if (!mainMap) return;
    clearMainMapMarkers();
    if (!Array.isArray(data) || data.length === 0) return;

    var byCity = {};
    data.forEach(function (item) {
        var city = item.ciudad;
        if (!city) return;
        if (!byCity[city]) byCity[city] = [];
        byCity[city].push(item);
    });

    var cities = Object.keys(byCity);
    if (cities.length === 0) return;

    var geocodeQueue = [];
    cities.forEach(function (city) {
        if (cityGeoCache[city]) {
            placeMainMarker(city, cityGeoCache[city].lat, cityGeoCache[city].lng, byCity[city]);
        } else {
            geocodeQueue.push({ city: city, items: byCity[city] });
        }
    });

    if (mainMapMarkers.length > 0) fitMainMap();

    geocodeQueue.forEach(function (entry, i) {
        setTimeout(function () {
            fetch(
                'https://nominatim.openstreetmap.org/search?q=' +
                encodeURIComponent(entry.city) + '&format=json&limit=1',
                { headers: { 'Accept-Language': 'es' } }
            )
            .then(function (r) { return r.json(); })
            .then(function (results) {
                if (results && results.length > 0) {
                    var lat = parseFloat(results[0].lat);
                    var lng = parseFloat(results[0].lon);
                    cityGeoCache[entry.city] = { lat: lat, lng: lng };
                    placeMainMarker(entry.city, lat, lng, entry.items);
                    fitMainMap();
                }
            })
            .catch(function () {});
        }, i * 1200);
    });
}

function fitMainMap() {
    if (!mainMap || mainMapMarkers.length === 0) return;
    try {
        mainMap.fitBounds(L.featureGroup(mainMapMarkers).getBounds(), { padding: [40, 40], maxZoom: 12 });
    } catch (e) {}
}

function placeMainMarker(city, lat, lng, items) {
    var count = items.length;
    var icon = L.divIcon({
        html: '<div style="position:relative;width:38px;height:38px">' +
            '<div style="width:38px;height:38px;border-radius:50%;background:#FF5C00;border:2.5px solid #fff;' +
                'display:flex;align-items:center;justify-content:center;font-size:17px;' +
                'box-shadow:0 0 14px rgba(255,92,0,.7)">🏀</div>' +
            '<span style="position:absolute;top:-4px;right:-4px;background:#fff;color:#FF5C00;' +
                'border-radius:50%;min-width:17px;height:17px;font-size:10px;font-weight:900;' +
                'display:flex;align-items:center;justify-content:center;font-family:sans-serif;' +
                'padding:0 2px;border:1px solid #FF5C00">' + count + '</span>' +
        '</div>',
        className: '',
        iconSize:    [38, 38],
        iconAnchor:  [19, 19],
        popupAnchor: [0, -22]
    });

    var popupHtml =
        '<div style="min-width:210px;max-width:290px;font-family:\'DM Sans\',sans-serif">' +
        '<div style="font-family:\'Barlow Condensed\',sans-serif;font-size:1.1rem;font-weight:900;' +
             'color:#FF5C00;margin-bottom:8px;letter-spacing:.04em">📍 ' + city + '</div>';

    items.slice(0, 6).forEach(function (item) {
        var fecha   = item.fecha ? formatFecha(item.fecha) : '';
        var horaStr = item.hora  ? ' · ' + item.hora.substring(0, 5) + 'h' : '';
        var icon2   = item.tipo_entrada === 'Streaming' ? '📺' : '🏟️';
        popupHtml +=
            '<div style="border-top:1px solid rgba(255,255,255,.1);padding:8px 0">' +
                '<div style="font-weight:700;font-size:.84rem;color:#F5F0E8;line-height:1.3">' + item.titulo + '</div>' +
                '<div style="font-size:.72rem;color:#888;margin-top:2px">' +
                    icon2 + ' ' + item.tipo_entrada +
                    (fecha ? ' &nbsp;·&nbsp; 📅 ' + fecha + horaStr : '') +
                '</div>' +
                '<div style="display:flex;align-items:center;gap:8px;margin-top:5px">' +
                    '<span style="font-family:\'Barlow Condensed\',sans-serif;font-weight:900;font-size:1rem;color:#FF5C00">' +
                        parseFloat(item.precio).toFixed(2) + ' €' +
                    '</span>' +
                    '<button onclick="loadDetail(\'' + item.id_item + '\')" ' +
                        'style="background:#FF5C00;color:#fff;border:none;border-radius:6px;padding:4px 11px;' +
                        'font-size:.75rem;font-weight:700;cursor:pointer;font-family:inherit">' +
                        'Ver →' +
                    '</button>' +
                '</div>' +
            '</div>';
    });

    if (items.length > 6) {
        popupHtml += '<div style="font-size:.74rem;color:#888;text-align:center;padding-top:4px">+' +
            (items.length - 6) + ' más en esta ciudad</div>';
    }

    popupHtml += '</div>';

    var marker = L.marker([lat, lng], { icon: icon })
        .bindPopup(popupHtml, { maxWidth: 310 })
        .addTo(mainMap);

    mainMapMarkers.push(marker);
}

function destroyDetailMap() {
    if (detailMap) {
        detailMap.remove();
        detailMap = null;
    }
}

function leafletDetail(ciudad, estadio) {
    var query = (estadio ? estadio + ', ' : '') + (ciudad || '');

    fetch(
        'https://nominatim.openstreetmap.org/search?q=' + encodeURIComponent(query) +
        '&format=json&limit=1',
        { headers: { 'Accept-Language': 'es' } }
    )
    .then(function (r) { return r.json(); })
    .then(function (results) {
        var lat, lng;
        if (results && results.length > 0) {
            lat = parseFloat(results[0].lat);
            lng = parseFloat(results[0].lon);
        } else {
            lat = 40.4168;
            lng = -3.7038;
        }

        detailMap = L.map('detail-map').setView([lat, lng], 14);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(detailMap);

        var orangeIcon = L.divIcon({
            html: '<div style="width:22px;height:22px;border-radius:50% 50% 50% 0;background:#FF5C00;border:2px solid #fff;transform:rotate(-45deg);box-shadow:0 0 10px rgba(255,92,0,.7)"></div>',
            className: '',
            iconSize:    [22, 22],
            iconAnchor:  [11, 22],
            popupAnchor: [0, -24]
        });

        L.marker([lat, lng], { icon: orangeIcon })
            .bindPopup(
                '<strong style="color:#FF5C00">' + (estadio || ciudad) + '</strong>' +
                (ciudad ? '<br><span style="color:#aaa;font-size:.8rem">' + ciudad + '</span>' : '')
            )
            .addTo(detailMap)
            .openPopup();
    })
    .catch(function (err) {
        console.warn('[Leaflet] Geocoding error:', err);
    });
}

$(document).ready(function () {
    initMainMap();
    loadItems();
    print_filters();
    filter_button();
    clicks();
    
    $(document).on('click', '.btn-detail', function () {
        loadDetail($(this).data('id'));
    });
});
