document.addEventListener("DOMContentLoaded", () => {

    verificarSessaoCliente();
    carregarNomeUsuario();
    inicializarAcoesCliente();

});

/* verifica se o usuário está logado e se é cliente */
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

/* mostra o nome do usuário no header */
function carregarNomeUsuario(){

    const sessao = JSON.parse(localStorage.getItem("sessao"));
    const userName = document.getElementById("userName");

    if(sessao && userName){
        userName.textContent = `Olá, ${sessao.nome}`;
    }

}

/* ações disponíveis para o cliente nessa tela */
function inicializarAcoesCliente(){

    const btnCancelar = document.querySelector(".btn-danger");

    if(btnCancelar){

        btnCancelar.addEventListener("click", function(){

            const confirmar = confirm("Tem certeza que deseja cancelar este chamado?");

            if(!confirmar){
                return;
            }

            alterarStatusChamado("Cancelado", "aberto");

            alert("Chamado cancelado.");

        });

    }

}

/* altera o status visual do chamado */
function alterarStatusChamado(textoStatus, classeStatus){

    const status = document.querySelector(".status");

    if(!status){
        return;
    }

    status.textContent = textoStatus;
    status.className = `status ${classeStatus}`;

}