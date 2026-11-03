document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("loginForm");

    if (!form) return;

    form.addEventListener("submit", function (e) {
        e.preventDefault();

        const email = document.getElementById("email").value.trim().toLowerCase();
        const senha = document.getElementById("senha").value;
        const msg = document.getElementById("mensagemLogin");

        if (!email || !senha) {
            msg.innerText = "Preencha e-mail e senha.";
            msg.style.color = "red";
            return;
        }

        fetch("../api/login.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: "email=" + encodeURIComponent(email) + "&senha=" + encodeURIComponent(senha)
        })
        .then(response => response.text())
        .then(texto => {
            let data;

            try {
                data = JSON.parse(texto);
            } catch {
                console.error("Resposta inválida:", texto);
                msg.innerText = "Erro no servidor.";
                msg.style.color = "red";
                return;
            }

            if (!data.sucesso) {
                msg.innerText = "E-mail ou senha incorretos.";
                msg.style.color = "red";
                return;
            }

            localStorage.setItem("sessao", JSON.stringify({
                id: data.id,
                nome: data.nome,
                tipo: data.tipo
            }));

            msg.innerText = "Login realizado com sucesso.";
            msg.style.color = "green";

            setTimeout(() => {
                if (data.tipo === "cliente") {
                    window.location.href = "dashboard-cliente.html";
                } else {
                    window.location.href = "dashboard-tecnico.html";
                }
            }, 800);
        })
        .catch(error => {
            console.error("Erro:", error);
            msg.innerText = "Erro ao conectar com o servidor.";
            msg.style.color = "red";
        });
    });
});