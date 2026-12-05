// Endereço da API.
const API_URL = "https://api-production-7f711ce6.up.railway.app";

// MISSÃO 1: nome do grupo.
const NOME_DO_GRUPO = "Grupo: Eduardo Junior e João Gieseler";


// MISSÃO 2 - Carregar e mostrar tarefas
async function carregarLista() {
  const tarefas = await buscarTarefas();

  desenharTarefas(tarefas);
}

// MISSÃO 3 - Adicionar tarefas
async function adicionarTarefa() {
  const titulo = lerTitulo();
  const prioridade = lerPrioridade();
  const resultado = await criarTarefa(titulo, prioridade);

  if (resultado === null) {
    return;
  }

  limparFormulario();
  await carregarLista();
}

// MISSÃO 4 - Concluir tarefas
async function concluirTarefa(id) {
  const resultado = await mudarStatus(id, "concluida");

  if (resultado !== null) {
    await carregarLista();
  }
}

// MISSÃO 5 - Apagar tarefas
async function removerTarefa(id) {
  const resultado = await apagarTarefa(id);

  if (resultado !== null) {
    await carregarLista();
  }
}

// Comunicação com a API
async function buscarTarefas() {
  const tarefas = await chamarApi(
    "GET",
    "/tarefas?responsavel=" + encodeURIComponent(NOME_DO_GRUPO)
  );

  return tarefas || [];
}


async function criarTarefa(titulo, prioridade) {
  if (!titulo) {
    mostrarAviso("Escreva o título da tarefa antes de adicionar.");

    return null;
  }

  return chamarApi("POST", "/tarefas", {
    titulo: titulo,
    prioridade: prioridade,
    responsavel: NOME_DO_GRUPO,
  });
}


async function mudarStatus(id, status) {
  return chamarApi("PATCH", "/tarefas/" + id, {
    status: status
  });
}


async function apagarTarefa(id) {
  return chamarApi("DELETE", "/tarefas/" + id);
}

// Funções dos campos
function lerTitulo() {
  return document.querySelector("#campo-titulo").value.trim();
}


function lerPrioridade() {
  return document.querySelector("#campo-prioridade").value;
}


function limparFormulario() {
  document.querySelector("#campo-titulo").value = "";
  document.querySelector("#campo-prioridade").value = "media";
  document.querySelector("#campo-titulo").focus();
}


function mostrarAviso(mensagem) {
  document.querySelector("#aviso").textContent = mensagem;
}

// Nomes das prioridades
const NOMES_DAS_PRIORIDADES = {
  baixa: "Baixa",
  media: "Média",
  alta: "Alta"
};

// Painel e lista de tarefas
function desenharTarefas(tarefas) {
  const lista = document.querySelector("#lista-tarefas");
  lista.innerHTML = "";
  tarefas = tarefas || [];

  // Separar tarefas pendentes e concluídas.
  const pendentes = tarefas.filter(
    (tarefa) => tarefa.status !== "concluida"
  );

  const concluidas = tarefas.filter(
    (tarefa) => tarefa.status === "concluida"
  );

  // Atualizar o painel de indicadores.
  document.querySelector("#total-tarefas").textContent =
    tarefas.length;

  document.querySelector("#tarefas-pendentes").textContent =
    pendentes.length;

  document.querySelector("#tarefas-concluidas").textContent =
    concluidas.length;

  // Verificar se a lista está vazia.
  if (tarefas.length === 0) {
    const vazio = document.createElement("li");
    vazio.className = "vazio";
    vazio.textContent =
      "Nenhuma tarefa por aqui. Adicionem a primeira!";
    lista.appendChild(vazio);

    return;
  }


  // Mostrar pendentes primeiro e concluídas depois.
  for (const tarefa of pendentes.concat(concluidas)) {
    const item = document.createElement("li");
    item.className = "tarefa prioridade-" + tarefa.prioridade;

    // Texto da tarefa.
    const titulo = document.createElement("span");
    titulo.className = "titulo";
    titulo.textContent = tarefa.titulo;
    item.appendChild(titulo);

    // Etiqueta de prioridade.
    const etiqueta = document.createElement("span");
    etiqueta.className = "etiqueta";
    etiqueta.textContent =
      NOMES_DAS_PRIORIDADES[tarefa.prioridade] ||
      tarefa.prioridade;

    item.appendChild(etiqueta);

    // Botão concluir.
    if (tarefa.status === "concluida") {
      item.classList.add("concluida");
    } else {
      const botaoConcluir = document.createElement("button");
      botaoConcluir.className = "botao-concluir";
      botaoConcluir.textContent = "Concluir";
      botaoConcluir.addEventListener("click", () => {
        concluirTarefa(tarefa.id);
      });

      item.appendChild(botaoConcluir);
    }

    // Botão apagar.
    const botaoApagar = document.createElement("button");
    botaoApagar.className = "botao-apagar";
    botaoApagar.textContent = "Apagar";
    botaoApagar.addEventListener("click", () => {
      removerTarefa(tarefa.id);
    });

    item.appendChild(botaoApagar);

    // Adicionar tarefa na lista.
    lista.appendChild(item);
  }
}

// Motor de comunicação com a API.
async function chamarApi(metodo, caminho, dados) {
  const opcoes = {
    method: metodo
  };


  if (dados) {
    opcoes.headers = {
      "Content-Type": "application/json"
    };

    opcoes.body = JSON.stringify(dados);
  }


  try {
    const resposta = await fetch(API_URL + caminho, opcoes);

    // Resposta sem conteúdo.
    if (resposta.status === 204) {
      mostrarAviso("");

      return true;
    }

    const corpo = await resposta.json();

    // Verificar erros.
    if (!resposta.ok) {
      const detalhes = corpo.detalhes
        ? " " + corpo.detalhes.join(" ")
        : "";

      mostrarAviso(
        "A API respondeu com erro: " +
        corpo.erro +
        detalhes
      );

      return null;
    }

    if (metodo !== "GET") {
      mostrarAviso("");
    }

    return corpo;

  } catch (erro) {
    console.error(erro);

    mostrarAviso(
      "Não consegui falar com a API. Confiram a internet e tentem de novo."
    );

    return null;
  }
}

// Inicialização do sistema
// Capturar o envio do formulário
document.querySelector("#form-tarefa").addEventListener(
  "submit",
  (evento) => {
    evento.preventDefault();

    adicionarTarefa();
  }
);

// Mostrar o nome do grupo e carregar as tarefas.
if (
  NOME_DO_GRUPO === "" ||
  NOME_DO_GRUPO === "COLOQUEM AQUI O NOME DO GRUPO"
) {

  mostrarAviso(
    "Coloquem o nome do grupo na variável NOME_DO_GRUPO, no arquivo script.js."
  );
} else {
  document.querySelector("#dono").textContent =
    "Lista de: " + NOME_DO_GRUPO;

  carregarLista();
}
