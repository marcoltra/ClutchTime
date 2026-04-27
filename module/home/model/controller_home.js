function carousel_img_eventos() {
    ajaxPromise('module/home/controller/ctrl_home.php?op=Carrousel_Eventos','GET', 'JSON')
    .then(function(data) {
        for (row in data) {
            $('<div></div>').attr('class', "swiper-slide").attr('id', data[row].nombre).appendTo(".swiper-eventos .swiper-wrapper")
            .html(
                "<img class='carousel__img' src='" + data[row].imagen_url + "' alt='' >"
            )
        }
        new Swiper('.swiper-eventos', {
            slidesPerView: 3,
            spaceBetween: 10,
            loop: true,
            pagination: {
                el: '.swiper-pagination',
                clickable: true
            },
            navigation: {
                prevEl: '.swiper-button-prev',
                nextEl: '.swiper-button-next'
            }
        });
    })
    .catch(function() {
        window.location.href = "index.php?module=ctrl_exceptions&op=503&type=503&lugar=Carrusel_Eventos HOME";
    });
}

function loadCiudades() {
    ajaxPromise('module/home/controller/ctrl_home.php?op=homePageCiudades','GET', 'JSON')
    .then(function(data) {
        for (row in data) {
            $('<div></div>').attr('class', "swiper-slide").attr('id', data[row].nombre).appendTo('.swiper-ciudades .swiper-wrapper')
                .html(
                    "<img src='" + data[row].imagen_url + "' alt='foto' />" +
                    "<h5>" + data[row].nombre + "</h5>"
                )
        }
        new Swiper('.swiper-ciudades', {
            slidesPerView: 4,
            spaceBetween: 10,
            loop: true,
            navigation: { prevEl: '.swiper-ciudades .swiper-button-prev', nextEl: '.swiper-ciudades .swiper-button-next' }
        });
    }).catch(function() {
        window.location.href = "index.php?module=ctrl_exceptions&op=503&type=503&lugar=Ciudades HOME";
    });
}

function loadCategorias() {
    ajaxPromise('module/home/controller/ctrl_home.php?op=homePageCategorias','GET', 'JSON')
    .then(function(data) {
        for (row in data) {
            $('<div></div>').attr('class', "swiper-slide").attr('id', data[row].nombre).appendTo('.swiper-categorias .swiper-wrapper')
                .html(
                    "<img src='" + data[row].imagen_url + "' alt='foto' />" +
                    "<h5>" + data[row].nombre + "</h5>"
                )
        }
        new Swiper('.swiper-categorias', {
            slidesPerView: 4,
            spaceBetween: 10,
            loop: true,
            navigation: { prevEl: '.swiper-categorias .swiper-button-prev', nextEl: '.swiper-categorias .swiper-button-next' }
        });
    }).catch(function() {
        window.location.href = "index.php?module=ctrl_exceptions&op=503&type=503&lugar=Categorias HOME";
    });
}

function loadEquipos() {
    ajaxPromise('module/home/controller/ctrl_home.php?op=homePageEquipos','GET', 'JSON')
    .then(function(data) {
        for (row in data) {
            $('<div></div>').attr('class', "swiper-slide").attr('id', data[row].nombre).appendTo('.swiper-equipos .swiper-wrapper')
                .html(
                    "<img src='" + data[row].imagen_logo + "' alt='foto' />" +
                    "<h5>" + data[row].nombre + "</h5>"
                )
        }
        new Swiper('.swiper-equipos', {
            slidesPerView: 4,
            spaceBetween: 10,
            loop: true,
            navigation: { prevEl: '.swiper-equipos .swiper-button-prev', nextEl: '.swiper-equipos .swiper-button-next' }
        });
    }).catch(function() {
        window.location.href = "index.php?module=ctrl_exceptions&op=503&type=503&lugar=Equipos HOME";
    });
}

$(document).ready(function() {
    carousel_img_eventos();
    loadCiudades();
    loadCategorias();
    loadEquipos();
});
