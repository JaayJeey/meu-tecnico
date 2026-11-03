document.addEventListener("DOMContentLoaded", () => {
    verificarSessaoTecnico();
    carregarNomeUsuario();
    inicializarLogout();
    carregarAcompanhamentoTecnico();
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

async function carregarAcompanhamentoTecnico() {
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
        const resposta = await fetch("../api/buscar-chamado-tecnico.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: dados.toString()
        });

        const texto = await resposta.text();
        console.log("Resposta acompanhar técnico:", texto);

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
        await carregarHistoricoChamado(resultado.chamado.id);
        inicializarAcoes(resultado.chamado);

    } catch (erro) {
        console.error("Erro ao carregar acompanhamento técnico:", erro);
        alert("Erro na conexão com o servidor.");
    }
}

function preencherTela(chamado) {
    const titulo = document.getElementById("tituloChamado");
    const resumo = document.getElementById("resumoChamado");
    const status = document.getElementById("statusChamado");
    const urgencia = document.getElementById("urgenciaChamado");
    const modalidade = document.getElementById("modalidadeChamado");
    const contato = document.getElementById("contatoChamado");
    const ultimaAtualizacao = document.getElementById("ultimaAtualizacao");

    if (titulo) titulo.textContent = chamado.titulo || "-";
    if (resumo) {
        resumo.textContent = `Chamado #${chamado.id} • Cliente: ${chamado.cliente_nome || "Cliente"} • ${chamado.cidade || "-"}`;
    }

    if (status) {
        status.textContent = formatarStatus(chamado.status);
        status.className = `status ${mapearClasseStatus(chamado.status)}`;
    }

    if (urgencia) urgencia.textContent = chamado.urgencia || "-";
    if (modalidade) modalidade.textContent = chamado.modalidade || "-";
    if (contato) contato.textContent = chamado.contato_preferido || "-";
    if (ultimaAtualizacao) ultimaAtualizacao.textContent = formatarData(chamado.data_abertura);

    preencherTimeline(chamado);
    atualizarLinks(chamado.id);
}

function preencherTimeline(chamado) {
    const timeline = document.getElementById("timelineContainer");
    if (!timeline) return;

    const status = (chamado.status || "").toLowerCase();

    let html = `
        <div class="timeline-item done">
            <div class="dot"></div>
            <div class="timeline-content">
                <h4>Chamado aberto</h4>
                <p class="muted">${formatarData(chamado.data_abertura)}</p>
                <p>Cliente abriu o chamado com descrição do problema.</p>
            </div>
        </div>

        <div class="timeline-item done">
            <div class="dot"></div>
            <div class="timeline-content">
                <h4>Você aceitou</h4>
                <p class="muted">Atendimento iniciado</p>
                <p>O chamado foi assumido por você e entrou no fluxo de atendimento.</p>
            </div>
        </div>
    `;

    if (status === "agendado") {
        html += `
            <div class="timeline-item current">
                <div class="dot"></div>
                <div class="timeline-content">
                    <h4>Agendado</h4>
                    <p class="muted">Status atual</p>
                    <p>O atendimento foi agendado e aguarda execução.</p>
                </div>
            </div>
        `;
    } else if (status === "andamento" || status === "em andamento") {
        html += `
            <div class="timeline-item current">
                <div class="dot"></div>
                <div class="timeline-content">
                    <h4>Em andamento</h4>
                    <p class="muted">Status atual</p>
                    <p>Atendimento em progresso. Atualize conforme a evolução.</p>
                </div>
            </div>
        `;
    } else if (status === "finalizado") {
        html += `
            <div class="timeline-item done">
                <div class="dot"></div>
                <div class="timeline-content">
                    <h4>Finalizado</h4>
                    <p class="muted">Status atual</p>
                    <p>Chamado concluído e pronto para avaliação do cliente.</p>
                </div>
            </div>
        `;
    } else if (status === "cancelado") {
        html += `
            <div class="timeline-item current">
                <div class="dot"></div>
                <div class="timeline-content">
                    <h4>Cancelado</h4>
                    <p class="muted">Status atual</p>
                    <p>O chamado foi cancelado e encerrado no sistema.</p>
                </div>
            </div>
        `;
    }

    timeline.innerHTML = html;
}

async function carregarHistoricoChamado(chamadoId) {
    const updates = document.getElementById("updatesContainer");
    if (!updates) return;

    const dados = new URLSearchParams();
    dados.append("chamado_id", chamadoId);

    try {
        const resposta = await fetch("../api/listar-historico-chamado.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: dados.toString()
        });

        const texto = await resposta.text();
        console.log("Resposta histórico:", texto);

        let resultado;
        try {
            resultado = JSON.parse(texto);
        } catch {
            updates.innerHTML = `
                <div class="update-row">
                    <div class="update-badge">ERRO</div>
                    <div class="update-card">
                        <div class="update-top">
                            <strong>Histórico inválido</strong>
                            <span class="muted">-</span>
                        </div>
                        <p>Não foi possível carregar o histórico do chamado.</p>
                    </div>
                </div>
            `;
            return;
        }

        if (!resultado.sucesso) {
            updates.innerHTML = `
                <div class="update-row">
                    <div class="update-badge">ERRO</div>
                    <div class="update-card">
                        <div class="update-top">
                            <strong>Erro ao carregar histórico</strong>
                            <span class="muted">-</span>
                        </div>
                        <p>${escapeHtml(resultado.mensagem || "Falha ao buscar histórico.")}</p>
                    </div>
                </div>
            `;
            return;
        }

        const historico = resultado.historico || [];

        if (historico.length === 0) {
            updates.innerHTML = `
                <div class="update-row">
                    <div class="update-badge">SEM</div>
                    <div class="update-card">
                        <div class="update-top">
                            <strong>Sem atualizações</strong>
                            <span class="muted">-</span>
                        </div>
                        <p>Nenhuma atualização foi registrada ainda.</p>
                    </div>
                </div>
            `;
            return;
        }

        updates.innerHTML = historico.map(item => `
            <div class="update-row">
                <div class="update-badge">${escapeHtml((item.tipo || "INFO").toUpperCase().slice(0, 8))}</div>
                <div class="update-card">
                    <div class="update-top">
                        <strong>${escapeHtml(item.tipo || "Atualização")}</strong>
                        <span class="muted">${formatarData(item.data_registro)}</span>
                    </div>
                    <p>${escapeHtml(item.mensagem || "")}</p>
                </div>
            </div>
        `).join("");

    } catch (erro) {
        console.error("Erro ao carregar histórico:", erro);
        updates.innerHTML = `
            <div class="update-row">
                <div class="update-badge">ERRO</div>
                <div class="update-card">
                    <div class="update-top">
                        <strong>Falha ao conectar</strong>
                        <span class="muted">-</span>
                    </div>
                    <p>Erro ao buscar histórico no servidor.</p>
                </div>
            </div>
        `;
    }
}

function atualizarLinks(chamadoId) {
    const btnVoltar = document.querySelectorAll(".header-actions .btn-outline")[0];
    const btnDetalhesTopo = document.querySelectorAll(".header-actions .btn-outline")[1];
    const btnDetalhesRodape = document.querySelector(".action-row .btn-outline");
    const btnFinalizarLink = document.querySelector(".action-row .btn-danger");

    if (btnVoltar) btnVoltar.href = "meus-atendimentos-tecnico.html";
    if (btnDetalhesTopo) btnDetalhesTopo.href = `detalhe-chamado-tecnico.html?id=${chamadoId}`;
    if (btnDetalhesRodape) btnDetalhesRodape.href = `detalhe-chamado-tecnico.html?id=${chamadoId}`;
    if (btnFinalizarLink) btnFinalizarLink.href = `finalizar-atendimento-tecnico.html?id=${chamadoId}`;
}

function inicializarAcoes(chamado) {
    const btnAtualizarStatusTopo = document.getElementById("btnAtualizarStatusTopo");
    const btnAgendado = document.getElementById("btnAgendado");
    const btnEmAndamento = document.getElementById("btnEmAndamento");
    const formAtualizacao = document.getElementById("formAtualizacao");
    const btnLimparAtualizacao = document.getElementById("btnLimparAtualizacao");

    const statusAtual = (chamado.status || "").toLowerCase();

    if (btnAtualizarStatusTopo) {
        btnAtualizarStatusTopo.addEventListener("click", async () => {
            await atualizarStatusChamado(chamado.id, "andamento", "Status alterado para em andamento.");
        });
    }

    if (btnAgendado) {
        if (statusAtual === "finalizado" || statusAtual === "cancelado") {
            desabilitarBotao(btnAgendado);
        } else {
            btnAgendado.addEventListener("click", async () => {
                await atualizarStatusChamado(chamado.id, "agendado", "Status alterado para agendado.");
            });
        }
    }

    if (btnEmAndamento) {
        if (statusAtual === "finalizado" || statusAtual === "cancelado") {
            desabilitarBotao(btnEmAndamento);
        } else {
            btnEmAndamento.addEventListener("click", async () => {
                await atualizarStatusChamado(chamado.id, "andamento", "Status alterado para em andamento.");
            });
        }
    }

    if (formAtualizacao) {
        formAtualizacao.addEventListener("submit", async function (e) {
            e.preventDefault();

            const tipo = document.getElementById("tipo").value.trim();
            const mensagem = document.getElementById("mensagem").value.trim();

            if (!tipo || !mensagem) {
                alert("Preencha tipo e descrição da atualização.");
                return;
            }

            const dados = new URLSearchParams();
            dados.append("chamado_id", chamado.id);
            dados.append("tipo", tipo);
            dados.append("mensagem", mensagem);

            try {
                const resposta = await fetch("../api/salvar-historico-chamado.php", {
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
                    alert(resultado.mensagem || "Não foi possível salvar a atualização.");
                    return;
                }

                alert("Atualização salva com sucesso.");
                formAtualizacao.reset();
                await carregarHistoricoChamado(chamado.id);

            } catch (erro) {
                console.error("Erro ao salvar atualização:", erro);
                alert("Erro na conexão com o servidor.");
            }
        });
    }

    if (btnLimparAtualizacao) {
        btnLimparAtualizacao.addEventListener("click", function () {
            if (formAtualizacao) formAtualizacao.reset();
        });
    }
}

async function atualizarStatusChamado(chamadoId, status, mensagemSucesso) {
    const dados = new URLSearchParams();
    dados.append("chamado_id", chamadoId);
    dados.append("status", status);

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
            alert(resultado.mensagem || "Não foi possível atualizar o status.");
            return;
        }

        alert(mensagemSucesso);
        window.location.reload();

    } catch (erro) {
        console.error(erro);
        alert("Erro na conexão com o servidor.");
    }
}

function desabilitarBotao(botao) {
    botao.disabled = true;
    botao.style.opacity = "0.6";
    botao.style.cursor = "not-allowed";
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

function escapeHtml(texto) {
    if (texto === null || texto === undefined) return "";
    return String(texto)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}