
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

// Centraliza as perguntas frequentes para facilitar a manutenção.
const duvidas = [
  {
    titulo: 'Como abrir um chamado?',
    descricao:
      'Acesse a opção "Abrir chamado" no painel inicial, descreva o problema e informe os dados do equipamento. O envio real será habilitado após a integração com a API.',
  },
  {
    titulo: 'Como acompanhar meu chamado?',
    descricao:
      'Acesse "Meus chamados" para consultar o andamento das solicitações. As informações reais serão carregadas após a integração com o servidor.',
  },
  {
    titulo: 'Esqueci minha senha. O que fazer?',
    descricao:
      'Na tela de login, selecione a opção de recuperação de senha e informe o e-mail cadastrado. O processo real depende da integração com a API PHP.',
  },
  {
    titulo: 'Como atualizar meus dados?',
    descricao:
      'A área "Meu perfil" será utilizada para consultar e atualizar os dados pessoais quando essa funcionalidade estiver implementada.',
  },
];

export default function ExploreScreen() {
  // Armazena o índice da pergunta aberta. null significa que nenhuma está aberta.
  const [duvidaAberta, setDuvidaAberta] = useState<number | null>(null);

  // Abre uma pergunta ou fecha a pergunta selecionada anteriormente.
  function alternarDuvida(index: number) {
    setDuvidaAberta((atual) => (atual === index ? null : index));
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Cabeçalho da Central de Ajuda. */}
        <View style={styles.header}>
          <Text style={styles.eyebrow}>MEU TÉCNICO</Text>

          <Text style={styles.title}>Central de ajuda</Text>

          <Text style={styles.subtitle}>
            Encontre orientações para utilizar o aplicativo e entender
            como funciona o suporte técnico.
          </Text>
        </View>

        {/* Destaque para orientar o usuário que precisa de suporte. */}
        <View style={styles.highlightCard}>
          <View style={styles.iconContainer}>
            <Text style={styles.highlightIcon}>?</Text>
          </View>

          <View style={styles.highlightContent}>
            <Text style={styles.highlightTitle}>
              Precisa de suporte?
            </Text>

            <Text style={styles.highlightDescription}>
              Utilize a opção de abertura de chamados no painel inicial
              para registrar o problema encontrado.
            </Text>
          </View>
        </View>

        {/* Perguntas frequentes com respostas expansíveis. */}
        <Text style={styles.sectionTitle}>
          Perguntas frequentes
        </Text>

        <View style={styles.faqContainer}>
          {duvidas.map((duvida, index) => {
            const aberta = duvidaAberta === index;

            return (
              <View key={duvida.titulo} style={styles.faqCard}>
                <TouchableOpacity
                  style={styles.faqButton}
                  onPress={() => alternarDuvida(index)}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityLabel={duvida.titulo}
                  accessibilityState={{ expanded: aberta }}
                >
                  <Text style={styles.faqTitle}>
                    {duvida.titulo}
                  </Text>

                  <Text style={styles.faqArrow}>
                    {aberta ? '−' : '+'}
                  </Text>
                </TouchableOpacity>

                {/* A resposta só aparece quando a pergunta está aberta. */}
                {aberta && (
                  <Text style={styles.faqDescription}>
                    {duvida.descricao}
                  </Text>
                )}
              </View>
            );
          })}
        </View>

        {/* Informações gerais sobre o aplicativo. */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>
            Sobre o aplicativo
          </Text>

          <Text style={styles.infoDescription}>
            O Meu Técnico tem como objetivo facilitar o registro e o
            acompanhamento de solicitações de suporte técnico.
          </Text>

          <View style={styles.versionContainer}>
            <Text style={styles.versionLabel}>
              Aplicativo
            </Text>

            <Text style={styles.versionValue}>
              Meu Técnico
            </Text>
          </View>
        </View>

        {/* Rodapé da página. */}
        <Text style={styles.footer}>
          MEU TÉCNICO © 2026
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

// Mantém os estilos separados da lógica e dos componentes da tela.
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F1B2D',
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 32,
  },
  header: {
    marginBottom: 26,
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
  highlightCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#1D3049',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#344761',
    padding: 18,
    marginBottom: 30,
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#263D59',
    borderWidth: 1,
    borderColor: '#FF8500',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  highlightIcon: {
    color: '#FF8500',
    fontSize: 25,
    fontWeight: 'bold',
  },
  highlightContent: {
    flex: 1,
  },
  highlightTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  highlightDescription: {
    color: '#B8C4D6',
    fontSize: 13,
    lineHeight: 20,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 14,
  },
  faqContainer: {
    gap: 10,
    marginBottom: 30,
  },
  faqCard: {
    backgroundColor: '#1D3049',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#344761',
    overflow: 'hidden',
  },
  faqButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 17,
  },
  faqTitle: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    paddingRight: 12,
  },
  faqArrow: {
    color: '#FF8500',
    fontSize: 23,
    fontWeight: 'bold',
  },
  faqDescription: {
    color: '#B8C4D6',
    fontSize: 13,
    lineHeight: 21,
    paddingHorizontal: 16,
    paddingBottom: 17,
  },
  infoCard: {
    backgroundColor: '#1D3049',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#344761',
    padding: 18,
  },
  infoTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  infoDescription: {
    color: '#B8C4D6',
    fontSize: 13,
    lineHeight: 21,
  },
  versionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#344761',
    paddingTop: 14,
    marginTop: 16,
  },
  versionLabel: {
    color: '#8795A8',
    fontSize: 12,
  },
  versionValue: {
    color: '#FF8500',
    fontSize: 12,
    fontWeight: 'bold',
  },
  footer: {
    color: '#718096',
    textAlign: 'center',
    fontSize: 11,
    marginTop: 28,
  },
});
