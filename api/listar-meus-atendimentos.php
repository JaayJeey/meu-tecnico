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

$tecnico_id = intval($_POST["tecnico_id"] ?? 0);

if ($tecnico_id <= 0) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Técnico inválido."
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
            u.nome AS cliente_nome
        FROM chamados c
        INNER JOIN usuarios u ON c.cliente_id = u.id
        WHERE c.tecnico_id = ?
        ORDER BY c.data_abertura DESC";

$stmt = $conexao->prepare($sql);

if (!$stmt) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Erro ao preparar consulta: " . $conexao->error
    ]);
    exit;
}

$stmt->bind_param("i", $tecnico_id);

if (!$stmt->execute()) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Erro ao executar consulta: " . $stmt->error
    ]);
    exit;
}

$resultado = $stmt->get_result();
$atendimentos = [];

while ($row = $resultado->fetch_assoc()) {
    $atendimentos[] = $row;
}

echo json_encode([
    "sucesso" => true,
    "atendimentos" => $atendimentos
]);

$stmt->close();
$conexao->close();
?>