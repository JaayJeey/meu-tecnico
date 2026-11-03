import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TextInput,
  View,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

type RespostaLogin = {
  sucesso: boolean;
  id?: number | string;
  nome?: string;
  tipo?: string;
  mensagem?: string;
};

const API_LOGIN = 'http://localhost/Meu-Tecnico/api/login.php';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function handleLogin() {
    const emailLimpo = email.trim();

    if (!emailLimpo || !senha) {
      Alert.alert(
        'Campos obrigatórios',
        'Digite seu e-mail e sua senha para continuar.',
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpo)) {
      Alert.alert(
        'E-mail inválido',
        'Confira o endereço de e-mail digitado.',
      );
      return;
    }

    try {
      setCarregando(true);

      const dados = new URLSearchParams();
      dados.append('email', emailLimpo);
      dados.append('senha', senha);

      const resposta = await fetch(API_LOGIN, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: dados.toString(),
      });

      if (!resposta.ok) {
        throw new Error(`Erro HTTP ${resposta.status}`);
      }

      const resultado: RespostaLogin = await resposta.json();

      // Diagnóstico temporário para identificar o tipo retornado pela API.
      console.log('Dados retornados no login:', {
        sucesso: resultado.sucesso,
        nome: resultado.nome,
        tipo: resultado.tipo,
      });

      if (!resultado.sucesso) {
        Alert.alert(
          'Não foi possível entrar',
          resultado.mensagem ?? 'E-mail ou senha incorretos.',
        );
        return;
      }

      if (resultado.id == null || !resultado.nome) {
        Alert.alert(
          'Erro de autenticação',
          'A API não retornou os dados esperados do usuário.',
        );
        return;
      }

      // Normaliza o tipo, aceitando "Técnico", "tecnico" e variações de maiúsculas.
      const tipoUsuario = resultado.tipo
        ?.normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim()
        .toLowerCase();

      const parametros = {
        nome: resultado.nome,
        email: emailLimpo,
        usuarioId: String(resultado.id),
        tipo: tipoUsuario ?? '',
      };

      if (tipoUsuario === 'cliente') {
        router.replace({
          pathname: '/home',
          params: parametros,
        });
      } else if (tipoUsuario === 'tecnico') {
        router.replace({
          pathname: '/tecnico',
          params: parametros,
        });
      } else {
        Alert.alert(
          'Tipo de usuário inválido',
          `Tipo recebido: ${resultado.tipo ?? 'não informado'}.`,
        );
      }
    } catch (erro) {
      console.error('Erro no login:', erro);

      Alert.alert(
        'Erro no login',
        'Não foi possível acessar a API. Confira o Apache e o endereço do servidor.',
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            activeOpacity={0.8}
          >
            <Text style={styles.backText}>← Voltar</Text>
          </TouchableOpacity>

          <View style={styles.header}>
            <Text style={styles.logo}>
              Meu <Text style={styles.logoHighlight}>Técnico</Text>
            </Text>

            <Text style={styles.subtitle}>Acesse sua conta</Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.title}>Bem-vindo de volta!</Text>

            <Text style={styles.description}>
              Entre com seus dados para continuar.
            </Text>

            <Text style={styles.label}>E-mail</Text>

            <TextInput
              style={styles.input}
              placeholder="Digite seu e-mail"
              placeholderTextColor="#8795A8"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
              editable={!carregando}
            />

            <Text style={styles.label}>Senha</Text>

            <TextInput
              style={styles.input}
              placeholder="Digite sua senha"
              placeholderTextColor="#8795A8"
              value={senha}
              onChangeText={setSenha}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={handleLogin}
              editable={!carregando}
            />

            <TouchableOpacity
              style={styles.forgotButton}
              onPress={() => router.push('/auth/recuperar-senha')}
              activeOpacity={0.8}
              disabled={carregando}
            >
              <Text style={styles.forgotText}>
                Esqueci minha senha
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleLogin}
              activeOpacity={0.8}
              disabled={carregando}
            >
              {carregando ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryButtonText}>Entrar</Text>
              )}
            </TouchableOpacity>

            <View style={styles.registerRow}>
              <Text style={styles.registerText}>
                Ainda não tem uma conta?
              </Text>

              <TouchableOpacity
                onPress={() => router.push('/auth/cadastro')}
                activeOpacity={0.8}
                disabled={carregando}
              >
                <Text style={styles.registerLink}> Cadastre-se</Text>
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.footer}>MEU TÉCNICO © 2026</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: '#0F1B2D',
    paddingHorizontal: 24,
  },
  scrollContent: {
    flexGrow: 1,
  },
  backButton: {
    alignSelf: 'flex-start',
    marginTop: 12,
    paddingVertical: 10,
  },
  backText: {
    color: '#B8C4D6',
    fontSize: 15,
  },
  header: {
    marginTop: 24,
    marginBottom: 36,
  },
  logo: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
  },
  logoHighlight: {
    color: '#FF8500',
  },
  subtitle: {
    color: '#B8C4D6',
    fontSize: 14,
    marginTop: 8,
  },
  form: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
  },
  description: {
    color: '#B8C4D6',
    fontSize: 15,
    marginTop: 10,
    marginBottom: 30,
  },
  label: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#1D3049',
    borderWidth: 1,
    borderColor: '#344761',
    borderRadius: 10,
    color: '#FFFFFF',
    fontSize: 15,
    paddingHorizontal: 14,
    paddingVertical: 15,
    marginBottom: 20,
  },
  forgotButton: {
    alignSelf: 'flex-end',
    marginTop: -8,
    marginBottom: 26,
  },
  forgotText: {
    color: '#FF8500',
    fontSize: 14,
  },
  primaryButton: {
    backgroundColor: '#FF8500',
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  registerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginTop: 26,
  },
  registerText: {
    color: '#B8C4D6',
    fontSize: 14,
  },
  registerLink: {
    color: '#FF8500',
    fontSize: 14,
    fontWeight: 'bold',
  },
  footer: {
    color: '#718096',
    textAlign: 'center',
    fontSize: 11,
    marginTop: 32,
    marginBottom: 16,
  },
});