<?php
$path = $_SERVER['DOCUMENT_ROOT'] . '/clutchtime_v5/';
include($path . "model/connect.php");

class DAOHome
{
    // ================= eventos =================
    function select_all_eventos()
	{
		// echo json_encode("select_all_user");
        // exit();
		$sql = "SELECT * FROM eventos ORDER BY id_evento ASC";
		$conexion = connect::con();
		$stmt = $conexion->prepare($sql);
		$stmt->execute();
		$res = $stmt->fetchAll(PDO::FETCH_ASSOC);
		connect::close($conexion);
		return $res;
	}
    function select_all_ciudades()
	{
		// echo json_encode("select_all_user");
        // exit();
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
		// echo json_encode("select_all_user");
        // exit();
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
		// echo json_encode("select_all_user");
        // exit();
		$sql = "SELECT * FROM equipos ORDER BY id_equipo ASC";
		$conexion = connect::con();
		$stmt = $conexion->prepare($sql);
		$stmt->execute();
		$res = $stmt->fetchAll(PDO::FETCH_ASSOC);
		connect::close($conexion);
		return $res;
	}
    function select_all_partidos()
	{
		// echo json_encode("select_all_user");
        // exit();
		$sql = "SELECT * FROM partidos ORDER BY id_partido ASC";
		$conexion = connect::con();
		$stmt = $conexion->prepare($sql);
		$stmt->execute();
		$res = $stmt->fetchAll(PDO::FETCH_ASSOC);
		connect::close($conexion);
		return $res;
	}
    
}




