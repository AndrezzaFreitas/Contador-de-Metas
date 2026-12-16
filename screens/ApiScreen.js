import { useState, useEffect } from "react";

import {
  View,
  Text,
  Pressable,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from "react-native";

// IMPORTANDO AS FUNÇÕES DA API
import { buscarUsuarios, buscarPublicacoes } from "../services/api";

export default function ApiScreen() {
  // ESTADOS DOS USUÁRIOS
  const [usuarios, setUsuarios] = useState([]);

  const [carregando, setCarregando] = useState(true);

  const [atualizando, setAtualizando] = useState(false);

  const [erro, setErro] = useState("");

  // ESTADOS DAS PUBLICAÇÕES
  const [usuarioSelecionado, setUsuarioSelecionado] = useState(null);

  const [publicacoes, setPublicacoes] = useState([]);

  const [carregandoPublicacoes, setCarregandoPublicacoes] = useState(false);

  // =================================
  // CARREGAR USUÁRIOS
  // =================================

  const carregarUsuarios = async (atualizacao = false) => {
    try {
      if (atualizacao) {
        setAtualizando(true);
      } else {
        setCarregando(true);
      }

      setErro("");

      const dados = await buscarUsuarios();

      setUsuarios(dados);
    } catch (error) {
      console.error(error);

      setErro("Não foi possível carregar os usuários.");
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  };

  // =================================
  // CARREGAR AUTOMATICAMENTE
  // =================================

  useEffect(() => {
    carregarUsuarios();
  }, []);

  // =================================
  // SELECIONAR USUÁRIO
  // =================================

  const selecionarUsuario = async (usuario) => {
    setUsuarioSelecionado(usuario);

    setPublicacoes([]);

    setCarregandoPublicacoes(true);

    try {
      const dados = await buscarPublicacoes(usuario.id);

      setPublicacoes(dados);
    } catch (error) {
      console.error(error);

      setPublicacoes([]);
    } finally {
      setCarregandoPublicacoes(false);
    }
  };

  // =================================
  // CABEÇALHO DA LISTA
  // =================================

  const Cabecalho = () => (
    <View>
      <Text
        style={{
          fontSize: 23,
          fontWeight: "bold",
          color: "#1E3A8A",
          marginBottom: 15,
        }}
      >
        Consulta de Usuários
      </Text>

      {usuarioSelecionado && (
        <View
          style={{
            backgroundColor: "#DBEAFE",
            padding: 15,
            borderRadius: 12,
            marginBottom: 15,
          }}
        >
          <Text
            style={{
              fontSize: 19,
              fontWeight: "bold",
              color: "#1E3A8A",
            }}
          >
            {usuarioSelecionado.name}
          </Text>

          <Text>{usuarioSelecionado.email}</Text>

          <Text>{usuarioSelecionado.phone}</Text>

          <Text>Cidade: {usuarioSelecionado.address.city}</Text>

          <Text
            style={{
              fontWeight: "bold",
              marginTop: 12,
            }}
          >
            Publicações:
          </Text>

          {carregandoPublicacoes ? (
            <ActivityIndicator color="#2563EB" />
          ) : (
            publicacoes.map((item) => (
              <View
                key={item.id}
                style={{
                  backgroundColor: "#FFFFFF",
                  padding: 10,
                  borderRadius: 8,
                  marginTop: 8,
                }}
              >
                <Text style={{ fontWeight: "bold" }}>{item.title}</Text>

                <Text>{item.body}</Text>
              </View>
            ))
          )}
        </View>
      )}

      <Text
        style={{
          fontSize: 17,
          fontWeight: "bold",
          marginBottom: 10,
        }}
      >
        Lista de usuários ({usuarios.length})
      </Text>
    </View>
  );

  // =================================
  // INTERFACE
  // =================================

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#F1F5F9",
        padding: 15,
      }}
    >
      {carregando && usuarios.length === 0 ? (
        <ActivityIndicator size="large" color="#2563EB" />
      ) : erro !== "" && usuarios.length === 0 ? (
        <Text style={{ color: "red" }}>{erro}</Text>
      ) : (
        <FlatList
          data={usuarios}
          keyExtractor={(item) => String(item.id)}
          ListHeaderComponent={Cabecalho}
          refreshControl={
            <RefreshControl
              refreshing={atualizando}
              onRefresh={() => carregarUsuarios(true)}
            />
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => selecionarUsuario(item)}
              style={{
                backgroundColor: "#FFFFFF",
                padding: 15,
                borderRadius: 12,
                marginBottom: 10,
              }}
            >
              <Text
                style={{
                  fontSize: 17,
                  fontWeight: "bold",
                  color: "#1E3A8A",
                }}
              >
                {item.name}
              </Text>

              <Text style={{ color: "#64748B" }}>{item.email}</Text>

              <Text
                style={{
                  color: "#2563EB",
                  marginTop: 8,
                  fontWeight: "bold",
                }}
              >
                Ver detalhes e publicações →
              </Text>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}
