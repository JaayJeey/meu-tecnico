document.addEventListener("DOMContentLoaded", () => {

    inicializarSistema();
    ajustarInterfaceUsuario();

});


function inicializarSistema(){

    if(!localStorage.getItem("usuarios")){
        localStorage.setItem("usuarios", JSON.stringify([]));
    }

    if(!localStorage.getItem("chamados")){
        localStorage.setItem("chamados", JSON.stringify([]));
    }

    if(!localStorage.getItem("sessao")){
        localStorage.setItem("sessao", JSON.stringify(null));
    }

}


function ajustarInterfaceUsuario(){

    const sessao = JSON.parse(localStorage.getItem("sessao"));

    if(!sessao){
        return;
    }

    console.log("Usuário logado:", sessao.nome);

    const navActions = document.querySelector(".nav-actions");

    if(navActions){

        navActions.innerHTML = `
            <a href="dashboard-${sessao.tipo}.html" class="btn-login">Ir para Dashboard</a>
            <a href="#" id="logoutBtn" class="btn-register">Sair</a>
        `;

    }

    const logoutBtn = document.getElementById("logoutBtn");

    if(logoutBtn){

        logoutBtn.addEventListener("click", (e) => {

            e.preventDefault();

            localStorage.removeItem("sessao");

            alert("Sessão encerrada.");

            window.location.reload();

        });

    }

}