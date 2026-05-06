<?php
$path = $_SERVER['DOCUMENT_ROOT'] . '/clutchtime_v9/';
include_once($path . "model/connect.php");

class DAOShop
{
    private $precios = [
        'Finals' => 200, 'All-Star Game' => 150, 'Playoffs' => 120,
        'Draft'  => 85,  'Summer League' => 60,  'Regular Season' => 50,
        'Otro'   => 70,  'Partido' => 75
    ];

    /* ── Conteo simple por tipo (sin filtros detallados) ───── */
    function countAll($tipo = 'todos')
    {
        $conexion = connect::con();
        $total = 0;
        if ($tipo === 'todos' || $tipo === 'evento') {
            $stmt = $conexion->prepare("SELECT COUNT(*) AS c FROM eventos");
            $stmt->execute();
            $total += (int)$stmt->fetch(PDO::FETCH_ASSOC)['c'];
        }
        if ($tipo === 'todos' || $tipo === 'partido') {
            $stmt = $conexion->prepare("SELECT COUNT(*) AS c FROM partidos");
            $stmt->execute();
            $total += (int)$stmt->fetch(PDO::FETCH_ASSOC)['c'];
        }
        connect::close($conexion);
        return $total;
    }

    /* ── Conteo con todos los filtros activos ───────────────── */
    function countFiltros($params = [])
    {
        $conexion  = connect::con();
        $tipo      = $params['tipo']        ?? 'todos';
        $search    = trim($params['search'] ?? '');
        $tiposEvto = $params['tiposEvento'] ?? [];
        $equipos   = $params['equipos']     ?? [];
        $ciudades  = $params['ciudades']    ?? [];
        $temporada = $params['temporada']   ?? '';
        $estados   = $params['estados']     ?? [];
        $precioMax = (int)($params['precioMax'] ?? 250);
        $total     = 0;

        if ($tipo === 'todos' || $tipo === 'evento') {
            $tiposValidos = array_keys(array_filter(
                ['Finals'=>200,'All-Star Game'=>150,'Playoffs'=>120,'Draft'=>85,'Summer League'=>60,'Regular Season'=>50,'Otro'=>70],
                fn($p) => $p <= $precioMax
            ));
            $tiposEvtoFinal = empty($tiposEvto)
                ? $tiposValidos
                : array_values(array_intersect($tiposValidos, $tiposEvto));

            if (!empty($tiposEvtoFinal)) {
                $sql   = "SELECT COUNT(*) AS c FROM eventos e JOIN ciudades c ON e.id_ciudad = c.id_ciudad";
                $where = [];
                $bind  = [];
                $ph    = implode(',', array_fill(0, count($tiposEvtoFinal), '?'));
                $where[] = "e.tipo IN ($ph)";
                $bind    = array_merge($bind, $tiposEvtoFinal);
                if ($search !== '') { $where[] = "e.nombre LIKE ?"; $bind[] = '%' . $search . '%'; }
                if (!empty($ciudades)) {
                    $ph2 = implode(',', array_fill(0, count($ciudades), '?'));
                    $where[] = "c.nombre IN ($ph2)";
                    $bind = array_merge($bind, $ciudades);
                }
                $sql .= ' WHERE ' . implode(' AND ', $where);
                $stmt = $conexion->prepare($sql);
                $stmt->execute($bind);
                $total += (int)$stmt->fetch(PDO::FETCH_ASSOC)['c'];
            }
        }

        if (($tipo === 'todos' || $tipo === 'partido') && $precioMax >= 75) {
            $sql   = "SELECT COUNT(*) AS c FROM partidos p
                      JOIN equipos el  ON p.id_equipo_local    = el.id_equipo
                      JOIN equipos ev  ON p.id_equipo_visitante = ev.id_equipo
                      JOIN ciudades cl ON el.id_ciudad          = cl.id_ciudad";
            $where = [];
            $bind  = [];
            if ($search !== '') {
                $where[] = "(el.nombre LIKE ? OR ev.nombre LIKE ?)";
                $bind[]  = '%' . $search . '%';
                $bind[]  = '%' . $search . '%';
            }
            if (!empty($equipos)) {
                $ph = implode(',', array_fill(0, count($equipos), '?'));
                $where[] = "(el.nombre IN ($ph) OR ev.nombre IN ($ph))";
                $bind    = array_merge($bind, $equipos, $equipos);
            }
            if (!empty($ciudades)) {
                $ph = implode(',', array_fill(0, count($ciudades), '?'));
                $where[] = "cl.nombre IN ($ph)";
                $bind    = array_merge($bind, $ciudades);
            }
            if ($temporada !== '') { $where[] = "p.temporada = ?"; $bind[] = $temporada; }
            if (!empty($estados)) {
                $ph = implode(',', array_fill(0, count($estados), '?'));
                $where[] = "p.estado IN ($ph)";
                $bind    = array_merge($bind, $estados);
            }
            if ($where) $sql .= ' WHERE ' . implode(' AND ', $where);
            $stmt = $conexion->prepare($sql);
            $stmt->execute($bind);
            $total += (int)$stmt->fetch(PDO::FETCH_ASSOC)['c'];
        }

        connect::close($conexion);
        return $total;
    }

    /* ── Todos los tickets (eventos + partidos unidos) ────── */
    function selectAll($params = [], $limit = 9, $offset = 0)
    {
        $conexion  = connect::con();
        $tipo      = $params['tipo']        ?? 'todos';
        $search    = trim($params['search'] ?? '');
        $tiposEvto = $params['tiposEvento'] ?? [];
        $equipos   = $params['equipos']     ?? [];
        $ciudades  = $params['ciudades']    ?? [];
        $temporada = $params['temporada']   ?? '';
        $estados   = $params['estados']     ?? [];
        $precioMax = (int)($params['precioMax'] ?? 250);

        $results = [];

        /* ── Eventos ──────────────────────────────────────── */
        if ($tipo === 'todos' || $tipo === 'evento') {
            $sql  = "SELECT
                'evento' AS tipo, e.id_evento AS id, e.nombre,
                e.tipo AS subtipo, e.fecha_inicio AS fecha, e.fecha_fin,
                e.descripcion, e.imagen_url,
                c.nombre AS ciudad, c.estadio_principal AS estadio,
                c.latitud, c.longitud, c.capacidad_estadio AS capacidad,
                NULL AS equipo_local,  NULL AS equipo_visitante,
                NULL AS abrev_local,   NULL AS abrev_visitante,
                NULL AS color_local,   NULL AS color_visitante,
                NULL AS estado,        NULL AS temporada,
                NULL AS puntos_local,  NULL AS puntos_visitante,
                NULL AS conferencia_local
            FROM eventos e
            JOIN ciudades c ON e.id_ciudad = c.id_ciudad";
            $where = [];
            $bind  = [];

            if ($search !== '') {
                $where[] = "e.nombre LIKE ?";
                $bind[]  = '%' . $search . '%';
            }
            if (!empty($tiposEvto)) {
                $ph      = implode(',', array_fill(0, count($tiposEvto), '?'));
                $where[] = "e.tipo IN ($ph)";
                $bind    = array_merge($bind, $tiposEvto);
            }
            if (!empty($ciudades)) {
                $ph      = implode(',', array_fill(0, count($ciudades), '?'));
                $where[] = "c.nombre IN ($ph)";
                $bind    = array_merge($bind, $ciudades);
            }

            if ($where) $sql .= ' WHERE ' . implode(' AND ', $where);

            $stmt = $conexion->prepare($sql);
            $stmt->execute($bind);
            $eventos = $stmt->fetchAll(PDO::FETCH_ASSOC);

            foreach ($eventos as &$e) {
                $e['precio'] = $this->precios[$e['subtipo']] ?? 70;
            }
            unset($e);

            $eventos = array_values(array_filter($eventos, fn($e) => $e['precio'] <= $precioMax));
            $results = array_merge($results, $eventos);
        }

        /* ── Partidos ─────────────────────────────────────── */
        if (($tipo === 'todos' || $tipo === 'partido') && $precioMax >= 75) {
            $sql  = "SELECT
                'partido' AS tipo, p.id_partido AS id,
                CONCAT(el.nombre, ' vs ', ev.nombre) AS nombre,
                'Partido' AS subtipo, p.fecha, NULL AS fecha_fin,
                CONCAT('Temporada ', p.temporada) AS descripcion,
                p.imagen_url,
                cl.nombre AS ciudad, cl.estadio_principal AS estadio,
                cl.latitud, cl.longitud, cl.capacidad_estadio AS capacidad,
                el.nombre AS equipo_local,    ev.nombre AS equipo_visitante,
                el.abreviacion AS abrev_local, ev.abreviacion AS abrev_visitante,
                el.color_principal AS color_local, ev.color_principal AS color_visitante,
                p.estado, p.temporada, p.puntos_local, p.puntos_visitante,
                el.conferencia AS conferencia_local
            FROM partidos p
            JOIN equipos el  ON p.id_equipo_local    = el.id_equipo
            JOIN equipos ev  ON p.id_equipo_visitante = ev.id_equipo
            JOIN ciudades cl ON el.id_ciudad          = cl.id_ciudad";
            $where = [];
            $bind  = [];

            if ($search !== '') {
                $where[] = "(el.nombre LIKE ? OR ev.nombre LIKE ?)";
                $bind[]  = '%' . $search . '%';
                $bind[]  = '%' . $search . '%';
            }
            if (!empty($equipos)) {
                $ph      = implode(',', array_fill(0, count($equipos), '?'));
                $ph2     = implode(',', array_fill(0, count($equipos), '?'));
                $where[] = "(el.nombre IN ($ph) OR ev.nombre IN ($ph2))";
                $bind    = array_merge($bind, $equipos, $equipos);
            }
            if (!empty($ciudades)) {
                $ph      = implode(',', array_fill(0, count($ciudades), '?'));
                $where[] = "cl.nombre IN ($ph)";
                $bind    = array_merge($bind, $ciudades);
            }
            if ($temporada !== '') {
                $where[] = "p.temporada = ?";
                $bind[]  = $temporada;
            }
            if (!empty($estados)) {
                $ph      = implode(',', array_fill(0, count($estados), '?'));
                $where[] = "p.estado IN ($ph)";
                $bind    = array_merge($bind, $estados);
            }

            if ($where) $sql .= ' WHERE ' . implode(' AND ', $where);

            $stmt = $conexion->prepare($sql);
            $stmt->execute($bind);
            $partidos = $stmt->fetchAll(PDO::FETCH_ASSOC);

            foreach ($partidos as &$p) {
                $p['precio'] = $this->precios['Partido'];
            }
            unset($p);

            $results = array_merge($results, $partidos);
        }

        $results = array_slice($results, $offset, $limit);

        connect::close($conexion);
        return $results;
    }

    /* ── Opciones de filtros ────────────────────────────────── */
    function getFilters()
    {
        $conexion = connect::con();

        $stmt = $conexion->prepare("SELECT DISTINCT tipo FROM eventos ORDER BY tipo");
        $stmt->execute();
        $filters['tipos_evento'] = array_column($stmt->fetchAll(PDO::FETCH_ASSOC), 'tipo');

        $stmt = $conexion->prepare("SELECT id_equipo, nombre, abreviacion, color_principal FROM equipos ORDER BY nombre");
        $stmt->execute();
        $filters['equipos'] = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $stmt = $conexion->prepare("SELECT DISTINCT nombre FROM ciudades ORDER BY nombre");
        $stmt->execute();
        $filters['ciudades'] = array_column($stmt->fetchAll(PDO::FETCH_ASSOC), 'nombre');

        $stmt = $conexion->prepare("SELECT DISTINCT temporada FROM partidos WHERE temporada IS NOT NULL ORDER BY temporada DESC");
        $stmt->execute();
        $filters['temporadas'] = array_column($stmt->fetchAll(PDO::FETCH_ASSOC), 'temporada');

        $filters['estados']      = ['Programado', 'En Juego', 'Finalizado', 'Suspendido'];
        $filters['conferencias'] = ['Este', 'Oeste'];

        connect::close($conexion);
        return $filters;
    }

    /* ── Detalle de un ticket ───────────────────────────────── */
    function getDetail($id, $tipo)
    {
        $conexion = connect::con();
        $res = null;

        if ($tipo === 'evento') {
            $sql = "SELECT e.*,
                        c.nombre            AS ciudad,
                        c.estado            AS estado_ciudad,
                        c.estadio_principal AS estadio,
                        c.latitud, c.longitud,
                        c.capacidad_estadio AS capacidad
                    FROM eventos e
                    JOIN ciudades c ON e.id_ciudad = c.id_ciudad
                    WHERE e.id_evento = ?";
            $stmt = $conexion->prepare($sql);
            $stmt->execute([$id]);
            $res = $stmt->fetch(PDO::FETCH_ASSOC);
        } else {
            $sql = "SELECT p.*,
                        el.nombre          AS equipo_local,
                        ev.nombre          AS equipo_visitante,
                        el.abreviacion     AS abrev_local,
                        ev.abreviacion     AS abrev_visitante,
                        el.color_principal AS color_local,
                        ev.color_principal AS color_visitante,
                        el.imagen_logo     AS logo_local,
                        ev.imagen_logo     AS logo_visitante,
                        cl.nombre            AS ciudad,
                        cl.estadio_principal AS estadio,
                        cl.latitud, cl.longitud,
                        cl.capacidad_estadio AS capacidad
                    FROM partidos p
                    JOIN equipos el ON p.id_equipo_local    = el.id_equipo
                    JOIN equipos ev ON p.id_equipo_visitante = ev.id_equipo
                    JOIN ciudades cl ON el.id_ciudad         = cl.id_ciudad
                    WHERE p.id_partido = ?";
            $stmt = $conexion->prepare($sql);
            $stmt->execute([$id]);
            $res = $stmt->fetch(PDO::FETCH_ASSOC);

            if ($res) {
                $stmt2 = $conexion->prepare("SELECT * FROM jugadores WHERE id_equipo = ? AND activo = 1");
                $stmt2->execute([$res['id_equipo_local']]);
                $res['jugadores_local'] = $stmt2->fetchAll(PDO::FETCH_ASSOC);

                $stmt2->execute([$res['id_equipo_visitante']]);
                $res['jugadores_visitante'] = $stmt2->fetchAll(PDO::FETCH_ASSOC);
            }
        }

        connect::close($conexion);
        return $res;
    }

    /* ── Ciudades para el mapa principal ────────────────────── */
    function getCiudades()
    {
        $conexion = connect::con();
        $sql = "SELECT c.*,
                    COUNT(DISTINCT e.id_evento) AS total_eventos
                FROM ciudades c
                LEFT JOIN eventos e ON e.id_ciudad = c.id_ciudad
                WHERE c.latitud IS NOT NULL AND c.longitud IS NOT NULL
                GROUP BY c.id_ciudad";
        $stmt = $conexion->prepare($sql);
        $stmt->execute();
        $res = $stmt->fetchAll(PDO::FETCH_ASSOC);
        connect::close($conexion);
        return $res;
    }

        /* ── Cuenta tickets relacionados ───────────────────────────── */
    function count_tickets_related($ticket_tipo, $id)
    {
        $conexion = connect::con();
        $id = (int)$id;
        
        if ($ticket_tipo === 'evento') {
            $stmt = $conexion->prepare(
                "SELECT COUNT(*) AS n FROM eventos
                 WHERE tipo = (SELECT tipo FROM eventos WHERE id_evento = ?)
                 AND id_evento != ?"
            );
            $stmt->execute([$id, $id]);
        } else {
            $stmt = $conexion->prepare(
                "SELECT COUNT(*) AS n FROM partidos
                 WHERE id_partido != ?
                 AND (
                     id_equipo_local    = (SELECT id_equipo_local    FROM partidos WHERE id_partido = ?) OR
                     id_equipo_local    = (SELECT id_equipo_visitante FROM partidos WHERE id_partido = ?) OR
                     id_equipo_visitante = (SELECT id_equipo_local   FROM partidos WHERE id_partido = ?) OR
                     id_equipo_visitante = (SELECT id_equipo_visitante FROM partidos WHERE id_partido = ?)
                 )"
            );
            $stmt->execute([$id, $id, $id, $id, $id]);
        }

        $res = $stmt->fetch(PDO::FETCH_ASSOC);
        connect::close($conexion);
        return (int)($res['n'] ?? 0);
    }

    /* ── Tickets relacionados paginados ─────────────────────────── */
    function select_tickets_related($ticket_tipo, $id, $loaded, $items)
    {
        $conexion = connect::con();
        $id     = (int)$id;
        $loaded = (int)$loaded;
        $items  = (int)$items;

        if ($ticket_tipo === 'evento') {
            $stmt = $conexion->prepare(
                "SELECT 'evento' AS tipo, e.id_evento AS id, e.nombre,
                     e.tipo AS subtipo, e.fecha_inicio AS fecha, e.fecha_fin,
                     e.descripcion, e.imagen_url,
                     c.nombre AS ciudad, c.estadio_principal AS estadio
                 FROM eventos e
                 JOIN ciudades c ON e.id_ciudad = c.id_ciudad
                 WHERE e.tipo = (SELECT tipo FROM eventos WHERE id_evento = ?)
                 AND e.id_evento != ?
                 LIMIT ?, ?"
            );
            $stmt->bindValue(1, $id,     PDO::PARAM_INT);
            $stmt->bindValue(2, $id,     PDO::PARAM_INT);
            $stmt->bindValue(3, $loaded, PDO::PARAM_INT);
            $stmt->bindValue(4, $items,  PDO::PARAM_INT);
            $stmt->execute();
        } else {
            $stmt = $conexion->prepare(
                "SELECT 'partido' AS tipo, p.id_partido AS id,
                     CONCAT(el.nombre, ' vs ', ev.nombre) AS nombre,
                     'Partido' AS subtipo, p.fecha, p.estado, p.temporada,
                     p.puntos_local, p.puntos_visitante, p.imagen_url,
                     el.nombre AS equipo_local,    ev.nombre AS equipo_visitante,
                     el.abreviacion AS abrev_local, ev.abreviacion AS abrev_visitante,
                     el.color_principal AS color_local, ev.color_principal AS color_visitante,
                     cl.nombre AS ciudad, cl.estadio_principal AS estadio
                 FROM partidos p
                 JOIN equipos el  ON p.id_equipo_local    = el.id_equipo
                 JOIN equipos ev  ON p.id_equipo_visitante = ev.id_equipo
                 JOIN ciudades cl ON el.id_ciudad          = cl.id_ciudad
                 WHERE p.id_partido != ?
                 AND (
                     p.id_equipo_local    = (SELECT id_equipo_local    FROM partidos WHERE id_partido = ?) OR
                     p.id_equipo_local    = (SELECT id_equipo_visitante FROM partidos WHERE id_partido = ?) OR
                     p.id_equipo_visitante = (SELECT id_equipo_local   FROM partidos WHERE id_partido = ?) OR
                     p.id_equipo_visitante = (SELECT id_equipo_visitante FROM partidos WHERE id_partido = ?)
                 )
                 LIMIT ?, ?"
            );
            $stmt->bindValue(1, $id,     PDO::PARAM_INT);
            $stmt->bindValue(2, $id,     PDO::PARAM_INT);
            $stmt->bindValue(3, $id,     PDO::PARAM_INT);
            $stmt->bindValue(4, $id,     PDO::PARAM_INT);
            $stmt->bindValue(5, $id,     PDO::PARAM_INT);
            $stmt->bindValue(6, $loaded, PDO::PARAM_INT);
            $stmt->bindValue(7, $items,  PDO::PARAM_INT);
            $stmt->execute();
        }

        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        connect::close($conexion);

        $precios = ['Finals'=>200,'All-Star Game'=>150,'Playoffs'=>120,'Draft'=>85,
                    'Summer League'=>60,'Regular Season'=>50,'Otro'=>70,'Partido'=>75];
        foreach ($rows as &$row) {
            $row['precio'] = $precios[$row['subtipo']] ?? 70;
        }
        unset($row);

        return $rows;
    }
}
