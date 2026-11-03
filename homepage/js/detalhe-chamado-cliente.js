document.addEventListener("DOMContentLoaded", () => {
    verificarSessaoCliente();
    carregarNomeUsuario();
    inicializarLogout();
    carregarDetalheChamadoCliente();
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

async function carregarDetalheChamadoCliente() {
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
        const resposta = await fetch("../api/b-d-chamado-cliente.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: dados.toString()
        });

        const texto = await resposta.text();
        console.log("Resposta detalhe cliente:", texto);

        let resultado;
        try {
            resultado = JSON.parse(texto);
        } catch {
            alert("Resposta inválida do servidor.");
            return;
        }

        if (!resultado.sucesso) {
            alert(resultado.mensagem || "Não foi possível carregar o chamado.");
            window.location.href = "dashboard-cliente.html";
            return;
        }

        preencherTela(resultado.chamado);
        inicializarAcoes(resultado.chamado);
        atualizarLinks(resultado.chamado);

    } catch (erro) {
        console.error("Erro ao carregar detalhe do chamado:", erro);
        alert("Erro na conexão com o servidor.");
    }
}

function preencherTela(chamado) {
    const detailCard = document.querySelectorAll(".detail-card")[0];
    const statusEl = detailCard?.querySelector(".status");
    const tituloEl = detailCard?.querySelector(".detail-top h3");
    const resumoEl = detailCard?.querySelector(".detail-top .muted");

    if (tituloEl) tituloEl.textContent = chamado.titulo || "-";
    if (resumoEl) {
        resumoEl.textContent = `Chamado #${chamado.id} • Aberto em: ${formatarData(chamado.data_abertura)}`;
    }

    if (statusEl) {
        statusEl.textContent = formatarStatus(chamado.status);
        statusEl.className = `status ${mapearClasseStatus(chamado.status)}`;
    }

    const grids = detailCard?.querySelectorAll(".detail-grid");

    if (grids && grids.length >= 2) {
        const grid1 = grids[0].querySelectorAll(".info-box");
        const grid2 = grids[1].querySelectorAll(".info-box");

        if (grid1.length >= 4) {
            grid1[0].querySelector("p").textContent = chamado.categoria || "-";
            grid1[1].querySelector("p").textContent = chamado.urgencia || "-";
            grid1[2].querySelector("p").textContent = chamado.modalidade || "-";
            grid1[3].querySelector("p").textContent = chamado.cidade || "-";
        }

        if (grid2.length >= 4) {
            grid2[0].querySelector("p").textContent = chamado.orcamento || "Não informado";
            grid2[1].querySelector("p").textContent = chamado.contato_preferido || "-";
            grid2[2].querySelector("p").textContent = chamado.tecnico_nome || "Aguardando técnico";
            grid2[3].querySelector("p").textContent = chamado.status ? formatarStatus(chamado.status) : "-";
        }
    }

    const descricaoEl = detailCard?.querySelector(".info-block p");
    if (descricaoEl) descricaoEl.textContent = chamado.descricao || "-";

    const cardTecnico = document.querySelectorAll(".detail-card")[1];
    if (cardTecnico) {
        const nomeTecnico = cardTecnico.querySelector(".tech-info h4");
        const infoTecnico = cardTecnico.querySelector(".tech-info .muted");
        const btnContato = cardTecnico.querySelector(".tech-actions .btn-primary");

        if (nomeTecnico) nomeTecnico.textContent = chamado.tecnico_nome || "Aguardando técnico";
        if (infoTecnico) {
            infoTecnico.textContent = chamado.tecnico_nome
                ? `Contato: ${chamado.contato_preferido || "-"} • Cidade: ${chamado.cidade || "-"}`
                : "Nenhum técnico aceitou este chamado ainda.";
        }

        if (btnContato && !chamado.tecnico_nome) {
            btnContato.disabled = true;
            btnContato.style.opacity = "0.6";
            btnContato.style.cursor = "not-allowed";
        }
    }
}

function atualizarLinks(chamado) {
    const chamadoId = chamado.id;
    const statusAtual = (chamado.status || "").toLowerCase();

    const btnVoltar = document.querySelector(".header-actions .btn-outline");
    const btnAcompanhar = document.querySelector(".header-actions .btn-primary");
    const btnAcompanharRodape = document.querySelector(".action-row .btn-outline");
    const btnCancelar = document.getElementById("btnCancelarChamado");
    const btnAvaliar = document.querySelector(".action-row .btn-primary");

    if (btnVoltar) {
        btnVoltar.href = "dashboard-cliente.html";
    }

    if (btnAcompanhar) {
        btnAcompanhar.href = `acompanhar-chamado.html?id=${chamadoId}`;
    }

    if (btnAcompanharRodape) {
        btnAcompanharRodape.href = `acompanhar-chamado.html?id=${chamadoId}`;
    }

    if (btnAvaliar) {
        btnAvaliar.href = `avaliar.html?id=${chamadoId}`;
    }

    if (btnAvaliar && statusAtual !== "finalizado") {
        btnAvaliar.style.pointerEvents = "none";
        btnAvaliar.style.opacity = "0.6";
    }

    if (btnCancelar && (statusAtual === "finalizado" || statusAtual === "cancelado")) {
        btnCancelar.disabled = true;
        btnCancelar.style.opacity = "0.6";
        btnCancelar.style.cursor = "not-allowed";
    }
}

function inicializarAcoes(chamado) {
    const btnCancelar = document.getElementById("btnCancelarChamado");
    if (!btnCancelar) return;

    const statusAtual = (chamado.status || "").toLowerCase();

    if (statusAtual === "finalizado" || statusAtual === "cancelado") {
        btnCancelar.disabled = true;
        btnCancelar.style.opacity = "0.6";
        btnCancelar.style.cursor = "not-allowed";
        return;
    }

    btnCancelar.addEventListener("click", async function () {
        const confirmar = confirm("Deseja realmente cancelar este chamado?");
        if (!confirmar) return;

        const dados = new URLSearchParams();
        dados.append("chamado_id", chamado.id);
        dados.append("status", "cancelado");

        try {
            const resposta = await fetch("../api/atualizar-status-chamado.php", {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: dados.toString()
            });

            const texto = await resposta.text();
            let resultado;

            try {
                resultado = JSON.parse(texto);
            } catch {
                alert("Resposta inválida do servidor.");
                return;
            }

            if (!resultado.sucesso) {
                alert(resultado.mensagem || "Não foi possível cancelar o chamado.");
                return;
            }

            alert("Chamado cancelado com sucesso.");
            window.location.reload();

        } catch (erro) {
            console.error("Erro ao cancelar chamado:", erro);
            alert("Erro na conexão com o servidor.");
        }
    });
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
    if (!status) return "aberto";

    const s = status.toLowerCase();

    if (s === "finalizado") return "finalizado";
    if (s === "agendado") return "agendado";
    if (s === "andamento" || s === "em andamento") return "andamento";
    return "aberto";
}

function formatarData(data) {
    if (!data) return "-";

    const d = new Date(String(data).replace(" ", "T"));
    if (isNaN(d.getTime())) return data;

    return d.toLocaleString("pt-BR");
}