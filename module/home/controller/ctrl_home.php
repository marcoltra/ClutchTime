<?php
$path = $_SERVER['DOCUMENT_ROOT'] . '/clutchtime_v5/';
include($path . "module/home/model/DAOHome.php");

switch ($_GET['op'] ?? '') {
case 'view':
        include("module/home/view/home.html");
        break;
case 'Carrousel_Eventos':
            try{
                $daohome = new DAOHome();
                $SelectEvento = $daohome->select_all_eventos();
            } catch(Exception $e){
                echo json_encode("error");
            }
            
            if(!empty($SelectEvento)){
                echo json_encode($SelectEvento); 
            }
            else{
                echo json_encode("error");
            }
        break;
        
case 'homePageCiudades':

        try{
            $daohome = new DAOHome();
            $selectCiudades = $daohome->select_all_ciudades();
        } catch(Exception $e){
            echo json_encode("error");
        }
            
        if(!empty($selectCiudades)){
            echo json_encode($selectCiudades); 
        }
        else{
            echo json_encode("error");
        }
        break;


case 'homePageCategorias':

        try{
            $daohome = new DAOHome();
            $SelectCategory = $daohome->select_all_categorias();
        } catch(Exception $e){
            echo json_encode("error");
        }
            
        if(!empty($SelectCategory)){
            echo json_encode($SelectCategory); 
        }
        else{
            echo json_encode("error");
        }
        break;

case 'homePageEquipos':

        try{
            $daohome = new DAOHome();
            $SelectEquipos = $daohome->select_all_equipos();
        } catch(Exception $e){
            echo json_encode("error");
        }
            
        if(!empty($SelectEquipos)){
            echo json_encode($SelectEquipos); 
        }
        else{
            echo json_encode("error");
        }
        break;


case 'homePagePartidos':

        try{
            $daohome = new DAOHome();
            $SelectPartidos = $daohome->select_all_Partidos();
        } catch(Exception $e){
            echo json_encode("error");
        }
            
        if(!empty($SelectPartidos)){
            echo json_encode($SelectPartidos); 
        }
        else{
            echo json_encode("error");
        }
        break;

}