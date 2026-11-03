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

if ($chamado_id <= 0) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Chamado inválido."
    ]);
    exit;
}

$sql = "SELECT id, tipo, mensagem, data_registro
        FROM historico_chamado
        WHERE chamado_id = ?
        ORDER BY data_registro DESC";

$stmt = $conexao->prepare($sql);

if (!$stmt) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Erro ao preparar consulta."
    ]);
    exit;
}

$stmt->bind_param("i", $chamado_id);
$stmt->execute();
$resultado = $stmt->get_result();

$historico = [];

while ($row = $resultado->fetch_assoc()) {
    $historico[] = $row;
}

echo json_encode([
    "sucesso" => true,
    "historico" => $historico
]);

$stmt->close();
$conexao->close();
?>