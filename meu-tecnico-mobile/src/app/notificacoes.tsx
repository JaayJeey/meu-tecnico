
import { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

type TipoNotificacao = 'chamado' | 'sistema';

type Notificacao = {
  id: string;
  titulo: string;
  mensagem: string;
  data: string;
  tipo: TipoNotificacao;
  lida: boolean;
};

// Dados temporários até a integração com a API.
const notificacoesIniciais: Notificacao[] = [
  {
    id: '1',
    titulo: 'Chamado em andamento',
    mensagem:
      'O chamado CH-002 está sendo analisado pela equipe de suporte.',
    data: '14/10/2026',
    tipo: 'chamado',
    lida: false,
  },
  {
    id: '2',
    titulo: 'Chamado registrado',
    mensagem:
      'O chamado CH-001 foi registrado e aguarda atendimento.',
    data: '15/10/2026',
    tipo: 'chamado',
    lida: false,
  },
  {
    id: '3',
    titulo: 'Bem-vindo ao Meu Técnico',
    mensagem:
      'Utilize o aplicativo para registrar e acompanhar suas solicitações.',
    data: '10/10/2026',
    tipo: 'sistema',
    lida: true,
  },
];

type FiltroNotificacao = 'Todas' | 'Não lidas' | 'Lidas';

export default function NotificacoesScreen() {
  // Mantém as notificações e o estado de leitura na memória da tela.
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>(
    notificacoesIniciais,
  );

  const [filtro, setFiltro] = useState<FiltroNotificacao>('Todas');

  // Atualiza o estado de leitura sem alterar as outras notificações.
  function marcarComoLida(id: string) {
    setNotificacoes((atuais) =>
      atuais.map((notificacao) =>
        notificacao.id === id
          ? { ...notificacao, lida: true }
          : notificacao,
      ),
    );
  }

  // Marca todas as notificações como lidas.
  function marcarTodasComoLidas() {
    setNotificacoes((atuais) =>
      atuais.map((notificacao) => ({
        ...notificacao,
        lida: true,
      })),
    );
  }

  // Calcula a quantidade de notificações ainda não lidas.
  const quantidadeNaoLidas = notificacoes.filter(
    (notificacao) => !notificacao.lida,
  ).length;

  // Aplica o filtro selecionado pelo usuário.
  const notificacoesFiltradas = notificacoes.filter((notificacao) => {
    if (filtro === 'Não lidas') {
      return !notificacao.lida;
    }

    if (filtro === 'Lidas') {
      return notificacao.lida;
    }

    return true;
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Cabeçalho e resumo das notificações. */}
        <View style={styles.header}>
          <Text style={styles.eyebrow}>MEU TÉCNICO</Text>
          <Text style={styles.title}>Notificações</Text>
          <Text style={styles.subtitle}>
            Acompanhe os avisos e as atualizações das suas solicitações.
          </Text>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryIcon}>
            <Text style={styles.summaryIconText}>!</Text>
          </View>

          <View style={styles.summaryContent}>
            <Text style={styles.summaryTitle}>
              Central de notificações
            </Text>
            <Text style={styles.summaryDescription}>
              {quantidadeNaoLidas === 0
                ? 'Você não tem notificações pendentes.'
                : 'Você tem ' +
                  quantidadeNaoLidas +
                  (quantidadeNaoLidas === 1
                    ? ' notificação não lida.'
                    : ' notificações não lidas.')}
            </Text>
          </View>
        </View>

        {/* Filtros para organizar a visualização. */}
        <View style={styles.filterHeader}>
          <Text style={styles.sectionTitle}>Todas as atualizações</Text>

          {quantidadeNaoLidas > 0 && (
            <TouchableOpacity
              onPress={marcarTodasComoLidas}
              activeOpacity={0.8}
              accessibilityRole="button"
            >
              <Text style={styles.markAllText}>Marcar todas como lidas</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.filtersContainer}>
          {(['Todas', 'Não lidas', 'Lidas'] as const).map((opcao) => {
            const selecionada = filtro === opcao;

            return (
              <TouchableOpacity
                key={opcao}
                style={[
                  styles.filterButton,
                  selecionada && styles.filterButtonActive,
                ]}
                onPress={() => setFiltro(opcao)}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityState={{ selected: selecionada }}
              >
                <Text
                  style={[
                    styles.filterText,
                    selecionada && styles.filterTextActive,
                  ]}
                >
                  {opcao}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Lista de notificações conforme o filtro selecionado. */}
        {notificacoesFiltradas.length > 0 ? (
          <View style={styles.notificationList}>
            {notificacoesFiltradas.map((notificacao) => (
              <TouchableOpacity
                key={notificacao.id}
                style={[
                  styles.notificationCard,
                  !notificacao.lida && styles.unreadCard,
                ]}
                onPress={() => marcarComoLida(notificacao.id)}
                activeOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel={
                  notificacao.titulo +
                  (notificacao.lida ? ', lida' : ', não lida')
                }
              >
                <View
                  style={[
                    styles.notificationIcon,
                    notificacao.tipo === 'sistema' &&
                      styles.systemNotificationIcon,
                  ]}
                >
                  <Text style={styles.notificationIconText}>
                    {notificacao.tipo === 'chamado' ? '#' : 'i'}
                  </Text>
                </View>

                <View style={styles.notificationContent}>
                  <View style={styles.notificationTitleRow}>
                    <Text style={styles.notificationTitle}>
                      {notificacao.titulo}
                    </Text>

                    {!notificacao.lida && (
                      <View style={styles.unreadDot} />
                    )}
                  </View>

                  <Text style={styles.notificationMessage}>
                    {notificacao.mensagem}
                  </Text>

                  <View style={styles.notificationFooter}>
                    <Text style={styles.notificationDate}>
                      {notificacao.data}
                    </Text>

                    <Text style={styles.readStatus}>
                      {notificacao.lida ? 'Lida' : 'Toque para marcar como lida'}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          // Informa quando não há notificações no filtro atual.
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>✓</Text>
            <Text style={styles.emptyTitle}>
              Nenhuma notificação encontrada
            </Text>
            <Text style={styles.emptyDescription}>
              Não há notificações nesta categoria no momento.
            </Text>
          </View>
        )}

        <Text style={styles.footerNote}>
          As notificações exibidas são demonstrativas e serão atualizadas
          pelo servidor após a integração com a API.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

// Estilos seguindo a identidade visual do Meu Técnico.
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
    alignItems: 'center',
    backgroundColor: '#1D3049',
    borderWidth: 1,
    borderColor: '#344761',
    borderRadius: 16,
    padding: 18,
    marginBottom: 28,
  },
  summaryIcon: {
    width: 46,
    height: 46,
    borderRadius: 13,
    backgroundColor: '#263D59',
    borderWidth: 1,
    borderColor: '#FF8500',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  summaryIconText: {
    color: '#FF8500',
    fontSize: 24,
    fontWeight: 'bold',
  },
  summaryContent: {
    flex: 1,
  },
  summaryTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  summaryDescription: {
    color: '#B8C4D6',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 6,
  },
  filterHeader: {
    gap: 10,
    marginBottom: 14,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
  markAllText: {
    color: '#FF8500',
    fontSize: 12,
    fontWeight: '600',
  },
  filtersContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  filterButton: {
    backgroundColor: '#1D3049',
    borderWidth: 1,
    borderColor: '#344761',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 9,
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
  notificationList: {
    gap: 12,
  },
  notificationCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#1D3049',
    borderWidth: 1,
    borderColor: '#344761',
    borderRadius: 14,
    padding: 15,
  },
  unreadCard: {
    borderColor: '#52647A',
  },
  notificationIcon: {
    width: 40,
    height: 40,
    borderRadius: 11,
    backgroundColor: '#263D59',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  systemNotificationIcon: {
    backgroundColor: '#2D3D50',
  },
  notificationIconText: {
    color: '#FF8500',
    fontSize: 20,
    fontWeight: 'bold',
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  notificationTitle: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
    lineHeight: 19,
  },
  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#FF8500',
  },
  notificationMessage: {
    color: '#B8C4D6',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 7,
  },
  notificationFooter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 12,
  },
  notificationDate: {
    color: '#8795A8',
    fontSize: 10,
  },
  readStatus: {
    color: '#FF8500',
    fontSize: 10,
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
    color: '#53D69A',
    fontSize: 30,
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
  footerNote: {
    color: '#718096',
    fontSize: 11,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 26,
  },
});
