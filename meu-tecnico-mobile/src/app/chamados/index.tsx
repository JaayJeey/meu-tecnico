import { useCallback, useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

const API_URL =
  'http://localhost/Meu-Tecnico/api/lista-chamados-cliente.php';

type StatusChamado = 'Aberto' | 'Em andamento' | 'Concluído';

type Chamado = {
  id: string;
  titulo: string;
  descricao: string;
  data: string;
  status: StatusChamado;
};

type ChamadoApi = {
  id: number | string;
  titulo: string;
  descricao?: string;
  data_abertura?: string;
  status: string;
};

type RespostaApi = {
  sucesso?: boolean;
  mensagem?: string;
  chamados?: ChamadoApi[];
  dados?: ChamadoApi[];
};

const filtros: Array<'Todos' | StatusChamado> = [
  'Todos',
  'Aberto',
  'Em andamento',
  'Concluído',
];

function normalizarStatus(status: string): StatusChamado {
  const valor = status.trim().toLowerCase();

  if (valor === 'aberto') return 'Aberto';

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
    valor === 'finalizado'
  ) {
    return 'Concluído';
  }

  return 'Aberto';
}

function formatarData(data?: string): string {
  if (!data) return 'Data não informada';

  const correspondencia = data.match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (correspondencia) {
    const [, ano, mes, dia] = correspondencia;
    return `${dia}/${mes}/${ano}`;
  }

  return data;
}

export default function MeusChamadosScreen() {
  // Recebe todos os dados enviados pela Home.
  const params = useLocalSearchParams<{
    nome?: string | string[];
    email?: string | string[];
    usuarioId?: string | string[];
    tipo?: string | string[];
    status?: string | string[];
  }>();

  // Normaliza os parâmetros para preservar os dados do cliente.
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

  // Recebe o filtro enviado pelos indicadores da Home.
  const statusRecebido = Array.isArray(params.status)
    ? params.status[0] ?? ''
    : params.status ?? '';

  const filtroInicial = filtros.find(
    (filtro) => filtro === statusRecebido,
  ) ?? 'Todos';

  const [filtroAtivo, setFiltroAtivo] =
    useState<'Todos' | StatusChamado>(filtroInicial);

  const [chamados, setChamados] = useState<Chamado[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState('');

  const carregarChamados = useCallback(
    async (atualizacao = false) => {
      if (
        !usuarioId ||
        !Number.isInteger(Number(usuarioId)) ||
        Number(usuarioId) <= 0
      ) {
        setErro(
          'Não foi possível identificar o cliente. Entre novamente na sua conta.',
        );
        setCarregando(false);
        setAtualizando(false);
        return;
      }

      if (atualizacao) {
        setAtualizando(true);
      } else {
        setCarregando(true);
      }

      setErro('');

      try {
        const resposta = await fetch(API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: new URLSearchParams({
            id_cliente: String(usuarioId),
          }).toString(),
        });

        const resultado: RespostaApi = await resposta.json();

        if (!resposta.ok || resultado.sucesso === false) {
          throw new Error(
            resultado.mensagem ||
              'Não foi possível carregar os chamados.',
          );
        }

        const lista = resultado.chamados ?? resultado.dados;

        if (!Array.isArray(lista)) {
          throw new Error(
            'A resposta da API não contém a lista esperada de chamados.',
          );
        }

        const chamadosFormatados: Chamado[] = lista.map((item) => ({
          id: String(item.id),
          titulo: item.titulo,
          descricao: item.descricao ?? '',
          data: formatarData(item.data_abertura),
          status: normalizarStatus(item.status),
        }));

        setChamados(chamadosFormatados);
      } catch (e: unknown) {
        setErro(
          e instanceof Error
            ? e.message
            : 'Ocorreu um erro ao carregar os chamados.',
        );
      } finally {
        setCarregando(false);
        setAtualizando(false);
      }
    },
    [usuarioId],
  );

  // Mantém o filtro recebido pela rota selecionado.
  useEffect(() => {
    setFiltroAtivo(filtroInicial);
  }, [filtroInicial]);

  useEffect(() => {
    void carregarChamados();
  }, [carregarChamados]);

  const chamadosFiltrados = chamados.filter(
    (chamado) =>
      filtroAtivo === 'Todos' || chamado.status === filtroAtivo,
  );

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

  // Retorna à Home preservando os dados do cliente.
  function voltarParaHome() {
    router.replace({
      pathname: '/home',
      params: {
        nome: nomeUsuario,
        email: emailUsuario,
        usuarioId,
        tipo: tipoUsuario,
      },
    });
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={atualizando}
            onRefresh={() => void carregarChamados(true)}
            tintColor="#FF8500"
          />
        }
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={voltarParaHome}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Voltar para a página inicial"
          >
            <Text style={styles.backText}>‹ Voltar</Text>
          </TouchableOpacity>

          <Text style={styles.eyebrow}>MEU TÉCNICO</Text>

          <Text style={styles.title}>Meus chamados</Text>

          <Text style={styles.subtitle}>
            Acompanhe suas solicitações de suporte técnico.
          </Text>
        </View>

        <View style={styles.summaryCard}>
          <View>
            <Text style={styles.summaryLabel}>Total de chamados</Text>

            <Text style={styles.summaryNumber}>
              {chamados.length}
            </Text>
          </View>

          <View style={styles.summaryIcon}>
            <Text style={styles.summaryIconText}>#</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Filtrar por status</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContainer}
        >
          {filtros.map((filtro) => {
            const selecionado = filtroAtivo === filtro;

            return (
              <TouchableOpacity
                key={filtro}
                style={[
                  styles.filterButton,
                  selecionado && styles.filterButtonActive,
                ]}
                onPress={() => setFiltroAtivo(filtro)}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityState={{ selected: selecionado }}
              >
                <Text
                  style={[
                    styles.filterText,
                    selecionado && styles.filterTextActive,
                  ]}
                >
                  {filtro}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>Solicitações</Text>

          <Text style={styles.resultsText}>
            {chamadosFiltrados.length}{' '}
            {chamadosFiltrados.length === 1 ? 'chamado' : 'chamados'}
          </Text>
        </View>

        {carregando ? (
          <View style={styles.feedback}>
            <ActivityIndicator size="large" color="#FF8500" />

            <Text style={styles.feedbackText}>
              Carregando chamados...
            </Text>
          </View>
        ) : erro ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>
              Não foi possível carregar
            </Text>

            <Text style={styles.emptyDescription}>{erro}</Text>

            <TouchableOpacity
              style={styles.retryButton}
              onPress={() => void carregarChamados()}
              activeOpacity={0.8}
            >
              <Text style={styles.retryButtonText}>
                Tentar novamente
              </Text>
            </TouchableOpacity>
          </View>
        ) : chamadosFiltrados.length > 0 ? (
          <View style={styles.ticketList}>
            {chamadosFiltrados.map((chamado) => (
              <TouchableOpacity
                key={chamado.id}
                style={styles.ticketCard}
                activeOpacity={0.85}
                onPress={() =>
                  router.push({
                    pathname: '/chamados/[id]',
                    params: {
                      id: chamado.id,
                      nome: nomeUsuario,
                      email: emailUsuario,
                      usuarioId,
                      tipo: tipoUsuario,
                      status: filtroAtivo,
                    },
                  })
                }
                accessibilityRole="button"
              >
                <View style={styles.ticketTop}>
                  <Text style={styles.ticketId}>#{chamado.id}</Text>

                  <View
                    style={[
                      styles.statusBadge,
                      { borderColor: obterCorStatus(chamado.status) },
                    ]}
                  >
                    <View
                      style={[
                        styles.statusDot,
                        {
                          backgroundColor: obterCorStatus(chamado.status),
                        },
                      ]}
                    />

                    <Text
                      style={[
                        styles.statusText,
                        { color: obterCorStatus(chamado.status) },
                      ]}
                    >
                      {chamado.status}
                    </Text>
                  </View>
                </View>

                <Text style={styles.ticketTitle}>
                  {chamado.titulo}
                </Text>

                <Text style={styles.ticketDescription}>
                  {chamado.descricao}
                </Text>

                <View style={styles.ticketFooter}>
                  <Text style={styles.dateLabel}>Data de abertura</Text>

                  <Text style={styles.ticketDate}>
                    {chamado.data}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>○</Text>

            <Text style={styles.emptyTitle}>
              Nenhum chamado encontrado
            </Text>

            <Text style={styles.emptyDescription}>
              {filtroAtivo === 'Todos'
                ? 'Você ainda não possui chamados cadastrados.'
                : 'Não há solicitações com o status selecionado.'}
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={styles.refreshButton}
          onPress={() => void carregarChamados(true)}
          disabled={atualizando || carregando}
          activeOpacity={0.8}
        >
          <Text style={styles.refreshButtonText}>
            {atualizando ? 'Atualizando...' : 'Atualizar lista'}
          </Text>
        </TouchableOpacity>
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
    paddingTop: 24,
    paddingBottom: 36,
  },
  header: {
    marginBottom: 24,
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 20,
    paddingVertical: 4,
  },
  backText: {
    color: '#FF8500',
    fontSize: 15,
    fontWeight: '600',
  },
  eyebrow: {
    color: '#FF8500',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    marginBottom: 10,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#B8C4D6',
    fontSize: 14,
    lineHeight: 22,
    marginTop: 10,
  },
  summaryCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1D3049',
    borderWidth: 1,
    borderColor: '#344761',
    borderRadius: 16,
    padding: 20,
    marginBottom: 28,
  },
  summaryLabel: {
    color: '#B8C4D6',
    fontSize: 13,
  },
  summaryNumber: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: 'bold',
    marginTop: 6,
  },
  summaryIcon: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: '#263D59',
    borderWidth: 1,
    borderColor: '#FF8500',
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryIconText: {
    color: '#FF8500',
    fontSize: 25,
    fontWeight: 'bold',
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  filtersContainer: {
    gap: 8,
    paddingTop: 14,
    paddingBottom: 24,
  },
  filterButton: {
    borderWidth: 1,
    borderColor: '#344761',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: '#1D3049',
  },
  filterButtonActive: {
    backgroundColor: '#FF8500',
    borderColor: '#FF8500',
  },
  filterText: {
    color: '#B8C4D6',
    fontSize: 12,
    fontWeight: '600',
  },
  filterTextActive: {
    color: '#0F1B2D',
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  resultsText: {
    color: '#8795A8',
    fontSize: 12,
  },
  ticketList: {
    gap: 14,
  },
  ticketCard: {
    backgroundColor: '#1D3049',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#344761',
    padding: 16,
  },
  ticketTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 14,
  },
  ticketId: {
    color: '#FF8500',
    fontSize: 12,
    fontWeight: 'bold',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  ticketTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  ticketDescription: {
    color: '#B8C4D6',
    fontSize: 13,
    lineHeight: 20,
  },
  ticketFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#344761',
    paddingTop: 14,
    marginTop: 16,
  },
  dateLabel: {
    color: '#8795A8',
    fontSize: 11,
  },
  ticketDate: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    backgroundColor: '#1D3049',
    borderWidth: 1,
    borderColor: '#344761',
    borderRadius: 14,
    padding: 28,
  },
  emptyIcon: {
    color: '#FF8500',
    fontSize: 36,
    marginBottom: 12,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  emptyDescription: {
    color: '#B8C4D6',
    fontSize: 12,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 8,
  },
  feedback: {
    alignItems: 'center',
    padding: 30,
    gap: 12,
  },
  feedbackText: {
    color: '#B8C4D6',
    fontSize: 13,
  },
  retryButton: {
    backgroundColor: '#FF8500',
    borderRadius: 10,
    paddingHorizontal: 18,
    paddingVertical: 11,
    marginTop: 18,
  },
  retryButtonText: {
    color: '#0F1B2D',
    fontSize: 13,
    fontWeight: 'bold',
  },
  refreshButton: {
    alignSelf: 'center',
    marginTop: 20,
    padding: 12,
  },
  refreshButtonText: {
    color: '#FF8500',
    fontSize: 13,
    fontWeight: '600',
  },
});