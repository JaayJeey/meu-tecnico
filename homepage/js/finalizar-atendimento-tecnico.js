document.addEventListener("DOMContentLoaded", () => {

    verificarSessaoTecnico();
    carregarNomeUsuario();
    inicializarFormulario();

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


function inicializarFormulario(){

    const formulario = document.getElementById("formFinalizar");

    if(!formulario){
        return;
    }

    formulario.addEventListener("submit", function(event){

        event.preventDefault();

        const statusFinal = document.getElementById("statusFinal").value;
        const dataHora = document.getElementById("dataHora").value;
        const valor = document.getElementById("valor").value;
        const formaPgto = document.getElementById("formaPgto").value;
        const feito = document.getElementById("feito").value;
        const observacoes = document.getElementById("observacoes").value;
        const confirmacao = document.getElementById("confirmacaoServico").checked;


        if(!statusFinal || !dataHora || !feito){
            alert("Preencha os campos obrigatórios.");
            return;
        }


        if(!confirmacao){
            alert("Confirme que o cliente está ciente do serviço.");
            return;
        }


        alert("Atendimento finalizado com sucesso.");

        window.location.href = "meus-atendimentos-tecnico.html";

    });


    const btnRascunho = document.getElementById("btnRascunho");

    if(btnRascunho){

        btnRascunho.addEventListener("click", () => {

            alert("Rascunho salvo.");

        });

    }

}