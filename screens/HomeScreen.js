//HomeScreen.js
import { useState } from "react";
import { StatusBar } from "expo-status-bar";

import {
  Text,
  View,
  Pressable,
  TextInput,
  ScrollView,
  useWindowDimensions,
} from "react-native";

// IMPORTANDO ESTILOS E CORES
import { styles } from "../styles";
import { colors } from "../colors";
import { useSQLiteContext } from "expo-sqlite";
import { salvarRegistro } from "../services/database";
import MeuBotao from "../components/MeuBotao";
import { useAppContext } from "../contexts/AppContext";

export default function HomeScreen({ navigation }) {
  const db = useSQLiteContext();
  const { temaAtual, tema, trocarTema, nomeUsuario, setNomeUsuario } =
    useAppContext();

  // ESTADOS
  const [nome, setNome] = useState("");
  const [contador, setContador] = useState(0);
  const [mensagemSalvamento, setMensagemSalvamento] = useState("");
  const [salvando, setSalvando] = useState(false);

  // RESPONSIVIDADE
  const { width } = useWindowDimensions();
  const telaPequena = width < 400;

  // META E PROGRESSO
  const meta = 10;

  const progresso = Math.min((contador / meta) * 100, 100);

  // ABRIR TELA DE RESUMO
  const abrirResumo = () => {
    navigation.navigate("Resumo", {
      nome: nomeUsuario.trim() || "Estudante",
      contador,
      meta,
      temaAtual,
    });
  };

  // =======================================
  // SALVAR RESULTADO NO HISTÓRICO
  // =======================================

  const salvarNoHistorico = async () => {
    setSalvando(true);

    setMensagemSalvamento("");

    try {
      // CRIANDO O REGISTRO
      const registro = {
        nome: nomeUsuario.trim() || "Estudante",

        contador: contador,

        meta: meta,

        progresso: Math.round(progresso),

        data: new Date().toISOString(),
      };

      // SALVANDO DIRETAMENTE NO SQLITE
      const id = await salvarRegistro(db, registro);

      console.log("Registro salvo. ID:", id);

      setMensagemSalvamento("Resultado salvo no banco de dados!");
    } catch (erro) {
      console.error("Erro ao salvar no SQLite:", erro);

      setMensagemSalvamento("Erro ao salvar resultado.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: tema.background }]}>
      <StatusBar style={temaAtual === "light" ? "dark" : "light"} />

      <ScrollView
        contentContainerStyle={styles.conteudo}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={[
            styles.cartao,
            {
              backgroundColor: tema.surface,
              padding: telaPequena ? 15 : 22,
            },
          ]}
        >
          {/* TÍTULO */}

          <Text
            style={[
              styles.titulo,
              {
                color: tema.text,
                fontSize: telaPequena ? 20 : 23,
              },
            ]}
          >
            Meu Contador de Metas
          </Text>

          {/* SUBTÍTULO */}

          <Text style={[styles.subtitulo, { color: tema.subtitle }]}>
            Programação Mobile I
          </Text>

          {/* CAMPO DE NOME */}

          <TextInput
            value={nomeUsuario}
            onChangeText={setNomeUsuario}
            placeholder="Digite seu nome"
          />

          {/* SAUDAÇÃO */}

          <Text style={[styles.boasVindas, { color: tema.text }]}>
            {nomeUsuario.trim()
              ? `Olá, ${nomeUsuario.trim()}!`
              : "Olá, estudante!"}
          </Text>

          {/* PROGRESSO */}

          <View style={styles.linhaMeta}>
            <Text style={{ color: tema.text }}>Progresso da meta</Text>

            <Text style={{ color: tema.text }}>
              {contador} / {meta}
            </Text>
          </View>

          {/* BARRA DE PROGRESSO */}

          <View
            style={[styles.barraFundo, { backgroundColor: tema.progressTrack }]}
          >
            <View style={[styles.barraProgresso, { width: `${progresso}%` }]} />
          </View>

          <Text style={[styles.textoProgresso, { color: tema.subtitle }]}>
            {Math.round(progresso)}% concluído
          </Text>

          {/* MENSAGEM */}

          {contador >= meta ? (
            <Text style={[styles.mensagem, { color: colors.warning }]}>
              Parabéns! Você concluiu a meta!
            </Text>
          ) : (
            <Text style={[styles.dica, { color: tema.subtitle }]}>
              Continue testando os botões.
            </Text>
          )}

          {/* DIMINUIR E ADICIONAR */}

          <View style={styles.linhaBotoes}>
            <Pressable
              disabled={contador === 0}
              style={[
                styles.botao,
                styles.botaoMenos,
                contador === 0 && styles.botaoDesabilitado,
              ]}
              onPress={() => setContador((valor) => Math.max(0, valor - 1))}
            >
              <Text style={styles.textoBotao}>− Diminuir</Text>
            </Pressable>

            <Pressable
              style={[styles.botao, styles.botaoMais]}
              onPress={() => setContador((valor) => valor + 1)}
            >
              <Text style={styles.textoBotao}>+ Adicionar</Text>
            </Pressable>
          </View>

          <Pressable
            style={[
              styles.botao,
              {
                backgroundColor: colors.primary,
                marginTop: 10,
              },
            ]}
            onPress={() => navigation.navigate("API")}
          >
            <Text style={styles.textoBotao}>Consultar API</Text>
          </Pressable>
          <View style={{ height: 10 }} />

          {/* BOTÃO GERENCIADOR DE TAREFAS */}

          <Pressable
            style={[
              styles.botao,
              {
                backgroundColor: "#e41daf",
                marginTop: 10,
                marginBottom: 10,
              },
            ]}
            onPress={() => navigation.navigate("Tarefas")}
          >
            <Text style={styles.textoBotao}>Gerenciador de Tarefas</Text>
          </Pressable>

          {/* ZERAR E MUDAR TEMA */}

          <View style={styles.linhaBotoes}>
            <Pressable
              style={[styles.botao, styles.botaoZerar]}
              onPress={() => setContador(0)}
            >
              <Text style={styles.textoBotao}>Zerar</Text>
            </Pressable>

            <Pressable
              style={[styles.botao, styles.botaoTema]}
              onPress={trocarTema}
            >
              <Text style={styles.textoBotao}>
                {temaAtual === "light"
                  ? "Tema escuro"
                  : temaAtual === "dark"
                    ? "Tema roxo"
                    : "Tema claro"}
              </Text>
            </Pressable>
          </View>

          {/* BOTÃO DE NAVEGAÇÃO */}

          <Pressable
            style={[
              styles.botao,
              {
                backgroundColor: colors.primary,
                marginTop: 10,
              },
            ]}
            onPress={abrirResumo}
          >
            <Text style={styles.textoBotao}>Ver resumo da meta</Text>
          </Pressable>
          <View style={{ height: 10 }} />

          {/* BOTÃO SALVAR RESULTADO */}

          <MeuBotao
            titulo={salvando ? "Salvando..." : "Salvar resultado"}
            cor={colors.success}
            onPress={salvarNoHistorico}
          />

          {/* MENSAGEM DE CONFIRMAÇÃO */}

          {mensagemSalvamento !== "" && (
            <Text
              style={{
                textAlign: "center",
                marginTop: 10,
                color: tema.text,
              }}
            >
              {mensagemSalvamento}
            </Text>
          )}

          {/* BOTÃO ABRIR HISTÓRICO */}

          <Pressable
            style={[
              styles.botao,
              {
                flex: 0,
                width: "100%",
                backgroundColor: colors.purple,
                marginTop: 10,
              },
            ]}
            onPress={() => navigation.navigate("Historico")}
          >
            <Text style={styles.textoBotao}>Ver histórico</Text>
          </Pressable>
        </View>

        {/* RODAPÉ */}

        <Text style={[styles.rodape, { color: tema.subtitle }]}>
          Desenvolvido na aula de Mobile I
        </Text>
      </ScrollView>
    </View>
  );
}
