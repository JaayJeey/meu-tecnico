<?php
$host = "localhost";
$usuario = "root";
$senha = "";
$banco = "meu_tecnico";

$conexao = new mysqli($host, $usuario, $senha, $banco);

if ($conexao->connect_error) {
    http_response_code(500);
    die("Erro na conexão com o banco de dados.");
}

$conexao->set_charset("utf8");
?>