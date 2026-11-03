document.addEventListener("DOMContentLoaded", () => {
    verificarSessaoTecnico();
    carregarNomeUsuario();
    inicializarLogout();
    carregarDetalhesChamado();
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

async function carregarDetalhesChamado() {
    const sessao = JSON.parse(localStorage.getItem("sessao"));
    const params = new URLSearchParams(window.location.search);
    const chamadoId = params.get("id");

    if (!chamadoId) {
        alert("Chamado não informado.");
        window.location.href = "dashboard-tecnico.html";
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
        console.log("Resposta detalhe chamado:", texto);

        let resultado;
        try {
            resultado = JSON.parse(texto);
        } catch {
            alert("Resposta inválida do servidor.");
            return;
        }

        if (!resultado.sucesso) {
            alert(resultado.mensagem || "Não foi possível carregar o chamado.");
            window.location.href = "dashboard-tecnico.html";
            return;
        }

        preencherTela(resultado.chamado);
        inicializarBotoes(resultado.chamado, sessao.id);

    } catch (erro) {
        console.error("Erro ao carregar detalhe:", erro);
        alert("Erro na conexão com o servidor.");
    }
}

function preencherTela(chamado) {
    const detailCards = document.querySelectorAll(".detail-card");
    const cardPrincipal = detailCards[0];
    const cardCliente = detailCards[1];

    if (cardPrincipal) {
        const titulo = cardPrincipal.querySelector(".detail-top h3");
        const info = cardPrincipal.querySelector(".detail-top .muted");
        const status = cardPrincipal.querySelector(".detail-top .status");

        if (titulo) titulo.textContent = chamado.titulo || "-";
        if (info) info.textContent = `Chamado #${chamado.id} • Aberto em: ${formatarData(chamado.data_abertura)}`;
        if (status) {
            status.textContent = formatarStatus(chamado.status);
            status.className = `status ${mapearClasseStatus(chamado.status)}`;
        }

        const infoBoxes1 = cardPrincipal.querySelectorAll(".detail-grid")[0]?.querySelectorAll(".info-box");
        if (infoBoxes1 && infoBoxes1.length >= 4) {
            infoBoxes1[0].querySelector("p").textContent = chamado.categoria || "-";
            infoBoxes1[1].querySelector("p").textContent = chamado.urgencia || "-";
            infoBoxes1[2].querySelector("p").textContent = chamado.modalidade || "-";
            infoBoxes1[3].querySelector("p").textContent = chamado.cidade || "-";
        }

        const descricao = cardPrincipal.querySelector(".info-block p");
        if (descricao) descricao.textContent = chamado.descricao || "-";

        const infoBoxes2 = cardPrincipal.querySelectorAll(".detail-grid")[1]?.querySelectorAll(".info-box");
        if (infoBoxes2 && infoBoxes2.length >= 4) {
            infoBoxes2[0].querySelector("p").textContent = chamado.orcamento || "Não informado";
            infoBoxes2[1].querySelector("p").textContent = chamado.contato_preferido || "-";
            infoBoxes2[2].querySelector("p").textContent = "Atendimento padrão";
            infoBoxes2[3].querySelector("p").textContent = "Sem endereço completo";
        }
    }

    if (cardCliente) {
        const nomeCliente = cardCliente.querySelector(".tech-info h4");
        const infoCliente = cardCliente.querySelector(".tech-info .muted");
        const btnPerfil = cardCliente.querySelector(".tech-actions .btn-outline");
        const btnContato = cardCliente.querySelector(".tech-actions .btn-primary");

        if (nomeCliente) nomeCliente.textContent = chamado.cliente_nome || "Cliente";
        if (infoCliente) infoCliente.textContent = `Contato: ${chamado.contato_preferido || "-"} • Cidade: ${chamado.cidade || "-"}`;
        if (btnPerfil) btnPerfil.href = "perfil-cliente.html";
        if (btnContato) {
            btnContato.textContent = "Entrar em contato";
            btnContato.disabled = true;
            btnContato.style.opacity = "0.7";
            btnContato.style.cursor = "not-allowed";
        }
    }

    const btnAcompanharTopo = document.querySelector('.header-actions .btn-primary');
    if (btnAcompanharTopo) {
        btnAcompanharTopo.href = `acompanhar-chamado-tecnico.html?id=${chamado.id}`;
    }
}

function inicializarBotoes(chamado, tecnicoId) {
    const btnAceitar = document.getElementById("btnAceitarChamado");
    const btnRecusar = document.getElementById("btnRecusarChamado");
    const btnAndamento = document.getElementById("btnAndamento");
    const btnFinalizado = document.getElementById("btnFinalizado");

    const statusAtual = (chamado.status || "").toLowerCase();

    if (btnRecusar) {
        btnRecusar.addEventListener("click", () => {
            window.location.href = "dashboard-tecnico.html";
        });
    }

    if (btnAceitar) {
        if (statusAtual !== "aberto") {
            btnAceitar.disabled = true;
            btnAceitar.style.opacity = "0.6";
            btnAceitar.style.cursor = "not-allowed";
        } else {
            btnAceitar.addEventListener("click", async () => {
                const confirmar = confirm("Deseja aceitar este chamado?");
                if (!confirmar) return;

                const dados = new URLSearchParams();
                dados.append("chamado_id", chamado.id);
                dados.append("tecnico_id", tecnicoId);

                try {
                    const resposta = await fetch("../api/aceitar-chamado.php", {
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
                        alert(resultado.mensagem || "Não foi possível aceitar o chamado.");
                        return;
                    }

                    alert("Chamado aceito com sucesso.");
                    window.location.reload();

                } catch (erro) {
                    console.error(erro);
                    alert("Erro na conexão com o servidor.");
                }
            });
        }
    }

    if (btnAndamento) {
        if (statusAtual === "finalizado" || statusAtual === "cancelado") {
            btnAndamento.disabled = true;
            btnAndamento.style.opacity = "0.6";
            btnAndamento.style.cursor = "not-allowed";
        } else {
            btnAndamento.addEventListener("click", async () => {
                await atualizarStatusChamado(chamado.id, "andamento", "Status alterado para em andamento.");
            });
        }
    }

    if (btnFinalizado) {
        if (statusAtual === "finalizado" || statusAtual === "cancelado") {
            btnFinalizado.disabled = true;
            btnFinalizado.style.opacity = "0.6";
            btnFinalizado.style.cursor = "not-allowed";
        } else {
            btnFinalizado.addEventListener("click", async () => {
                await atualizarStatusChamado(chamado.id, "finalizado", "Atendimento finalizado com sucesso.");
            });
        }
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