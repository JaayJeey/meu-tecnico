import { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

const COLORS = {
  background: '#0F1B2D',
  card: '#17263B',
  orange: '#FF8500',
  text: '#FFFFFF',
  secondary: '#B8C4D6',
  border: '#2A3A50',
  success: '#22C55E',
  danger: '#EF4444',
};

type StatusChamado = 'Concluído' | 'Cancelado';
type FiltroChamado = 'Todos' | StatusChamado;

type Chamado = {
  id: string;
  titulo: string;
  cliente: string;
  equipamento: string;
  data: string;
  status: StatusChamado;
};

const chamados: Chamado[] = [
  {
    id: '1022',
    titulo: 'Instalação de impressora',
    cliente: 'Carlos Mendes',
    equipamento: 'Impressora HP',
    data: '20/10/2026',
    status: 'Concluído',
  },
  {
    id: '1021',
    titulo: 'Configuração de computador',
    cliente: 'Mariana Costa',
    equipamento: 'Desktop',
    data: '18/10/2026',
    status: 'Concluído',
  },
  {
    id: '1019',
    titulo: 'Problema de conexão',
    cliente: 'Pedro Santos',
    equipamento: 'Notebook',
    data: '15/10/2026',
    status: 'Cancelado',
  },
  {
    id: '1017',
    titulo: 'Manutenção preventiva',
    cliente: 'Ana Oliveira',
    equipamento: 'Desktop',
    data: '12/10/2026',
    status: 'Concluído',
  },
];

export default function HistoricoScreen() {
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState<FiltroChamado>('Todos');

  const chamadosFiltrados = useMemo(() => {
    return chamados.filter((chamado) => {
      const termo = busca.trim().toLowerCase();

      const correspondeBusca =
        chamado.id.includes(termo) ||
        chamado.titulo.toLowerCase().includes(termo) ||
        chamado.cliente.toLowerCase().includes(termo) ||
        chamado.equipamento.toLowerCase().includes(termo);

      const correspondeFiltro =
        filtro === 'Todos' || chamado.status === filtro;

      return correspondeBusca && correspondeFiltro;
    });
  }, [busca, filtro]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backText}>‹ Voltar</Text>
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={styles.eyebrow}>ÁREA DO TÉCNICO</Text>
          <Text style={styles.title}>Histórico de chamados</Text>
          <Text style={styles.subtitle}>
            Consulte os atendimentos anteriores.
          </Text>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryIcon}>
            <Text style={styles.summaryIconText}>✓</Text>
          </View>

          <View style={styles.summaryInfo}>
            <Text style={styles.summaryLabel}>
              TOTAL NO HISTÓRICO
            </Text>

            <Text style={styles.summaryNumber}>
              {chamados.length}
            </Text>

            <Text style={styles.summaryDescription}>
              Chamados registrados nesta demonstração
            </Text>
          </View>
        </View>

        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>⌕</Text>

          <TextInput
            style={styles.searchInput}
            value={busca}
            onChangeText={setBusca}
            placeholder="Buscar por chamado, cliente..."
            placeholderTextColor={COLORS.secondary}
          />
        </View>

        <View style={styles.filters}>
          {(['Todos', 'Concluído', 'Cancelado'] as FiltroChamado[]).map(
            (opcao) => (
              <TouchableOpacity
                key={opcao}
                style={[
                  styles.filterButton,
                  filtro === opcao && styles.filterButtonActive,
                ]}
                onPress={() => setFiltro(opcao)}
              >
                <Text
                  style={[
                    styles.filterText,
                    filtro === opcao && styles.filterTextActive,
                  ]}
                >
                  {opcao}
                </Text>
              </TouchableOpacity>
            ),
          )}
        </View>

        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>
            Atendimentos anteriores
          </Text>

          <Text style={styles.counter}>
            {chamadosFiltrados.length} registros
          </Text>
        </View>

        {chamadosFiltrados.length > 0 ? (
          chamadosFiltrados.map((chamado) => (
            <View key={chamado.id} style={styles.ticketCard}>
              <View style={styles.ticketTop}>
                <Text style={styles.ticketId}>
                  #{chamado.id}
                </Text>

                <View
                  style={[
                    styles.statusBadge,
                    chamado.status === 'Concluído'
                      ? styles.statusCompleted
                      : styles.statusCancelled,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      chamado.status === 'Concluído'
                        ? styles.statusCompletedText
                        : styles.statusCancelledText,
                    ]}
                  >
                    {chamado.status}
                  </Text>
                </View>
              </View>

              <Text style={styles.ticketTitle}>
                {chamado.titulo}
              </Text>

              <Text style={styles.ticketDetail}>
                Cliente: {chamado.cliente}
              </Text>

              <Text style={styles.ticketDetail}>
                Equipamento: {chamado.equipamento}
              </Text>

              <View style={styles.ticketFooter}>
                <Text style={styles.ticketDate}>
                  Data: {chamado.data}
                </Text>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>
              Nenhum chamado encontrado
            </Text>

            <Text style={styles.emptyText}>
              Tente alterar a busca ou selecionar outro filtro.
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={styles.homeButton}
          onPress={() => router.replace('/tecnico')}
        >
          <Text style={styles.homeButtonText}>
            Voltar ao painel
          </Text>
        </TouchableOpacity>

        <Text style={styles.footer}>
          Meu Técnico • Área do profissional
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 36,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 6,
    marginBottom: 24,
  },
  backText: {
    color: COLORS.secondary,
    fontSize: 15,
    fontWeight: '600',
  },
  header: {
    marginBottom: 24,
  },
  eyebrow: {
    color: COLORS.orange,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 8,
  },
  title: {
    color: COLORS.text,
    fontSize: 27,
    fontWeight: '800',
  },
  subtitle: {
    color: COLORS.secondary,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8,
  },
  summaryCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 22,
  },
  summaryIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#173D35',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  summaryIconText: {
    color: COLORS.success,
    fontSize: 25,
    fontWeight: '800',
  },
  summaryInfo: {
    flex: 1,
  },
  summaryLabel: {
    color: COLORS.secondary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  summaryNumber: {
    color: COLORS.text,
    fontSize: 27,
    fontWeight: '800',
    marginTop: 4,
  },
  summaryDescription: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 3,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    marginBottom: 16,
  },
  searchIcon: {
    color: COLORS.orange,
    fontSize: 25,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    minHeight: 50,
    color: COLORS.text,
    fontSize: 13,
  },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  filterButton: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  filterButtonActive: {
    backgroundColor: COLORS.orange,
    borderColor: COLORS.orange,
  },
  filterText: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: '600',
  },
  filterTextActive: {
    color: COLORS.background,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '800',
    flex: 1,
  },
  counter: {
    color: COLORS.secondary,
    fontSize: 11,
    marginLeft: 8,
  },
  ticketCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 12,
  },
  ticketTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  ticketId: {
    color: COLORS.orange,
    fontSize: 13,
    fontWeight: '800',
  },
  statusBadge: {
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  statusCompleted: {
    backgroundColor: '#173D35',
  },
  statusCancelled: {
    backgroundColor: '#45272D',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  statusCompletedText: {
    color: COLORS.success,
  },
  statusCancelledText: {
    color: COLORS.danger,
  },
  ticketTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  ticketDetail: {
    color: COLORS.secondary,
    fontSize: 12,
    marginBottom: 7,
  },
  ticketFooter: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: 8,
    paddingTop: 12,
  },
  ticketDate: {
    color: COLORS.secondary,
    fontSize: 11,
  },
  emptyCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptyText: {
    color: COLORS.secondary,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 8,
  },
  homeButton: {
    backgroundColor: COLORS.orange,
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    marginTop: 16,
  },
  homeButtonText: {
    color: COLORS.background,
    fontSize: 14,
    fontWeight: '800',
  },
  footer: {
    color: '#718096',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 28,
  },
});   