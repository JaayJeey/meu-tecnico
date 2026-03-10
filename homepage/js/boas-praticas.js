document.addEventListener("DOMContentLoaded", () => {

    inicializarScrollSuave();
    verificarSessaoOpcional();

});


/* scroll suave para links internos */
function inicializarScrollSuave(){

    const links = document.querySelectorAll('a[href^="#"]');

    links.forEach(link => {

        link.addEventListener("click", function(e){

            const destino = document.querySelector(this.getAttribute("href"));

            if(destino){
                e.preventDefault();

                destino.scrollIntoView({
                    behavior: "smooth"
                });
            }

        });

    });

}


/* apenas verifica sessão se existir (não bloqueia acesso) */
function verificarSessaoOpcional(){

    const sessao = JSON.parse(localStorage.getItem("sessao"));

    if(sessao){
        console.log("Usuário logado:", sessao.nome);
    }

}