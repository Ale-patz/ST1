<?php
require_once __DIR__ . '/conexion.php';
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Método no permitido']);
    exit;
}

$id = filter_input(INPUT_POST, 'id', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
$cliente = trim((string) ($_POST['cliente'] ?? ''));
$horario = trim((string) ($_POST['horario'] ?? '12:00'));

if ($id === false || $id === null) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Folio inválido']);
    exit;
}

if ($cliente === '' || mb_strlen($cliente) > 60) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Nombre inválido']);
    exit;
}

if ($horario === '') {
    $horario = '12:00';
}

try {
    $conexion = conectarBaseDatos();
    $stmt = $conexion->prepare(
        'UPDATE pedidos
         SET cliente = ?, horario = ?
         WHERE id = ?'
    );
    $stmt->bind_param('ssi', $cliente, $horario, $id);
    $stmt->execute();

    echo json_encode(['ok' => true]);
} catch (Throwable $error) {
    http_response_code(500);
    error_log($error->getMessage());
    echo json_encode(['ok' => false, 'error' => 'No se pudo actualizar']);
}

