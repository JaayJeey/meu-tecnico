document.addEventListener("DOMContentLoaded", () => {
    verificarSessaoCliente();
    carregarNomeUsuario();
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

function inicializarFormularioChamado() {
    const formulario = document.getElementById("abrirChamadoForm");

    if (!formulario) {
        return;
    }

    formulario.addEventListener("submit", function (event) {
        event.preventDefault();

        const sessao = JSON.parse(localStorage.getItem("sessao"));
        const chamados = JSON.parse(localStorage.getItem("chamados")) || [];

        const categoria = document.getElementById("categoria").value.trim();
        const urgencia = document.getElementById("urgencia").value.trim();
        const titulo = document.getElementById("titulo").value.trim();
        const descricao = document.getElementById("descricao").value.trim();
        const local = document.getElementById("local").value.trim();
        const modalidade = document.getElementById("modalidade").value.trim();
        const orcamento = document.getElementById("orcamento").value.trim();
        const contato = document.getElementById("contato").value.trim();
        const confirmacao = document.getElementById("confirmacao").checked;

        if (!categoria || !urgencia || !titulo || !descricao || !local || !modalidade || !contato) {
            alert("Preencha todos os campos obrigatórios.");
            return;
        }

        if (!confirmacao) {
            alert("Você precisa confirmar as informações para abrir o chamado.");
            return;
        }

        const novoChamado = {
            id: gerarIdChamado(chamados),
            clienteId: sessao.id,
            clienteNome: sessao.nome,
            categoria: categoria,
            urgencia: urgencia,
            titulo: titulo,
            descricao: descricao,
            local: local,
            modalidade: modalidade,
            orcamento: orcamento,
            contato: contato,
            status: "aberto",
            tecnicoId: null,
            tecnicoNome: null,
            dataCriacao: new Date().toLocaleString("pt-BR"),
            atualizacoes: [
                {
                    data: new Date().toLocaleString("pt-BR"),
                    mensagem: "Chamado aberto com sucesso."
                }
            ]
        };

        chamados.push(novoChamado);
        localStorage.setItem("chamados", JSON.stringify(chamados));

        alert("Chamado aberto com sucesso!");
        window.location.href = "dashboard-cliente.html";
    });
}

function gerarIdChamado(chamados) {
    const numero = chamados.length + 1;
    return `MTG-${String(numero).padStart(4, "0")}`;
}