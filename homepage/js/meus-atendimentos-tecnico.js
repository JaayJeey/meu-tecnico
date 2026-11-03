document.addEventListener("DOMContentLoaded", () => {
    verificarSessaoTecnico();
    carregarNomeUsuario();
    inicializarLogout();
    carregarMeusAtendimentos();
});

function verificarSessaoTecnico() {
    const sessao = JSON.parse(localStorage.getItem("sessao")) || null;

    if (!sessao) {
        window.location.href = "login.html";
        return;
    }

    if (sessao.tipo !== "tecnico") {
        window.location.href = "login.html";
    }
}

function carregarNomeUsuario() {
    const sessao = JSON.parse(localStorage.getItem("sessao")) || null;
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

async function carregarMeusAtendimentos() {
    const sessao = JSON.parse(localStorage.getItem("sessao")) || null;
    const lista = document.querySelector(".atendimentos-list");
    const badges = document.querySelectorAll(".header-actions .badge");

    if (!sessao || !lista) return;

    const dados = new URLSearchParams();
    dados.append("tecnico_id", sessao.id);

    try {
        const resposta = await fetch("../api/listar-meus-atendimentos.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: dados.toString()
        });

        const texto = await resposta.text();
        console.log("Resposta meus atendimentos:", texto);

        let resultado;
        try {
            resultado = JSON.parse(texto);
        } catch {
            lista.innerHTML = `
                <article class="atendimento-card">
                    <div class="card-top">
                        <div>
                            <h3>Erro ao carregar atendimentos</h3>
                            <p class="muted">A API retornou uma resposta inválida.</p>
                        </div>
                        <span class="status andamento">Erro</span>
                    </div>
                </article>
            `;
            return;
        }

        if (!resultado.sucesso) {
            lista.innerHTML = `
                <article class="atendimento-card">
                    <div class="card-top">
                        <div>
                            <h3>Erro ao carregar atendimentos</h3>
                            <p class="muted">${escapeHtml(resultado.mensagem || "Não foi possível buscar os atendimentos.")}</p>
                        </div>
                        <span class="status andamento">Erro</span>
                    </div>
                </article>
            `;
            return;
        }

        const atendimentos = resultado.atendimentos || [];

        const ativos = atendimentos.filter(item => {
            const s = (item.status || "").toLowerCase();
            return s !== "finalizado" && s !== "cancelado";
        }).length;

        const finalizados = atendimentos.filter(item => {
            const s = (item.status || "").toLowerCase();
            return s === "finalizado";
        }).length;

        if (badges.length >= 2) {
            badges[0].textContent = `Ativos: ${ativos}`;
            badges[1].textContent = `Finalizados: ${finalizados}`;
        }

        if (atendimentos.length === 0) {
            lista.innerHTML = `
                <article class="atendimento-card">
                    <div class="card-top">
                        <div>
                            <h3>Nenhum atendimento encontrado</h3>
                            <p class="muted">Você ainda não aceitou nenhum chamado.</p>
                        </div>
                        <span class="status finalizado">Vazio</span>
                    </div>

                    <div class="security-note">
                        <strong>Dica:</strong> aceite um chamado no dashboard do técnico para que ele apareça aqui.
                    </div>
                </article>
            `;
            return;
        }

        renderizarAtendimentos(atendimentos);

    } catch (erro) {
        console.error("Erro ao carregar atendimentos:", erro);

        lista.innerHTML = `
            <article class="atendimento-card">
                <div class="card-top">
                    <div>
                        <h3>Falha ao conectar com a API</h3>
                        <p class="muted">Não foi possível buscar seus atendimentos no servidor.</p>
                    </div>
                    <span class="status andamento">Erro</span>
                </div>
            </article>
        `;
    }
}

function renderizarAtendimentos(atendimentos) {
    const lista = document.querySelector(".atendimentos-list");
    if (!lista) return;

    lista.innerHTML = atendimentos.map(atendimento => {
        const statusClasse = mapearClasseStatus(atendimento.status);
        const statusTexto = formatarStatus(atendimento.status);
        const acaoPrincipal = obterAcaoPrincipal(atendimento.status);
        const mostrarDanger = deveMostrarBotaoDanger(atendimento.status);
        const textoDanger = obterTextoBotaoDanger(atendimento.status);
        const observacao = obterObservacao(atendimento.status);

        return `
            <article class="atendimento-card">
                <div class="card-top">
                    <div>
                        <h3>${escapeHtml(atendimento.titulo)}</h3>
                        <p class="muted">
                            Chamado #${atendimento.id} • Cliente: ${escapeHtml(atendimento.cliente_nome || "Cliente")} • ${escapeHtml(atendimento.cidade || "-")}
                        </p>
                    </div>

                    <span class="status ${statusClasse}">${statusTexto}</span>
                </div>

                <div class="mini-grid">
                    <div class="mini-box">
                        <h4>Urgência</h4>
                        <p>${escapeHtml(atendimento.urgencia || "-")}</p>
                    </div>

                    <div class="mini-box">
                        <h4>Modalidade</h4>
                        <p>${escapeHtml(atendimento.modalidade || "-")}</p>
                    </div>

                    <div class="mini-box">
                        <h4>Contato</h4>
                        <p>${escapeHtml(atendimento.contato_preferido || "-")}</p>
                    </div>

                    <div class="mini-box">
                        <h4>Última atualização</h4>
                        <p>${formatarData(atendimento.data_abertura)}</p>
                    </div>
                </div>

                <div class="card-actions">
                    <a href="acompanhar-chamado-tecnico.html?id=${atendimento.id}" class="btn-primary">${acaoPrincipal}</a>
                    <a href="detalhe-chamado-tecnico.html?id=${atendimento.id}" class="btn-outline">Ver detalhes</a>
                    ${mostrarDanger ? `<button type="button" class="btn-danger" data-id="${atendimento.id}" data-acao="${textoDanger.toLowerCase()}">${textoDanger}</button>` : ""}
                </div>

                ${statusClasse === "finalizado" ? `
                    <div class="security-note">
                        <strong>Boas práticas:</strong> mantenha o histórico no sistema e evite armazenar dados do cliente fora da plataforma.
                    </div>
                ` : `
                    <p class="small-note">${observacao}</p>
                `}
            </article>
        `;
    }).join("");

    inicializarBotoesAcao();
}

function inicializarBotoesAcao() {
    const botoes = document.querySelectorAll(".btn-danger");

    botoes.forEach(botao => {
        botao.addEventListener("click", async function () {
            const chamadoId = this.getAttribute("data-id");
            const acao = this.getAttribute("data-acao");

            const confirmar = confirm(`Deseja realmente ${acao} este atendimento?`);
            if (!confirmar) return;

            let statusDestino = "cancelado";
            if (acao === "finalizar") {
                statusDestino = "finalizado";
            }

            const dados = new URLSearchParams();
            dados.append("chamado_id", chamadoId);
            dados.append("status", statusDestino);

            try {
                const resposta = await fetch("../api/atualizar-status-chamado.php", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded"
                    },
                    body: dados.toString()
                });

                const texto = await resposta.text();
                console.log("Resposta atualizar status:", texto);

                let resultado;
                try {
                    resultado = JSON.parse(texto);
                } catch {
                    alert("Resposta inválida do servidor.");
                    return;
                }

                if (!resultado.sucesso) {
                    alert(resultado.mensagem || "Não foi possível atualizar o atendimento.");
                    return;
                }

                alert("Ação registrada com sucesso.");
                window.location.reload();

            } catch (erro) {
                console.error("Erro ao atualizar atendimento:", erro);
                alert("Erro na conexão com o servidor.");
            }
        });
    });
}

function obterAcaoPrincipal(status) {
    const s = (status || "").toLowerCase();

    if (s === "finalizado") return "Ver histórico";
    return "Acompanhar";
}

function deveMostrarBotaoDanger(status) {
    const s = (status || "").toLowerCase();
    return s !== "finalizado" && s !== "cancelado";
}

function obterTextoBotaoDanger(status) {
    const s = (status || "").toLowerCase();

    if (s === "agendado" || s === "aberto") return "Cancelar";
    return "Finalizar";
}

function obterObservacao(status) {
    const s = (status || "").toLowerCase();

    if (s === "agendado") {
        return "Observação: este atendimento está agendado e pode ser cancelado antes do início.";
    }

    if (s === "andamento" || s === "em andamento") {
        return "Observação: use “Finalizar” apenas quando o atendimento tiver sido concluído.";
    }

    return "Observação: acompanhe o atendimento e mantenha tudo registrado no sistema.";
}

function formatarStatus(status) {
    if (!status) return "Sem status";

    const s = status.toLowerCase();

    if (s === "andamento" || s === "em andamento") return "Em andamento";
    if (s === "agendado") return "Agendado";
    if (s === "finalizado") return "Finalizado";
    if (s === "cancelado") return "Cancelado";
    if (s === "aberto") return "Aberto";

    return status;
}

function mapearClasseStatus(status) {
    if (!status) return "andamento";

    const s = status.toLowerCase();

    if (s === "finalizado") return "finalizado";
    if (s === "agendado") return "agendado";
    if (s === "cancelado") return "finalizado";
    return "andamento";
}

function formatarData(data) {
    if (!data) return "-";

    const d = new Date(String(data).replace(" ", "T"));
    if (isNaN(d.getTime())) return data;

    return d.toLocaleString("pt-BR");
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