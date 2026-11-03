document.addEventListener("DOMContentLoaded", () => {
    iniciarCadastro();
    mascaraCPF();
    mascaraTelefone();
});

function iniciarCadastro() {
    const form = document.getElementById("formCadastro");

    if (!form) return;

    form.addEventListener("submit", function (e) {
        e.preventDefault();

        const nome = document.getElementById("nome").value.trim();
        const cpf = document.getElementById("cpf").value.trim();
        const nascimento = document.getElementById("nascimento").value;
        const telefone = document.getElementById("telefone").value.trim();
        const email = document.getElementById("email").value.trim().toLowerCase();
        const senha = document.getElementById("senha").value;
        const confirmarSenha = document.getElementById("confirmarSenha").value;
        const tipoConta = document.getElementById("tipoConta").value;

        if (!nome || !cpf || !nascimento || !telefone || !email || !senha || !confirmarSenha || !tipoConta) {
            alert("Preencha todos os campos obrigatórios.");
            return;
        }

        if (senha !== confirmarSenha) {
            alert("As senhas não coincidem.");
            return;
        }

        const formData = new FormData();
        formData.append("nome", nome);
        formData.append("cpf", cpf);
        formData.append("nascimento", nascimento);
        formData.append("telefone", telefone);
        formData.append("email", email);
        formData.append("senha", senha);
        formData.append("tipo", tipoConta);

        fetch("../api/cadastro.php", {
            method: "POST",
            body: formData
        })
        .then(response => response.text())
        .then(data => {
            const retorno = data.trim().toLowerCase();

            if (retorno === "sucesso") {
                alert("Cadastro realizado com sucesso.");
                window.location.href = "login.html";
            } else if (retorno === "email_duplicado") {
                alert("Este e-mail já está cadastrado.");
            } else {
                console.log("Retorno do PHP:", data);
                alert("Erro ao cadastrar usuário.");
            }
        })
        .catch(error => {
            console.error("Erro:", error);
            alert("Erro ao conectar com o servidor.");
        });
    });
}

/* máscara de CPF */
function mascaraCPF() {
    const input = document.getElementById("cpf");
    if (!input) return;

    input.addEventListener("input", function () {
        let v = this.value.replace(/\D/g, "");

        v = v.replace(/(\d{3})(\d)/, "$1.$2");
        v = v.replace(/(\d{3})(\d)/, "$1.$2");
        v = v.replace(/(\d{3})(\d{1,2})$/, "$1-$2");

        this.value = v;
    });
}

/* máscara telefone */
function mascaraTelefone() {
    const input = document.getElementById("telefone");
    if (!input) return;

    input.addEventListener("input", function () {
        let v = this.value.replace(/\D/g, "");

        v = v.replace(/^(\d{2})(\d)/g, "($1) $2");
        v = v.replace(/(\d{5})(\d)/, "$1-$2");

        this.value = v;
    });
}