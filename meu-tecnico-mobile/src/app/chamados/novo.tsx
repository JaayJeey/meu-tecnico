
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

const API_URL =
  Platform.OS === 'web'
    ? 'http://localhost/Meu-Tecnico/api/criar-chamado.php'
    : 'http://10.0.2.2/Meu-Tecnico/api/criar-chamado.php';

const categorias = [
  'Hardware',
  'Software',
  'Rede e internet',
  'Acesso ao sistema',
  'Outro',
] as const;

const equipamentos = [
  'Computador',
  'Notebook',
  'Tablet',
  'Celular',
  'Outro',
] as const;

const prioridades = ['Baixa', 'Média', 'Alta'] as const;
type Prioridade = (typeof prioridades)[number];

const modalidades = ['Presencial', 'Remoto'] as const;
type Modalidade = (typeof modalidades)[number];

const contatos = ['WhatsApp', 'E-mail', 'Telefone'] as const;
type Contato = (typeof contatos)[number];

type RespostaApi = {
  sucesso?: boolean;
  success?: boolean;
  mensagem?: string;
  message?: string;
  erro?: string;
};

export default function NovoChamadoScreen() {
  // Recebe os dados do cliente enviados pela Home.
  const params = useLocalSearchParams<{
    nome?: string | string[];
    email?: string | string[];
    usuarioId?: string | string[];
    tipo?: string | string[];
  }>();

  const nomeUsuario = Array.isArray(params.nome)
    ? params.nome[0] ?? ''
    : params.nome ?? '';

  const emailUsuario = Array.isArray(params.email)
    ? params.email[0] ?? ''
    : params.email ?? '';

  const usuarioId = Array.isArray(params.usuarioId)
    ? params.usuarioId[0]
    : params.usuarioId;

  const tipoUsuario = Array.isArray(params.tipo)
    ? params.tipo[0] ?? ''
    : params.tipo ?? '';

  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [categoria, setCategoria] = useState('');
  const [equipamento, setEquipamento] = useState('');
  const [prioridade, setPrioridade] = useState<Prioridade>('Média');
  const [cidade, setCidade] = useState('');
  const [modalidade, setModalidade] = useState<Modalidade>('Remoto');
  const [contato, setContato] = useState<Contato>('WhatsApp');
  const [orcamento, setOrcamento] = useState('');
  const [carregando, setCarregando] = useState(false);

  function validarFormulario(): boolean {
    const idCliente = Number(usuarioId);

    if (
      !usuarioId?.trim() ||
      !Number.isSafeInteger(idCliente) ||
      idCliente <= 0
    ) {
      Alert.alert(
        'Sessão inválida',
        'Não foi possível identificar o cliente. Entre novamente na sua conta.',
      );
      return false;
    }

    if (!titulo.trim()) {
      Alert.alert('Campo obrigatório', 'Informe o título do chamado.');
      return false;
    }

    if (!categoria) {
      Alert.alert('Campo obrigatório', 'Selecione uma categoria.');
      return false;
    }

    if (!equipamento) {
      Alert.alert('Campo obrigatório', 'Selecione o equipamento.');
      return false;
    }

    if (descricao.trim().length < 10) {
      Alert.alert(
        'Descrição incompleta',
        'Descreva o problema com pelo menos 10 caracteres.',
      );
      return false;
    }

    if (!cidade.trim()) {
      Alert.alert('Campo obrigatório', 'Informe sua cidade.');
      return false;
    }

    if (orcamento.trim()) {
      const valorNormalizado = normalizarOrcamento(orcamento);

      if (
        valorNormalizado === null ||
        !Number.isFinite(Number(valorNormalizado)) ||
        Number(valorNormalizado) < 0
      ) {
        Alert.alert(
          'Orçamento inválido',
          'Informe um valor válido, como 150,00.',
        );
        return false;
      }
    }

    return true;
  }

  function normalizarOrcamento(valor: string): string | null {
    const valorLimpo = valor.trim().replace(/\s/g, '');

    if (!valorLimpo) {
      return '';
    }

    let valorNumerico: string;

    if (valorLimpo.includes(',')) {
      valorNumerico = valorLimpo.replace(/\./g, '').replace(',', '.');
    } else {
      valorNumerico = valorLimpo;
    }

    if (!/^\d+(\.\d{1,2})?$/.test(valorNumerico)) {
      return null;
    }

    const numero = Number(valorNumerico);

    if (!Number.isFinite(numero) || numero < 0) {
      return null;
    }

    return numero.toFixed(2);
  }

  async function enviarChamado(): Promise<void> {
    if (carregando || !validarFormulario()) {
      return;
    }

    setCarregando(true);

    try {
      const dados = new URLSearchParams();

      dados.append('titulo', titulo.trim());
      dados.append(
        'descricao',
        `Equipamento: ${equipamento}\n\n${descricao.trim()}`,
      );
      dados.append('categoria', categoria);
      dados.append('urgencia', prioridade);
      dados.append('localizacao', cidade.trim());
      dados.append('modalidade', modalidade);
      dados.append('orcamento', normalizarOrcamento(orcamento) ?? '');
      dados.append('contato', contato);
      dados.append('id_cliente', String(usuarioId));

      const resposta = await fetch(API_URL, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: dados.toString(),
      });

      const textoResposta = await resposta.text();

      let resultado: RespostaApi & { id_chamado?: number | string };

      try {
        resultado = JSON.parse(textoResposta) as RespostaApi & {
          id_chamado?: number | string;
        };
      } catch {
        throw new Error(
          resposta.ok
            ? 'A API retornou uma resposta inválida. Verifique o endpoint PHP.'
            : `O servidor retornou o erro HTTP ${resposta.status}.`,
        );
      }

      if (!resposta.ok) {
        throw new Error(
          resultado.mensagem ||
            resultado.message ||
            resultado.erro ||
            `Não foi possível registrar o chamado (HTTP ${resposta.status}).`,
        );
      }

      const sucesso =
        resultado.sucesso === true || resultado.success === true;

      if (!sucesso) {
        throw new Error(
          resultado.mensagem ||
            resultado.message ||
            resultado.erro ||
            'A API não confirmou o registro do chamado.',
        );
      }

      console.log('Chamado criado:', resultado.id_chamado);

      // Substitui o formulário pela listagem após a gravação confirmada.
      router.replace({
        pathname: '/chamados',
        params: {
          nome: nomeUsuario,
          email: emailUsuario,
          usuarioId: String(usuarioId),
          tipo: tipoUsuario,
        },
      });
    } catch (erro: unknown) {
      const mensagem =
        erro instanceof Error
          ? erro.message
          : 'Ocorreu um erro inesperado ao enviar o chamado.';

      const erroDeRede =
        mensagem.includes('Network request failed') ||
        mensagem.includes('Failed to fetch') ||
        mensagem.includes('NetworkError');

      Alert.alert(
        'Erro ao enviar',
        erroDeRede
          ? 'Não foi possível conectar à API. Confira se o servidor está acessível e se o endereço configurado corresponde ao ambiente de execução.'
          : mensagem,
      );
    } finally {
      setCarregando(false);
    }
  }

  function renderizarOpcoes<T extends string>(
    opcoes: readonly T[],
    selecionado: string,
    aoSelecionar: (opcao: T) => void,
  ) {
    return (
      <View style={styles.opcoesContainer}>
        {opcoes.map((opcao) => {
          const ativo = selecionado === opcao;

          return (
            <TouchableOpacity
              key={opcao}
              style={[
                styles.opcao,
                ativo && styles.opcaoSelecionada,
              ]}
              onPress={() => aoSelecionar(opcao)}
              activeOpacity={0.8}
              disabled={carregando}
              accessibilityRole="button"
              accessibilityState={{ selected: ativo }}
            >
              <Text
                style={[
                  styles.opcaoTexto,
                  ativo && styles.opcaoTextoSelecionado,
                ]}
              >
                {opcao}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.botaoVoltar}
            onPress={() => router.back()}
            disabled={carregando}
            accessibilityRole="button"
            accessibilityLabel="Voltar"
          >
            <Text style={styles.voltarTexto}>‹</Text>
          </TouchableOpacity>

          <View style={styles.headerTextos}>
            <Text style={styles.headerTitulo}>Novo chamado</Text>
            <Text style={styles.headerSubtitulo}>
              Conte o que precisa de ajuda
            </Text>
          </View>
        </View>

        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.conteudo}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            <Text style={styles.secaoTitulo}>
              Informações do chamado
            </Text>

            <Text style={styles.label}>Título *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex.: Computador não liga"
              placeholderTextColor="#7D899B"
              value={titulo}
              onChangeText={setTitulo}
              maxLength={120}
              editable={!carregando}
              returnKeyType="next"
            />

            <Text style={styles.label}>Categoria *</Text>
            {renderizarOpcoes(categorias, categoria, setCategoria)}

            <Text style={styles.label}>Equipamento *</Text>
            {renderizarOpcoes(
              equipamentos,
              equipamento,
              setEquipamento,
            )}

            <Text style={styles.label}>Prioridade *</Text>
            {renderizarOpcoes(
              prioridades,
              prioridade,
              setPrioridade,
            )}

            <Text style={styles.label}>
              Descrição do problema *
            </Text>
            <TextInput
              style={[styles.input, styles.inputDescricao]}
              placeholder="Explique o problema e o que acontece..."
              placeholderTextColor="#7D899B"
              value={descricao}
              onChangeText={setDescricao}
              multiline
              textAlignVertical="top"
              maxLength={2000}
              editable={!carregando}
            />

            <Text style={styles.contador}>
              {descricao.length}/2000 caracteres
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.secaoTitulo}>Atendimento</Text>

            <Text style={styles.label}>Cidade *</Text>
            <TextInput
              style={styles.input}
              placeholder="Informe sua cidade"
              placeholderTextColor="#7D899B"
              value={cidade}
              onChangeText={setCidade}
              maxLength={100}
              editable={!carregando}
              returnKeyType="next"
            />

            <Text style={styles.label}>Modalidade *</Text>
            {renderizarOpcoes(
              modalidades,
              modalidade,
              setModalidade,
            )}

            <Text style={styles.label}>Contato preferido *</Text>
            {renderizarOpcoes(contatos, contato, setContato)}

            <Text style={styles.label}>
              Orçamento (opcional)
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Ex.: 150,00"
              placeholderTextColor="#7D899B"
              value={orcamento}
              onChangeText={setOrcamento}
              keyboardType="decimal-pad"
              maxLength={15}
              editable={!carregando}
            />

            <Text style={styles.dica}>
              Informe um valor aproximado, se já tiver um orçamento
              em mente.
            </Text>
          </View>

          <TouchableOpacity
            style={[
              styles.botaoEnviar,
              carregando && styles.botaoDesabilitado,
            ]}
            onPress={enviarChamado}
            disabled={carregando}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityState={{ disabled: carregando }}
          >
            {carregando ? (
              <>
                <ActivityIndicator color="#FFFFFF" />
                <Text style={styles.botaoTexto}>
                  Enviando chamado...
                </Text>
              </>
            ) : (
              <Text style={styles.botaoTexto}>
                Enviar chamado
              </Text>
            )}
          </TouchableOpacity>

          <Text style={styles.rodape}>
            * Campos obrigatórios. Seus dados serão enviados para
            registrar a solicitação.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: '#0F1B2D',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 18,
    gap: 14,
  },
  botaoVoltar: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#1B2A40',
    alignItems: 'center',
    justifyContent: 'center',
  },
  voltarTexto: {
    color: '#FFFFFF',
    fontSize: 32,
    lineHeight: 36,
  },
  headerTextos: {
    flex: 1,
  },
  headerTitulo: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '700',
  },
  headerSubtitulo: {
    color: '#B8C4D6',
    fontSize: 13,
    marginTop: 4,
  },
  conteudo: {
    padding: 20,
    paddingTop: 8,
    paddingBottom: 36,
  },
  card: {
    backgroundColor: '#17263B',
    borderRadius: 16,
    padding: 18,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#263850',
  },
  secaoTitulo: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 20,
  },
  label: {
    color: '#E2E8F0',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 9,
    marginTop: 15,
  },
  input: {
    backgroundColor: '#0F1B2D',
    borderWidth: 1,
    borderColor: '#34445B',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: '#FFFFFF',
    fontSize: 14,
  },
  inputDescricao: {
    minHeight: 130,
    paddingTop: 14,
  },
  contador: {
    color: '#8D9BB0',
    textAlign: 'right',
    fontSize: 11,
    marginTop: 6,
  },
  opcoesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  opcao: {
    borderWidth: 1,
    borderColor: '#34445B',
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#0F1B2D',
  },
  opcaoSelecionada: {
    borderColor: '#FF8500',
    backgroundColor: '#3A2B1C',
  },
  opcaoTexto: {
    color: '#C5CFDD',
    fontSize: 13,
  },
  opcaoTextoSelecionado: {
    color: '#FF9D36',
    fontWeight: '700',
  },
  dica: {
    color: '#8D9BB0',
    fontSize: 12,
    marginTop: 7,
    lineHeight: 18,
  },
  botaoEnviar: {
    minHeight: 52,
    borderRadius: 12,
    backgroundColor: '#FF8500',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 16,
    marginTop: 2,
  },
  botaoDesabilitado: {
    opacity: 0.65,
  },
  botaoTexto: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  rodape: {
    color: '#8D9BB0',
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 16,
  },
});
