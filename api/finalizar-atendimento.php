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
$data_hora = trim($_POST["data_hora"] ?? "");
$valor = trim($_POST["valor"] ?? "");
$forma_pgto = trim($_POST["forma_pgto"] ?? "");
$feito = trim($_POST["feito"] ?? "");
$observacoes = trim($_POST["observacoes"] ?? "");

if ($chamado_id <= 0 || empty($status) || empty($data_hora) || empty($feito)) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Preencha os campos obrigatórios."
    ]);
    exit;
}

$statusPermitidos = ["finalizado", "cancelado"];

if (!in_array($status, $statusPermitidos)) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Status inválido para finalização."
    ]);
    exit;
}

$conexao->begin_transaction();

try {
    $sqlUpdateChamado = "UPDATE chamados SET status = ? WHERE id = ?";
    $stmtUpdate = $conexao->prepare($sqlUpdateChamado);

    if (!$stmtUpdate) {
        throw new Exception("Erro ao preparar atualização do chamado: " . $conexao->error);
    }

    $stmtUpdate->bind_param("si", $status, $chamado_id);

    if (!$stmtUpdate->execute()) {
        throw new Exception("Erro ao atualizar status do chamado.");
    }

    $stmtUpdate->close();

    $sqlInsertFinalizacao = "INSERT INTO finalizacoes_atendimento
    (chamado_id, status_final, data_hora_finalizacao, valor_final, forma_pagamento, servico_realizado, observacoes)
    VALUES (?, ?, ?, ?, ?, ?, ?)";

    $stmtInsert = $conexao->prepare($sqlInsertFinalizacao);

    if (!$stmtInsert) {
        throw new Exception("Erro ao preparar gravação da finalização: " . $conexao->error);
    }

    $stmtInsert->bind_param(
        "issssss",
        $chamado_id,
        $status,
        $data_hora,
        $valor,
        $forma_pgto,
        $feito,
        $observacoes
    );

    if (!$stmtInsert->execute()) {
        throw new Exception("Erro ao salvar os dados da finalização.");
    }

    $stmtInsert->close();

    $conexao->commit();

    echo json_encode([
        "sucesso" => true,
        "mensagem" => "Atendimento finalizado com sucesso."
    ]);

} catch (Exception $e) {
    $conexao->rollback();

    echo json_encode([
        "sucesso" => false,
        "mensagem" => $e->getMessage()
    ]);
}

$conexao->close();
?>