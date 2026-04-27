<?php
    $page = isset($_GET['page']) ? $_GET['page'] : '';
	if ($page === "controller_home" || $page === "") {
		include("view/inc/top_page_home.php");
	} elseif ($page === "tienda") {
		include("view/inc/top_page_tienda.php");
	} else {
		include("view/inc/top_page.php");
	}
	session_start();
?>
<div id="wrapper">		
    <div id="header">    	
    	<?php
    	    include("view/inc/header.php");
    	?>        
    </div>  
    <div id="menu">
		<?php
		    include("view/inc/menu.php");
		?>
    </div>	
    <div id="">
    	<?php 
		    include("view/inc/pages.php"); 
		?>        
        <br style="clear:both;" />
    </div>
    <div id="footer">   	   
	    <?php
	        include("view/inc/footer.php");
	    ?>        
    </div>
</div>
<?php
    include("view/inc/bottom_page.php");
?>
    