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
$status = trim($_POST["status"] ?? "");

if ($chamado_id <= 0 || empty($status)) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Dados inválidos."
    ]);
    exit;
}

$statusPermitidos = ["finalizado", "cancelado", "agendado", "andamento"];

if (!in_array($status, $statusPermitidos)) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Status não permitido."
    ]);
    exit;
}

$sql = "UPDATE chamados SET status = ? WHERE id = ?";
$stmt = $conexao->prepare($sql);

if (!$stmt) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Erro ao preparar atualização: " . $conexao->error
    ]);
    exit;
}

$stmt->bind_param("si", $status, $chamado_id);

if ($stmt->execute()) {
    echo json_encode([
        "sucesso" => true,
        "mensagem" => "Status atualizado com sucesso."
    ]);
} else {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Erro ao atualizar status."
    ]);
}

$stmt->close();
$conexao->close();
?>