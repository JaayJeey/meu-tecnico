document.addEventListener("DOMContentLoaded", () => {
    verificarSessaoTecnico();
    carregarNomeUsuario();
    inicializarLogout();
    carregarPerfilTecnico();
    inicializarFormularioPerfil();
});

function verificarSessaoTecnico() {
    const sessao = JSON.parse(localStorage.getItem("sessao"));

    if (!sessao) {
        window.location.href = "login.html";
        return;
    }

    if (sessao.tipo !== "tecnico") {
        window.location.href = "login.html";
    }
}

function carregarNomeUsuario() {
    const sessao = JSON.parse(localStorage.getItem("sessao"));
    const userName = document.getElementById("userName");

    if (sessao && userName) {
        userName.textContent = `Olá, ${sessao.nome}`;
    }
}

function inicializarLogout() {
    const logoutBtn = document.querySelector(".logout-btn");

    if (!logoutBtn) return;

    logoutBtn.addEventListener("click", function (e) {
        e.preventDefault();
        localStorage.removeItem("sessao");
        window.location.href = "login.html";
    });
}

async function carregarPerfilTecnico() {
    const sessao = JSON.parse(localStorage.getItem("sessao"));
    if (!sessao) return;

    const dados = new URLSearchParams();
    dados.append("tecnico_id", sessao.id);

    try {
        const resposta = await fetch("../api/buscar-perfil-tecnico.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: dados.toString()
        });

        const texto = await resposta.text();
        console.log("Resposta perfil técnico:", texto);

        let resultado;
        try {
            resultado = JSON.parse(texto);
        } catch {
            alert("Resposta inválida do servidor.");
            return;
        }

        if (!resultado.sucesso) {
            alert(resultado.mensagem || "Não foi possível carregar o perfil.");
            return;
        }

        preencherFormulario(resultado.tecnico);

    } catch (erro) {
        console.error("Erro ao carregar perfil:", erro);
        alert("Erro na conexão com o servidor.");
    }
}

function preencherFormulario(tecnico) {
    setValor("nome", tecnico.nome);
    setValor("cpf", tecnico.cpf);
    setValor("nascimento", tecnico.nascimento);
    setValor("telefone", tecnico.telefone);
    setValor("email", tecnico.email);
}

function inicializarFormularioPerfil() {
    const form = document.getElementById("formPerfilTecnico");
    if (!form) return;

    form.addEventListener("submit", async function (e) {
        e.preventDefault();

        const sessao = JSON.parse(localStorage.getItem("sessao"));

        const nome = getValor("nome");
        const cpf = getValor("cpf");
        const nascimento = getValor("nascimento");
        const telefone = getValor("telefone");
        const email = getValor("email");

        if (!nome || !cpf || !nascimento || !telefone || !email) {
            alert("Preencha todos os campos obrigatórios.");
            return;
        }

        const dados = new URLSearchParams();
        dados.append("id", sessao.id);
        dados.append("nome", nome);
        dados.append("cpf", cpf);
        dados.append("nascimento", nascimento);
        dados.append("telefone", telefone);
        dados.append("email", email);

        try {
            const resposta = await fetch("../api/atualizar-perfil-tecnico.php", {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: dados.toString()
            });

            const texto = await resposta.text();
            console.log("Resposta atualizar perfil técnico:", texto);

            let resultado;
            try {
                resultado = JSON.parse(texto);
            } catch {
                alert("Resposta inválida do servidor.");
                return;
            }

            if (!resultado.sucesso) {
                alert(resultado.mensagem || "Não foi possível atualizar o perfil.");
                return;
            }

            const sessaoAtual = JSON.parse(localStorage.getItem("sessao"));
            sessaoAtual.nome = nome;
            localStorage.setItem("sessao", JSON.stringify(sessaoAtual));

            alert("Perfil atualizado com sucesso.");
            window.location.reload();

        } catch (erro) {
            console.error("Erro ao atualizar perfil:", erro);
            alert("Erro na conexão com o servidor.");
        }
    });
}

function getValor(id) {
    const el = document.getElementById(id);
    return el ? el.value.trim() : "";
}

function setValor(id, valor) {
    const el = document.getElementById(id);
    if (el) el.value = valor || "";
}