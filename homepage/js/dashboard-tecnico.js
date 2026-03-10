document.addEventListener("DOMContentLoaded", () => {

    verificarSessaoTecnico();
    carregarNomeUsuario();
    inicializarDashboardTecnico();

});

function verificarSessaoTecnico(){

    const sessao = JSON.parse(localStorage.getItem("sessao"));

    if(!sessao){
        window.location.href = "login.html"
        return;
    }

    if(sessao.tipo !== "tecnico"){
        window.location.href ="login.html";
    }
}

function carregarNomeUsuario(){

    const sessao= JSON.parse(localStorage.getItem("sessao"));
    const userName = document.getElementById("userName");

    if(sessao && userName){
        userName.textContent = `Olá, ${sessao.nome}`;
    }
}

function inicializarDashboardTecnico(){

    console.log("Dashboard do técnico carregado");

    inicializarBotoes();

}

function inicializarBotoes(){

    const btnAceitar1 = document.getElementById("btnAceitarChamado1");
    const btnAceitar2 = document.getElementById("btnAceitarChamado2");

    if(btnAceitar1){

        btnAceitar1.addEventListener("click", () => {
            const confirmar = confirm("Deseja aceitar este chamado?");

            if(confirmar){
                alert("Chamado aceito. Agora ele aparecerá em 'Meus Atendimentos'.");
            }
        });

    }

    if(btnAceitar2){

        btnAceitar2.addEventListener("click", () => {
            const confirmar = confirm("Deseja aceitar este chamado?");

            if(confirmar){
                alert("Chamado aceito. Agora ele aparecerá em 'Meus Atendimentos'.");
            }
        });

    }

}