
<?php
require_once __DIR__ . '/guardar_pedido.php';

$catalogo = [
    'tortilla_maiz'   => ['nombre' => 'Tortilla de maíz', 'precio' => 22.00],
    'tortilla_harina' => ['nombre' => 'Tortilla de harina', 'precio' => 38.00],
    'tostadas'        => ['nombre' => 'Tostadas', 'precio' => 25.00],
    'masa'            => ['nombre' => 'Masa', 'precio' => 18.00],
];

$error = '';
$detalle = [];
$subtotal = 0;

$nombre = $_POST['cliente'] ?? '';
$cliente = is_string($nombre) ? trim($nombre) : '';
$horario = $_POST['horario'] ?? '12:00';
$cantidades = $_POST['cantidades'] ?? [];

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    $error = 'Confirma el pedido desde Productos.';
} elseif ($cliente === '' || !preg_match('/^.{1,60}$/us', $cliente)) {
    $error = 'Escribe un nombre de hasta 60 caracteres.';
} elseif (!is_array($cantidades)) {
    $error = 'Revisa las cantidades del pedido.';
}

if ($error === '') {
    foreach ($cantidades as $clave => $valor) {
        $cantidad = is_string($valor) && $valor === '' ? 0
            : filter_var($valor, FILTER_VALIDATE_INT, [
                'options' => ['min_range' => 0, 'max_range' => 9999],
            ]);
        if (!isset($catalogo[$clave]) || $cantidad === false) {
            $error = 'Revisa los productos y las cantidades.';
            break;
        }
        if ($cantidad === 0) {
            continue;
        }
        $producto = $catalogo[$clave];
        $importe = round($cantidad * $producto['precio'], 2);
        $subtotal += $importe;
        $detalle[] = [
            'producto' => $producto['nombre'],
            'cantidad' => $cantidad,
            'importe' => $importe,
            'precio_unitario' => $producto['precio'],
        ];
    }
    if ($error === '' && $detalle === []) {
        $error = 'Agrega al menos un producto.';
    }
}

$subtotal = round($subtotal, 2);
$descuento = $subtotal >= 300 ? round($subtotal * 0.10, 2) : 0;
$total = round($subtotal - $descuento, 2);
$folio = null;

if ($error === '') {
    try {
        $folio = guardarPedido(
            $cliente,
            $horario,
            $subtotal,
            $descuento,
            $total,
            $detalle
        );
    } catch (Throwable $fallo) {
        error_log($fallo->getMessage());
        http_response_code(500);
        $error = 'El pedido no se pudo guardar.';
    }
}
?>
<!doctype html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <title>Tortillería | Pedido</title>
    <link rel="stylesheet" href="estilos.css">
</head>
<body>
    <main>
        <h1>Resumen del pedido</h1>
        <?php if ($error !== ''): ?>
            <p class="aviso"><?= htmlspecialchars($error, ENT_QUOTES, 'UTF-8') ?></p>
        <?php else: ?>
            <p>Pedido guardado. Folio #<?= (int) $folio ?></p>
            <p>Cliente: <?= htmlspecialchars($cliente, ENT_QUOTES, 'UTF-8') ?></p>
            <p>Entrega/Horario: <?= htmlspecialchars($horario, ENT_QUOTES, 'UTF-8') ?></p>
            <ul>
                <?php foreach ($detalle as $linea): ?>
                    <li><?= (int) $linea['cantidad'] ?> ×
                        <?= htmlspecialchars($linea['producto'], ENT_QUOTES, 'UTF-8') ?>
                        - $<?= number_format($linea['importe'], 2) ?></li>
                <?php endforeach; ?>
            </ul>
            <p>Subtotal: $<?= number_format($subtotal, 2) ?></p>
            <p>Descuento: $<?= number_format($descuento, 2) ?></p>
            <p>Total: $<?= number_format($total, 2) ?></p>
        <?php endif; ?>
        <a class="btn" href="index.html">Volver a Productos</a>
    </main>
</body>
</html>

