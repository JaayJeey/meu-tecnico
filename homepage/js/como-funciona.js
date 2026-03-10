document.addEventListener("DOMContentLoaded", () => {

    iniciarPagina();
    ativarScrollSuave();

});


/* inicialização básica da página */
function iniciarPagina(){

    console.log("Página Como Funciona carregada");

}


/* scroll suave para links internos */
function ativarScrollSuave(){

    const links = document.querySelectorAll('a[href^="#"]');

    links.forEach(link => {

        link.addEventListener("click", function(e){

            const destino = document.querySelector(this.getAttribute("href"));

            if(destino){

                e.preventDefault();

                destino.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

            }

        });

    });

}