document.addEventListener("DOMContentLoaded", () => {

    verificarSessao();

});


function verificarSessao(){

    const sessao = JSON.parse(localStorage.getItem("sessao"));

    if(!sessao){
        return;
    }

    if(sessao.tipo === "cliente"){
        window.location.href = "dashboard-cliente.html";
    }

    if(sessao.tipo === "tecnico"){
        window.location.href = "dashboard-tecnico.html";
    }

}