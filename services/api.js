import axios from "axios";

// ENDEREÇO PRINCIPAL DA API
const api = axios.create({
  baseURL: "https://jsonplaceholder.typicode.com",
  timeout: 10000,
});

// =================================
// BUSCAR USUÁRIOS
// =================================

export async function buscarUsuarios() {
  const resposta = await api.get("/users");

  console.log("Usuários recebidos:", resposta.data);

  return resposta.data;
}

// =================================
// BUSCAR PUBLICAÇÕES
// =================================

export async function buscarPublicacoes(userId) {
  const resposta = await api.get(`/posts?userId=${userId}`);

  console.log("Publicações recebidas:", resposta.data);

  return resposta.data;
}

// =================================
// 1. BUSCAR TAREFAS (GET)
// =================================

export async function buscarTarefas() {
  const resposta = await api.get("/todos?_limit=10");

  console.log("Tarefas recebidas:", resposta.data);

  return resposta.data;
}

// =================================
// 2. CADASTRAR TAREFA (POST)
// =================================

export async function criarTarefa(tarefa) {
  const resposta = await api.post("/todos", tarefa);

  console.log("Tarefa criada:", resposta.data);

  return resposta.data;
}

// =================================
// 3. ATUALIZAR TAREFA (PUT)
// =================================

export async function atualizarTarefa(id, tarefa) {
  const resposta = await api.put(`/todos/${id}`, tarefa);

  console.log("Tarefa atualizada:", resposta.data);

  return resposta.data;
}

// =================================
// 4. ATUALIZAR PARCIALMENTE (PATCH)
// =================================

export async function atualizarStatusTarefa(id, completed) {
  const resposta = await api.patch(`/todos/${id}`, {
    completed: completed,
  });

  console.log("Status atualizado:", resposta.data);

  return resposta.data;
}

// =================================
// 5. EXCLUIR TAREFA (DELETE)
// =================================

export async function excluirTarefa(id) {
  const resposta = await api.delete(`/todos/${id}`);

  console.log("Tarefa excluída:", resposta.status);

  return resposta.data;
}
