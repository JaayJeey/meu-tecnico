
import { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

// Categorias disponíveis para classificar a solicitação de suporte.
const categorias = [
  'Dúvida sobre o aplicativo',
  'Problema técnico',
  'Acesso à conta',
  'Sugestão de melhoria',
  'Outro assunto',
];

export default function SuporteScreen() {
  const [categoria, setCategoria] = useState('');
  const [assunto, setAssunto] = useState('');
  const [mensagem, setMensagem] = useState('');

  // Valida o formulário antes de preparar uma futura integração com a API.
  function enviarSolicitacao() {
    if (!categoria) {
      Alert.alert(
        'Campo obrigatório',
        'Selecione a categoria da solicitação.',
      );
      return;
    }

    if (assunto.trim().length < 3) {
      Alert.alert(
        'Assunto inválido',
        'Informe um assunto com pelo menos 3 caracteres.',
      );
      return;
    }

    if (mensagem.trim().length < 10) {
      Alert.alert(
        'Mensagem incompleta',
        'Descreva sua solicitação com pelo menos 10 caracteres.',
      );
      return;
    }

    Alert.alert(
      'Solicitação validada',
      'Os dados foram validados. O envio ao suporte será habilitado após a integração com a API.',
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Cabeçalho da página de suporte. */}
        <View style={styles.header}>
          <Text style={styles.eyebrow}>MEU TÉCNICO</Text>
          <Text style={styles.title}>Ajuda e suporte</Text>
          <Text style={styles.subtitle}>
            Precisa de ajuda? Descreva sua dúvida ou problema para
            preparar uma solicitação de atendimento.
          </Text>
        </View>

        {/* Orientação inicial para o usuário. */}
        <View style={styles.highlightCard}>
          <View style={styles.highlightIconContainer}>
            <Text style={styles.highlightIcon}>?</Text>
          </View>

          <View style={styles.highlightContent}>
            <Text style={styles.highlightTitle}>
              Como podemos ajudar?
            </Text>
            <Text style={styles.highlightDescription}>
              Preencha o formulário com os detalhes necessários para
              que sua solicitação possa ser encaminhada futuramente.
            </Text>
          </View>
        </View>

        {/* Formulário para registrar a dúvida ou o problema. */}
        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>
            Enviar uma solicitação
          </Text>

          <Text style={styles.label}>Categoria *</Text>

          <View style={styles.categoriesContainer}>
            {categorias.map((opcao) => {
              const selecionada = categoria === opcao;

              return (
                <TouchableOpacity
                  key={opcao}
                  style={[
                    styles.categoryButton,
                    selecionada && styles.categoryButtonActive,
                  ]}
                  onPress={() => setCategoria(opcao)}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityState={{ selected: selecionada }}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      selecionada && styles.categoryTextActive,
                    ]}
                  >
                    {opcao}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>Assunto *</Text>

          <TextInput
            style={styles.input}
            value={assunto}
            onChangeText={setAssunto}
            placeholder="Ex.: Não consigo acessar minha conta"
            placeholderTextColor="#8795A8"
            maxLength={100}
            returnKeyType="next"
            accessibilityLabel="Assunto da solicitação"
          />

          <Text style={styles.label}>Mensagem *</Text>

          <TextInput
            style={[styles.input, styles.textArea]}
            value={mensagem}
            onChangeText={setMensagem}
            placeholder="Descreva sua dúvida ou o problema encontrado..."
            placeholderTextColor="#8795A8"
            multiline
            textAlignVertical="top"
            maxLength={1500}
            accessibilityLabel="Mensagem da solicitação"
          />

          <Text style={styles.characterCount}>
            {mensagem.length}/1500 caracteres
          </Text>

          <Text style={styles.requiredNote}>
            * Campos obrigatórios
          </Text>

          <TouchableOpacity
            style={styles.submitButton}
            onPress={enviarSolicitacao}
            activeOpacity={0.85}
            accessibilityRole="button"
          >
            <Text style={styles.submitButtonText}>
              Validar solicitação
            </Text>
          </TouchableOpacity>
        </View>

        {/* Explica os limites atuais dos canais de atendimento. */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>
            Informações importantes
          </Text>

          <Text style={styles.infoDescription}>
            O formulário ainda não envia mensagens. Após a integração
            com o servidor, as solicitações poderão ser registradas e
            acompanhadas conforme os recursos implementados.
          </Text>
        </View>

        <Text style={styles.footer}>
          MEU TÉCNICO © 2026
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

// Estilos padronizados com as demais telas do aplicativo.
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
  highlightCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#1D3049',
    borderWidth: 1,
    borderColor: '#344761',
    borderRadius: 16,
    padding: 18,
    marginBottom: 22,
  },
  highlightIconContainer: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#263D59',
    borderWidth: 1,
    borderColor: '#FF8500',
    alignItems: 'center',
    justifyContent: 'center',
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
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 7,
  },
  highlightDescription: {
    color: '#B8C4D6',
    fontSize: 12,
    lineHeight: 19,
  },
  formCard: {
    backgroundColor: '#1D3049',
    borderWidth: 1,
    borderColor: '#344761',
    borderRadius: 16,
    padding: 18,
    marginBottom: 20,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  label: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 20,
    marginBottom: 10,
  },
  categoriesContainer: {
    gap: 8,
  },
  categoryButton: {
    backgroundColor: '#14243A',
    borderWidth: 1,
    borderColor: '#40536C',
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 12,
  },
  categoryButtonActive: {
    backgroundColor: '#FF8500',
    borderColor: '#FF8500',
  },
  categoryText: {
    color: '#B8C4D6',
    fontSize: 12,
    fontWeight: '600',
  },
  categoryTextActive: {
    color: '#0F1B2D',
  },
  input: {
    backgroundColor: '#14243A',
    borderWidth: 1,
    borderColor: '#40536C',
    borderRadius: 10,
    color: '#FFFFFF',
    fontSize: 13,
    paddingHorizontal: 13,
    paddingVertical: 13,
  },
  textArea: {
    minHeight: 140,
    paddingTop: 14,
  },
  characterCount: {
    color: '#8795A8',
    fontSize: 11,
    textAlign: 'right',
    marginTop: 7,
  },
  requiredNote: {
    color: '#8795A8',
    fontSize: 11,
    marginTop: 18,
  },
  submitButton: {
    backgroundColor: '#FF8500',
    borderRadius: 11,
    alignItems: 'center',
    paddingVertical: 15,
    marginTop: 18,
  },
  submitButtonText: {
    color: '#0F1B2D',
    fontSize: 14,
    fontWeight: 'bold',
  },
  infoCard: {
    backgroundColor: '#1D3049',
    borderWidth: 1,
    borderColor: '#344761',
    borderRadius: 14,
    padding: 17,
  },
  infoTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  infoDescription: {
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
