<?php
$path = $_SERVER['DOCUMENT_ROOT'] . '/clutchtime_v9/';
include_once($path . "module/1_shop/model/DAO_shop.php");

switch ($_GET['op'] ?? 'view') {

    case 'view':
        include("module/1_shop/view/shop.html");
        break;

    case 'shopAll':
        $params = [
            'tipo'        => $_GET['tipo']      ?? 'todos',
            'search'      => $_GET['search']    ?? '',
            'tiposEvento' => json_decode($_GET['tiposEvento'] ?? '[]', true) ?: [],
            'equipos'     => json_decode($_GET['equipos']     ?? '[]', true) ?: [],
            'ciudades'    => json_decode($_GET['ciudades']    ?? '[]', true) ?: [],
            'temporada'   => $_GET['temporada'] ?? '',
            'estados'     => json_decode($_GET['estados']     ?? '[]', true) ?: [],
            'precioMax'   => (int)($_GET['precioMax'] ?? 250),
        ];
        $limit  = (int)($_GET['limit']  ?? 9);
        $offset = (int)($_GET['offset'] ?? 0);
        $dao  = new DAOShop();
        $data = $dao->selectAll($params, $limit, $offset);
        echo json_encode($data ?: []);
        break;

    case 'shopCountAll':
        $tipo = $_GET['tipo'] ?? 'todos';
        $dao  = new DAOShop();
        echo json_encode(['total' => $dao->countAll($tipo)]);
        break;

    case 'shopCountFiltros':
        $params = [
            'tipo'        => $_GET['tipo']      ?? 'todos',
            'search'      => $_GET['search']    ?? '',
            'tiposEvento' => json_decode($_GET['tiposEvento'] ?? '[]', true) ?: [],
            'equipos'     => json_decode($_GET['equipos']     ?? '[]', true) ?: [],
            'ciudades'    => json_decode($_GET['ciudades']    ?? '[]', true) ?: [],
            'temporada'   => $_GET['temporada'] ?? '',
            'estados'     => json_decode($_GET['estados']     ?? '[]', true) ?: [],
            'precioMax'   => (int)($_GET['precioMax'] ?? 250),
        ];
        $dao = new DAOShop();
        echo json_encode(['total' => $dao->countFiltros($params)]);
        break;

    case 'shopFilters':
        $dao  = new DAOShop();
        $data = $dao->getFilters();
        echo json_encode($data);
        break;

    case 'shopDetail':
        $id   = intval($_GET['id']   ?? 0);
        $tipo = $_GET['tipo'] ?? 'evento';
        $dao  = new DAOShop();
        $data = $dao->getDetail($id, $tipo);
        echo $data ? json_encode($data) : json_encode(null);
        break;

    case 'shopCiudades':
        $dao  = new DAOShop();
        $data = $dao->getCiudades();
        echo json_encode($data ?: []);
    break;

    case 'count_related':
        $ticket_tipo = $_POST['ticket_tipo'] ?? 'evento';
        $id          = (int)($_POST['id'] ?? 0);
        $dao         = new DAOShop();
        echo json_encode(['total' => $dao->count_tickets_related($ticket_tipo, $id)]);
    break;

    case 'tickets_related':
        $ticket_tipo = $_POST['ticket_tipo'] ?? 'evento';
        $id          = (int)($_POST['id']     ?? 0);
        $loaded      = (int)($_POST['loaded'] ?? 0);
        $items       = (int)($_POST['items']  ?? 3);
        $dao         = new DAOShop();
        echo json_encode($dao->select_tickets_related($ticket_tipo, $id, $loaded, $items) ?: []);
    break;


    
    
        default:
        include("module/1_shop/view/shop.html");
        break;
}
