import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

const API_URL =
  Platform.OS === 'web'
    ? 'http://localhost/Meu-Tecnico/api/buscar-detalhe-chamado-cliente.php'
    : 'http://10.0.2.2/Meu-Tecnico/api/buscar-detalhe-chamado-cliente.php';

const TIMEOUT_MS = 15000;

type StatusChamado = 'Aberto' | 'Em andamento' | 'Concluído';
type PrioridadeChamado = 'Baixa' | 'Média' | 'Alta';

type DetalheChamado = {
  id: string;
  titulo: string;
  descricao: string;
  categoria: string;
  equipamento: string;
  prioridade: PrioridadeChamado;
  status: StatusChamado;
  dataAbertura: string;
  cidade: string;
  modalidade: string;
  orcamento: string;
  contatoPreferido: string;
  clienteNome: string;
};

type ChamadoApi = {
  id: number | string;
  titulo?: string | null;
  descricao?: string | null;
  categoria?: string | null;
  urgencia?: string | null;
  cidade?: string | null;
  modalidade?: string | null;
  orcamento?: number | string | null;
  contato_preferido?: string | null;
  status?: string | null;
  data_abertura?: string | null;
  tecnico_id?: number | string | null;
  cliente_nome?: string | null;
};

type RespostaApi = {
  sucesso?: boolean;
  mensagem?: string;
  chamado?: ChamadoApi;
};

function normalizarTexto(valor?: string | null): string {
  return (valor ?? '').trim();
}

function normalizarStatus(status?: string | null): StatusChamado {
  const valor = normalizarTexto(status).toLowerCase();

  if (
    valor === 'em andamento' ||
    valor === 'em_andamento' ||
    valor === 'andamento'
  ) {
    return 'Em andamento';
  }

  if (
    valor === 'concluído' ||
    valor === 'concluido' ||
    valor === 'finalizado' ||
    valor === 'fechado'
  ) {
    return 'Concluído';
  }

  return 'Aberto';
}

function normalizarPrioridade(
  urgencia?: string | null,
): PrioridadeChamado {
  const valor = normalizarTexto(urgencia)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  if (valor === 'alta') return 'Alta';
  if (valor === 'baixa') return 'Baixa';

  return 'Média';
}

function formatarData(data?: string | null): string {
  const valor = normalizarTexto(data);

  if (!valor) return 'Data não informada';

  const correspondencia = valor.match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (correspondencia) {
    const [, ano, mes, dia] = correspondencia;
    return `${dia}/${mes}/${ano}`;
  }

  return valor;
}

function formatarOrcamento(
  valor?: number | string | null,
): string {
  if (
    valor === null ||
    valor === undefined ||
    String(valor).trim() === ''
  ) {
    return 'Não informado';
  }

  const texto = String(valor).trim();

  const numeroNormalizado = texto.includes(',')
    ? texto.replace(/\./g, '').replace(',', '.')
    : texto;

  const numero = Number(numeroNormalizado);

  if (!Number.isFinite(numero)) return texto;

  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(numero);
}

function extrairEquipamento(descricaoOriginal: string): {
  equipamento: string;
  descricao: string;
} {
  const linhas = descricaoOriginal.split(/\r?\n/);
  const primeiraLinha = linhas[0] ?? '';

  if (!/^\s*Equipamento\s*:/i.test(primeiraLinha)) {
    return {
      equipamento: 'Não informado',
      descricao:
        descricaoOriginal.trim() || 'Descrição não informada.',
    };
  }

  const equipamento = primeiraLinha
    .replace(/^\s*Equipamento\s*:/i, '')
    .trim();

  const linhasDescricao = linhas.slice(1);

  while (
    linhasDescricao.length > 0 &&
    !linhasDescricao[0].trim()
  ) {
    linhasDescricao.shift();
  }

  return {
    equipamento: equipamento || 'Não informado',
    descricao:
      linhasDescricao.join('\n').trim() ||
      'Descrição não informada.',
  };
}

function obterCorStatus(status: StatusChamado): string {
  switch (status) {
    case 'Aberto':
      return '#FF8500';
    case 'Em andamento':
      return '#69A7FF';
    case 'Concluído':
      return '#53D69A';
    default:
      return '#B8C4D6';
  }
}

function formatarDetalheChamado(
  registro: ChamadoApi,
): DetalheChamado {
  const descricaoOriginal = normalizarTexto(
    registro.descricao,
  );

  const dadosDescricao = extrairEquipamento(
    descricaoOriginal,
  );

  return {
    id: String(registro.id),
    titulo:
      normalizarTexto(registro.titulo) || 'Chamado sem título',
    descricao: dadosDescricao.descricao,
    categoria:
      normalizarTexto(registro.categoria) || 'Não informada',
    equipamento: dadosDescricao.equipamento,
    prioridade: normalizarPrioridade(registro.urgencia),
    status: normalizarStatus(registro.status),
    dataAbertura: formatarData(registro.data_abertura),
    cidade:
      normalizarTexto(registro.cidade) || 'Não informada',
    modalidade:
      normalizarTexto(registro.modalidade) || 'Não informada',
    orcamento: formatarOrcamento(registro.orcamento),
    contatoPreferido:
      normalizarTexto(registro.contato_preferido) ||
      'Não informado',
    clienteNome:
      normalizarTexto(registro.cliente_nome) || 'Não informado',
  };
}

export default function DetalheChamadoScreen() {
  const params = useLocalSearchParams<{
    id?: string | string[];
    nome?: string | string[];
    email?: string | string[];
    usuarioId?: string | string[];
    tipo?: string | string[];
    status?: string | string[];
  }>();

  const router = useRouter();

  const chamadoId = Array.isArray(params.id)
    ? params.id[0]
    : params.id;

  const nomeUsuario = Array.isArray(params.nome)
    ? params.nome[0] ?? ''
    : params.nome ?? '';

  const emailUsuario = Array.isArray(params.email)
    ? params.email[0] ?? ''
    : params.email ?? '';

  const usuarioId = Array.isArray(params.usuarioId)
    ? params.usuarioId[0] ?? ''
    : params.usuarioId ?? '';

  const tipoUsuario = Array.isArray(params.tipo)
    ? params.tipo[0] ?? ''
    : params.tipo ?? '';

  const statusUsuario = Array.isArray(params.status)
    ? params.status[0] ?? ''
    : params.status ?? '';

  const [chamado, setChamado] =
    useState<DetalheChamado | null>(null);

  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let tempoEsgotado = false;

    const timeout = setTimeout(() => {
      tempoEsgotado = true;
      controller.abort();
    }, TIMEOUT_MS);

    async function carregarDetalhe(): Promise<void> {
      setCarregando(true);
      setErro('');
      setChamado(null);

      if (!chamadoId || !/^\d+$/.test(chamadoId)) {
        setErro(
          'O identificador do chamado é inválido. Volte à lista e tente novamente.',
        );
        setCarregando(false);
        clearTimeout(timeout);
        return;
      }

      try {
        const dados = new URLSearchParams();
        dados.append('chamado_id', chamadoId);

        const resposta = await fetch(API_URL, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type':
              'application/x-www-form-urlencoded',
          },
          body: dados.toString(),
          signal: controller.signal,
        });

        const textoResposta = (await resposta.text())
          .replace(/^\uFEFF/, '')
          .trim();

        let resultado: RespostaApi;

        try {
          resultado = JSON.parse(textoResposta) as RespostaApi;
        } catch {
          throw new Error(
            resposta.ok
              ? 'A API retornou uma resposta inválida. Confira o endpoint PHP.'
              : `O servidor retornou o erro HTTP ${resposta.status}.`,
          );
        }

        if (
          !resposta.ok ||
          resultado.sucesso !== true ||
          !resultado.chamado
        ) {
          throw new Error(
            resultado.mensagem ||
              'Não foi possível localizar os detalhes deste chamado.',
          );
        }

        setChamado(
          formatarDetalheChamado(resultado.chamado),
        );
      } catch (error: unknown) {
        if (
          controller.signal.aborted &&
          !tempoEsgotado
        ) {
          return;
        }

        setErro(
          tempoEsgotado
            ? 'O servidor demorou para responder. Verifique se o Apache está ligado e tente novamente.'
            : error instanceof Error
              ? error.message
              : 'Ocorreu um erro ao carregar os detalhes do chamado.',
        );
      } finally {
        clearTimeout(timeout);

        if (
          !controller.signal.aborted ||
          tempoEsgotado
        ) {
          setCarregando(false);
        }
      }
    }

    void carregarDetalhe();

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [chamadoId, tentativa]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() =>
            router.replace({
              pathname: '/chamados',
              params: {
                nome: nomeUsuario,
                email: emailUsuario,
                usuarioId,
                tipo: tipoUsuario,
                status: statusUsuario,
              },
            })
          }
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Voltar aos chamados"
        >
          <Text style={styles.backButtonText}>
            {'‹  Voltar aos chamados'}
          </Text>
        </TouchableOpacity>

        {carregando ? (
          <View style={styles.emptyCard}>
            <ActivityIndicator
              size="large"
              color="#FF8500"
            />

            <Text style={styles.emptyTitle}>
              Carregando chamado
            </Text>

            <Text style={styles.emptyDescription}>
              Estamos consultando as informações da solicitação.
            </Text>
          </View>
        ) : erro || !chamado ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>
              {erro
                ? 'Não foi possível carregar o chamado'
                : 'Chamado não encontrado'}
            </Text>

            <Text style={styles.emptyDescription}>
              {erro ||
                'A API não retornou os dados desta solicitação.'}
            </Text>

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() =>
                setTentativa((valor) => valor + 1)
              }
              activeOpacity={0.8}
              accessibilityRole="button"
            >
              <Text style={styles.primaryButtonText}>
                Tentar novamente
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View style={styles.header}>
              <Text style={styles.eyebrow}>
                MEU TÉCNICO
              </Text>

              <Text style={styles.ticketId}>
                CHAMADO #{chamado.id}
              </Text>

              <Text style={styles.title}>
                {chamado.titulo}
              </Text>

              <View
                style={[
                  styles.statusBadge,
                  {
                    borderColor: obterCorStatus(
                      chamado.status,
                    ),
                  },
                ]}
              >
                <View
                  style={[
                    styles.statusDot,
                    {
                      backgroundColor: obterCorStatus(
                        chamado.status,
                      ),
                    },
                  ]}
                />

                <Text
                  style={[
                    styles.statusText,
                    {
                      color: obterCorStatus(
                        chamado.status,
                      ),
                    },
                  ]}
                >
                  {chamado.status}
                </Text>
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>
                Descrição do problema
              </Text>

              <Text style={styles.description}>
                {chamado.descricao}
              </Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>
                Informações da solicitação
              </Text>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Cliente</Text>
                <Text style={styles.infoValue}>
                  {chamado.clienteNome}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Categoria</Text>
                <Text style={styles.infoValue}>
                  {chamado.categoria}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Equipamento</Text>
                <Text style={styles.infoValue}>
                  {chamado.equipamento}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Prioridade</Text>

                <Text
                  style={[
                    styles.infoValue,
                    chamado.prioridade === 'Alta' &&
                      styles.highPriority,
                  ]}
                >
                  {chamado.prioridade}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Cidade</Text>
                <Text style={styles.infoValue}>
                  {chamado.cidade}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Modalidade</Text>
                <Text style={styles.infoValue}>
                  {chamado.modalidade}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Orçamento</Text>
                <Text style={styles.infoValue}>
                  {chamado.orcamento}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>
                  Contato preferido
                </Text>

                <Text style={styles.infoValue}>
                  {chamado.contatoPreferido}
                </Text>
              </View>

              <View
                style={[
                  styles.infoRow,
                  styles.lastInfoRow,
                ]}
              >
                <Text style={styles.infoLabel}>
                  Data de abertura
                </Text>

                <Text style={styles.infoValue}>
                  {chamado.dataAbertura}
                </Text>
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>
                Histórico do chamado
              </Text>

              <View style={styles.historyItem}>
                <View style={styles.historyMarker} />

                <View style={styles.historyContent}>
                  <Text style={styles.historyTitle}>
                    Solicitação registrada
                  </Text>

                  <Text style={styles.historyDescription}>
                    O chamado foi cadastrado no sistema.
                  </Text>

                  <Text style={styles.historyDate}>
                    {chamado.dataAbertura}
                  </Text>
                </View>
              </View>

              {chamado.status !== 'Aberto' && (
                <View style={styles.historyItem}>
                  <View
                    style={[
                      styles.historyMarker,
                      {
                        backgroundColor: obterCorStatus(
                          chamado.status,
                        ),
                      },
                    ]}
                  />

                  <View style={styles.historyContent}>
                    <Text style={styles.historyTitle}>
                      Status atual
                    </Text>

                    <Text style={styles.historyDescription}>
                      Status atual: {chamado.status}.
                    </Text>

                    <Text style={styles.historyDate}>
                      Histórico detalhado ainda não integrado
                    </Text>
                  </View>
                </View>
              )}
            </View>

            <Text style={styles.footerNote}>
              Os dados da solicitação são carregados do banco
              de dados. O histórico detalhado de movimentações
              ainda é demonstrativo.
            </Text>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F1B2D',
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 36,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 10,
    paddingRight: 16,
    marginBottom: 20,
  },
  backButtonText: {
    color: '#FF8500',
    fontSize: 15,
    fontWeight: '600',
  },
  header: {
    marginBottom: 24,
  },
  eyebrow: {
    color: '#FF8500',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    marginBottom: 14,
  },
  ticketId: {
    color: '#8795A8',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
    lineHeight: 33,
    marginBottom: 14,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 7,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#1D3049',
    borderWidth: 1,
    borderColor: '#344761',
    borderRadius: 14,
    padding: 18,
    marginBottom: 16,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  description: {
    color: '#B8C4D6',
    fontSize: 14,
    lineHeight: 23,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#344761',
    paddingVertical: 13,
  },
  lastInfoRow: {
    borderBottomWidth: 0,
  },
  infoLabel: {
    color: '#8795A8',
    fontSize: 13,
    flex: 1,
  },
  infoValue: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  highPriority: {
    color: '#FF8500',
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 18,
  },
  historyMarker: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FF8500',
    marginTop: 4,
  },
  historyContent: {
    flex: 1,
  },
  historyTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  historyDescription: {
    color: '#B8C4D6',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 5,
  },
  historyDate: {
    color: '#8795A8',
    fontSize: 11,
    marginTop: 7,
  },
  emptyCard: {
    backgroundColor: '#1D3049',
    borderWidth: 1,
    borderColor: '#344761',
    borderRadius: 14,
    padding: 22,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  emptyDescription: {
    color: '#B8C4D6',
    fontSize: 13,
    lineHeight: 21,
    textAlign: 'center',
  },
  primaryButton: {
    backgroundColor: '#FF8500',
    borderRadius: 10,
    alignItems: 'center',
    padding: 14,
    marginTop: 20,
  },
  primaryButtonText: {
    color: '#0F1B2D',
    fontSize: 13,
    fontWeight: 'bold',
  },
  footerNote: {
    color: '#718096',
    fontSize: 11,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 8,
  },
});