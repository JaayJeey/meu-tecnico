
<?php
$origensPermitidas = [
    "http://localhost:8081",
    "http://127.0.0.1:8081",
    "http://localhost",
    "http://127.0.0.1"
];

$origem = $_SERVER["HTTP_ORIGIN"] ?? "";

if (in_array($origem, $origensPermitidas, true)) {
    header("Access-Control-Allow-Origin: " . $origem);
    header("Vary: Origin");
}

header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Método não permitido."
    ]);
    exit;
}

include "conexao.php";

$email = trim($_POST["email"] ?? "");
$senha = trim($_POST["senha"] ?? "");

if (empty($email) || empty($senha)) {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Dados inválidos."
    ]);
    exit;
}

$sql = "SELECT id, nome, tipo FROM usuarios
        WHERE email = ? AND senha = ? LIMIT 1";

$stmt = $conexao->prepare($sql);

if (!$stmt) {
    http_response_code(500);
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Erro ao preparar login."
    ]);
    exit;
}

$stmt->bind_param("ss", $email, $senha);
$stmt->execute();
$resultado = $stmt->get_result();

if ($resultado->num_rows > 0) {
    $usuario = $resultado->fetch_assoc();

    echo json_encode([
        "sucesso" => true,
        "id" => $usuario["id"],
        "nome" => $usuario["nome"],
        "tipo" => $usuario["tipo"]
    ]);
} else {
    echo json_encode([
        "sucesso" => false,
        "mensagem" => "E-mail ou senha incorretos."
    ]);
}

$stmt->close();
$conexao->close();
?>
