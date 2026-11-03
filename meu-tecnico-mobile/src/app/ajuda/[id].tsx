
import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

type Artigo = {
  titulo: string;
  categoria: string;
  introducao: string;
  etapas: string[];
  observacao: string;
};

const ARTIGOS: Record<string, Artigo> = {
  login: {
    titulo: 'Como acessar sua conta',
    categoria: 'Conta e acesso',
    introducao:
      'Se você estiver com dificuldades para entrar no Meu Técnico, siga estas orientações.',
    etapas: [
      'Abra o aplicativo e acesse a tela de login.',
      'Informe seu e-mail cadastrado e sua senha.',
      'Confira se os dados foram digitados corretamente.',
      'Se não lembrar a senha, acesse a opção de recuperação de senha.',
    ],
    observacao:
      'Se o problema continuar, entre em contato com o suporte técnico.',
  },
  chamado: {
    titulo: 'Como abrir um chamado',
    categoria: 'Chamados',
    introducao:
      'Abra um chamado para registrar um problema técnico e acompanhar o atendimento.',
    etapas: [
      'Acesse a área de chamados na tela inicial.',
      'Selecione a opção para criar um novo chamado.',
      'Escolha a categoria e o equipamento relacionado ao problema.',
      'Descreva o que aconteceu com o máximo de detalhes possível.',
      'Revise as informações e envie o formulário.',
    ],
    observacao:
      'Guarde o número do chamado para facilitar o acompanhamento.',
  },
  acompanhar: {
    titulo: 'Como acompanhar um chamado',
    categoria: 'Chamados',
    introducao:
      'Você pode consultar as informações e o andamento dos chamados registrados.',
    etapas: [
      'Abra a lista de chamados.',
      'Localize o chamado que deseja consultar.',
      'Selecione o chamado para visualizar os detalhes.',
      'Confira o status e as atualizações disponíveis.',
    ],
    observacao:
      'As atualizações em tempo real dependerão da integração com o servidor.',
  },
};

export default function DetalhesArtigoScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [avaliacao, setAvaliacao] = useState<boolean | null>(null);

  const artigo = id ? ARTIGOS[id] : undefined;

  function avaliarArtigo(foiUtil: boolean) {
    setAvaliacao(foiUtil);

    Alert.alert(
      'Obrigado pelo feedback',
      'Sua avaliação foi registrada nesta tela. O envio ao servidor será implementado posteriormente.',
    );
  }

  if (!artigo) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="light" />

        <View style={styles.notFoundContainer}>
          <Text style={styles.notFoundTitle}>Artigo não encontrado</Text>
          <Text style={styles.notFoundDescription}>
            Não encontramos um artigo correspondente a este endereço.
          </Text>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => router.back()}
            activeOpacity={0.85}
            accessibilityRole="button"
          >
            <Text style={styles.primaryButtonText}>Voltar</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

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
          <Text style={styles.backButtonText}>‹ Voltar à ajuda</Text>
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={styles.eyebrow}>CENTRAL DE AJUDA</Text>
          <Text style={styles.category}>{artigo.categoria}</Text>
          <Text style={styles.title}>{artigo.titulo}</Text>
          <Text style={styles.introduction}>{artigo.introducao}</Text>
        </View>

        <View style={styles.contentCard}>
          <Text style={styles.sectionTitle}>Passo a passo</Text>

          {artigo.etapas.map((etapa, indice) => (
            <View key={`${id}-${indice}`} style={styles.stepRow}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{indice + 1}</Text>
              </View>

              <Text style={styles.stepText}>{etapa}</Text>
            </View>
          ))}
        </View>

        <View style={styles.tipCard}>
          <Text style={styles.tipTitle}>Importante</Text>
          <Text style={styles.tipText}>{artigo.observacao}</Text>
        </View>

        <View style={styles.feedbackCard}>
          <Text style={styles.feedbackTitle}>
            Este artigo foi útil?
          </Text>

          <Text style={styles.feedbackDescription}>
            Sua opinião ajuda a melhorar a Central de Ajuda.
          </Text>

          <View style={styles.feedbackActions}>
            <TouchableOpacity
              style={[
                styles.feedbackButton,
                avaliacao === true && styles.feedbackButtonSelected,
              ]}
              onPress={() => avaliarArtigo(true)}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityState={{ selected: avaliacao === true }}
            >
              <Text style={styles.feedbackButtonText}>Sim, ajudou</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.feedbackButton,
                avaliacao === false && styles.feedbackButtonSelected,
              ]}
              onPress={() => avaliarArtigo(false)}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityState={{ selected: avaliacao === false }}
            >
              <Text style={styles.feedbackButtonText}>Não ajudou</Text>
            </TouchableOpacity>
          </View>
        </View>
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
    marginBottom: 20,
  },
  backButtonText: {
    color: '#FF8500',
    fontSize: 14,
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
    marginBottom: 16,
  },
  category: {
    color: '#FFB366',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 9,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: 'bold',
    lineHeight: 35,
  },
  introduction: {
    color: '#B8C4D6',
    fontSize: 14,
    lineHeight: 23,
    marginTop: 12,
  },
  contentCard: {
    backgroundColor: '#1D3049',
    borderWidth: 1,
    borderColor: '#344761',
    borderRadius: 15,
    padding: 18,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 22,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 20,
  },
  stepNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#FF8500',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    color: '#0F1B2D',
    fontSize: 13,
    fontWeight: 'bold',
  },
  stepText: {
    flex: 1,
    color: '#DCE4EF',
    fontSize: 14,
    lineHeight: 22,
    paddingTop: 3,
  },
  tipCard: {
    backgroundColor: '#263D59',
    borderLeftWidth: 3,
    borderLeftColor: '#FF8500',
    borderRadius: 10,
    padding: 16,
    marginTop: 20,
  },
  tipTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 7,
  },
  tipText: {
    color: '#B8C4D6',
    fontSize: 13,
    lineHeight: 21,
  },
  feedbackCard: {
    backgroundColor: '#1D3049',
    borderRadius: 15,
    padding: 18,
    marginTop: 20,
  },
  feedbackTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  feedbackDescription: {
    color: '#B8C4D6',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 7,
  },
  feedbackActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  feedbackButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#52647A',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  feedbackButtonSelected: {
    backgroundColor: '#344761',
    borderColor: '#FF8500',
  },
  feedbackButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  notFoundContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  notFoundTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
  },
  notFoundDescription: {
    color: '#B8C4D6',
    fontSize: 14,
    lineHeight: 22,
    marginTop: 10,
    marginBottom: 22,
  },
  primaryButton: {
    backgroundColor: '#FF8500',
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 14,
  },
  primaryButtonText: {
    color: '#0F1B2D',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
