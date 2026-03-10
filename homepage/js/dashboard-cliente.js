document.addEventListener("DOMContentLoaded", () => {

    verificarSessaoCliente();
    carregarNomeUsuario();
    inicializarDashboard();

});

function verificarSessaoCliente(){

    const sessao = JSON.parse(localStorage.getItem("sessao"));

    if(!sessao){
        window.location.href ="login.html";
        return;
    }

    if(sessao.tipo !== "cliente"){
        window.location.href ="login.html";
    }

}

function carregarNomeUsuario(){

    const sessao = JSON.parse(localStorage.getItem("sessao"));
    const userName = document.getElementById("userName");

    if(sessao && userName){
        userName.textContent = `Olá, ${sessao.nome}`;
    }

}

function inicializarDashboard(){

    console.log("Dashboard do cliente carregado");

    carregarChamadosCliente();
    inicializarBotoes();

}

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

function carregarChamadosCliente(){

    const chamados = JSON.parse(localStorage.getItem("chamados")) || [];

    console.log("Chamados encontrados:", chamados);

}