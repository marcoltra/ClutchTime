<?php
include_once(__DIR__ . '/../model/DAO_shop.php');

$precios_evento = [
    'Finals'         => ['presencial' => 350.00, 'streaming' =>  24.99],
    'Playoffs'       => ['presencial' => 120.00, 'streaming' =>  14.99],
    'All-Star Game'  => ['presencial' => 250.00, 'streaming' =>  19.99],
    'Draft'          => ['presencial' =>  80.00, 'streaming' =>   9.99],
    'Summer League'  => ['presencial' =>  40.00, 'streaming' =>   7.99],
    'Regular Season' => ['presencial' =>  65.00, 'streaming' =>  12.99],
    'Otro'           => ['presencial' =>  50.00, 'streaming' =>   9.99],
];
$precio_streaming_partido = 12.99;

$op = isset($_GET['op']) ? $_GET['op'] : 'list';

switch ($op) {

    case 'list':
        include(__DIR__ . '/../view/shop.html');
    break;

    case 'all_items':
        $offset = isset($_POST['offset']) ? intval($_POST['offset']) : 0;
        $limit  = isset($_POST['limit'])  ? intval($_POST['limit'])  : 50;
        $filtro = isset($_POST['filtro']) ? $_POST['filtro'] : 'Todos';
        if (!in_array($filtro, ['Todos', 'Presencial', 'Streaming'])) $filtro = 'Todos';

        // Read all filter params from POST
        $filters = [
            'ciudades'    => isset($_POST['ciudades'])   && is_array($_POST['ciudades'])   ? array_map('trim', $_POST['ciudades'])   : [],
            'categorias'  => isset($_POST['categorias']) && is_array($_POST['categorias']) ? array_map('trim', $_POST['categorias']) : [],
            'equipos'     => isset($_POST['equipos'])    && is_array($_POST['equipos'])    ? array_map('trim', $_POST['equipos'])    : [],
            'estados'     => isset($_POST['estados'])    && is_array($_POST['estados'])    ? array_map('trim', $_POST['estados'])    : [],
            'fecha_desde' => isset($_POST['fecha_desde']) ? trim($_POST['fecha_desde']) : '',
            'fecha_hasta' => isset($_POST['fecha_hasta']) ? trim($_POST['fecha_hasta']) : '',
        ];
        $precio_min = isset($_POST['precio_min']) ? floatval($_POST['precio_min']) : 0;
        $precio_max = isset($_POST['precio_max']) ? floatval($_POST['precio_max']) : 99999;
        $solo_disp  = isset($_POST['solo_disp'])  ? intval($_POST['solo_disp'])  : 0;
        $solo_dest  = isset($_POST['solo_dest'])  ? intval($_POST['solo_dest'])  : 0;

        try {
            $dao   = new DAOShop();
            $items = [];

            // Partidos de streaming
            if ($filtro !== 'Presencial') {
                foreach ($dao->select_partidos($offset, $limit, $filters) as $p) {
                    $precio = $precio_streaming_partido;
                    if ($precio < $precio_min || $precio > $precio_max) continue;
                    if ($solo_dest) continue; // partidos no son destacados

                    $items[] = [
                        'id_item'          => 'p-' . $p['id_partido'],
                        'tipo_entrada'     => 'Streaming',
                        'titulo'           => $p['equipo_local'] . ' vs ' . $p['equipo_visitante'],
                        'fecha'            => $p['fecha'],
                        'hora'             => $p['hora'],
                        'estadio'          => $p['estadio'],
                        'ciudad'           => $p['ciudad'],
                        'equipo_local'     => $p['equipo_local'],
                        'abr_local'        => $p['abr_local'],
                        'logo_local'       => $p['logo_local'],
                        'color_local'      => $p['color_local'],
                        'fotos_local'      => $p['fotos_local'],
                        'equipo_visitante' => $p['equipo_visitante'],
                        'abr_visitante'    => $p['abr_visitante'],
                        'logo_visitante'   => $p['logo_visitante'],
                        'color_visitante'  => $p['color_visitante'],
                        'fotos_visitante'  => $p['fotos_visitante'],
                        'estado'           => $p['estado'],
                        'tipo_evento'      => null,
                        'precio'           => $precio,
                        'disponibles'      => 9999,
                        'destacado'        => 0,
                    ];
                }
            }

            // Eventos (solo se muestran si no hay filtro de equipos/estados activo)
            $skip_eventos = !empty($filters['equipos']) || !empty($filters['estados']);

            if ($filtro !== 'Streaming' && !$skip_eventos) {
                foreach ($dao->select_eventos($offset, $limit, $filters) as $ev) {
                    $tipo_ev = $ev['tipo'];
                    $es_dest = in_array($tipo_ev, ['Finals', 'All-Star Game', 'Playoffs']) ? 1 : 0;

                    if ($solo_dest && !$es_dest) continue;

                    $base_ev = [
                        'titulo'      => $ev['nombre'],
                        'fecha'       => $ev['fecha_inicio'],
                        'hora'        => null,
                        'estadio'     => $ev['estadio'],
                        'ciudad'      => $ev['ciudad'],
                        'imagen_url'  => $ev['imagen_url'],
                        'tipo_evento' => $tipo_ev,
                        'descripcion' => $ev['descripcion'],
                        // campos de partido (vacíos en eventos)
                        'equipo_local'     => null,
                        'abr_local'        => null,
                        'logo_local'       => null,
                        'color_local'      => null,
                        'fotos_local'      => null,
                        'equipo_visitante' => null,
                        'abr_visitante'    => null,
                        'logo_visitante'   => null,
                        'color_visitante'  => null,
                        'fotos_visitante'  => null,
                        'estado'           => null,
                    ];

                    if ($filtro !== 'Streaming') {
                        $precio_p = $precios_evento[$tipo_ev]['presencial'] ?? 50.00;
                        if ($precio_p >= $precio_min && $precio_p <= $precio_max) {
                            $items[] = $base_ev + [
                                'id_item'      => 'e-' . $ev['id_evento'] . '-p',
                                'tipo_entrada' => 'Presencial',
                                'precio'       => $precio_p,
                                'disponibles'  => 500,
                                'destacado'    => $es_dest,
                            ];
                        }
                    }

                    if ($filtro === 'Todos') {
                        $precio_s = $precios_evento[$tipo_ev]['streaming'] ?? 9.99;
                        if ($precio_s >= $precio_min && $precio_s <= $precio_max) {
                            $items[] = $base_ev + [
                                'id_item'      => 'e-' . $ev['id_evento'] . '-s',
                                'tipo_entrada' => 'Streaming',
                                'precio'       => $precio_s,
                                'disponibles'  => 9999,
                                'destacado'    => 0,
                            ];
                        }
                    }
                }
            }

            echo json_encode(empty($items) ? 'empty' : $items);

        } catch (Exception $e) {
            echo json_encode('error');
        }
    break;

    case 'details_item':
        $id_raw = isset($_GET['id']) ? $_GET['id'] : '';

        try {
            $dao  = new DAOShop();
            $item = null;

            if (strpos($id_raw, 'p-') === 0) {
                $id = intval(substr($id_raw, 2));
                $p  = $dao->select_one_partido($id);
                if ($p) {
                    $item = [
                        'id_item'          => $id_raw,
                        'tipo_entrada'     => 'Streaming',
                        'titulo'           => $p['equipo_local'] . ' vs ' . $p['equipo_visitante'],
                        'fecha'            => $p['fecha'],
                        'hora'             => $p['hora'],
                        'estadio'          => $p['estadio'],
                        'ciudad'           => $p['ciudad'],
                        'equipo_local'     => $p['equipo_local'],
                        'equipo_visitante' => $p['equipo_visitante'],
                        'color_local'      => $p['color_local'],
                        'color_visitante'  => $p['color_visitante'],
                        'estado'           => $p['estado'],
                        'tipo_evento'      => null,
                        'descripcion'      => 'Retransmisión en directo o como replay desde cualquier dispositivo.',
                        'precio'           => $precio_streaming_partido,
                        'disponibles'      => 9999,
                    ];
                }

            } elseif (strpos($id_raw, 'e-') === 0) {
                $parts  = explode('-', $id_raw);
                $id     = intval($parts[1]);
                $tipo   = isset($parts[2]) ? $parts[2] : 'p';
                $ev     = $dao->select_one_evento($id);
                if ($ev) {
                    $tipo_ev  = $ev['tipo'];
                    $p_pres   = $precios_evento[$tipo_ev]['presencial'] ?? 50.00;
                    $p_stream = $precios_evento[$tipo_ev]['streaming']  ??  9.99;
                    $item = [
                        'id_item'      => $id_raw,
                        'tipo_entrada' => ($tipo === 'p') ? 'Presencial' : 'Streaming',
                        'titulo'       => $ev['nombre'],
                        'fecha'        => $ev['fecha_inicio'],
                        'hora'         => null,
                        'estadio'      => $ev['estadio'],
                        'ciudad'       => $ev['ciudad'],
                        'tipo_evento'  => $tipo_ev,
                        'descripcion'  => $ev['descripcion'],
                        'precio'       => ($tipo === 'p') ? $p_pres : $p_stream,
                        'disponibles'  => ($tipo === 'p') ? 500 : 9999,
                    ];
                }
            }

            echo json_encode($item ?: 'error');

        } catch (Exception $e) {
            echo json_encode('error');
        }
    break;

    case 'partido_detalle':
        $id = isset($_GET['id']) ? intval($_GET['id']) : 0;
        try {
            $dao  = new DAOShop();
            $data = $dao->select_partido_full($id);
            if ($data) {
                $data['precio']      = $precio_streaming_partido;
                $data['disponibles'] = 9999;
            }
            echo json_encode($data ?: 'error');
        } catch (Exception $e) {
            echo json_encode('error');
        }
    break;

    case 'filter_options':
        try {
            $con = connect::con();

            $stmt = $con->query("SELECT DISTINCT ciu.nombre FROM ciudades ciu ORDER BY ciu.nombre");
            $ciudades = array_column($stmt->fetchAll(PDO::FETCH_ASSOC), 'nombre');

            $stmt = $con->query("SELECT DISTINCT tipo FROM eventos ORDER BY tipo");
            $tipos = array_column($stmt->fetchAll(PDO::FETCH_ASSOC), 'tipo');

            $stmt = $con->query("SELECT nombre FROM equipos ORDER BY nombre");
            $equipos = array_column($stmt->fetchAll(PDO::FETCH_ASSOC), 'nombre');

            echo json_encode([
                'ciudades'   => $ciudades,
                'tipos'      => $tipos,
                'equipos'    => $equipos,
                'precio_max' => 350
            ]);
        } catch (Exception $e) {
            echo json_encode(['ciudades' => [], 'tipos' => [], 'equipos' => [], 'precio_max' => 350]);
        }
    break;

    default:
        echo json_encode('error');
    break;
}
