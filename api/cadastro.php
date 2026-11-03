
<?php
mysqli_report(MYSQLI_REPORT_OFF);

header("Access-Control-Allow-Origin: http://localhost:8081");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: text/plain; charset=UTF-8");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

include "conexao.php";

$nome = trim($_POST["nome"] ?? "");
$cpf = trim($_POST["cpf"] ?? "");
$nascimento = trim($_POST["nascimento"] ?? "");
$telefone = trim($_POST["telefone"] ?? "");
$email = trim($_POST["email"] ?? "");
$senha = trim($_POST["senha"] ?? "");
$tipo = trim($_POST["tipo"] ?? "");

if (
    empty($nome) ||
    empty($cpf) ||
    empty($nascimento) ||
    empty($telefone) ||
    empty($email) ||
    empty($senha) ||
    empty($tipo)
) {
    http_response_code(400);
    echo "campos_obrigatorios";
    exit;
}

// Verifica se o e-mail já existe.
$sqlVerifica = "SELECT id FROM usuarios WHERE email = ? LIMIT 1";
$stmtVerifica = $conexao->prepare($sqlVerifica);

if (!$stmtVerifica) {
    error_log("Erro ao preparar consulta de e-mail: " . $conexao->error);
    http_response_code(500);
    echo "erro_consulta";
    exit;
}

$stmtVerifica->bind_param("s", $email);

if (!$stmtVerifica->execute()) {
    error_log("Erro ao verificar e-mail: " . $stmtVerifica->error);
    http_response_code(500);
    echo "erro_consulta";
    $stmtVerifica->close();
    exit;
}

$resultadoVerifica = $stmtVerifica->get_result();

if (!$resultadoVerifica) {
    error_log("Erro ao obter resultado: " . $stmtVerifica->error);
    http_response_code(500);
    echo "erro_consulta";
    $stmtVerifica->close();
    exit;
}

if ($resultadoVerifica->num_rows > 0) {
    echo "email_duplicado";
    $stmtVerifica->close();
    $conexao->close();
    exit;
}

$stmtVerifica->close();

// Insere o usuário.
$sql = "INSERT INTO usuarios
        (nome, cpf, nascimento, telefone, email, senha, tipo)
        VALUES (?, ?, ?, ?, ?, ?, ?)";

$stmt = $conexao->prepare($sql);

if (!$stmt) {
    error_log("Erro ao preparar cadastro: " . $conexao->error);
    http_response_code(500);
    echo "erro_cadastro";
    exit;
}

$stmt->bind_param(
    "sssssss",
    $nome,
    $cpf,
    $nascimento,
    $telefone,
    $email,
    $senha,
    $tipo
);

if ($stmt->execute()) {
    echo "sucesso";
} else {
    error_log("Erro ao inserir usuário: " . $stmt->error);
    http_response_code(500);
    echo "erro_cadastro";
}

$stmt->close();
$conexao->close();
?>
