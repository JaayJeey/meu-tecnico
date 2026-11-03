<?php

// Configuração CORS para o ambiente de desenvolvimento.
$origensPermitidas = [
    "http://localhost:8081",
    "http://127.0.0.1:8081"
];

$origem = $_SERVER["HTTP_ORIGIN"] ?? "";

if (in_array($origem, $origensPermitidas, true)) {
    header("Access-Control-Allow-Origin: " . $origem);
}

header("Vary: Origin");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Accept");

// Responde à verificação CORS do navegador.
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

include "conexao.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Método inválido."
    ]);
    exit;
}

$sql = "SELECT id, titulo, descricao, categoria, urgencia, cidade, modalidade, orcamento, contato_preferido, status, data_abertura
        FROM chamados
        WHERE status = 'aberto' AND (tecnico_id IS NULL OR tecnico_id = 0)
        ORDER BY data_abertura DESC";

$resultado = $conexao->query($sql);

if (!$resultado) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Erro ao buscar chamados: " . $conexao->error
    ]);
    exit;
}

$chamados = [];

while ($row = $resultado->fetch_assoc()) {
    $chamados[] = $row;
}

echo json_encode([
    "sucesso" => true,
    "chamados" => $chamados
]);

$conexao->close();

?>