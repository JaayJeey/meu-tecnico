document.addEventListener("DOMContentLoaded", () => {
    verificarSessaoTecnico();
    carregarNomeUsuario();
    inicializarLogout();
    carregarChamadoParaFinalizacao();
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

async function carregarChamadoParaFinalizacao() {
    const sessao = JSON.parse(localStorage.getItem("sessao"));
    const params = new URLSearchParams(window.location.search);
    const chamadoId = params.get("id");

    if (!chamadoId) {
        alert("Chamado não informado.");
        window.location.href = "meus-atendimentos-tecnico.html";
        return;
    }

    const dados = new URLSearchParams();
    dados.append("chamado_id", chamadoId);
    dados.append("tecnico_id", sessao.id);

    try {
        const resposta = await fetch("../api/buscar-detalhe-chamado-tecnico.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: dados.toString()
        });

        const texto = await resposta.text();
        console.log("Resposta finalizar atendimento:", texto);

        let resultado;
        try {
            resultado = JSON.parse(texto);
        } catch {
            alert("Resposta inválida do servidor.");
            return;
        }

        if (!resultado.sucesso) {
            alert(resultado.mensagem || "Não foi possível carregar o chamado.");
            window.location.href = "meus-atendimentos-tecnico.html";
            return;
        }

        preencherTela(resultado.chamado);
        inicializarFormulario(resultado.chamado);

    } catch (erro) {
        console.error("Erro ao carregar chamado:", erro);
        alert("Erro na conexão com o servidor.");
    }
}

function preencherTela(chamado) {
    const cardResumo = document.querySelectorAll(".detail-card")[0];
    if (!cardResumo) return;

    const titulo = cardResumo.querySelector(".detail-top h3");
    const resumo = cardResumo.querySelector(".detail-top .muted");
    const status = cardResumo.querySelector(".detail-top .status");

    if (titulo) titulo.textContent = chamado.titulo || "-";
    if (resumo) {
        resumo.textContent = `Chamado #${chamado.id} • Cliente: ${chamado.cliente_nome || "Cliente"} • ${chamado.cidade || "-"}`;
    }

    if (status) {
        status.textContent = formatarStatus(chamado.status);
        status.className = `status ${mapearClasseStatus(chamado.status)}`;
    }

    const miniBoxes = cardResumo.querySelectorAll(".mini-box");
    if (miniBoxes.length >= 4) {
        miniBoxes[0].querySelector("p").textContent = chamado.modalidade || "-";
        miniBoxes[1].querySelector("p").textContent = chamado.urgencia || "-";
        miniBoxes[2].querySelector("p").textContent = chamado.contato_preferido || "-";
        miniBoxes[3].querySelector("p").textContent = formatarData(chamado.data_abertura);
    }

    const btnVoltar = document.querySelectorAll(".header-actions .btn-outline")[0];
    const btnDetalhes = document.querySelectorAll(".header-actions .btn-outline")[1];

    if (btnVoltar) btnVoltar.href = `acompanhar-chamado-tecnico.html?id=${chamado.id}`;
    if (btnDetalhes) btnDetalhes.href = `detalhe-chamado-tecnico.html?id=${chamado.id}`;
}

function inicializarFormulario(chamado) {
    const formulario = document.getElementById("formFinalizar");
    const btnRascunho = document.getElementById("btnRascunho");
    const campoDataHora = document.getElementById("dataHora");

    if (campoDataHora && !campoDataHora.value) {
        campoDataHora.value = gerarDataHoraLocalAtual();
    }

    if (!formulario) return;

    formulario.addEventListener("submit", async function (event) {
        event.preventDefault();

        const statusFinal = document.getElementById("statusFinal").value.trim();
        const dataHora = document.getElementById("dataHora").value.trim();
        const valor = document.getElementById("valor").value.trim();
        const formaPgto = document.getElementById("formaPgto").value.trim();
        const feito = document.getElementById("feito").value.trim();
        const observacoes = document.getElementById("observacoes").value.trim();
        const confirmacao = document.getElementById("confirmacaoServico").checked;

        if (!statusFinal || !dataHora || !feito) {
            alert("Preencha os campos obrigatórios.");
            return;
        }

        if (!confirmacao) {
            alert("Confirme que o cliente está ciente do serviço.");
            return;
        }

        const statusMap = {
            "Finalizado": "finalizado",
            "Finalizado (sem solução)": "finalizado",
            "Cancelado (por cliente)": "cancelado",
            "Cancelado (por técnico)": "cancelado"
        };

        const statusBanco = statusMap[statusFinal] || "finalizado";

        const dados = new URLSearchParams();
        dados.append("chamado_id", chamado.id);
        dados.append("status", statusBanco);
        dados.append("data_hora", dataHora);
        dados.append("valor", valor);
        dados.append("forma_pgto", formaPgto);
        dados.append("feito", feito);
        dados.append("observacoes", observacoes);

        try {
            const resposta = await fetch("../api/finalizar-atendimento.php", {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: dados.toString()
            });

            const texto = await resposta.text();
            console.log("Resposta finalizar:", texto);

            let resultado;
            try {
                resultado = JSON.parse(texto);
            } catch {
                alert("Resposta inválida do servidor.");
                return;
            }

            if (!resultado.sucesso) {
                alert(resultado.mensagem || "Não foi possível finalizar o atendimento.");
                return;
            }

            alert("Atendimento registrado com sucesso.");
            window.location.href = "meus-atendimentos-tecnico.html";

        } catch (erro) {
            console.error("Erro ao finalizar atendimento:", erro);
            alert("Erro na conexão com o servidor.");
        }
    });

    if (btnRascunho) {
        btnRascunho.addEventListener("click", () => {
            alert("Rascunho salvo apenas localmente nesta etapa.");
        });
    }
}

function gerarDataHoraLocalAtual() {
    const agora = new Date();
    const ano = agora.getFullYear();
    const mes = String(agora.getMonth() + 1).padStart(2, "0");
    const dia = String(agora.getDate()).padStart(2, "0");
    const hora = String(agora.getHours()).padStart(2, "0");
    const minuto = String(agora.getMinutes()).padStart(2, "0");

    return `${ano}-${mes}-${dia}T${hora}:${minuto}`;
}

function formatarStatus(status) {
    if (!status) return "Sem status";

    const s = status.toLowerCase();

    if (s === "aberto") return "Aberto";
    if (s === "agendado") return "Agendado";
    if (s === "andamento" || s === "em andamento") return "Em andamento";
    if (s === "finalizado") return "Finalizado";
    if (s === "cancelado") return "Cancelado";

    return status;
}

function mapearClasseStatus(status) {
    if (!status) return "andamento";

    const s = status.toLowerCase();

    if (s === "finalizado") return "finalizado";
    if (s === "agendado") return "agendado";
    return "andamento";
}

function formatarData(data) {
    if (!data) return "-";

    const d = new Date(String(data).replace(" ", "T"));
    if (isNaN(d.getTime())) return data;

    return d.toLocaleString("pt-BR");
}