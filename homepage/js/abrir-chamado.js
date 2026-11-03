document.addEventListener("DOMContentLoaded", () => {
    verificarSessaoCliente();
    carregarNomeUsuario();
    inicializarLogout();
    inicializarFormularioChamado();
});

function verificarSessaoCliente() {
    const sessao = JSON.parse(localStorage.getItem("sessao"));

    if (!sessao) {
        window.location.href = "login.html";
        return;
    }

    if (sessao.tipo !== "cliente") {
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

function inicializarFormularioChamado() {
    const formulario = document.getElementById("abrirChamadoForm");

    if (!formulario) return;

    formulario.addEventListener("submit", async function (event) {
        event.preventDefault();

        const sessao = JSON.parse(localStorage.getItem("sessao"));

        const categoria = document.getElementById("categoria").value.trim();
        const urgencia = document.getElementById("urgencia").value.trim();
        const titulo = document.getElementById("titulo").value.trim();
        const descricao = document.getElementById("descricao").value.trim();
        const localizacao = document.getElementById("local").value.trim();
        const modalidade = document.getElementById("modalidade").value.trim();
        const orcamento = document.getElementById("orcamento").value.trim();
        const contato = document.getElementById("contato").value.trim();
        const confirmacao = document.getElementById("confirmacao").checked;

        if (!categoria || !urgencia || !titulo || !descricao || !localizacao || !modalidade || !contato) {
            alert("Preencha todos os campos obrigatórios.");
            return;
        }

        if (!confirmacao) {
            alert("Você precisa confirmar as informações para abrir o chamado.");
            return;
        }

        const dados = new URLSearchParams();
        dados.append("categoria", categoria);
        dados.append("urgencia", urgencia);
        dados.append("titulo", titulo);
        dados.append("descricao", descricao);
        dados.append("localizacao", localizacao);
        dados.append("modalidade", modalidade);
        dados.append("orcamento", orcamento);
        dados.append("contato", contato);
        dados.append("id_cliente", sessao.id);

        try {
            const resposta = await fetch("../api/criar-chamado.php", {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: dados.toString()
            });

            const texto = await resposta.text();
            console.log("Resposta criar chamado:", texto);

            let resultado;
            try {
                resultado = JSON.parse(texto);
            } catch {
                alert("Resposta inválida do servidor.");
                return;
            }

            if (!resultado.sucesso) {
                alert(resultado.mensagem || "Não foi possível abrir o chamado.");
                return;
            }

            alert("Chamado aberto com sucesso!");
            window.location.href = "dashboard-cliente.html";

        } catch (erro) {
            console.error("Erro ao abrir chamado:", erro);
            alert("Erro na conexão com o servidor.");
        }
    });
}