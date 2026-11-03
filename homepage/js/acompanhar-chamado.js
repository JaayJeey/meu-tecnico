document.addEventListener("DOMContentLoaded", () => {
    verificarSessaoCliente();
    carregarNomeUsuario();
    inicializarLogout();
    carregarAcompanhamentoChamado();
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

async function carregarAcompanhamentoChamado() {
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
        console.log("Resposta acompanhamento cliente:", texto);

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
        await carregarHistoricoChamado(resultado.chamado.id);
        inicializarAcoesCliente(resultado.chamado);

    } catch (erro) {
        console.error("Erro ao carregar acompanhamento:", erro);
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
        resumo.textContent = `Chamado #${chamado.id} • Técnico: ${chamado.tecnico_nome || "Aguardando"} • Local: ${chamado.cidade || "-"}`;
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
    atualizarLinks(chamado.id, chamado.status);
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
                <p>Chamado criado com sucesso e aguardando técnico.</p>
            </div>
        </div>
    `;

    if (chamado.tecnico_nome) {
        html += `
            <div class="timeline-item done">
                <div class="dot"></div>
                <div class="timeline-content">
                    <h4>Técnico aceitou</h4>
                    <p class="muted">Atualização registrada</p>
                    <p>${escapeHtml(chamado.tecnico_nome)} aceitou o chamado e iniciou o atendimento.</p>
                </div>
            </div>
        `;
    }

    if (status === "aberto") {
        html += `
            <div class="timeline-item current">
                <div class="dot"></div>
                <div class="timeline-content">
                    <h4>Aguardando atendimento</h4>
                    <p class="muted">Status atual</p>
                    <p>Seu chamado está aguardando um técnico aceitar.</p>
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
                    <p>Atendimento em progresso.</p>
                </div>
            </div>
        `;
    } else if (status === "agendado") {
        html += `
            <div class="timeline-item current">
                <div class="dot"></div>
                <div class="timeline-content">
                    <h4>Agendado</h4>
                    <p class="muted">Status atual</p>
                    <p>O atendimento foi agendado.</p>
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
                    <p>O chamado foi concluído com sucesso. Agora você já pode avaliar.</p>
                </div>
            </div>
        `;
    } else if (status === "cancelado") {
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
        console.log("Resposta histórico cliente:", texto);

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

function atualizarLinks(chamadoId, status) {
    const btnVoltar = document.querySelector(".header-actions .btn-outline");
    const btnDetalhes = document.querySelector(".action-row .btn-outline");
    const btnAvaliarTopo = document.querySelector(".header-actions .btn-primary");
    const btnAvaliarRodape = document.querySelector(".action-row .btn-primary");

    if (btnVoltar) btnVoltar.href = `detalhe-chamado-cliente.html?id=${chamadoId}`;
    if (btnDetalhes) btnDetalhes.href = `detalhe-chamado-cliente.html?id=${chamadoId}`;
    if (btnAvaliarTopo) btnAvaliarTopo.href = `avaliar.html?id=${chamadoId}`;
    if (btnAvaliarRodape) btnAvaliarRodape.href = `avaliar.html?id=${chamadoId}`;

    const statusAtual = (status || "").toLowerCase();

    if (btnAvaliarTopo && statusAtual !== "finalizado") {
        btnAvaliarTopo.style.pointerEvents = "none";
        btnAvaliarTopo.style.opacity = "0.6";
    }

    if (btnAvaliarRodape && statusAtual !== "finalizado") {
        btnAvaliarRodape.style.pointerEvents = "none";
        btnAvaliarRodape.style.opacity = "0.6";
    }
}

function inicializarAcoesCliente(chamado) {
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
        const confirmar = confirm("Tem certeza que deseja cancelar este chamado?");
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
    if (s === "andamento" || s === "em andamento") return "Em andamento";
    if (s === "finalizado") return "Finalizado";
    if (s === "cancelado") return "Cancelado";
    if (s === "agendado") return "Agendado";

    return status;
}

function mapearClasseStatus(status) {
    if (!status) return "andamento";

    const s = status.toLowerCase();

    if (s === "agendado") return "agendado";
    if (s === "andamento" || s === "em andamento") return "andamento";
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