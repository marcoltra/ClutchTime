<?php
include_once(__DIR__ . '/../../../model/connect.php');

class DAOShop {

    function select_partidos($offset, $limit, $filters = []) {
        $where  = ['1=1'];
        $params = [];

        if (!empty($filters['equipos'])) {
            $phL = []; $phV = [];
            foreach ($filters['equipos'] as $i => $eq) {
                $phL[] = ':eql' . $i;  $params[':eql' . $i] = $eq;
                $phV[] = ':eqv' . $i;  $params[':eqv' . $i] = $eq;
            }
            $where[] = '(el.nombre IN (' . implode(',', $phL) . ') OR evit.nombre IN (' . implode(',', $phV) . '))';
        }

        if (!empty($filters['estados'])) {
            $ph = [];
            foreach ($filters['estados'] as $i => $est) {
                $ph[] = ':est' . $i;
                $params[':est' . $i] = $est;
            }
            $where[] = 'p.estado IN (' . implode(',', $ph) . ')';
        }

        if (!empty($filters['ciudades'])) {
            $ph = [];
            foreach ($filters['ciudades'] as $i => $ciu) {
                $ph[] = ':ciu' . $i;
                $params[':ciu' . $i] = $ciu;
            }
            $where[] = 'ciu.nombre IN (' . implode(',', $ph) . ')';
        }

        if (!empty($filters['fecha_desde'])) {
            $where[] = 'p.fecha >= :fecha_desde';
            $params[':fecha_desde'] = $filters['fecha_desde'];
        }
        if (!empty($filters['fecha_hasta'])) {
            $where[] = 'p.fecha <= :fecha_hasta';
            $params[':fecha_hasta'] = $filters['fecha_hasta'];
        }

        $sql = "SELECT p.id_partido, p.fecha, p.hora, p.estado,
                       el.nombre          AS equipo_local,
                       el.abreviacion     AS abr_local,
                       el.color_principal AS color_local,
                       el.imagen_logo     AS logo_local,
                       evit.nombre          AS equipo_visitante,
                       evit.abreviacion     AS abr_visitante,
                       evit.color_principal AS color_visitante,
                       evit.imagen_logo     AS logo_visitante,
                       ciu.estadio_principal AS estadio,
                       ciu.nombre AS ciudad,
                       (SELECT GROUP_CONCAT(imagen_url ORDER BY numero_camiseta SEPARATOR '|')
                        FROM (SELECT imagen_url, numero_camiseta FROM jugadores
                              WHERE id_equipo = el.id_equipo AND activo = 1
                              ORDER BY numero_camiseta LIMIT 3) tmp_l) AS fotos_local,
                       (SELECT GROUP_CONCAT(imagen_url ORDER BY numero_camiseta SEPARATOR '|')
                        FROM (SELECT imagen_url, numero_camiseta FROM jugadores
                              WHERE id_equipo = evit.id_equipo AND activo = 1
                              ORDER BY numero_camiseta LIMIT 3) tmp_v) AS fotos_visitante
                FROM partidos p
                JOIN equipos el   ON p.id_equipo_local     = el.id_equipo
                JOIN equipos evit ON p.id_equipo_visitante = evit.id_equipo
                JOIN ciudades ciu ON el.id_ciudad           = ciu.id_ciudad
                WHERE " . implode(' AND ', $where) . "
                ORDER BY p.fecha DESC
                LIMIT :offset, :limit";

        $con  = connect::con();
        $stmt = $con->prepare($sql);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->bindValue(':limit',  $limit,  PDO::PARAM_INT);
        foreach ($params as $k => $v) {
            $stmt->bindValue($k, $v, PDO::PARAM_STR);
        }
        $stmt->execute();
        return $stmt->fetchAll();
    }

    function select_one_partido($id) {
        $sql = "SELECT p.id_partido, p.fecha, p.hora, p.estado,
                       el.nombre   AS equipo_local,
                       el.color_principal AS color_local,
                       evit.nombre AS equipo_visitante,
                       evit.color_principal AS color_visitante,
                       ciu.estadio_principal AS estadio,
                       ciu.nombre AS ciudad
                FROM partidos p
                JOIN equipos el   ON p.id_equipo_local     = el.id_equipo
                JOIN equipos evit ON p.id_equipo_visitante = evit.id_equipo
                JOIN ciudades ciu ON el.id_ciudad           = ciu.id_ciudad
                WHERE p.id_partido = :id";

        $con  = connect::con();
        $stmt = $con->prepare($sql);
        $stmt->execute([':id' => $id]);
        return $stmt->fetch();
    }

    function select_eventos($offset, $limit, $filters = []) {
        $where  = ['1=1'];
        $params = [];

        if (!empty($filters['ciudades'])) {
            $ph = [];
            foreach ($filters['ciudades'] as $i => $ciu) {
                $ph[] = ':ciu' . $i;
                $params[':ciu' . $i] = $ciu;
            }
            $where[] = 'ciu.nombre IN (' . implode(',', $ph) . ')';
        }

        if (!empty($filters['categorias'])) {
            $ph = [];
            foreach ($filters['categorias'] as $i => $cat) {
                $ph[] = ':cat' . $i;
                $params[':cat' . $i] = $cat;
            }
            $where[] = 'ev.tipo IN (' . implode(',', $ph) . ')';
        }

        if (!empty($filters['fecha_desde'])) {
            $where[] = 'ev.fecha_inicio >= :fecha_desde';
            $params[':fecha_desde'] = $filters['fecha_desde'];
        }
        if (!empty($filters['fecha_hasta'])) {
            $where[] = 'ev.fecha_inicio <= :fecha_hasta';
            $params[':fecha_hasta'] = $filters['fecha_hasta'];
        }

        $sql = "SELECT ev.id_evento, ev.nombre, ev.tipo,
                       ev.fecha_inicio, ev.fecha_fin,
                       ev.descripcion, ev.imagen_url,
                       ciu.nombre AS ciudad,
                       ciu.estadio_principal AS estadio
                FROM eventos ev
                JOIN ciudades ciu ON ev.id_ciudad = ciu.id_ciudad
                WHERE " . implode(' AND ', $where) . "
                ORDER BY ev.fecha_inicio DESC
                LIMIT :offset, :limit";

        $con  = connect::con();
        $stmt = $con->prepare($sql);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->bindValue(':limit',  $limit,  PDO::PARAM_INT);
        foreach ($params as $k => $v) {
            $stmt->bindValue($k, $v, PDO::PARAM_STR);
        }
        $stmt->execute();
        return $stmt->fetchAll();
    }

    function select_one_evento($id) {
        $sql = "SELECT ev.id_evento, ev.nombre, ev.tipo,
                       ev.fecha_inicio, ev.fecha_fin,
                       ev.descripcion, ev.imagen_url,
                       ciu.nombre AS ciudad,
                       ciu.estadio_principal AS estadio
                FROM eventos ev
                JOIN ciudades ciu ON ev.id_ciudad = ciu.id_ciudad
                WHERE ev.id_evento = :id";

        $con  = connect::con();
        $stmt = $con->prepare($sql);
        $stmt->execute([':id' => $id]);
        return $stmt->fetch();
    }

    function select_partido_full($id) {
        $con = connect::con();

        $sql = "SELECT
                    p.id_partido, p.fecha, p.hora, p.estado, p.temporada,
                    p.puntos_local, p.puntos_visitante,
                    el.id_equipo        AS id_local,
                    el.nombre           AS nombre_local,
                    el.abreviacion      AS abr_local,
                    el.color_principal  AS color_local,
                    el.imagen_logo      AS logo_local,
                    el.conferencia      AS conf_local,
                    ev.id_equipo        AS id_visitante,
                    ev.nombre           AS nombre_visitante,
                    ev.abreviacion      AS abr_visitante,
                    ev.color_principal  AS color_visitante,
                    ev.imagen_logo      AS logo_visitante,
                    ev.conferencia      AS conf_visitante,
                    ciu.nombre              AS ciudad,
                    ciu.estadio_principal   AS estadio,
                    ciu.capacidad_estadio,
                    ciu.imagen_url          AS imagen_estadio
                FROM partidos p
                JOIN equipos el   ON p.id_equipo_local     = el.id_equipo
                JOIN equipos ev   ON p.id_equipo_visitante = ev.id_equipo
                JOIN ciudades ciu ON el.id_ciudad           = ciu.id_ciudad
                WHERE p.id_partido = :id";

        $stmt = $con->prepare($sql);
        $stmt->execute([':id' => $id]);
        $partido = $stmt->fetch();

        if (!$partido) return null;

        $sqlJ = "SELECT nombre, apellido, posicion, numero_camiseta,
                        imagen_url, altura_metros, peso_kg, nacionalidad
                 FROM jugadores
                 WHERE id_equipo = :equipo AND activo = 1
                 ORDER BY numero_camiseta ASC";

        $stmt2 = $con->prepare($sqlJ);
        $stmt2->execute([':equipo' => $partido['id_local']]);
        $partido['jugadores_local'] = $stmt2->fetchAll();

        $stmt3 = $con->prepare($sqlJ);
        $stmt3->execute([':equipo' => $partido['id_visitante']]);
        $partido['jugadores_visitante'] = $stmt3->fetchAll();

        return $partido;
    }
}
