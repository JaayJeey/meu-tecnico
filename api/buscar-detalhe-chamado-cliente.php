<?php

// Permite a comunicação com o aplicativo Expo Web.
$origensPermitidas = [
    "http://localhost:8081"
];

$origem = $_SERVER["HTTP_ORIGIN"] ?? "";

if (in_array($origem, $origensPermitidas, true)) {
    header("Access-Control-Allow-Origin: " . $origem);
    header("Vary: Origin");
}

header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Accept");

// Responde à verificação CORS do navegador.
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

header("Content-Type: application/json; charset=UTF-8");

include "conexao.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Método inválido."
    ]);
    exit;
}

$chamado_id = intval($_POST["chamado_id"] ?? 0);
$tecnico_id = intval($_POST["tecnico_id"] ?? 0);

if ($chamado_id <= 0) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Chamado inválido."
    ]);
    exit;
}

$sql = "SELECT 
            c.id,
            c.titulo,
            c.descricao,
            c.categoria,
            c.urgencia,
            c.cidade,
            c.modalidade,
            c.orcamento,
            c.contato_preferido,
            c.status,
            c.data_abertura,
            c.tecnico_id,
            u.nome AS cliente_nome
        FROM chamados c
        INNER JOIN usuarios u ON c.cliente_id = u.id
        WHERE c.id = ?
        LIMIT 1";

$stmt = $conexao->prepare($sql);

if (!$stmt) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Erro ao preparar consulta: " . $conexao->error
    ]);
    exit;
}

$stmt->bind_param("i", $chamado_id);

if (!$stmt->execute()) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Erro ao executar consulta: " . $stmt->error
    ]);
    exit;
}

$resultado = $stmt->get_result();

if ($resultado->num_rows === 0) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Chamado não encontrado."
    ]);

    $stmt->close();
    $conexao->close();
    exit;
}

$chamado = $resultado->fetch_assoc();

echo json_encode([
    "sucesso" => true,
    "chamado" => $chamado
]);

$stmt->close();
$conexao->close();

?>