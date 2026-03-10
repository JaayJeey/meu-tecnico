document.addEventListener("DOMContentLoaded", () => {

    iniciarCadastro();
    mascaraCPF();
    mascaraTelefone();

});


function iniciarCadastro(){

    const form = document.getElementById("formCadastro");

    form.addEventListener("submit", function(e){

        e.preventDefault();

        const nome = document.getElementById("nome").value.trim();
        const cpf = document.getElementById("cpf").value.trim();
        const nascimento = document.getElementById("nascimento").value;
        const telefone = document.getElementById("telefone").value.trim();
        const email = document.getElementById("email").value.trim().toLowerCase();
        const senha = document.getElementById("senha").value;
        const confirmarSenha = document.getElementById("confirmarSenha").value;
        const tipoConta = document.getElementById("tipoConta").value;

        if(senha !== confirmarSenha){
            alert("As senhas não coincidem.");
            return;
        }

        let usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];

        const emailExiste = usuarios.some(u => u.email === email);

        if(emailExiste){
            alert("Este e-mail já está cadastrado.");
            return;
        }

        const usuario = {
            nome,
            cpf,
            nascimento,
            telefone,
            email,
            senha,
            tipo: tipoConta
        };

        usuarios.push(usuario);

        localStorage.setItem("usuarios", JSON.stringify(usuarios));

        alert("Cadastro realizado com sucesso.");

        window.location.href = "login.html";

    });

}


/* máscara de CPF */
function mascaraCPF(){

    const input = document.getElementById("cpf");

    input.addEventListener("input", function(){

        let v = this.value.replace(/\D/g,'');

        v = v.replace(/(\d{3})(\d)/,"$1.$2");
        v = v.replace(/(\d{3})(\d)/,"$1.$2");
        v = v.replace(/(\d{3})(\d{1,2})$/,"$1-$2");

        this.value = v;

    });

}


/* máscara telefone */
function mascaraTelefone(){

    const input = document.getElementById("telefone");

    input.addEventListener("input", function(){

        let v = this.value.replace(/\D/g,'');

        v = v.replace(/^(\d{2})(\d)/g,"($1) $2");
        v = v.replace(/(\d{5})(\d)/,"$1-$2");

        this.value = v;

    });

}