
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

export default function EditarPerfilScreen() {
  const router = useRouter();

  // Valores demonstrativos; futuramente serão carregados do perfil do usuário.
  const [nome, setNome] = useState('João da Silva');
  const [email, setEmail] = useState('usuario@exemplo.com');
  const [telefone, setTelefone] = useState('');
  const [empresa, setEmpresa] = useState('');

  // Verifica os campos obrigatórios antes de validar o formulário.
  function validarFormulario(): boolean {
    if (nome.trim().length < 3) {
      Alert.alert(
        'Nome inválido',
        'Informe seu nome completo com pelo menos 3 caracteres.',
      );
      return false;
    }

    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

    if (!emailValido) {
      Alert.alert(
        'E-mail inválido',
        'Informe um endereço de e-mail válido.',
      );
      return false;
    }

    const telefoneLimpo = telefone.replace(/\D/g, '');

    if (telefoneLimpo.length > 0 &&
        telefoneLimpo.length !== 10 &&
        telefoneLimpo.length !== 11) {
      Alert.alert(
        'Telefone inválido',
        'Informe um telefone com DDD e 10 ou 11 dígitos.',
      );
      return false;
    }

    return true;
  }

  // Valida os dados sem afirmar que foram persistidos no servidor.
  function salvarAlteracoes() {
    if (!validarFormulario()) {
      return;
    }

    Alert.alert(
      'Dados validados',
      'O formulário está correto. A gravação definitiva será habilitada após a integração com a API.',
    );
  }

  // Retorna à tela anterior sem manter as alterações locais.
  function cancelarEdicao() {
    router.back();
  }

  // Renderiza os campos com um padrão visual consistente.
  function renderizarCampo(
    rotulo: string,
    valor: string,
    aoAlterar: (texto: string) => void,
    placeholder: string,
    tipo: 'default' | 'email-address' | 'phone-pad' = 'default',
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
          keyboardType={tipo}
          autoCapitalize={tipo === 'email-address' ? 'none' : 'words'}
          autoCorrect={tipo !== 'email-address'}
          maxLength={rotulo === 'Nome completo' ? 100 : 150}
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
        {/* Ação de retorno à tela anterior. */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={cancelarEdicao}
          activeOpacity={0.8}
          accessibilityRole="button"
        >
          <Text style={styles.backButtonText}>‹ Voltar</Text>
        </TouchableOpacity>

        {/* Apresentação do formulário. */}
        <View style={styles.header}>
          <Text style={styles.eyebrow}>MEU TÉCNICO</Text>
          <Text style={styles.title}>Editar perfil</Text>
          <Text style={styles.subtitle}>
            Atualize seus dados pessoais e profissionais.
          </Text>
        </View>

        {/* Formulário de edição dos dados. */}
        <View style={styles.formCard}>
          {renderizarCampo(
            'Nome completo',
            nome,
            setNome,
            'Digite seu nome completo',
          )}

          {renderizarCampo(
            'E-mail',
            email,
            setEmail,
            'Digite seu e-mail',
            'email-address',
          )}

          {renderizarCampo(
            'Telefone',
            telefone,
            setTelefone,
            'Digite seu telefone com DDD',
            'phone-pad',
          )}

          {renderizarCampo(
            'Empresa',
            empresa,
            setEmpresa,
            'Digite o nome da empresa',
          )}

          {/* Ações principais do formulário. */}
          <TouchableOpacity
            style={styles.saveButton}
            onPress={salvarAlteracoes}
            activeOpacity={0.85}
            accessibilityRole="button"
          >
            <Text style={styles.saveButtonText}>
              Validar alterações
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={cancelarEdicao}
            activeOpacity={0.8}
            accessibilityRole="button"
          >
            <Text style={styles.cancelButtonText}>
              Cancelar
            </Text>
          </TouchableOpacity>
        </View>

        {/* Informa a limitação da versão atual. */}
        <View style={styles.noticeCard}>
          <Text style={styles.noticeTitle}>
            Atenção
          </Text>
          <Text style={styles.noticeDescription}>
            Os dados desta tela são demonstrativos. Para atualizar
            permanentemente seu perfil, será necessário conectar o
            formulário à API do aplicativo.
          </Text>
        </View>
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
  fieldContainer: {
    marginBottom: 20,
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
  saveButton: {
    backgroundColor: '#FF8500',
    borderRadius: 11,
    alignItems: 'center',
    paddingVertical: 15,
    marginTop: 6,
  },
  saveButtonText: {
    color: '#0F1B2D',
    fontSize: 14,
    fontWeight: 'bold',
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: '#52647A',
    borderRadius: 11,
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: 10,
  },
  cancelButtonText: {
    color: '#B8C4D6',
    fontSize: 13,
    fontWeight: '600',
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
