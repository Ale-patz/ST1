<?php
require_once __DIR__ . '/conexion.php';
header('Content-Type: application/json; charset=utf-8');

try {
    $conexion = conectarBaseDatos();
    $consulta = $conexion->query(
        'SELECT id, cliente, horario, subtotal, descuento, total
         FROM pedidos
         ORDER BY id DESC'
    );
    $filas = $consulta->fetch_all(MYSQLI_ASSOC);
    echo json_encode($filas, JSON_UNESCAPED_UNICODE);
} catch (Throwable $error) {
    http_response_code(500);
    error_log($error->getMessage());
    echo json_encode(['error' => 'Error al consultar pedidos']);
}

