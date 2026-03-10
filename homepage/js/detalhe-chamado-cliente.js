document.addEventListener("DOMContentLoaded", () => {

    verificarSessaoCliente();
    carregarNomeUsuario();
    inicializarPagina();

});


// Verifica se o usuário está logado como cliente
function verificarSessaoCliente(){

    const sessao = JSON.parse(localStorage.getItem("sessao"));

    if(!sessao){
        window.location.href = "login.html";
        return;
    }

    if(sessao.tipo !== "cliente"){
        window.location.href = "login.html";
    }

}


// Mostra o nome do usuário no header
function carregarNomeUsuario(){

    const sessao = JSON.parse(localStorage.getItem("sessao"));
    const userName = document.getElementById("userName");

    if(sessao && userName){
        userName.textContent = `Olá, ${sessao.nome}`;
    }

}


// Inicializa a página
function inicializarPagina(){

    console.log("Página de detalhes do chamado carregada");

    inicializarBotoes();

}


// Controla os botões da página
function inicializarBotoes(){

    const btnCancelar = document.getElementById("btnCancelarChamado");

    if(btnCancelar){

        btnCancelar.addEventListener("click", () => {

            const confirmar = confirm("Deseja realmente cancelar este chamado?");

            if(confirmar){
                alert("Chamado cancelado.");
            }

        });

    }

}