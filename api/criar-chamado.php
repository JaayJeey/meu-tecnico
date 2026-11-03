
<?php

// Origens autorizadas para comunicação com o aplicativo.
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

// Trata a requisição de verificação do navegador.
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

// Aceita somente requisições POST.
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);

    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Método inválido."
    ]);

    exit;
}

include "conexao.php";

// Recebe os dados enviados pelo aplicativo.
$titulo = trim($_POST["titulo"] ?? "");
$descricao = trim($_POST["descricao"] ?? "");
$categoria = trim($_POST["categoria"] ?? "");
$urgencia = trim($_POST["urgencia"] ?? "");
$cidade = trim($_POST["localizacao"] ?? "");
$modalidade = trim($_POST["modalidade"] ?? "");
$orcamento = trim($_POST["orcamento"] ?? "");
$contato_preferido = trim($_POST["contato"] ?? "");
$cliente_id = intval($_POST["id_cliente"] ?? 0);

// Valida os campos obrigatórios.
if (
    empty($titulo) ||
    empty($descricao) ||
    empty($categoria) ||
    empty($urgencia) ||
    empty($cidade) ||
    empty($modalidade) ||
    empty($contato_preferido) ||
    $cliente_id <= 0
) {
    http_response_code(400);

    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Preencha todos os campos obrigatórios."
    ]);

    exit;
}

// Insere o chamado no banco de dados.
$sql = "INSERT INTO chamados
        (titulo, descricao, categoria, urgencia, cidade, modalidade, orcamento, contato_preferido, status, cliente_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'aberto', ?)";

$stmt = $conexao->prepare($sql);

if (!$stmt) {
    error_log("Erro ao preparar chamado: " . $conexao->error);

    http_response_code(500);

    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Erro ao preparar o chamado."
    ]);

    exit;
}

// Vincula os parâmetros à consulta.
$stmt->bind_param(
    "ssssssssi",
    $titulo,
    $descricao,
    $categoria,
    $urgencia,
    $cidade,
    $modalidade,
    $orcamento,
    $contato_preferido,
    $cliente_id
);

// Executa a gravação.
if ($stmt->execute()) {
    http_response_code(201);

    echo json_encode([
        "sucesso" => true,
        "mensagem" => "Chamado aberto com sucesso.",
        "id_chamado" => $stmt->insert_id
    ]);
} else {
    error_log("Erro ao salvar chamado: " . $stmt->error);

    http_response_code(500);

    echo json_encode([
        "sucesso" => false,
        "mensagem" => "Erro ao salvar o chamado."
    ]);
}

$stmt->close();
$conexao->close();

?>
