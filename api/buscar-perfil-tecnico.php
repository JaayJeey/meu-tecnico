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

$sql = "SELECT id, nome, cpf, nascimento, telefone, email, tipo
        FROM usuarios
        WHERE id = ? AND tipo = 'tecnico'
        LIMIT 1";

$stmt = $conexao->prepare($sql);

if (!$stmt) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Erro ao preparar consulta."
    ]);
    exit;
}

$stmt->bind_param("i", $tecnico_id);
$stmt->execute();
$resultado = $stmt->get_result();

if ($resultado->num_rows === 0) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Técnico não encontrado."
    ]);
    $stmt->close();
    $conexao->close();
    exit;
}

$tecnico = $resultado->fetch_assoc();

echo json_encode([
    "sucesso" => true,
    "tecnico" => $tecnico
]);

$stmt->close();
$conexao->close();
?>