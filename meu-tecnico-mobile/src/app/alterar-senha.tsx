
import { useState } from 'react';
import { useRouter } from 'expo-router';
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

export default function AlterarSenhaScreen() {
  const router = useRouter();

  // Armazena os valores digitados no formulário.
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');

  // Controla a visibilidade dos campos de senha.
  const [mostrarSenhas, setMostrarSenhas] = useState(false);

  // Verifica os campos e valida a nova senha antes de prosseguir.
  function validarFormulario(): boolean {
    if (!senhaAtual) {
      Alert.alert('Campo obrigatório', 'Informe sua senha atual.');
      return false;
    }

    if (novaSenha.length < 8) {
      Alert.alert(
        'Senha inválida',
        'A nova senha deve ter pelo menos 8 caracteres.',
      );
      return false;
    }

    if (novaSenha === senhaAtual) {
      Alert.alert(
        'Senha repetida',
        'A nova senha deve ser diferente da senha atual.',
      );
      return false;
    }

    if (confirmarSenha !== novaSenha) {
      Alert.alert(
        'Senhas diferentes',
        'A confirmação precisa ser igual à nova senha.',
      );
      return false;
    }

    return true;
  }

  // Valida os dados, sem simular uma alteração no servidor.
  function alterarSenha() {
    if (!validarFormulario()) {
      return;
    }

    Alert.alert(
      'Validação concluída',
      'Os campos foram preenchidos corretamente. A alteração real da senha depende da integração com a API.',
    );
  }

  // Componente reutilizável para os campos de senha.
  function renderizarCampoSenha(
    rotulo: string,
    valor: string,
    aoAlterar: (texto: string) => void,
    placeholder: string,
  ) {
    return (
      <View style={styles.fieldContainer}>
        <Text style={styles.label}>{rotulo}</Text>

        <TextInput
          style={styles.input}
          value={valor}
          onChangeText={aoAlterar}
          placeholder={placeholder}
          placeholderTextColor="#8795A8"
          secureTextEntry={!mostrarSenhas}
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="none"
          accessibilityLabel={rotulo}
        />
      </View>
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
        {/* Botão para retornar à tela anterior. */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.8}
          accessibilityRole="button"
        >
          <Text style={styles.backButtonText}>‹ Voltar</Text>
        </TouchableOpacity>

        {/* Cabeçalho e orientação de segurança. */}
        <View style={styles.header}>
          <Text style={styles.eyebrow}>MEU TÉCNICO</Text>
          <Text style={styles.title}>Alterar senha</Text>
          <Text style={styles.subtitle}>
            Utilize uma senha forte e evite reutilizar senhas de outros serviços.
          </Text>
        </View>

        {/* Formulário para preenchimento das credenciais. */}
        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>Segurança da conta</Text>

          {renderizarCampoSenha(
            'Senha atual',
            senhaAtual,
            setSenhaAtual,
            'Digite sua senha atual',
          )}

          {renderizarCampoSenha(
            'Nova senha',
            novaSenha,
            setNovaSenha,
            'Digite a nova senha',
          )}

          {renderizarCampoSenha(
            'Confirmar nova senha',
            confirmarSenha,
            setConfirmarSenha,
            'Digite novamente a nova senha',
          )}

          {/* Alterna a exibição dos caracteres nos campos. */}
          <TouchableOpacity
            style={styles.visibilityButton}
            onPress={() => setMostrarSenhas((atual) => !atual)}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityState={{ selected: mostrarSenhas }}
          >
            <Text style={styles.visibilityText}>
              {mostrarSenhas ? 'Ocultar senhas' : 'Mostrar senhas'}
            </Text>
          </TouchableOpacity>

          {/* Resume o requisito mínimo para a nova senha. */}
          <View style={styles.requirementsCard}>
            <Text style={styles.requirementsTitle}>
              Requisitos da senha
            </Text>

            <Text style={styles.requirementText}>
              • Pelo menos 8 caracteres
            </Text>

            <Text style={styles.requirementText}>
              • Diferente da senha atual
            </Text>

            <Text style={styles.requirementText}>
              • Confirmação igual à nova senha
            </Text>
          </View>

          <TouchableOpacity
            style={styles.submitButton}
            onPress={alterarSenha}
            activeOpacity={0.85}
            accessibilityRole="button"
          >
            <Text style={styles.submitButtonText}>
              Validar nova senha
            </Text>
          </TouchableOpacity>
        </View>

        {/* Esclarece que a troca de senha ainda não está conectada ao servidor. */}
        <View style={styles.noticeCard}>
          <Text style={styles.noticeTitle}>Importante</Text>

          <Text style={styles.noticeDescription}>
            Esta tela ainda não altera a senha da conta. A verificação da
            senha atual e a atualização segura serão implementadas na API.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// Estilos consistentes com as demais telas do Meu Técnico.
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
  formCard: {
    backgroundColor: '#1D3049',
    borderWidth: 1,
    borderColor: '#344761',
    borderRadius: 16,
    padding: 18,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  fieldContainer: {
    marginTop: 20,
  },
  label: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 9,
  },
  input: {
    backgroundColor: '#14243A',
    borderWidth: 1,
    borderColor: '#40536C',
    borderRadius: 10,
    color: '#FFFFFF',
    fontSize: 14,
    paddingHorizontal: 13,
    paddingVertical: 13,
  },
  visibilityButton: {
    alignSelf: 'flex-start',
    paddingVertical: 12,
  },
  visibilityText: {
    color: '#FF8500',
    fontSize: 12,
    fontWeight: '600',
  },
  requirementsCard: {
    backgroundColor: '#14243A',
    borderRadius: 10,
    padding: 14,
    marginTop: 8,
  },
  requirementsTitle: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  requirementText: {
    color: '#B8C4D6',
    fontSize: 12,
    lineHeight: 21,
  },
  submitButton: {
    backgroundColor: '#FF8500',
    borderRadius: 11,
    alignItems: 'center',
    paddingVertical: 15,
    marginTop: 22,
  },
  submitButtonText: {
    color: '#0F1B2D',
    fontSize: 14,
    fontWeight: 'bold',
  },
  noticeCard: {
    backgroundColor: '#263D59',
    borderLeftWidth: 3,
    borderLeftColor: '#FF8500',
    borderRadius: 10,
    padding: 16,
    marginTop: 20,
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
});
