<?php
	switch($_GET['page'] ?? ''){
		case "homepage";
			include("module/inicio/view/home.html");
			break;
		case "controller_home";
			include("module/home/controller/ctrl_home.php");
			break;
		case "tienda";
			include("module/1_shop/ctrl/ctrl_shop.php");
			break;
		case "services";
			include("module/services/".$_GET['page'].".php");
			break;
		case "aboutus";
			include("module/aboutus/".$_GET['page'].".php");
			break;
		case "contactus";
			include("module/contact/".$_GET['page'].".php");
			break;
		case "404";
			include("view/inc/error".$_GET['page'].".php");
			break;
		case "503";
			include("view/inc/error".$_GET['page'].".php");
			break;
		default;
			$_GET['op'] = 'view';
			include("module/home/controller/ctrl_home.php");
			break;
	}
?>