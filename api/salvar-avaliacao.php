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
$tecnico_id = intval($_POST["tecnico_id"] ?? 0);
$nota = intval($_POST["nota"] ?? 0);
$pontualidade = trim($_POST["pontualidade"] ?? "");
$comunicacao = trim($_POST["comunicacao"] ?? "");
$qualidade = trim($_POST["qualidade"] ?? "");
$transparencia = trim($_POST["transparencia"] ?? "");
$recomendacao = trim($_POST["recomendacao"] ?? "");
$comentario = trim($_POST["comentario"] ?? "");

if (
    $chamado_id <= 0 ||
    $cliente_id <= 0 ||
    $tecnico_id <= 0 ||
    $nota <= 0 ||
    empty($pontualidade) ||
    empty($comunicacao) ||
    empty($qualidade) ||
    empty($transparencia) ||
    empty($recomendacao)
) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Preencha os campos obrigatórios."
    ]);
    exit;
}

$sqlVerifica = "SELECT id FROM avaliacoes WHERE chamado_id = ? LIMIT 1";
$stmtVerifica = $conexao->prepare($sqlVerifica);

if (!$stmtVerifica) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Erro ao preparar verificação: " . $conexao->error
    ]);
    exit;
}

$stmtVerifica->bind_param("i", $chamado_id);
$stmtVerifica->execute();
$resultadoVerifica = $stmtVerifica->get_result();

if ($resultadoVerifica->num_rows > 0) {
    $stmtVerifica->close();
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Este chamado já foi avaliado."
    ]);
    $conexao->close();
    exit;
}

$stmtVerifica->close();

$sql = "INSERT INTO avaliacoes
(chamado_id, cliente_id, tecnico_id, nota, pontualidade, comunicacao, qualidade, transparencia, recomendacao, comentario)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

$stmt = $conexao->prepare($sql);

if (!$stmt) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Erro ao preparar avaliação: " . $conexao->error
    ]);
    exit;
}

$stmt->bind_param(
    "iiiissssss",
    $chamado_id,
    $cliente_id,
    $tecnico_id,
    $nota,
    $pontualidade,
    $comunicacao,
    $qualidade,
    $transparencia,
    $recomendacao,
    $comentario
);

if ($stmt->execute()) {
    echo json_encode([
        "sucesso" => true,
        "mensagem" => "Avaliação enviada com sucesso."
    ]);
} else {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Erro ao salvar avaliação."
    ]);
}

$stmt->close();
$conexao->close();
?>