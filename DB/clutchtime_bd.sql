-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1:3306
-- Tiempo de generación: 23-03-2026 a las 15:12:39
-- Versión del servidor: 8.4.7
-- Versión de PHP: 8.3.28

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `clutchtime_bd`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `categorias`
--

DROP TABLE IF EXISTS `categorias`;
CREATE TABLE IF NOT EXISTS `categorias` (
  `id_categoria` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` text COLLATE utf8mb4_unicode_ci,
  `nivel` enum('Conferencia','División','Grupo') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'División',
  `imagen_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'URL o ruta de la imagen representativa',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_categoria`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `categorias`
--

INSERT INTO `categorias` (`id_categoria`, `nombre`, `descripcion`, `nivel`, `imagen_url`, `created_at`) VALUES
(1, 'Conferencia Este', 'Equipos de la Costa Este de EE.UU.', 'Conferencia', 'https://example.com/img/conf_este.png', '2026-03-23 15:11:38'),
(2, 'Conferencia Oeste', 'Equipos de la Costa Oeste de EE.UU.', 'Conferencia', 'https://example.com/img/conf_oeste.png', '2026-03-23 15:11:38'),
(3, 'División Atlántico', 'División del norte de la Conferencia Este', 'División', 'https://example.com/img/div_atlantico.png', '2026-03-23 15:11:38'),
(4, 'División Central', 'División central de la Conferencia Este', 'División', 'https://example.com/img/div_central.png', '2026-03-23 15:11:38'),
(5, 'División Sureste', 'División sur de la Conferencia Este', 'División', 'https://example.com/img/div_sureste.png', '2026-03-23 15:11:38'),
(6, 'División Noroeste', 'División noroeste de la Conferencia Oeste', 'División', 'https://example.com/img/div_noroeste.png', '2026-03-23 15:11:38'),
(7, 'División Pacífico', 'División pacífico de la Conferencia Oeste', 'División', 'https://example.com/img/div_pacifico.png', '2026-03-23 15:11:38'),
(8, 'División Suroeste', 'División suroeste de la Conferencia Oeste', 'División', 'https://example.com/img/div_suroeste.png', '2026-03-23 15:11:38');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `ciudades`
--

DROP TABLE IF EXISTS `ciudades`;
CREATE TABLE IF NOT EXISTS `ciudades` (
  `id_ciudad` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `estado` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `pais` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Estados Unidos',
  `estadio_principal` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `capacidad_estadio` int DEFAULT NULL,
  `latitud` decimal(9,6) DEFAULT NULL,
  `longitud` decimal(9,6) DEFAULT NULL,
  `imagen_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'URL o ruta de la foto de la ciudad',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_ciudad`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `ciudades`
--

INSERT INTO `ciudades` (`id_ciudad`, `nombre`, `estado`, `pais`, `estadio_principal`, `capacidad_estadio`, `latitud`, `longitud`, `imagen_url`, `created_at`) VALUES
(1, 'Los Angeles', 'California', 'Estados Unidos', 'Crypto.com Arena', 19068, 34.043056, -118.267222, 'https://example.com/img/losangeles.jpg', '2026-03-23 15:11:38'),
(2, 'New York', 'Nueva York', 'Estados Unidos', 'Madison Square Garden', 19812, 40.750580, -73.993439, 'https://example.com/img/newyork.jpg', '2026-03-23 15:11:38'),
(3, 'Chicago', 'Illinois', 'Estados Unidos', 'United Center', 20917, 41.880648, -87.674299, 'https://example.com/img/chicago.jpg', '2026-03-23 15:11:38'),
(4, 'Miami', 'Florida', 'Estados Unidos', 'Kaseya Center', 19600, 25.781389, -80.187778, 'https://example.com/img/miami.jpg', '2026-03-23 15:11:38'),
(5, 'Boston', 'Massachusetts', 'Estados Unidos', 'TD Garden', 19156, 42.366303, -71.062228, 'https://example.com/img/boston.jpg', '2026-03-23 15:11:38'),
(6, 'Golden State', 'California', 'Estados Unidos', 'Chase Center', 18064, 37.768056, -122.387778, 'https://example.com/img/sanfrancisco.jpg', '2026-03-23 15:11:38'),
(7, 'Dallas', 'Texas', 'Estados Unidos', 'American Airlines Center', 19200, 32.790556, -96.810278, 'https://example.com/img/dallas.jpg', '2026-03-23 15:11:38'),
(8, 'San Antonio', 'Texas', 'Estados Unidos', 'AT&T Center', 18418, 29.426944, -98.437500, 'https://example.com/img/sanantonio.jpg', '2026-03-23 15:11:38'),
(9, 'Toronto', 'Ontario', 'Canadá', 'Scotiabank Arena', 19800, 43.643333, -79.379167, 'https://example.com/img/toronto.jpg', '2026-03-23 15:11:38'),
(10, 'Denver', 'Colorado', 'Estados Unidos', 'Ball Arena', 19520, 39.748611, -105.007500, 'https://example.com/img/denver.jpg', '2026-03-23 15:11:38');

-- --------------------------------------------------------


--
-- Estructura de tabla para la tabla `equipos`
--

DROP TABLE IF EXISTS `equipos`;
CREATE TABLE IF NOT EXISTS `equipos` (
  `id_equipo` int NOT NULL AUTO_INCREMENT,
  `id_ciudad` int NOT NULL,
  `id_categoria` int NOT NULL,
  `nombre` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `abreviacion` char(3) COLLATE utf8mb4_unicode_ci NOT NULL,
  `conferencia` enum('Este','Oeste') COLLATE utf8mb4_unicode_ci NOT NULL,
  `division` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `anio_fundacion` year DEFAULT NULL,
  `color_principal` char(7) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'Hex color, ej: #C9082A',
  `imagen_logo` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'URL o ruta del logo del equipo',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_equipo`),
  UNIQUE KEY `uq_abreviacion` (`abreviacion`),
  KEY `fk_equipo_ciudad` (`id_ciudad`),
  KEY `fk_equipo_categoria` (`id_categoria`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `equipos`
--

INSERT INTO `equipos` (`id_equipo`, `id_ciudad`, `id_categoria`, `nombre`, `abreviacion`, `conferencia`, `division`, `anio_fundacion`, `color_principal`, `imagen_logo`, `created_at`) VALUES
(1, 1, 7, 'Los Angeles Lakers', 'LAL', 'Oeste', 'División Pacífico', '1947', '#552583', 'https://example.com/logos/lakers.png', '2026-03-23 15:11:38'),
(2, 1, 7, 'Los Angeles Clippers', 'LAC', 'Oeste', 'División Pacífico', '1970', '#C8102E', 'https://example.com/logos/clippers.png', '2026-03-23 15:11:38'),
(3, 2, 3, 'New York Knicks', 'NYK', 'Este', 'División Atlántico', '1946', '#006BB6', 'https://example.com/logos/knicks.png', '2026-03-23 15:11:38'),
(4, 3, 4, 'Chicago Bulls', 'CHI', 'Este', 'División Central', '1966', '#CE1141', 'https://example.com/logos/bulls.png', '2026-03-23 15:11:38'),
(5, 4, 5, 'Miami Heat', 'MIA', 'Este', 'División Sureste', '1988', '#98002E', 'https://example.com/logos/heat.png', '2026-03-23 15:11:38'),
(6, 5, 3, 'Boston Celtics', 'BOS', 'Este', 'División Atlántico', '1946', '#007A33', 'https://example.com/logos/celtics.png', '2026-03-23 15:11:38'),
(7, 6, 7, 'Golden State Warriors', 'GSW', 'Oeste', 'División Pacífico', '1946', '#1D428A', 'https://example.com/logos/warriors.png', '2026-03-23 15:11:38'),
(8, 7, 8, 'Dallas Mavericks', 'DAL', 'Oeste', 'División Suroeste', '1980', '#00538C', 'https://example.com/logos/mavericks.png', '2026-03-23 15:11:38'),
(9, 8, 8, 'San Antonio Spurs', 'SAS', 'Oeste', 'División Suroeste', '1967', '#C4CED4', 'https://example.com/logos/spurs.png', '2026-03-23 15:11:38'),
(10, 9, 3, 'Toronto Raptors', 'TOR', 'Este', 'División Atlántico', '1995', '#CE1141', 'https://example.com/logos/raptors.png', '2026-03-23 15:11:38'),
(11, 10, 6, 'Denver Nuggets', 'DEN', 'Oeste', 'División Noroeste', '1967', '#0E2240', 'https://example.com/logos/nuggets.png', '2026-03-23 15:11:38');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `estadisticas`
--

DROP TABLE IF EXISTS `estadisticas`;
CREATE TABLE IF NOT EXISTS `estadisticas` (
  `id_estadistica` int NOT NULL AUTO_INCREMENT,
  `id_jugador` int NOT NULL,
  `id_partido` int NOT NULL,
  `minutos_jugados` tinyint UNSIGNED DEFAULT NULL,
  `puntos` tinyint UNSIGNED DEFAULT '0',
  `rebotes` tinyint UNSIGNED DEFAULT '0',
  `asistencias` tinyint UNSIGNED DEFAULT '0',
  `robos` tinyint UNSIGNED DEFAULT '0',
  `tapones` tinyint UNSIGNED DEFAULT '0',
  `perdidas` tinyint UNSIGNED DEFAULT '0',
  `tiros_campo_int` tinyint UNSIGNED DEFAULT '0',
  `tiros_campo_enc` tinyint UNSIGNED DEFAULT '0',
  `triples_int` tinyint UNSIGNED DEFAULT '0',
  `triples_enc` tinyint UNSIGNED DEFAULT '0',
  `tiros_libres_int` tinyint UNSIGNED DEFAULT '0',
  `tiros_libres_enc` tinyint UNSIGNED DEFAULT '0',
  `plus_minus` smallint DEFAULT '0',
  `imagen_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'URL o ruta de imagen destacada del jugador en este partido',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_estadistica`),
  UNIQUE KEY `uq_jugador_partido` (`id_jugador`,`id_partido`),
  KEY `fk_estad_jugador` (`id_jugador`),
  KEY `fk_estad_partido` (`id_partido`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `estadisticas`
--

INSERT INTO `estadisticas` (`id_estadistica`, `id_jugador`, `id_partido`, `minutos_jugados`, `puntos`, `rebotes`, `asistencias`, `robos`, `tapones`, `perdidas`, `tiros_campo_int`, `tiros_campo_enc`, `triples_int`, `triples_enc`, `tiros_libres_int`, `tiros_libres_enc`, `plus_minus`, `imagen_url`, `created_at`) VALUES
(1, 1, 1, 35, 28, 8, 10, 2, 1, 3, 22, 11, 4, 2, 6, 4, 12, 'https://example.com/img/lebron_p1.jpg', '2026-03-23 15:11:38'),
(2, 3, 2, 36, 35, 5, 8, 3, 0, 2, 24, 13, 9, 5, 4, 4, 18, 'https://example.com/img/curry_p2.jpg', '2026-03-23 15:11:38'),
(3, 4, 3, 38, 26, 9, 4, 1, 1, 2, 20, 10, 6, 3, 4, 3, 6, 'https://example.com/img/tatum_p3.jpg', '2026-03-23 15:11:38'),
(4, 8, 4, 32, 29, 14, 4, 1, 3, 1, 19, 11, 2, 0, 9, 7, 14, 'https://example.com/img/jokic_p4.jpg', '2026-03-23 15:11:38'),
(5, 7, 5, 37, 31, 7, 9, 2, 0, 4, 25, 12, 8, 4, 5, 3, -5, 'https://example.com/img/doncic_p5.jpg', '2026-03-23 15:11:38');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `eventos`
--

DROP TABLE IF EXISTS `eventos`;
CREATE TABLE IF NOT EXISTS `eventos` (
  `id_evento` int NOT NULL AUTO_INCREMENT,
  `id_ciudad` int NOT NULL,
  `nombre` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tipo` enum('All-Star Game','Draft','Playoffs','Finals','Summer League','Regular Season','Otro') COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha_inicio` date NOT NULL,
  `fecha_fin` date DEFAULT NULL,
  `descripcion` text COLLATE utf8mb4_unicode_ci,
  `imagen_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'URL o ruta del cartel/imagen del evento',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_evento`),
  KEY `fk_evento_ciudad` (`id_ciudad`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `eventos`
--

INSERT INTO `eventos` (`id_evento`, `id_ciudad`, `nombre`, `tipo`, `fecha_inicio`, `fecha_fin`, `descripcion`, `imagen_url`, `created_at`) VALUES
(1, 2, 'NBA All-Star Game 2025', 'All-Star Game', '2025-02-16', '2025-02-16', 'Juego de estrellas edición 2025 en Nueva York', 'https://example.com/img/allstar2025.jpg', '2026-03-23 15:11:38'),
(2, 1, 'NBA Draft 2024', 'Draft', '2024-06-26', '2024-06-26', 'Selección anual de jugadores universitarios', 'https://example.com/img/draft2024.jpg', '2026-03-23 15:11:38'),
(3, 5, 'NBA Finals 2024', 'Finals', '2024-06-06', '2024-06-17', 'Serie final de campeonato de la temporada 2023-24', 'https://example.com/img/finals2024.jpg', '2026-03-23 15:11:38'),
(4, 6, 'NBA Summer League 2024', 'Summer League', '2024-07-05', '2024-07-17', 'Liga de verano para rookies y jugadores jóvenes', 'https://example.com/img/summerleague2024.jpg', '2026-03-23 15:11:38'),
(5, 3, 'NBA Playoffs 2024 - Conf.E', 'Playoffs', '2024-04-20', '2024-05-30', 'Playoffs de la Conferencia Este 2024', 'https://example.com/img/playoffs_este2024.jpg', '2026-03-23 15:11:38');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `jugadores`
--

DROP TABLE IF EXISTS `jugadores`;
CREATE TABLE IF NOT EXISTS `jugadores` (
  `id_jugador` int NOT NULL AUTO_INCREMENT,
  `id_equipo` int NOT NULL,
  `nombre` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `apellido` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `posicion` enum('Base','Escolta','Alero','Ala-Pívot','Pívot') COLLATE utf8mb4_unicode_ci NOT NULL,
  `numero_camiseta` tinyint UNSIGNED DEFAULT NULL,
  `nacionalidad` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT 'Estadounidense',
  `fecha_nacimiento` date DEFAULT NULL,
  `altura_metros` decimal(4,2) DEFAULT NULL,
  `peso_kg` decimal(5,2) DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  `imagen_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'URL o ruta de la foto del jugador',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_jugador`),
  KEY `fk_jugador_equipo` (`id_equipo`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `jugadores`
--

INSERT INTO `jugadores` (`id_jugador`, `id_equipo`, `nombre`, `apellido`, `posicion`, `numero_camiseta`, `nacionalidad`, `fecha_nacimiento`, `altura_metros`, `peso_kg`, `activo`, `imagen_url`, `created_at`) VALUES
(1, 1, 'LeBron', 'James', 'Alero', 23, 'Estadounidense', '1984-12-30', 2.06, 113.40, 1, 'https://example.com/players/lebron.jpg', '2026-03-23 15:11:38'),
(2, 1, 'Anthony', 'Davis', 'Pívot', 3, 'Estadounidense', '1993-03-11', 2.08, 114.80, 1, 'https://example.com/players/adavis.jpg', '2026-03-23 15:11:38'),
(3, 6, 'Stephen', 'Curry', 'Base', 30, 'Estadounidense', '1988-03-14', 1.88, 84.10, 1, 'https://example.com/players/curry.jpg', '2026-03-23 15:11:38'),
(4, 5, 'Jayson', 'Tatum', 'Alero', 0, 'Estadounidense', '1998-03-03', 2.03, 95.25, 1, 'https://example.com/players/tatum.jpg', '2026-03-23 15:11:38'),
(5, 4, 'Jimmy', 'Butler', 'Alero', 22, 'Estadounidense', '1989-09-14', 2.01, 104.30, 1, 'https://example.com/players/butler.jpg', '2026-03-23 15:11:38'),
(6, 3, 'Jalen', 'Brunson', 'Base', 11, 'Estadounidense', '1996-08-31', 1.88, 84.00, 1, 'https://example.com/players/brunson.jpg', '2026-03-23 15:11:38'),
(7, 8, 'Luka', 'Doncic', 'Base', 77, 'Esloveno', '1999-02-28', 2.01, 104.30, 1, 'https://example.com/players/doncic.jpg', '2026-03-23 15:11:38'),
(8, 11, 'Nikola', 'Jokic', 'Pívot', 15, 'Serbio', '1995-02-19', 2.11, 128.80, 1, 'https://example.com/players/jokic.jpg', '2026-03-23 15:11:38'),
(9, 4, 'Bam', 'Adebayo', 'Pívot', 13, 'Estadounidense', '1997-07-18', 2.06, 115.70, 1, 'https://example.com/players/adebayo.jpg', '2026-03-23 15:11:38'),
(10, 5, 'Jaylen', 'Brown', 'Escolta', 7, 'Estadounidense', '1996-10-24', 1.98, 101.25, 1, 'https://example.com/players/brown.jpg', '2026-03-23 15:11:38');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `partidos`
--

DROP TABLE IF EXISTS `partidos`;
CREATE TABLE IF NOT EXISTS `partidos` (
  `id_partido` int NOT NULL AUTO_INCREMENT,
  `id_evento` int DEFAULT NULL,
  `id_temporada` int NOT NULL,
  `id_equipo_local` int NOT NULL,
  `id_equipo_visitante` int NOT NULL,
  `fecha` date NOT NULL,
  `hora` time DEFAULT NULL,
  `puntos_local` tinyint UNSIGNED DEFAULT NULL,
  `puntos_visitante` tinyint UNSIGNED DEFAULT NULL,
  `estado` enum('Programado','En Juego','Finalizado','Suspendido') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Programado',
  `temporada` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `imagen_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'URL o ruta de imagen/captura del partido',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_partido`),
  KEY `fk_partido_evento` (`id_evento`),
  KEY `fk_partido_temporada` (`id_temporada`),
  KEY `fk_partido_local` (`id_equipo_local`),
  KEY `fk_partido_visitante` (`id_equipo_visitante`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `partidos`
--

INSERT INTO `partidos` (`id_partido`, `id_evento`, `id_temporada`, `id_equipo_local`, `id_equipo_visitante`, `fecha`, `hora`, `puntos_local`, `puntos_visitante`, `estado`, `temporada`, `imagen_url`, `created_at`) VALUES
(1, NULL, 1, 1, 3, '2023-11-10', '20:30:00', 112, 108, 'Finalizado', '2023-24', 'https://example.com/img/partido1.jpg', '2026-03-23 15:11:38'),
(2, NULL, 1, 6, 8, '2023-11-14', '21:00:00', 128, 119, 'Finalizado', '2023-24', 'https://example.com/img/partido2.jpg', '2026-03-23 15:11:38'),
(3, NULL, 1, 5, 4, '2023-12-01', '19:30:00', 102, 98, 'Finalizado', '2023-24', 'https://example.com/img/partido3.jpg', '2026-03-23 15:11:38'),
(4, NULL, 1, 11, 7, '2024-01-15', '20:00:00', 125, 110, 'Finalizado', '2023-24', 'https://example.com/img/partido4.jpg', '2026-03-23 15:11:38'),
(5, NULL, 1, 3, 1, '2024-02-20', '20:30:00', 114, 109, 'Finalizado', '2023-24', 'https://example.com/img/partido5.jpg', '2026-03-23 15:11:38');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `temporadas`
--

DROP TABLE IF EXISTS `temporadas`;
CREATE TABLE IF NOT EXISTS `temporadas` (
  `id_temporada` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Ej: 2023-24',
  `fecha_inicio` date NOT NULL,
  `fecha_fin` date DEFAULT NULL,
  `tipo` enum('Regular','Pretemporada','Playoffs','Finals') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Regular',
  `campeon` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `mvp_finals` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `imagen_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'URL o ruta de imagen de la temporada',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_temporada`),
  UNIQUE KEY `uq_temporada_nombre` (`nombre`,`tipo`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `temporadas`
--

INSERT INTO `temporadas` (`id_temporada`, `nombre`, `fecha_inicio`, `fecha_fin`, `tipo`, `campeon`, `mvp_finals`, `imagen_url`, `created_at`) VALUES
(1, '2023-24', '2023-10-24', '2024-04-14', 'Regular', NULL, NULL, 'https://example.com/img/temporada2324.jpg', '2026-03-23 15:11:38'),
(2, '2023-24', '2024-04-20', '2024-06-17', 'Finals', 'Boston Celtics', 'Jaylen Brown', 'https://example.com/img/finals2324.jpg', '2026-03-23 15:11:38'),
(3, '2022-23', '2022-10-18', '2023-04-09', 'Regular', NULL, NULL, 'https://example.com/img/temporada2223.jpg', '2026-03-23 15:11:38'),
(4, '2022-23', '2023-04-15', '2023-06-12', 'Finals', 'Denver Nuggets', 'Nikola Jokic', 'https://example.com/img/finals2223.jpg', '2026-03-23 15:11:38'),
(5, '2021-22', '2021-10-19', '2022-04-10', 'Regular', NULL, NULL, 'https://example.com/img/temporada2122.jpg', '2026-03-23 15:11:38');

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `entrenadores`
--

--
-- Filtros para la tabla `equipos`
--
ALTER TABLE `equipos`
  ADD CONSTRAINT `fk_equipo_categoria` FOREIGN KEY (`id_categoria`) REFERENCES `categorias` (`id_categoria`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_equipo_ciudad` FOREIGN KEY (`id_ciudad`) REFERENCES `ciudades` (`id_ciudad`) ON UPDATE CASCADE;

--
-- Filtros para la tabla `estadisticas`
--
ALTER TABLE `estadisticas`
  ADD CONSTRAINT `fk_estad_jugador` FOREIGN KEY (`id_jugador`) REFERENCES `jugadores` (`id_jugador`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_estad_partido` FOREIGN KEY (`id_partido`) REFERENCES `partidos` (`id_partido`) ON UPDATE CASCADE;

--
-- Filtros para la tabla `eventos`
--
ALTER TABLE `eventos`
  ADD CONSTRAINT `fk_evento_ciudad` FOREIGN KEY (`id_ciudad`) REFERENCES `ciudades` (`id_ciudad`) ON UPDATE CASCADE;

--
-- Filtros para la tabla `jugadores`
--
ALTER TABLE `jugadores`
  ADD CONSTRAINT `fk_jugador_equipo` FOREIGN KEY (`id_equipo`) REFERENCES `equipos` (`id_equipo`) ON UPDATE CASCADE;

--
-- Filtros para la tabla `partidos`
--
ALTER TABLE `partidos`
  ADD CONSTRAINT `fk_partido_evento` FOREIGN KEY (`id_evento`) REFERENCES `eventos` (`id_evento`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_partido_local` FOREIGN KEY (`id_equipo_local`) REFERENCES `equipos` (`id_equipo`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_partido_temporada` FOREIGN KEY (`id_temporada`) REFERENCES `temporadas` (`id_temporada`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_partido_visitante` FOREIGN KEY (`id_equipo_visitante`) REFERENCES `equipos` (`id_equipo`) ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
