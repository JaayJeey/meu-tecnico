document.addEventListener("DOMContentLoaded", () => {

    verificarSessaoTecnico();
    carregarNomeUsuario();
    inicializarPagina();

});


function verificarSessaoTecnico(){

    const sessao = JSON.parse(localStorage.getItem("sessao"));

    if(!sessao){
        window.location.href = "login.html";
        return;
    }

    if(sessao.tipo !== "tecnico"){
        window.location.href = "login.html";
    }

}


function carregarNomeUsuario(){

    const sessao = JSON.parse(localStorage.getItem("sessao"));
    const userName = document.getElementById("userName");

    if(sessao && userName){
        userName.textContent = `Olá, ${sessao.nome}`;
    }

}


function inicializarPagina(){

    console.log("Detalhe chamado técnico carregado");

    inicializarBotoes();

}


function inicializarBotoes(){

    const btnAceitar = document.getElementById("btnAceitarChamado");
    const btnRecusar = document.getElementById("btnRecusarChamado");
    const btnAndamento = document.getElementById("btnAndamento");
    const btnFinalizado = document.getElementById("btnFinalizado");


    if(btnAceitar){
        btnAceitar.addEventListener("click", () => {

            const confirmar = confirm("Deseja aceitar este chamado?");

            if(confirmar){
                alert("Chamado aceito.");
            }

        });
    }


    if(btnRecusar){
        btnRecusar.addEventListener("click", () => {

            const confirmar = confirm("Deseja recusar este chamado?");

            if(confirmar){
                alert("Chamado recusado.");
            }

        });
    }


    if(btnAndamento){
        btnAndamento.addEventListener("click", () => {

            alert("Status alterado para: Em andamento");

        });
    }


    if(btnFinalizado){
        btnFinalizado.addEventListener("click", () => {

            alert("Atendimento finalizado.");

        });
    }

}