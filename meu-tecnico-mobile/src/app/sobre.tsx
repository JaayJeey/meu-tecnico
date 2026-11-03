
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

// Funcionalidades previstas para o aplicativo.
const funcionalidades = [
  {
    numero: '01',
    titulo: 'Abertura de chamados',
    descricao:
      'Registre problemas técnicos e informe os detalhes necessários para o atendimento.',
  },
  {
    numero: '02',
    titulo: 'Acompanhamento',
    descricao:
      'Consulte o status das solicitações e acompanhe seu andamento.',
  },
  {
    numero: '03',
    titulo: 'Central de ajuda',
    descricao:
      'Encontre orientações para utilizar os recursos do aplicativo.',
  },
  {
    numero: '04',
    titulo: 'Organização do suporte',
    descricao:
      'Reúna as informações das solicitações em uma interface centralizada.',
  },
];

export default function SobreScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Identidade visual e apresentação do aplicativo. */}
        <View style={styles.hero}>
          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>MT</Text>
          </View>

          <Text style={styles.eyebrow}>CONHEÇA O APLICATIVO</Text>

          <Text style={styles.title}>Meu Técnico</Text>

          <Text style={styles.heroDescription}>
            Tecnologia e organização para facilitar o suporte técnico.
          </Text>

          <View style={styles.versionBadge}>
            <Text style={styles.versionBadgeText}>
              VERSÃO 1.0.0
            </Text>
          </View>
        </View>

        {/* Explica o objetivo principal do projeto. */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Nossa proposta
          </Text>

          <Text style={styles.bodyText}>
            O Meu Técnico é um aplicativo desenvolvido para facilitar
            o registro e o acompanhamento de solicitações de suporte
            técnico, reunindo informações importantes em um só lugar.
          </Text>

          <Text style={styles.bodyText}>
            A proposta é tornar o processo de solicitação mais organizado,
            com informações claras sobre os problemas relatados e o
            andamento dos atendimentos.
          </Text>
        </View>

        {/* Apresenta os principais recursos planejados. */}
        <Text style={styles.sectionHeading}>
          Principais funcionalidades
        </Text>

        <View style={styles.featuresContainer}>
          {funcionalidades.map((funcionalidade) => (
            <View
              key={funcionalidade.numero}
              style={styles.featureCard}
            >
              <View style={styles.featureNumber}>
                <Text style={styles.featureNumberText}>
                  {funcionalidade.numero}
                </Text>
              </View>

              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>
                  {funcionalidade.titulo}
                </Text>

                <Text style={styles.featureDescription}>
                  {funcionalidade.descricao}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Informa a tecnologia e o estágio atual do projeto. */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Informações do projeto
          </Text>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Aplicativo</Text>
            <Text style={styles.infoValue}>Meu Técnico</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Versão demonstrativa</Text>
            <Text style={styles.infoValue}>1.0.0</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Interface mobile</Text>
            <Text style={styles.infoValue}>React Native</Text>
          </View>

          <View style={[styles.infoRow, styles.lastInfoRow]}>
            <Text style={styles.infoLabel}>Navegação</Text>
            <Text style={styles.infoValue}>Expo Router</Text>
          </View>
        </View>

        {/* Deixa claro que a integração ainda está em desenvolvimento. */}
        <View style={styles.noticeCard}>
          <Text style={styles.noticeTitle}>
            Projeto em desenvolvimento
          </Text>

          <Text style={styles.noticeDescription}>
            Algumas funções utilizam dados demonstrativos. A integração
            com o servidor e a persistência das informações serão
            implementadas nas próximas etapas.
          </Text>
        </View>

        <Text style={styles.footer}>
          MEU TÉCNICO © 2026
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

// Estilos padronizados com as cores oficiais da interface.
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
  hero: {
    alignItems: 'center',
    backgroundColor: '#1D3049',
    borderWidth: 1,
    borderColor: '#344761',
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
  },
  logoContainer: {
    width: 82,
    height: 82,
    borderRadius: 22,
    backgroundColor: '#263D59',
    borderWidth: 2,
    borderColor: '#FF8500',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  logoText: {
    color: '#FF8500',
    fontSize: 28,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  eyebrow: {
    color: '#FF8500',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    textAlign: 'center',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 29,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 10,
  },
  heroDescription: {
    color: '#B8C4D6',
    fontSize: 13,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 10,
  },
  versionBadge: {
    backgroundColor: '#263D59',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
    marginTop: 18,
  },
  versionBadgeText: {
    color: '#FF8500',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  card: {
    backgroundColor: '#1D3049',
    borderWidth: 1,
    borderColor: '#344761',
    borderRadius: 16,
    padding: 18,
    marginBottom: 24,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 14,
  },
  bodyText: {
    color: '#B8C4D6',
    fontSize: 13,
    lineHeight: 22,
    marginBottom: 12,
  },
  sectionHeading: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 14,
  },
  featuresContainer: {
    gap: 12,
    marginBottom: 24,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 13,
    backgroundColor: '#1D3049',
    borderWidth: 1,
    borderColor: '#344761',
    borderRadius: 14,
    padding: 16,
  },
  featureNumber: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: '#263D59',
    borderWidth: 1,
    borderColor: '#40536C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureNumberText: {
    color: '#FF8500',
    fontSize: 12,
    fontWeight: 'bold',
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  featureDescription: {
    color: '#B8C4D6',
    fontSize: 12,
    lineHeight: 19,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#344761',
    paddingVertical: 13,
  },
  lastInfoRow: {
    borderBottomWidth: 0,
  },
  infoLabel: {
    color: '#8795A8',
    fontSize: 12,
    flex: 1,
  },
  infoValue: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'right',
    flex: 1,
  },
  noticeCard: {
    backgroundColor: '#263D59',
    borderLeftWidth: 3,
    borderLeftColor: '#FF8500',
    borderRadius: 10,
    padding: 16,
  },
  noticeTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 7,
  },
  noticeDescription: {
    color: '#B8C4D6',
    fontSize: 12,
    lineHeight: 20,
  },
  footer: {
    color: '#718096',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 26,
  },
});
