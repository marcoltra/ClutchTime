<?php
$path = $_SERVER['DOCUMENT_ROOT'] . '/clutchtime_v7 copy/';
include_once($path . "module/home/model/DAOHome.php");

switch ($_GET['op'] ?? 'view') {

    case 'view':
        include("module/home/view/home.html");
        break;

    case 'Carrousel_Eventos':
        try { $dao = new DAOHome(); $data = $dao->select_all_eventos(); }
        catch (Exception $e) { echo json_encode([]); exit; }
        echo json_encode($data ?: []);
        break;

    case 'homePageCiudades':
        try { $dao = new DAOHome(); $data = $dao->select_all_ciudades(); }
        catch (Exception $e) { echo json_encode([]); exit; }
        echo json_encode($data ?: []);
        break;

    case 'homePageCategorias':
        try { $dao = new DAOHome(); $data = $dao->select_all_categorias(); }
        catch (Exception $e) { echo json_encode([]); exit; }
        echo json_encode($data ?: []);
        break;

    case 'homePageEquipos':
        try { $dao = new DAOHome(); $data = $dao->select_all_equipos(); }
        catch (Exception $e) { echo json_encode([]); exit; }
        echo json_encode($data ?: []);
        break;

    case 'homePagePartidos':
        try { $dao = new DAOHome(); $data = $dao->select_all_partidos(); }
        catch (Exception $e) { echo json_encode([]); exit; }
        echo json_encode($data ?: []);
        break;

    case 'homePageJugadores':
        try { $dao = new DAOHome(); $data = $dao->select_all_jugadores(); }
        catch (Exception $e) { echo json_encode([]); exit; }
        echo json_encode($data ?: []);
        break;

    default:
        include("module/home/view/home.html");
        break;
}
