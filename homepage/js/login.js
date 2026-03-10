document.addEventListener("DOMContentLoaded", () => {

    inicializarLogin();

});


function inicializarLogin(){

    const formulario = document.getElementById("loginForm");

    if(!formulario){
        return;
    }

    formulario.addEventListener("submit", function(event){

        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const senha = document.getElementById("senha").value.trim();
        const mensagem = document.getElementById("mensagemLogin");

        let usuarios = JSON.parse(localStorage.getItem("usuarios"));

        if(!Array.isArray(usuarios)){
            usuarios = [];
        }

        const usuarioEncontrado = usuarios.find(usuario =>
            usuario.email === email && usuario.senha === senha
        );

        if(!usuarioEncontrado){

            mensagem.textContent = "E-mail ou senha incorretos.";
            mensagem.style.color = "red";
            return;

        }

        const sessao = {
            id: usuarioEncontrado.id,
            nome: usuarioEncontrado.nome,
            tipo: usuarioEncontrado.tipo
        };

        localStorage.setItem("sessao", JSON.stringify(sessao));

        mensagem.textContent = "Login realizado com sucesso!";
        mensagem.style.color = "green";

        setTimeout(() => {

            if(usuarioEncontrado.tipo === "cliente"){
                window.location.href = "dashboard-cliente.html";
            }

            if(usuarioEncontrado.tipo === "tecnico"){
                window.location.href = "dashboard-tecnico.html";
            }

        }, 800);

    });

}