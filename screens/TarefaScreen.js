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
    Alert.alert("Excluir tarefa", "Deseja realmente excluir esta tarefa?", [
      {
        text: "Cancelar",
        style: "cancel",
      },
      {
        text: "Excluir",
        style: "destructive",
        onPress: () => removerTarefa(item),
      },
    ]);
  }

  async function removerTarefa(item) {
    try {
      await excluirTarefa(item.id);

      setTarefas((lista) => lista.filter((tarefa) => tarefa.id !== item.id));

      Alert.alert("Sucesso", "Tarefa excluída!");
    } catch (error) {
      console.error(error);

      Alert.alert("Erro", "Não foi possível excluir.");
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
            onPress={() => confirmarExclusao(item)}
            style={{
              backgroundColor: "#DC2626",
              padding: 9,
              borderRadius: 7,
            }}
          >
            <Text style={{ color: "#FFFFFF" }}>Excluir</Text>
          </Pressable>
        </View>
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

      <Text
        style={{
          fontSize: 18,
          fontWeight: "bold",
          marginBottom: 12,
        }}
      >
        Minhas tarefas ({tarefas.length})
      </Text>

      {carregando ? (
        <ActivityIndicator size="large" color="#2563EB" />
      ) : erro !== "" ? (
        <Text style={{ color: "red" }}>{erro}</Text>
      ) : (
        <FlatList
          data={tarefas}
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
          ListEmptyComponent={<Text>Não existem tarefas cadastradas.</Text>}
        />
      )}
    </View>
  );
}
