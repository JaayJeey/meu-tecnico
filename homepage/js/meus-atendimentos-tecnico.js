document.addEventListener("DOMContentLoaded", () => {

    verificarSessaoTecnico();
    carregarNomeUsuario();
    inicializarPagina();

});


function verificarSessaoTecnico(){

    const sessao = JSON.parse(localStorage.getItem("sessao")) || null;

    if(!sessao){
        window.location.href = "login.html";
        return;
    }

    if(sessao.tipo !== "tecnico"){
        window.location.href = "login.html";
    }

}


function carregarNomeUsuario(){

    const sessao = JSON.parse(localStorage.getItem("sessao")) || null;
    const userName = document.getElementById("userName");

    if(sessao && userName){
        userName.textContent = `Olá, ${sessao.nome}`;
    }

}


function inicializarPagina(){

    console.log("Página Meus Atendimentos carregada");

    inicializarBotoes();

}


function inicializarBotoes(){

    const botoesFinalizar = document.querySelectorAll(".btn-danger");

    botoesFinalizar.forEach(botao => {

        botao.addEventListener("click", () => {

            const confirmar = confirm("Deseja realmente finalizar/cancelar este atendimento?");

            if(confirmar){

                alert("Ação registrada.");

            }

        });

    });

}