<?php
$path = $_SERVER['DOCUMENT_ROOT'] . '/clutchtime_v7 copy/';
include_once($path . "model/connect.php");

class DAOHome
{
    function select_all_eventos()
    {
        $sql = "SELECT e.*, c.nombre AS nombre_ciudad, c.estadio_principal, c.latitud, c.longitud
                FROM eventos e
                JOIN ciudades c ON e.id_ciudad = c.id_ciudad
                ORDER BY e.id_evento ASC";
        $conexion = connect::con();
        $stmt = $conexion->prepare($sql);
        $stmt->execute();
        $res = $stmt->fetchAll(PDO::FETCH_ASSOC);
        connect::close($conexion);
        return $res;
    }

    function select_all_ciudades()
    {
        $sql = "SELECT * FROM ciudades ORDER BY id_ciudad ASC";
        $conexion = connect::con();
        $stmt = $conexion->prepare($sql);
        $stmt->execute();
        $res = $stmt->fetchAll(PDO::FETCH_ASSOC);
        connect::close($conexion);
        return $res;
    }

    function select_all_categorias()
    {
        $sql = "SELECT * FROM categorias ORDER BY id_categoria ASC";
        $conexion = connect::con();
        $stmt = $conexion->prepare($sql);
        $stmt->execute();
        $res = $stmt->fetchAll(PDO::FETCH_ASSOC);
        connect::close($conexion);
        return $res;
    }

    function select_all_equipos()
    {
        $sql = "SELECT e.*, c.nombre AS nombre_ciudad
                FROM equipos e
                JOIN ciudades c ON e.id_ciudad = c.id_ciudad
                ORDER BY e.id_equipo ASC";
        $conexion = connect::con();
        $stmt = $conexion->prepare($sql);
        $stmt->execute();
        $res = $stmt->fetchAll(PDO::FETCH_ASSOC);
        connect::close($conexion);
        return $res;
    }

    function select_all_partidos()
    {
        $sql = "SELECT p.*,
                    el.nombre AS nombre_local,  ev.nombre AS nombre_visitante,
                    el.abreviacion AS abrev_local, ev.abreviacion AS abrev_visitante,
                    el.color_principal AS color_local, ev.color_principal AS color_visitante
                FROM partidos p
                JOIN equipos el ON p.id_equipo_local    = el.id_equipo
                JOIN equipos ev ON p.id_equipo_visitante = ev.id_equipo
                ORDER BY p.id_partido ASC";
        $conexion = connect::con();
        $stmt = $conexion->prepare($sql);
        $stmt->execute();
        $res = $stmt->fetchAll(PDO::FETCH_ASSOC);
        connect::close($conexion);
        return $res;
    }

    function select_all_jugadores()
    {
        $sql = "SELECT j.*, e.nombre AS nombre_equipo, e.abreviacion, e.color_principal
                FROM jugadores j
                JOIN equipos e ON j.id_equipo = e.id_equipo
                WHERE j.activo = 1
                ORDER BY j.id_jugador ASC";
        $conexion = connect::con();
        $stmt = $conexion->prepare($sql);
        $stmt->execute();
        $res = $stmt->fetchAll(PDO::FETCH_ASSOC);
        connect::close($conexion);
        return $res;
    }
}
