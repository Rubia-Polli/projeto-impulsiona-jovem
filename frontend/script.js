
// ==========================================
// QUIZ EMPREENDEDOR
// ==========================================

async function avaliarPerfil() {
    const usuarioId = localStorage.getItem("usuario_id");
    const resultado = document.getElementById("resultado");

    // Verifica se o usuário está cadastrado
    if (!usuarioId) {
        resultado.textContent =
            "Para realizar o quiz, faça seu cadastro na página inicial.";
        return;
    }

    const p1 = document.getElementById("p1").value;
    const p2 = document.getElementById("p2").value;
    const p3 = document.getElementById("p3").value;

    // Verifica se todas as perguntas foram respondidas
    if (p1 === "" || p2 === "" || p3 === "") {
        resultado.textContent = "Responda todas as perguntas!";
        return;
    }

    const total = Number(p1) + Number(p2) + Number(p3);

    let mensagem = "";

    if (total === 3) {
        mensagem = "🚀 Você tem um forte perfil empreendedor!";
    } else if (total >= 2) {
        mensagem = "💡 Você possui potencial para empreender.";
    } else {
        mensagem = "📚 Continue desenvolvendo suas habilidades.";
    }

    try {
        const resposta = await fetch("/api/quiz", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                usuario_id: Number(usuarioId),
                pontuacao: total
            })
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(dados.erro || "Erro ao salvar resultado.");
        }

        resultado.textContent =
            mensagem + " Resultado salvo com sucesso!";

    } catch (erro) {
        resultado.textContent =
            "Não foi possível salvar seu resultado.";

        console.error("Erro ao salvar resultado:", erro);
    }
}


// ==========================================
// CALCULADORA DE LUCRO
// ==========================================

function calcularLucro() {
    const receitaCampo = document.getElementById("receita");
    const custosCampo = document.getElementById("custos");
    const resultado = document.getElementById("lucro");

    const receita = Number(receitaCampo.value);
    const custos = Number(custosCampo.value);

    if (
        receitaCampo.value === "" ||
        custosCampo.value === "" ||
        !Number.isFinite(receita) ||
        !Number.isFinite(custos) ||
        receita < 0 ||
        custos < 0
    ) {
        resultado.textContent =
            "Informe valores válidos para calcular.";
        return;
    }

    const lucro = receita - custos;

    resultado.textContent =
        "Lucro estimado: R$ " +
        lucro.toFixed(2).replace(".", ",");
}


// ==========================================
// BUSCAR CURSOS NO MYSQL ATRAVÉS DA API
// ==========================================

async function carregarCursos() {
    const lista = document.getElementById("lista-cursos");

    if (!lista) {
        return;
    }

    try {
        const resposta = await fetch("/api/cursos");

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar os cursos.");
        }

        const cursos = await resposta.json();

        lista.innerHTML = "";

        if (cursos.length === 0) {
            lista.textContent = "Nenhum curso cadastrado.";
            return;
        }

        cursos.forEach(curso => {
            const card = document.createElement("div");
            card.className = "card";

            const titulo = document.createElement("h3");
            titulo.textContent = curso.nome;

            const descricao = document.createElement("p");
            descricao.textContent = curso.descricao || "";

            const categoria = document.createElement("p");
            categoria.textContent =
                "Categoria: " + (curso.categoria || "Não informada");

            card.appendChild(titulo);
            card.appendChild(descricao);
            card.appendChild(categoria);

            if (curso.link) {
                const link = document.createElement("a");

                link.href = curso.link;
                link.textContent = "Acessar curso";
                link.target = "_blank";
                link.rel = "noopener noreferrer";

                card.appendChild(link);
            }

            lista.appendChild(card);
        });

    } catch (erro) {
        lista.textContent =
            "Erro ao carregar os cursos. Tente novamente.";

        console.error("Erro ao carregar cursos:", erro);
    }
}


// ==========================================
// CADASTRO DE USUÁRIOS
// ==========================================

async function cadastrarUsuario(evento) {
    evento.preventDefault();

    const nome = document.getElementById("nome").value.trim();
    const email = document.getElementById("email").value.trim();
    const mensagem = document.getElementById("mensagemCadastro");
    const formulario = document.getElementById("formCadastro");

    if (!nome || !email) {
        mensagem.textContent = "Preencha todos os campos.";
        return;
    }

    try {
        const resposta = await fetch("/api/usuarios", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                nome: nome,
                email: email
            })
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(
                dados.erro || "Não foi possível realizar o cadastro."
            );
        }

        // Guarda os dados do usuário no navegador
        localStorage.setItem("usuario_id", dados.usuario_id);
        localStorage.setItem("usuario_nome", dados.nome);

        mensagem.textContent = "Cadastro realizado com sucesso!";

        formulario.reset();

    } catch (erro) {
        mensagem.textContent = erro.message;
        console.error("Erro no cadastro:", erro);
    }
}


// ==========================================
// CONSULTAR PROGRESSO DO USUÁRIO
// ==========================================

async function carregarProgresso() {
    const usuarioId = localStorage.getItem("usuario_id");

    const saudacao = document.getElementById("saudacao");
    const totalQuizzes = document.getElementById("totalQuizzes");
    const ultimaPontuacao = document.getElementById("ultimaPontuacao");
    const ultimoResultado = document.getElementById("ultimoResultado");
    const historico = document.getElementById("historico");

    if (!historico) {
        return;
    }

    if (!usuarioId) {
        historico.textContent =
            "Faça seu cadastro na página inicial para acompanhar seu progresso.";
        return;
    }

    if (saudacao) {
        const nome = localStorage.getItem("usuario_nome") || "empreendedor";
        saudacao.textContent = "Olá, " + nome + "!";
    }

    try {
        const resposta = await fetch(
            `/api/usuarios/${encodeURIComponent(usuarioId)}/resultados`
        );

        if (!resposta.ok) {
            throw new Error("Não foi possível consultar seu progresso.");
        }

        const resultados = await resposta.json();

        totalQuizzes.textContent = resultados.length;

        historico.innerHTML = "";

        if (resultados.length === 0) {
            ultimaPontuacao.textContent = "Ainda não há resultados.";
            ultimoResultado.textContent = "Faça seu primeiro quiz!";
            historico.textContent = "Nenhum resultado encontrado.";
            return;
        }

        const ultimo = resultados[0];

        if (ultimaPontuacao) {
            ultimaPontuacao.textContent = ultimo.pontuacao + " de 3 pontos";
        }

        if (ultimoResultado) {
            ultimoResultado.textContent = ultimo.resultado;
        }

        resultados.forEach(item => {
            const card = document.createElement("div");
            card.className = "card";

            const pontuacao = document.createElement("p");
            pontuacao.textContent =
                "Pontuação: " + item.pontuacao + " de 3";

            const resultado = document.createElement("p");
            resultado.textContent = item.resultado;

            const data = document.createElement("p");
            data.textContent =
                "Data: " + new Date(item.data_resposta).toLocaleString("pt-BR");

            card.appendChild(pontuacao);
            card.appendChild(resultado);
            card.appendChild(data);

            historico.appendChild(card);
        });

    } catch (erro) {
        historico.textContent =
            "Erro ao carregar seu progresso. Tente novamente.";

        console.error("Erro ao consultar progresso:", erro);
    }
}


// ==========================================
// INICIALIZAÇÃO DAS FUNCIONALIDADES
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    // Carrega os cursos, quando a página possui essa seção
    carregarCursos();

    // Configura o formulário de cadastro
    const formulario = document.getElementById("formCadastro");

    if (formulario) {
        formulario.addEventListener("submit", cadastrarUsuario);
    }

    // Carrega o histórico na página de progresso
    carregarProgresso();

});
