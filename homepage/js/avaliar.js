document.addEventListener("DOMContentLoaded", () => {

    verificarSessaoCliente();
    carregarNomeUsuario();
    inicializarFormularioAvaliacao();

});

/* verifica se o usuário é cliente */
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

/* controla envio da avaliação */
function inicializarFormularioAvaliacao(){

    const form = document.getElementById("formAvaliacao");

    if(!form){
        return;
    }

    form.addEventListener("submit", function(event){

        event.preventDefault();

        const nota = document.querySelector('input[name="notaGeral"]:checked');

        if(!nota){
            alert("Selecione uma nota.");
            return;
        }

        const pontualidade = document.getElementById("pontualidade").value;
        const comunicacao = document.getElementById("comunicacao").value;
        const qualidade = document.getElementById("qualidade").value;
        const transparencia = document.getElementById("transparencia").value;
        const comentario = document.getElementById("comentario").value.trim();

        const avaliacao = {

            nota: nota.value,
            pontualidade,
            comunicacao,
            qualidade,
            transparencia,
            comentario,
            data: new Date().toLocaleString("pt-BR")

        };

        let avaliacoes = JSON.parse(localStorage.getItem("avaliacoes")) || [];

        avaliacoes.push(avaliacao);

        localStorage.setItem("avaliacoes", JSON.stringify(avaliacoes));

        alert("Avaliação enviada com sucesso.");

        window.location.href = "dashboard-cliente.html";

    });

}