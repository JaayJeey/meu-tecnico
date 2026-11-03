document.addEventListener("DOMContentLoaded", () => {
    verificarSessaoCliente();
    carregarNomeUsuario();
    inicializarLogout();
    carregarDashboardCliente();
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

async function carregarDashboardCliente() {
    const sessao = JSON.parse(localStorage.getItem("sessao"));
    if (!sessao) return;

    const dados = new URLSearchParams();
    dados.append("cliente_id", sessao.id);

    try {
        const resposta = await fetch("../api/lista-chamados-cliente.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: dados.toString()
        });

        const texto = await resposta.text();
        console.log("Resposta bruta:", texto);

        let resultado;
        try {
            resultado = JSON.parse(texto);
        } catch (erro) {
            console.error("JSON inválido:", texto);
            exibirMensagemSemChamados("Resposta inválida do servidor.");
            return;
        }

        if (!resultado.sucesso) {
            exibirMensagemSemChamados(resultado.mensagem || "Erro ao carregar os chamados.");
            return;
        }

        if (!resultado.chamados || resultado.chamados.length === 0) {
            exibirMensagemSemChamados("Você ainda não abriu nenhum chamado.");
            return;
        }

        preencherChamadoPrincipal(resultado.chamados[0]);
        preencherOutrosChamados(resultado.chamados.slice(1));
        inicializarBotaoCancelar(resultado.chamados[0]);
    } catch (erro) {
        console.error("Erro fetch:", erro);
        exibirMensagemSemChamados("Falha ao conectar com a API.");
    }
}

function preencherChamadoPrincipal(chamado) {
    const detailCard = document.querySelectorAll(".detail-card")[0];
    const detailTop = detailCard?.querySelector(".detail-top");
    const titulo = detailTop?.querySelector("h3");
    const info = detailTop?.querySelector(".muted");
    const status = detailTop?.querySelector(".status");

    if (titulo) titulo.textContent = chamado.titulo || "-";
    if (info) info.textContent = `Chamado #${chamado.id} • Técnico: Aguardando • Local: ${chamado.cidade || "-"}`;

    if (status) {
        status.textContent = formatarStatus(chamado.status);
        status.className = `status ${mapearClasseStatus(chamado.status)}`;
    }

    const miniBoxes = detailCard?.querySelectorAll(".mini-box");

    if (miniBoxes && miniBoxes.length >= 4) {
        const urgenciaP = miniBoxes[0].querySelector("p");
        const modalidadeP = miniBoxes[1].querySelector("p");
        const contatoP = miniBoxes[2].querySelector("p");
        const ultimaAtualizacaoP = miniBoxes[3].querySelector("p");

        if (urgenciaP) urgenciaP.textContent = chamado.urgencia || "-";
        if (modalidadeP) modalidadeP.textContent = chamado.modalidade || "-";
        if (contatoP) contatoP.textContent = chamado.contato_preferido || "-";
        if (ultimaAtualizacaoP) ultimaAtualizacaoP.textContent = formatarData(chamado.data_abertura);
    }

    preencherTimeline(chamado);
    atualizarLinksDashboard(chamado.id, chamado.status);
}

function preencherTimeline(chamado) {
    const timeline = document.querySelector(".timeline");
    if (!timeline) return;

    const status = (chamado.status || "").toLowerCase();

    let html = `
        <div class="timeline-item done">
          <div class="dot"></div>
          <div class="timeline-content">
            <h4>Chamado aberto</h4>
            <p class="muted">${formatarData(chamado.data_abertura)}</p>
            <p>Chamado criado com sucesso e aguardando atendimento.</p>
          </div>
        </div>
    `;

    if (status === "aberto") {
        html += `
            <div class="timeline-item current">
              <div class="dot"></div>
              <div class="timeline-content">
                <h4>Aguardando técnico</h4>
                <p class="muted">Status atual</p>
                <p>Seu chamado está aguardando um técnico aceitar.</p>
              </div>
            </div>
        `;
    }

    if (status === "andamento" || status === "em andamento") {
        html += `
            <div class="timeline-item done">
              <div class="dot"></div>
              <div class="timeline-content">
                <h4>Técnico aceitou</h4>
                <p class="muted">Atendimento iniciado</p>
                <p>Um técnico assumiu o seu chamado.</p>
              </div>
            </div>

            <div class="timeline-item current">
              <div class="dot"></div>
              <div class="timeline-content">
                <h4>Em andamento</h4>
                <p class="muted">Status atual</p>
                <p>O atendimento está em progresso.</p>
              </div>
            </div>
        `;
    }

    if (status === "finalizado") {
        html += `
            <div class="timeline-item done">
              <div class="dot"></div>
              <div class="timeline-content">
                <h4>Técnico aceitou</h4>
                <p class="muted">Atendimento iniciado</p>
                <p>O técnico assumiu e realizou o atendimento.</p>
              </div>
            </div>

            <div class="timeline-item done">
              <div class="dot"></div>
              <div class="timeline-content">
                <h4>Finalizado</h4>
                <p class="muted">Status atual</p>
                <p>O chamado foi concluído com sucesso.</p>
              </div>
            </div>
        `;
    }

    if (status === "cancelado") {
        html += `
            <div class="timeline-item current">
              <div class="dot"></div>
              <div class="timeline-content">
                <h4>Chamado cancelado</h4>
                <p class="muted">Status atual</p>
                <p>Este chamado foi cancelado.</p>
              </div>
            </div>
        `;
    }

    timeline.innerHTML = html;
}

function atualizarLinksDashboard(chamadoId, status) {
    const btnHeaderOutline = document.querySelector(".header-actions .btn-outline");
    const btnHeaderPrimary = document.querySelector(".header-actions .btn-primary");
    const btnDetalhes = document.querySelector(".action-row .btn-outline");
    const btnCancelar = document.getElementById("btnCancelarChamado");
    const btnAvaliarRodape = document.querySelector(".action-row .btn-primary");

    if (btnHeaderOutline) {
        btnHeaderOutline.href = `detalhe-chamado-cliente.html?id=${chamadoId}`;
    }

    if (btnDetalhes) {
        btnDetalhes.href = `detalhe-chamado-cliente.html?id=${chamadoId}`;
    }

    if (btnHeaderPrimary) {
        btnHeaderPrimary.href = `avaliar.html?id=${chamadoId}`;
    }

    if (btnAvaliarRodape) {
        btnAvaliarRodape.href = `avaliar.html?id=${chamadoId}`;
    }

    const statusAtual = (status || "").toLowerCase();

    if (btnHeaderPrimary && statusAtual !== "finalizado") {
        btnHeaderPrimary.style.pointerEvents = "none";
        btnHeaderPrimary.style.opacity = "0.6";
    }

    if (btnAvaliarRodape && statusAtual !== "finalizado") {
        btnAvaliarRodape.style.pointerEvents = "none";
        btnAvaliarRodape.style.opacity = "0.6";
    }

    if (btnCancelar && (statusAtual === "finalizado" || statusAtual === "cancelado")) {
        btnCancelar.disabled = true;
        btnCancelar.style.opacity = "0.6";
        btnCancelar.style.cursor = "not-allowed";
    }
}

function preencherOutrosChamados(chamados) {
    const cards = document.querySelectorAll(".detail-card");
    const ultimoCard = cards[2];
    if (!ultimoCard) return;

    const sectionTitle = ultimoCard.querySelector(".section-title h3");
    const actionRow = ultimoCard.querySelector(".action-row");

    if (!sectionTitle || !actionRow) return;

    if (!chamados || chamados.length === 0) {
        sectionTitle.textContent = "Ações rápidas";
        return;
    }

    sectionTitle.textContent = "Outros chamados";

    actionRow.innerHTML = chamados.map(chamado => `
        <a href="detalhe-chamado-cliente.html?id=${chamado.id}" class="btn-outline">
            #${chamado.id} - ${escapeHtml(limitarTexto(chamado.titulo, 20))}
        </a>
    `).join("");
}

function inicializarBotaoCancelar(chamado) {
    const btnCancelar = document.getElementById("btnCancelarChamado");
    if (!btnCancelar) return;

    const statusAtual = (chamado.status || "").toLowerCase();

    if (statusAtual === "finalizado" || statusAtual === "cancelado") {
        btnCancelar.disabled = true;
        btnCancelar.style.opacity = "0.6";
        btnCancelar.style.cursor = "not-allowed";
        return;
    }

    btnCancelar.addEventListener("click", async () => {
        const confirmar = confirm("Deseja realmente cancelar este chamado?");
        if (!confirmar) return;

        const dados = new URLSearchParams();
        dados.append("chamado_id", chamado.id);

        try {
            const resposta = await fetch("../api/cancelar-chamado.php", {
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
                alert("Erro no servidor.");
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

function exibirMensagemSemChamados(mensagem) {
    const cards = document.querySelectorAll(".detail-card");

    cards.forEach((card, index) => {
        if (index > 0) {
            card.style.display = "none";
        }
    });

    if (cards[0]) {
        cards[0].innerHTML = `
            <div class="section-title">
                <h3>Nenhum chamado encontrado</h3>
                <p class="muted">${escapeHtml(mensagem)}</p>
            </div>
        `;
    }
}

function formatarStatus(status) {
    if (!status) return "Sem status";
    const s = status.toLowerCase();
    if (s === "aberto") return "Aberto";
    if (s === "andamento" || s === "em andamento") return "Em andamento";
    if (s === "finalizado") return "Finalizado";
    if (s === "cancelado") return "Cancelado";
    return status;
}

function mapearClasseStatus(status) {
    if (!status) return "aberto";
    const s = status.toLowerCase();
    if (s === "finalizado") return "finalizado";
    if (s === "andamento" || s === "em andamento") return "andamento";
    if (s === "cancelado") return "cancelado";
    return "aberto";
}

function formatarData(data) {
    if (!data) return "-";
    const d = new Date(String(data).replace(" ", "T"));
    if (isNaN(d.getTime())) return data;
    return d.toLocaleString("pt-BR");
}

function limitarTexto(texto, limite) {
    const t = texto || "";
    if (t.length <= limite) return t;
    return t.slice(0, limite) + "...";
}

function escapeHtml(texto) {
    if (texto === null || texto === undefined) return "";
    return String(texto)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}