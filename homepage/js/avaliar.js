document.addEventListener("DOMContentLoaded", () => {
    verificarSessaoCliente();
    carregarNomeUsuario();
    inicializarLogout();
    carregarDadosAvaliacao();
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

async function carregarDadosAvaliacao() {
    const sessao = JSON.parse(localStorage.getItem("sessao"));
    const params = new URLSearchParams(window.location.search);
    const chamadoId = params.get("id");

    if (!chamadoId) {
        alert("Chamado não informado.");
        window.location.href = "dashboard-cliente.html";
        return;
    }

    const dados = new URLSearchParams();
    dados.append("chamado_id", chamadoId);
    dados.append("cliente_id", sessao.id);

    try {
        const resposta = await fetch("../api/b-avaliacao-chamado.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: dados.toString()
        });

        const texto = await resposta.text();
        console.log("Resposta avaliação:", texto);

        let resultado;
        try {
            resultado = JSON.parse(texto);
        } catch {
            alert("Resposta inválida do servidor.");
            return;
        }

        if (!resultado.sucesso) {
            alert(resultado.mensagem || "Não foi possível carregar os dados da avaliação.");
            window.location.href = "dashboard-cliente.html";
            return;
        }

        preencherResumo(resultado.chamado);
        inicializarFormularioAvaliacao(resultado.chamado);

    } catch (erro) {
        console.error("Erro ao carregar avaliação:", erro);
        alert("Erro na conexão com o servidor.");
    }
}

function preencherResumo(chamado) {
    const detailCard = document.querySelectorAll(".detail-card")[0];
    if (!detailCard) return;

    const titulo = detailCard.querySelector(".detail-top h3");
    const resumo = detailCard.querySelector(".detail-top .muted");
    const status = detailCard.querySelector(".detail-top .status");
    const miniBoxes = detailCard.querySelectorAll(".mini-box");

    if (titulo) titulo.textContent = chamado.titulo || "-";
    if (resumo) {
        resumo.textContent = `Chamado #${chamado.id} • Técnico: ${chamado.tecnico_nome || "Não definido"} • Local: ${chamado.cidade || "-"}`;
    }

    if (status) {
        status.textContent = formatarStatus(chamado.status);
    }

    if (miniBoxes.length >= 4) {
        miniBoxes[0].querySelector("p").textContent = chamado.categoria || "-";
        miniBoxes[1].querySelector("p").textContent = chamado.urgencia || "-";
        miniBoxes[2].querySelector("p").textContent = chamado.modalidade || "-";
        miniBoxes[3].querySelector("p").textContent = formatarData(chamado.data_abertura);
    }

    const btnVoltar = document.querySelector(".header-actions .btn-outline");
    const btnFinalizar = document.querySelector(".header-actions .btn-primary");

    if (btnVoltar) btnVoltar.href = `acompanhar-chamado.html?id=${chamado.id}`;
    if (btnFinalizar) btnFinalizar.href = "dashboard-cliente.html";
}

function inicializarFormularioAvaliacao(chamado) {
    const form = document.getElementById("formAvaliacao");

    if (!form) return;

    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        const nota = document.querySelector('input[name="notaGeral"]:checked');
        const recomenda = document.querySelector('input[name="recomenda"]:checked');

        if (!nota) {
            alert("Selecione uma nota.");
            return;
        }

        if (!recomenda) {
            alert("Informe se você recomenda este técnico.");
            return;
        }

        const sessao = JSON.parse(localStorage.getItem("sessao"));

        const pontualidade = document.getElementById("pontualidade").value;
        const comunicacao = document.getElementById("comunicacao").value;
        const qualidade = document.getElementById("qualidade").value;
        const transparencia = document.getElementById("transparencia").value;
        const comentario = document.getElementById("comentario").value.trim();

        if (!pontualidade || !comunicacao || !qualidade || !transparencia) {
            alert("Preencha todos os critérios.");
            return;
        }

        const dados = new URLSearchParams();
        dados.append("chamado_id", chamado.id);
        dados.append("cliente_id", sessao.id);
        dados.append("tecnico_id", chamado.tecnico_id || 0);
        dados.append("nota", nota.value);
        dados.append("pontualidade", pontualidade);
        dados.append("comunicacao", comunicacao);
        dados.append("qualidade", qualidade);
        dados.append("transparencia", transparencia);
        dados.append("recomendacao", recomenda.parentElement.textContent.trim());
        dados.append("comentario", comentario);

        try {
            const resposta = await fetch("../api/salvar-avaliacao.php", {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: dados.toString()
            });

            const texto = await resposta.text();
            console.log("Resposta salvar avaliação:", texto);

            let resultado;
            try {
                resultado = JSON.parse(texto);
            } catch {
                alert("Resposta inválida do servidor.");
                return;
            }

            if (!resultado.sucesso) {
                alert(resultado.mensagem || "Não foi possível enviar a avaliação.");
                return;
            }

            alert("Avaliação enviada com sucesso.");
            window.location.href = "dashboard-cliente.html";

        } catch (erro) {
            console.error("Erro ao enviar avaliação:", erro);
            alert("Erro na conexão com o servidor.");
        }
    });
}

function formatarStatus(status) {
    if (!status) return "Sem status";

    const s = status.toLowerCase();

    if (s === "finalizado") return "Finalizado";
    if (s === "andamento" || s === "em andamento") return "Em andamento";
    if (s === "aberto") return "Aberto";
    if (s === "cancelado") return "Cancelado";

    return status;
}

function formatarData(data) {
    if (!data) return "-";

    const d = new Date(String(data).replace(" ", "T"));
    if (isNaN(d.getTime())) return data;

    return d.toLocaleDateString("pt-BR");
}