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

$chamado_id = intval($_POST["chamado_id"] ?? 0);
$cliente_id = intval($_POST["cliente_id"] ?? 0);

if ($chamado_id <= 0 || $cliente_id <= 0) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Dados inválidos."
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
            c.cliente_id,
            c.tecnico_id,
            ut.nome AS tecnico_nome
        FROM chamados c
        LEFT JOIN usuarios ut ON c.tecnico_id = ut.id
        WHERE c.id = ? AND c.cliente_id = ?
        LIMIT 1";

$stmt = $conexao->prepare($sql);

if (!$stmt) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Erro ao preparar consulta: " . $conexao->error
    ]);
    exit;
}

$stmt->bind_param("ii", $chamado_id, $cliente_id);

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