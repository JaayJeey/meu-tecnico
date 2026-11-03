
import { useRouter } from 'expo-router';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

type SecaoTermos = {
  titulo: string;
  conteudo: string;
};

const SECOES: SecaoTermos[] = [
  {
    titulo: '1. Sobre o aplicativo',
    conteudo:
      'O Meu Técnico é uma plataforma destinada a facilitar a abertura, o acompanhamento e a gestão de solicitações de suporte técnico. Os recursos disponíveis dependem das funcionalidades habilitadas pela organização responsável.',
  },
  {
    titulo: '2. Cadastro e acesso',
    conteudo:
      'O usuário deve fornecer informações corretas e manter seus dados cadastrais atualizados. As credenciais de acesso devem ser mantidas em segurança e não devem ser compartilhadas com terceiros.',
  },
  {
    titulo: '3. Uso adequado',
    conteudo:
      'O aplicativo deve ser utilizado para finalidades legítimas relacionadas ao suporte técnico. Não é permitido tentar acessar informações de outros usuários, comprometer a segurança do sistema ou utilizar a plataforma de forma indevida.',
  },
  {
    titulo: '4. Chamados e informações',
    conteudo:
      'O usuário é responsável pela clareza e pela veracidade das informações fornecidas nos chamados. Evite incluir senhas, dados bancários ou outras informações confidenciais na descrição de um problema.',
  },
  {
    titulo: '5. Disponibilidade',
    conteudo:
      'A disponibilidade dos serviços pode variar em razão de manutenção, falhas técnicas, conectividade ou dependências externas. A organização responsável deverá comunicar alterações relevantes conforme seus procedimentos.',
  },
  {
    titulo: '6. Privacidade e dados pessoais',
    conteudo:
      'Os dados pessoais devem ser tratados conforme a legislação aplicável, incluindo a Lei Geral de Proteção de Dados Pessoais (LGPD). As finalidades, bases legais, prazos de retenção e direitos dos titulares devem ser detalhados em uma política de privacidade específica.',
  },
  {
    titulo: '7. Responsabilidades',
    conteudo:
      'O usuário deve utilizar o aplicativo de forma responsável. As responsabilidades da organização operadora, os limites de utilização e os procedimentos de suporte devem ser definidos de acordo com as regras aplicáveis ao serviço.',
  },
  {
    titulo: '8. Alterações destes termos',
    conteudo:
      'Estes termos poderão ser atualizados quando houver mudanças no aplicativo, nos serviços ou nas exigências legais. A versão oficial deverá informar a data de vigência e as alterações relevantes.',
  },
  {
    titulo: '9. Contato e suporte',
    conteudo:
      'Em caso de dúvidas sobre o aplicativo ou sobre estes termos, utilize os canais de suporte disponibilizados pela organização responsável.',
  },
];

export default function TermosScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.8}
          accessibilityRole="button"
        >
          <Text style={styles.backButtonText}>‹ Voltar</Text>
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={styles.eyebrow}>MEU TÉCNICO</Text>
          <Text style={styles.title}>Termos de Uso</Text>
          <Text style={styles.subtitle}>
            Conheça as orientações gerais para utilização do aplicativo.
          </Text>
        </View>

        <View style={styles.versionCard}>
          <Text style={styles.versionTitle}>Documento informativo</Text>
          <Text style={styles.versionDescription}>
            Versão preliminar — precisa ser revisada e aprovada pela
            organização responsável antes da publicação oficial.
          </Text>
        </View>

        <View style={styles.sectionsContainer}>
          {SECOES.map((secao) => (
            <View key={secao.titulo} style={styles.section}>
              <Text style={styles.sectionTitle}>{secao.titulo}</Text>
              <Text style={styles.sectionText}>{secao.conteudo}</Text>
            </View>
          ))}
        </View>

        <View style={styles.noticeCard}>
          <Text style={styles.noticeTitle}>Importante</Text>
          <Text style={styles.noticeText}>
            Este conteúdo é um modelo inicial para a interface. Ele não
            substitui termos jurídicos revisados nem uma política de
            privacidade completa. Não representa, por si só, o aceite do
            usuário ou o registro de consentimento.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.backToSettingsButton}
          onPress={() => router.back()}
          activeOpacity={0.85}
          accessibilityRole="button"
        >
          <Text style={styles.backToSettingsText}>Voltar</Text>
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
    paddingTop: 16,
    paddingBottom: 36,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 10,
    paddingRight: 16,
    marginBottom: 16,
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
  versionCard: {
    backgroundColor: '#263D59',
    borderLeftWidth: 3,
    borderLeftColor: '#FF8500',
    borderRadius: 10,
    padding: 16,
    marginBottom: 20,
  },
  versionTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 7,
  },
  versionDescription: {
    color: '#B8C4D6',
    fontSize: 12,
    lineHeight: 19,
  },
  sectionsContainer: {
    backgroundColor: '#1D3049',
    borderWidth: 1,
    borderColor: '#344761',
    borderRadius: 14,
    paddingHorizontal: 16,
  },
  section: {
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#344761',
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 9,
  },
  sectionText: {
    color: '#B8C4D6',
    fontSize: 13,
    lineHeight: 22,
  },
  noticeCard: {
    backgroundColor: '#263D59',
    borderRadius: 10,
    padding: 16,
    marginTop: 20,
  },
  noticeTitle: {
    color: '#FFB366',
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 7,
  },
  noticeText: {
    color: '#B8C4D6',
    fontSize: 12,
    lineHeight: 20,
  },
  backToSettingsButton: {
    backgroundColor: '#FF8500',
    borderRadius: 11,
    alignItems: 'center',
    paddingVertical: 15,
    marginTop: 24,
  },
  backToSettingsText: {
    color: '#0F1B2D',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
