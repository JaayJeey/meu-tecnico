document.addEventListener("DOMContentLoaded", () => {
    verificarSessaoTecnico();
    carregarNomeUsuario();
    inicializarFormularioAtualizacao();
    inicializarAcoesRapidas();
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

function inicializarFormularioAtualizacao() {
    const formulario = document.getElementById("formAtualizacao");
    const botaoLimpar = document.getElementById("btnLimparAtualizacao");

    if (!formulario) {
        return;
    }

    formulario.addEventListener("submit", function (event) {
        event.preventDefault();

        const tipo = document.getElementById("tipo").value.trim();
        const hora = document.getElementById("hora").value.trim();
        const mensagem = document.getElementById("mensagem").value.trim();

        if (!tipo || !hora || !mensagem) {
            alert("Preencha todos os campos da atualização.");
            return;
        }

        adicionarAtualizacaoNaTela(tipo, hora, mensagem);
        atualizarUltimaAtualizacao(hora);

        alert("Atualização adicionada com sucesso.");
        formulario.reset();
    });

    if (botaoLimpar) {
        botaoLimpar.addEventListener("click", function () {
            formulario.reset();
        });
    }
}

function adicionarAtualizacaoNaTela(tipo, hora, mensagem) {
    const updatesContainer = document.getElementById("updatesContainer");

    if (!updatesContainer) {
        return;
    }

    const updateRow = document.createElement("div");
    updateRow.classList.add("update-row");

    updateRow.innerHTML = `
        <div class="update-badge">HOJE</div>
        <div class="update-card">
            <div class="update-top">
                <strong>${tipo}</strong>
                <span class="muted">${hora}</span>
            </div>
            <p>${mensagem}</p>
        </div>
    `;

    updatesContainer.prepend(updateRow);
}

function atualizarUltimaAtualizacao(hora) {
    const ultimaAtualizacao = document.getElementById("ultimaAtualizacao");

    if (ultimaAtualizacao) {
        ultimaAtualizacao.textContent = `Hoje, ${hora}`;
    }
}

function inicializarAcoesRapidas() {
    const btnAgendado = document.getElementById("btnAgendado");
    const btnEmAndamento = document.getElementById("btnEmAndamento");
    const btnAtualizarStatusTopo = document.getElementById("btnAtualizarStatusTopo");

    if (btnAgendado) {
        btnAgendado.addEventListener("click", function () {
            alterarStatusChamado("Agendado", "agendado");
        });
    }

    if (btnEmAndamento) {
        btnEmAndamento.addEventListener("click", function () {
            alterarStatusChamado("Em andamento", "andamento");
        });
    }

    if (btnAtualizarStatusTopo) {
        btnAtualizarStatusTopo.addEventListener("click", function () {
            alert("Use os botões de ação rápida para alterar o status visualmente.");
        });
    }
}

function alterarStatusChamado(textoStatus, classeStatus) {
    const statusChamado = document.getElementById("statusChamado");

    if (!statusChamado) {
        return;
    }

    statusChamado.textContent = textoStatus;
    statusChamado.className = `status ${classeStatus}`;
}