<?php

$origensPermitidas = [
    "http://localhost:8081",
    "http://127.0.0.1:8081",
    "http://localhost",
    "http://127.0.0.1"
];

$origem = $_SERVER["HTTP_ORIGIN"] ?? "";

if (in_array($origem, $origensPermitidas, true)) {
    header("Access-Control-Allow-Origin: " . $origem);
    header("Vary: Origin");
}

header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

// Trata as requisições de verificação do navegador.
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);

    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Método inválido."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

include "conexao.php";

// Aceita os dois nomes utilizados durante o desenvolvimento.
$cliente_id = intval(
    $_POST["cliente_id"] ?? $_POST["id_cliente"] ?? 0
);

if ($cliente_id <= 0) {
    http_response_code(400);

    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Cliente inválido."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

$sql = "SELECT
            id,
            titulo,
            descricao,
            categoria,
            urgencia,
            cidade,
            modalidade,
            orcamento,
            contato_preferido,
            status,
            data_abertura
        FROM chamados
        WHERE cliente_id = ?
        ORDER BY data_abertura DESC";

$stmt = $conexao->prepare($sql);

if (!$stmt) {
    http_response_code(500);

    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Erro ao preparar consulta."
    ], JSON_UNESCAPED_UNICODE);

    $conexao->close();
    exit;
}

$stmt->bind_param("i", $cliente_id);
$stmt->execute();

$resultado = $stmt->get_result();

$chamados = [];

while ($row = $resultado->fetch_assoc()) {
    $chamados[] = $row;
}

echo json_encode([
    "sucesso" => true,
    "chamados" => $chamados
], JSON_UNESCAPED_UNICODE);

$stmt->close();
$conexao->close();

?>