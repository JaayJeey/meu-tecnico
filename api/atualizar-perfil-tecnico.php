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

$id = intval($_POST["id"] ?? 0);
$nome = trim($_POST["nome"] ?? "");
$cpf = trim($_POST["cpf"] ?? "");
$nascimento = trim($_POST["nascimento"] ?? "");
$telefone = trim($_POST["telefone"] ?? "");
$email = trim($_POST["email"] ?? "");

if ($id <= 0 || empty($nome) || empty($cpf) || empty($nascimento) || empty($telefone) || empty($email)) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Preencha todos os campos obrigatórios."
    ]);
    exit;
}

$sqlVerifica = "SELECT id FROM usuarios WHERE email = ? AND id <> ? LIMIT 1";
$stmtVerifica = $conexao->prepare($sqlVerifica);

if (!$stmtVerifica) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Erro ao verificar e-mail."
    ]);
    exit;
}

$stmtVerifica->bind_param("si", $email, $id);
$stmtVerifica->execute();
$resultadoVerifica = $stmtVerifica->get_result();

if ($resultadoVerifica->num_rows > 0) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Este e-mail já está em uso."
    ]);
    $stmtVerifica->close();
    $conexao->close();
    exit;
}

$stmtVerifica->close();

$sql = "UPDATE usuarios
        SET nome = ?, cpf = ?, nascimento = ?, telefone = ?, email = ?
        WHERE id = ? AND tipo = 'tecnico'";

$stmt = $conexao->prepare($sql);

if (!$stmt) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Erro ao preparar atualização."
    ]);
    exit;
}

$stmt->bind_param("sssssi", $nome, $cpf, $nascimento, $telefone, $email, $id);

if ($stmt->execute()) {
    echo json_encode([
        "sucesso" => true,
        "mensagem" => "Perfil atualizado com sucesso."
    ]);
} else {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Erro ao atualizar perfil."
    ]);
}

$stmt->close();
$conexao->close();
?>