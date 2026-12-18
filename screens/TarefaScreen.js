import { useState, useEffect } from "react";

import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from "react-native";

import {
  buscarTarefas,
  criarTarefa,
  atualizarTarefa,
  atualizarStatusTarefa,
  excluirTarefa,
} from "../services/api";

export default function TarefasScreen() {
  const [tarefas, setTarefas] = useState([]);

  const [titulo, setTitulo] = useState("");

  const [editandoId, setEditandoId] = useState(null);

  const [tituloEdicao, setTituloEdicao] = useState("");

  const [carregando, setCarregando] = useState(true);

  const [salvando, setSalvando] = useState(false);

  const [atualizando, setAtualizando] = useState(false);

  const [erro, setErro] = useState("");

  const [filtroSelecionado, setFiltroSelecionado] = useState("todas");

  const [tarefaEmExclusao, setTarefaEmExclusao] = useState(null);

  const [excluindo, setExcluindo] = useState(false);

  const [mensagemExclusao, setMensagemExclusao] = useState(null);

  const totalConcluidas = tarefas.filter((tarefa) => tarefa.completed).length;
  const totalPendentes = tarefas.filter((tarefa) => !tarefa.completed).length;
  const tarefasFiltradas = tarefas.filter((tarefa) => {
    if (filtroSelecionado === "concluidas") {
      return tarefa.completed;
    }

    if (filtroSelecionado === "pendentes") {
      return !tarefa.completed;
    }

    return true;
  });

  const mensagemListaVazia = {
    todas: "Nenhuma tarefa cadastrada.",
    concluidas: "Nenhuma tarefa concluída.",
    pendentes: "Nenhuma tarefa pendente.",
  }[filtroSelecionado];

  // =================================
  // CONSULTAR TAREFAS
  // =================================

  async function carregarTarefas() {
    try {
      setErro("");

      const dados = await buscarTarefas();

      setTarefas(dados);
    } catch (error) {
      console.error(error);

      setErro("Não foi possível carregar as tarefas.");
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }

  useEffect(() => {
    carregarTarefas();
  }, []);

  // =================================
  // CADASTRAR TAREFA
  // =================================

  async function adicionarTarefa() {
    if (!titulo.trim()) {
      Alert.alert("Atenção", "Digite uma tarefa.");
      return;
    }

    try {
      setSalvando(true);

      const novaTarefa = await criarTarefa({
        title: titulo.trim(),
        completed: false,
        userId: 1,
      });

      // A API de demonstração não persiste
      // os registros no servidor.
      // Atualizamos a lista localmente.

      setTarefas((lista) => [
        ...lista.filter((item) => item.id !== novaTarefa.id),
        novaTarefa,
      ]);

      setTitulo("");

      Alert.alert("Sucesso", "Tarefa enviada para a API!");
    } catch (error) {
      console.error(error);

      Alert.alert("Erro", "Não foi possível cadastrar.");
    } finally {
      setSalvando(false);
    }
  }

  // =================================
  // EDITAR TAREFA (PUT)
  // =================================

  async function salvarEdicao(item) {
    if (!tituloEdicao.trim()) {
      Alert.alert("Atenção", "Digite um título.");
      return;
    }

    try {
      setSalvando(true);

      const tarefaAtualizada = await atualizarTarefa(item.id, {
        userId: item.userId,
        id: item.id,
        title: tituloEdicao.trim(),
        completed: item.completed,
      });

      setTarefas((lista) =>
        lista.map((tarefa) =>
          tarefa.id === item.id ? tarefaAtualizada : tarefa,
        ),
      );

      setEditandoId(null);
      setTituloEdicao("");

      Alert.alert("Sucesso", "Tarefa atualizada!");
    } catch (error) {
      console.error(error);

      Alert.alert("Erro", "Não foi possível atualizar.");
    } finally {
      setSalvando(false);
    }
  }

  // =================================
  // ALTERAR STATUS (PATCH)
  // =================================

  async function alternarStatus(item) {
    try {
      const novoStatus = !item.completed;

      await atualizarStatusTarefa(item.id, novoStatus);

      setTarefas((lista) =>
        lista.map((tarefa) =>
          tarefa.id === item.id ? { ...tarefa, completed: novoStatus } : tarefa,
        ),
      );
    } catch (error) {
      console.error(error);

      Alert.alert("Erro", "Não foi possível alterar o status.");
    }
  }

  // =================================
  // EXCLUIR TAREFA (DELETE)
  // =================================

  function confirmarExclusao(item) {
    setTarefaEmExclusao(item.id);
    setMensagemExclusao(null);
  }

  async function removerTarefa(item) {
    try {
      setExcluindo(true);
      setMensagemExclusao(null);

      await excluirTarefa(item.id);

      setTarefas((lista) => lista.filter((tarefa) => tarefa.id !== item.id));

      setTarefaEmExclusao(null);
      setMensagemExclusao({
        texto: "Tarefa excluída com sucesso.",
        erro: false,
      });
    } catch (error) {
      console.error(error);

      setMensagemExclusao({
        texto: "Não foi possível excluir a tarefa. Tente novamente.",
        erro: true,
      });
    } finally {
      setExcluindo(false);
    }
  }

  // =================================
  // INTERFACE DE CADA TAREFA
  // =================================

  function renderizarTarefa({ item }) {
    const editando = editandoId === item.id;

    return (
      <View
        style={{
          backgroundColor: "#FFFFFF",
          padding: 15,
          borderRadius: 12,
          marginBottom: 12,
        }}
      >
        {editando ? (
          <TextInput
            value={tituloEdicao}
            onChangeText={setTituloEdicao}
            placeholder="Novo título"
            style={{
              borderWidth: 1,
              borderColor: "#CBD5E1",
              borderRadius: 8,
              padding: 10,
              marginBottom: 10,
            }}
          />
        ) : (
          <Text
            style={{
              fontSize: 16,
              fontWeight: "bold",
              color: item.completed ? "#16A34A" : "#1E293B",
              textDecorationLine: item.completed ? "line-through" : "none",
            }}
          >
            {item.title}
          </Text>
        )}

        <Text
          style={{
            color: "#64748B",
            marginTop: 5,
          }}
        >
          {item.completed ? "Concluída" : "Pendente"}
        </Text>

        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            marginTop: 12,
            gap: 8,
          }}
        >
          <Pressable
            onPress={() => alternarStatus(item)}
            style={{
              backgroundColor: "#2563EB",
              padding: 9,
              borderRadius: 7,
            }}
          >
            <Text style={{ color: "#FFFFFF" }}>
              {item.completed ? "Reabrir" : "Concluir"}
            </Text>
          </Pressable>

          {editando ? (
            <Pressable
              disabled={salvando}
              onPress={() => salvarEdicao(item)}
              style={{
                backgroundColor: "#16A34A",
                padding: 9,
                borderRadius: 7,
              }}
            >
              <Text style={{ color: "#FFFFFF" }}>Salvar</Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={() => {
                setEditandoId(item.id);
                setTituloEdicao(item.title);
              }}
              style={{
                backgroundColor: "#D97706",
                padding: 9,
                borderRadius: 7,
              }}
            >
              <Text style={{ color: "#FFFFFF" }}>Editar</Text>
            </Pressable>
          )}

          <Pressable
            disabled={excluindo}
            onPress={() => confirmarExclusao(item)}
            style={{
              backgroundColor: "#DC2626",
              padding: 9,
              borderRadius: 7,
              opacity: excluindo ? 0.5 : 1,
            }}
          >
            <Text style={{ color: "#FFFFFF" }}>Excluir</Text>
          </Pressable>
        </View>

        {tarefaEmExclusao === item.id && (
          <View
            style={{
              marginTop: 12,
              padding: 12,
              backgroundColor: "#FEF2F2",
              borderRadius: 8,
            }}
          >
            <Text style={{ color: "#991B1B", marginBottom: 10 }}>
              Deseja realmente excluir "{item.title}"?
            </Text>

            <View style={{ flexDirection: "row", gap: 8 }}>
              <Pressable
                disabled={excluindo}
                onPress={() => setTarefaEmExclusao(null)}
                style={{
                  flex: 1,
                  padding: 10,
                  borderRadius: 7,
                  alignItems: "center",
                  backgroundColor: "#E2E8F0",
                  opacity: excluindo ? 0.5 : 1,
                }}
              >
                <Text style={{ color: "#334155", fontWeight: "bold" }}>
                  Cancelar
                </Text>
              </Pressable>

              <Pressable
                disabled={excluindo}
                onPress={() => removerTarefa(item)}
                style={{
                  flex: 1,
                  padding: 10,
                  borderRadius: 7,
                  alignItems: "center",
                  backgroundColor: "#DC2626",
                  opacity: excluindo ? 0.5 : 1,
                }}
              >
                <Text style={{ color: "#FFFFFF", fontWeight: "bold" }}>
                  {excluindo ? "Excluindo..." : "Confirmar exclusão"}
                </Text>
              </Pressable>
            </View>
          </View>
        )}
      </View>
    );
  }

  // =================================
  // TELA PRINCIPAL
  // =================================

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#F1F5F9",
        padding: 15,
      }}
    >
      <Text
        style={{
          fontSize: 25,
          fontWeight: "bold",
          color: "#1E3A8A",
          marginBottom: 15,
        }}
      >
        Gerenciador de Tarefas
      </Text>

      {mensagemExclusao && (
        <Text
          accessibilityRole="alert"
          style={{
            color: mensagemExclusao.erro ? "#B91C1C" : "#15803D",
            fontWeight: "600",
            marginBottom: 12,
          }}
        >
          {mensagemExclusao.texto}
        </Text>
      )}

      <View
        style={{
          flexDirection: "row",
          gap: 8,
          marginBottom: 16,
        }}
      >
        {[
          {
            rotulo: "Total de tarefas",
            valor: tarefas.length,
            cor: "#2563EB",
          },
          {
            rotulo: "Tarefas concluídas",
            valor: totalConcluidas,
            cor: "#16A34A",
          },
          {
            rotulo: "Tarefas pendentes",
            valor: totalPendentes,
            cor: "#D97706",
          },
        ].map((indicador) => (
          <View
            key={indicador.rotulo}
            style={{
              flex: 1,
              minWidth: 0,
              backgroundColor: "#FFFFFF",
              borderRadius: 10,
              paddingVertical: 12,
              paddingHorizontal: 6,
              alignItems: "center",
              borderTopWidth: 3,
              borderTopColor: indicador.cor,
            }}
          >
            <Text
              style={{
                fontSize: 22,
                fontWeight: "bold",
                color: indicador.cor,
              }}
            >
              {indicador.valor}
            </Text>
            <Text
              style={{
                color: "#475569",
                fontSize: 12,
                textAlign: "center",
              }}
            >
              {indicador.rotulo}
            </Text>
          </View>
        ))}
      </View>

      <TextInput
        value={titulo}
        onChangeText={setTitulo}
        placeholder="Digite uma nova tarefa..."
        style={{
          backgroundColor: "#FFFFFF",
          borderWidth: 1,
          borderColor: "#CBD5E1",
          borderRadius: 10,
          padding: 13,
          marginBottom: 10,
        }}
      />

      <Pressable
        disabled={salvando}
        onPress={adicionarTarefa}
        style={{
          backgroundColor: "#2563EB",
          padding: 14,
          borderRadius: 10,
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <Text
          style={{
            color: "#FFFFFF",
            fontWeight: "bold",
          }}
        >
          {salvando ? "Enviando..." : "Cadastrar tarefa"}
        </Text>
      </Pressable>

      <View
        style={{
          flexDirection: "row",
          gap: 8,
          marginBottom: 16,
        }}
      >
        {[
          { id: "todas", rotulo: "TODAS" },
          { id: "concluidas", rotulo: "CONCLUÍDAS" },
          { id: "pendentes", rotulo: "PENDENTES" },
        ].map((filtro) => {
          const selecionado = filtroSelecionado === filtro.id;

          return (
            <Pressable
              key={filtro.id}
              accessibilityRole="button"
              accessibilityState={{ selected: selecionado }}
              onPress={() => setFiltroSelecionado(filtro.id)}
              style={{
                flex: 1,
                minHeight: 42,
                paddingHorizontal: 4,
                borderRadius: 9,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: selecionado ? "#1D4ED8" : "#FFFFFF",
                borderWidth: 1,
                borderColor: selecionado ? "#1D4ED8" : "#CBD5E1",
              }}
            >
              <Text
                style={{
                  color: selecionado ? "#FFFFFF" : "#334155",
                  fontSize: 11,
                  fontWeight: "bold",
                  textAlign: "center",
                }}
              >
                {filtro.rotulo}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text
        style={{
          fontSize: 18,
          fontWeight: "bold",
          marginBottom: 12,
        }}
      >
        Minhas tarefas ({tarefasFiltradas.length})
      </Text>

      {carregando ? (
        <ActivityIndicator size="large" color="#2563EB" />
      ) : erro !== "" ? (
        <Text style={{ color: "red" }}>{erro}</Text>
      ) : (
        <FlatList
          data={tarefasFiltradas}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderizarTarefa}
          refreshControl={
            <RefreshControl
              refreshing={atualizando}
              onRefresh={() => {
                setAtualizando(true);
                carregarTarefas();
              }}
            />
          }
          ListEmptyComponent={
            <Text style={{ color: "#64748B", textAlign: "center", marginTop: 16 }}>
              {mensagemListaVazia}
            </Text>
          }
        />
      )}
    </View>
  );
}
