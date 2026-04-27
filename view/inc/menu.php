<?php $p = isset($_GET['page']) ? $_GET['page'] : ''; ?>

<a href="index.php" class="nav-brand">
  <span class="nav-brand__icon">🏀</span>
  <span class="nav-brand__name">Clutch<strong>Time</strong></span>
</a>

<nav class="nav-links">
  <a href="index.php?page=tienda"
     class="nav-link <?= $p === 'tienda' ? 'active' : '' ?>">Tienda</a>
</nav>

<a href="index.php?page=tienda" class="nav-cta">Comprar Entradas</a>
