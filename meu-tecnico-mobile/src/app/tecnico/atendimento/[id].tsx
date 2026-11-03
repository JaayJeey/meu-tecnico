
import { useState } from 'react';
import {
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
import { atualizarStatusChamado } from '../chamados-store';

const COLORS = {
  background: '#0F1B2D',
  card: '#17263B',
  orange: '#FF8500',
  text: '#FFFFFF',
  secondary: '#B8C4D6',
  border: '#2A3A50',
  input: '#101D30',
  success: '#22C55E',
};

export default function AtendimentoScreen() {
  const params = useLocalSearchParams<{ id?: string | string[] }>();

  const id = Array.isArray(params.id)
    ? params.id[0] ?? '—'
    : params.id ?? '—';

  const [diagnostico, setDiagnostico] = useState('');
  const [procedimentos, setProcedimentos] = useState('');
  const [solucao, setSolucao] = useState('');
  const [observacoes, setObservacoes] = useState('');

  function finalizarAtendimento() {
    if (
      !diagnostico.trim() ||
      !procedimentos.trim() ||
      !solucao.trim()
    ) {
      const mensagem =
        'Preencha o diagnóstico, os procedimentos realizados e a solução.';

      if (Platform.OS === 'web') {
        window.alert(`Campos obrigatórios\n\n${mensagem}`);
      } else {
        Alert.alert('Campos obrigatórios', mensagem);
      }

      return;
    }

    function confirmarConclusao() {
      if (id !== '—') {
        atualizarStatusChamado(id, 'Concluído');
      }

      const mensagem =
        'O chamado foi marcado como Concluído nesta sessão. A gravação permanente no banco de dados ainda depende da integração com a API.';

      if (Platform.OS === 'web') {
        window.alert(`Atendimento concluído\n\n${mensagem}`);
        router.replace('/tecnico');
        return;
      }

      Alert.alert('Atendimento concluído', mensagem, [
        {
          text: 'OK',
          onPress: () => router.replace('/tecnico'),
        },
      ]);
    }

    if (Platform.OS === 'web') {
      const confirmado = window.confirm(
        'Finalizar atendimento\n\nDeseja concluir este atendimento?',
      );

      if (confirmado) {
        confirmarConclusao();
      }

      return;
    }

    Alert.alert(
      'Finalizar atendimento',
      'Deseja concluir este atendimento?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Concluir',
          onPress: confirmarConclusao,
        },
      ],
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>
              ‹ Voltar ao chamado
            </Text>
          </TouchableOpacity>

          <View style={styles.header}>
            <Text style={styles.eyebrow}>ÁREA DO TÉCNICO</Text>
            <Text style={styles.title}>Atendimento técnico</Text>
            <Text style={styles.subtitle}>
              Registre as informações do serviço executado.
            </Text>
          </View>

          <View style={styles.ticketCard}>
            <View style={styles.ticketIcon}>
              <Text style={styles.ticketIconText}>⚙</Text>
            </View>

            <View style={styles.ticketInfo}>
              <Text style={styles.ticketLabel}>CHAMADO</Text>
              <Text style={styles.ticketNumber}>#{id}</Text>
              <Text style={styles.ticketDescription}>
                Registro de execução do atendimento
              </Text>
            </View>

            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>Em atendimento</Text>
            </View>
          </View>

          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>Antes de começar</Text>
            <Text style={styles.infoText}>
              Confira os dados do chamado na tela anterior antes de registrar
              o serviço.
            </Text>
          </View>

          <View style={styles.formCard}>
            <Text style={styles.sectionTitle}>
              Relatório do atendimento
            </Text>

            <Text style={styles.sectionDescription}>
              Preencha os campos abaixo para documentar o serviço.
            </Text>

            <View style={styles.field}>
              <Text style={styles.label}>
                Diagnóstico <Text style={styles.required}>*</Text>
              </Text>

              <Text style={styles.hint}>
                Qual foi o problema identificado?
              </Text>

              <TextInput
                style={styles.input}
                value={diagnostico}
                onChangeText={setDiagnostico}
                placeholder="Descreva o diagnóstico..."
                placeholderTextColor={COLORS.secondary}
                multiline
                textAlignVertical="top"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>
                Procedimentos realizados{' '}
                <Text style={styles.required}>*</Text>
              </Text>

              <Text style={styles.hint}>
                Quais ações foram executadas?
              </Text>

              <TextInput
                style={styles.input}
                value={procedimentos}
                onChangeText={setProcedimentos}
                placeholder="Descreva os procedimentos..."
                placeholderTextColor={COLORS.secondary}
                multiline
                textAlignVertical="top"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>
                Solução aplicada <Text style={styles.required}>*</Text>
              </Text>

              <Text style={styles.hint}>
                Como o problema foi resolvido?
              </Text>

              <TextInput
                style={styles.input}
                value={solucao}
                onChangeText={setSolucao}
                placeholder="Descreva a solução..."
                placeholderTextColor={COLORS.secondary}
                multiline
                textAlignVertical="top"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>
                Observações adicionais
              </Text>

              <Text style={styles.hint}>
                Campo opcional para informações complementares.
              </Text>

              <TextInput
                style={styles.input}
                value={observacoes}
                onChangeText={setObservacoes}
                placeholder="Adicione observações, se necessário..."
                placeholderTextColor={COLORS.secondary}
                multiline
                textAlignVertical="top"
              />
            </View>

            <Text style={styles.requiredNote}>
              * Campos obrigatórios
            </Text>
          </View>

          <TouchableOpacity
            style={styles.finishButton}
            onPress={finalizarAtendimento}
            activeOpacity={0.8}
          >
            <Text style={styles.finishButtonText}>
              ✓  Concluir atendimento
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => router.back()}
            activeOpacity={0.8}
          >
            <Text style={styles.cancelButtonText}>
              Voltar sem concluir
            </Text>
          </TouchableOpacity>

          <Text style={styles.footer}>
            Meu Técnico • Área do profissional
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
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
    marginBottom: 24,
    paddingVertical: 6,
  },
  backButtonText: {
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
  ticketCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  ticketIcon: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: '#29384D',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  ticketIconText: {
    color: COLORS.orange,
    fontSize: 24,
  },
  ticketInfo: {
    flex: 1,
  },
  ticketLabel: {
    color: COLORS.secondary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  ticketNumber: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '800',
    marginTop: 3,
  },
  ticketDescription: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 4,
  },
  statusBadge: {
    backgroundColor: '#49351F',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    marginLeft: 8,
  },
  statusText: {
    color: COLORS.orange,
    fontSize: 10,
    fontWeight: '700',
  },
  infoBox: {
    backgroundColor: '#172D42',
    borderLeftWidth: 3,
    borderLeftColor: COLORS.orange,
    borderRadius: 8,
    padding: 14,
    marginBottom: 22,
  },
  infoTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 5,
  },
  infoText: {
    color: COLORS.secondary,
    fontSize: 12,
    lineHeight: 19,
  },
  formCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '800',
  },
  sectionDescription: {
    color: COLORS.secondary,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 7,
    marginBottom: 22,
  },
  field: {
    marginBottom: 20,
  },
  label: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 6,
  },
  required: {
    color: COLORS.orange,
  },
  hint: {
    color: COLORS.secondary,
    fontSize: 12,
    marginBottom: 9,
  },
  input: {
    minHeight: 110,
    backgroundColor: COLORS.input,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 13,
    color: COLORS.text,
    fontSize: 14,
    lineHeight: 21,
  },
  requiredNote: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 2,
  },
  finishButton: {
    backgroundColor: COLORS.orange,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 22,
  },
  finishButtonText: {
    color: COLORS.background,
    fontSize: 15,
    fontWeight: '800',
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    marginTop: 12,
  },
  cancelButtonText: {
    color: COLORS.secondary,
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    color: '#718096',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 28,
  },
});
