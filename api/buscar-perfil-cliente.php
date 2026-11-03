<?php
header("Content-Type: application/json; charset=UTF-8");
include "conexao.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Método inválido."
    ]);
    exit;
}

$cliente_id = intval($_POST["cliente_id"] ?? 0);

if ($cliente_id <= 0) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Cliente inválido."
    ]);
    exit;
}

$sql = "SELECT id, nome, cpf, nascimento, telefone, email, tipo
        FROM usuarios
        WHERE id = ? AND tipo = 'cliente'
        LIMIT 1";

$stmt = $conexao->prepare($sql);

if (!$stmt) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Erro ao preparar consulta."
    ]);
    exit;
}

$stmt->bind_param("i", $cliente_id);
$stmt->execute();
$resultado = $stmt->get_result();

if ($resultado->num_rows === 0) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Cliente não encontrado."
    ]);
    $stmt->close();
    $conexao->close();
    exit;
}

$cliente = $resultado->fetch_assoc();

echo json_encode([
    "sucesso" => true,
    "cliente" => $cliente
]);

$stmt->close();
$conexao->close();
?>