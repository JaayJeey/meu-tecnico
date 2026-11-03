document.addEventListener("DOMContentLoaded", () => {
    verificarSessaoTecnico();
    carregarNomeUsuario();
    inicializarLogout();
    carregarChamadosDisponiveis();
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

async function carregarChamadosDisponiveis() {
    const lista = document.querySelector(".chamados-list");
    const badge = document.querySelector(".badge");
    const nota = document.querySelector(".rule-note");

    if (!lista) return;

    try {
        const resposta = await fetch("../api/listar-chamados-disponiveis.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: ""
        });

        const texto = await resposta.text();
        console.log("Resposta chamados disponíveis:", texto);

        let resultado;
        try {
            resultado = JSON.parse(texto);
        } catch {
            lista.innerHTML = `
                <article class="chamado-card">
                    <div class="card-top">
                        <div>
                            <h3>Erro ao carregar chamados</h3>
                            <p class="muted">A resposta da API não foi válida.</p>
                        </div>
                        <span class="status aberto">Erro</span>
                    </div>

                    <p class="description">
                        Verifique o arquivo listar-chamados-disponiveis.php.
                    </p>
                </article>
            `;
            if (nota) nota.textContent = "Erro ao carregar a lista dinâmica.";
            return;
        }

        if (!resultado.sucesso) {
            lista.innerHTML = `
                <article class="chamado-card">
                    <div class="card-top">
                        <div>
                            <h3>Erro ao carregar chamados</h3>
                            <p class="muted">${escapeHtml(resultado.mensagem || "Não foi possível buscar os chamados.")}</p>
                        </div>
                        <span class="status aberto">Erro</span>
                    </div>

                    <p class="description">
                        O sistema não conseguiu consultar os chamados disponíveis.
                    </p>
                </article>
            `;
            if (nota) nota.textContent = "Erro ao consultar os chamados.";
            return;
        }

        const chamados = resultado.chamados || [];

        if (badge) {
            badge.innerHTML = `Exibindo: <strong>${chamados.length}</strong>`;
        }

        if (nota) {
            nota.textContent = "Lista carregada do banco de dados em tempo real.";
        }

        if (chamados.length === 0) {
            lista.innerHTML = `
                <article class="chamado-card">
                    <div class="card-top">
                        <div>
                            <h3>Nenhum chamado disponível</h3>
                            <p class="muted">No momento não há chamados abertos aguardando atendimento.</p>
                        </div>
                        <span class="status finalizado">Vazio</span>
                    </div>

                    <p class="description">
                        Assim que novos chamados forem abertos por clientes, eles aparecerão aqui.
                    </p>
                </article>
            `;
            return;
        }

        renderizarChamados(chamados);

    } catch (erro) {
        console.error("Erro ao buscar chamados disponíveis:", erro);

        lista.innerHTML = `
            <article class="chamado-card">
                <div class="card-top">
                    <div>
                        <h3>Falha ao conectar com a API</h3>
                        <p class="muted">Não foi possível buscar os chamados no servidor.</p>
                    </div>
                    <span class="status aberto">Erro</span>
                </div>

                <p class="description">
                    Verifique se a aplicação está sendo aberta pelo localhost e se o Apache está ativo.
                </p>
            </article>
        `;

        if (nota) nota.textContent = "Falha de conexão com a API.";
    }
}

function renderizarChamados(chamados) {
    const lista = document.querySelector(".chamados-list");
    if (!lista) return;

    lista.innerHTML = chamados.map(chamado => `
        <article class="chamado-card">
            <div class="card-top">
                <div>
                    <h3>${escapeHtml(chamado.titulo)}</h3>
                    <p class="muted">Chamado #${chamado.id} • ${escapeHtml(chamado.cidade || "-")} • Modalidade: ${escapeHtml(chamado.modalidade || "-")}</p>
                </div>
                <span class="status aberto">Aberto</span>
            </div>

            <p class="description">
                ${escapeHtml(chamado.descricao || "Sem descrição.")}
            </p>

            <div class="card-actions">
                <a href="detalhe-chamado-tecnico.html?id=${chamado.id}" class="btn-outline">Ver detalhes</a>
                <button class="btn-primary btn-aceitar" data-id="${chamado.id}">Aceitar chamado</button>
            </div>
        </article>
    `).join("");

    inicializarBotoesAceitar();
}

function inicializarBotoesAceitar() {
    const botoes = document.querySelectorAll(".btn-aceitar");

    botoes.forEach(botao => {
        botao.addEventListener("click", async function () {
            const chamadoId = this.getAttribute("data-id");
            const sessao = JSON.parse(localStorage.getItem("sessao"));

            if (!sessao || !sessao.id) {
                alert("Sessão inválida.");
                return;
            }

            const confirmar = confirm("Deseja aceitar este chamado?");
            if (!confirmar) return;

            const dados = new URLSearchParams();
            dados.append("chamado_id", chamadoId);
            dados.append("tecnico_id", sessao.id);

            try {
                const resposta = await fetch("../api/aceitar-chamado.php", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded"
                    },
                    body: dados.toString()
                });

                const texto = await resposta.text();
                console.log("Resposta aceitar chamado:", texto);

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

                alert("Chamado aceito com sucesso. Ele será movido para seus atendimentos.");
                window.location.reload();

            } catch (erro) {
                console.error("Erro ao aceitar chamado:", erro);
                alert("Erro na conexão com o servidor.");
            }
        });
    });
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