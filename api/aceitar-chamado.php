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
$tecnico_id = intval($_POST["tecnico_id"] ?? 0);

if ($chamado_id <= 0 || $tecnico_id <= 0) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Dados inválidos."
    ]);
    exit;
}

$sqlVerifica = "SELECT id, status, tecnico_id FROM chamados WHERE id = ? LIMIT 1";
$stmtVerifica = $conexao->prepare($sqlVerifica);

if (!$stmtVerifica) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Erro ao preparar verificação."
    ]);
    exit;
}

$stmtVerifica->bind_param("i", $chamado_id);
$stmtVerifica->execute();
$resultado = $stmtVerifica->get_result();

if ($resultado->num_rows === 0) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Chamado não encontrado."
    ]);
    $stmtVerifica->close();
    $conexao->close();
    exit;
}

$chamado = $resultado->fetch_assoc();
$stmtVerifica->close();

if ($chamado["status"] !== "aberto") {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Esse chamado não está mais disponível."
    ]);
    $conexao->close();
    exit;
}

$sqlUpdate = "UPDATE chamados SET tecnico_id = ?, status = 'andamento' WHERE id = ?";
$stmtUpdate = $conexao->prepare($sqlUpdate);

if (!$stmtUpdate) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Erro ao preparar atualização."
    ]);
    $conexao->close();
    exit;
}

$stmtUpdate->bind_param("ii", $tecnico_id, $chamado_id);

if ($stmtUpdate->execute()) {
    echo json_encode([
        "sucesso" => true,
        "mensagem" => "Chamado aceito com sucesso."
    ]);
} else {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Erro ao aceitar chamado."
    ]);
}

$stmtUpdate->close();
$conexao->close();
?>