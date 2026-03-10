document.addEventListener("DOMContentLoaded", () => {

    verificarSessaoTecnico();
    carregarNomeUsuario();
    carregarPerfilTecnico();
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


function carregarPerfilTecnico(){

    const sessao = JSON.parse(localStorage.getItem("sessao"));
    const usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];

    const usuario = usuarios.find(u => u.id === sessao.id);

    if(!usuario){
        return;
    }

    document.getElementById("nome").value = usuario.nome || "";
    document.getElementById("email").value = usuario.email || "";
    document.getElementById("telefone").value = usuario.telefone || "";
    document.getElementById("cpf").value = usuario.cpf || "";
    document.getElementById("nascimento").value = usuario.nascimento || "";
    document.getElementById("contato").value = usuario.contato || "";

    document.getElementById("especialidade").value = usuario.especialidade || "";
    document.getElementById("experiencia").value = usuario.experiencia || "";
    document.getElementById("preco").value = usuario.preco || "";
    document.getElementById("modalidade").value = usuario.modalidade || "";

    document.getElementById("cidade").value = usuario.cidade || "";
    document.getElementById("regiao").value = usuario.regiao || "";

}


function inicializarFormulario(){

    const formulario = document.querySelector(".profile-form");

    if(!formulario){
        return;
    }

    formulario.addEventListener("submit", function(event){

        event.preventDefault();

        const sessao = JSON.parse(localStorage.getItem("sessao"));
        let usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];

        const usuarioIndex = usuarios.findIndex(u => u.id === sessao.id);

        if(usuarioIndex === -1){
            alert("Usuário não encontrado.");
            return;
        }

        usuarios[usuarioIndex].nome = document.getElementById("nome").value.trim();
        usuarios[usuarioIndex].email = document.getElementById("email").value.trim();
        usuarios[usuarioIndex].telefone = document.getElementById("telefone").value.trim();
        usuarios[usuarioIndex].cpf = document.getElementById("cpf").value.trim();
        usuarios[usuarioIndex].nascimento = document.getElementById("nascimento").value;
        usuarios[usuarioIndex].contato = document.getElementById("contato").value;

        usuarios[usuarioIndex].especialidade = document.getElementById("especialidade").value;
        usuarios[usuarioIndex].experiencia = document.getElementById("experiencia").value;
        usuarios[usuarioIndex].preco = document.getElementById("preco").value.trim();
        usuarios[usuarioIndex].modalidade = document.getElementById("modalidade").value;

        usuarios[usuarioIndex].cidade = document.getElementById("cidade").value.trim();
        usuarios[usuarioIndex].regiao = document.getElementById("regiao").value.trim();

        localStorage.setItem("usuarios", JSON.stringify(usuarios));

        alert("Perfil atualizado com sucesso!");

    });

}