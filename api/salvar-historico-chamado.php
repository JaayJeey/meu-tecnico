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
$tipo = trim($_POST["tipo"] ?? "");
$mensagem = trim($_POST["mensagem"] ?? "");

if ($chamado_id <= 0 || empty($tipo) || empty($mensagem)) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Dados inválidos."
    ]);
    exit;
}

$sql = "INSERT INTO historico_chamado (chamado_id, tipo, mensagem)
        VALUES (?, ?, ?)";

$stmt = $conexao->prepare($sql);

if (!$stmt) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Erro ao preparar inserção."
    ]);
    exit;
}

$stmt->bind_param("iss", $chamado_id, $tipo, $mensagem);

if ($stmt->execute()) {
    echo json_encode([
        "sucesso" => true,
        "mensagem" => "Histórico salvo com sucesso."
    ]);
} else {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Erro ao salvar histórico."
    ]);
}

$stmt->close();
$conexao->close();
?>