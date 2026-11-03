
/*
  TELA DE RECUPERAÇÃO DE SENHA — MEU TÉCNICO

  Aqui o usuário informa o e-mail da conta quando esquece a senha.
  Depois vou conectar essa tela à API PHP para implementar
  o processo real de recuperação.
*/

import { useState } from 'react';

import {
  StyleSheet,
  Text,
  TextInput,
  View,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RecuperarSenhaScreen() {
  // Guardo o e-mail digitado pelo usuário.
  const [email, setEmail] = useState('');

  // Verifico os dados antes de solicitar a recuperação.
  function handleRecuperacao() {
    const emailLimpo = email.trim();

    if (!emailLimpo) {
      Alert.alert(
        'Campo obrigatório',
        'Digite o e-mail associado à sua conta.'
      );
      return;
    }

    // Confiro se o e-mail tem um formato válido.
    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpo);

    if (!emailValido) {
      Alert.alert(
        'E-mail inválido',
        'Confira o endereço de e-mail digitado.'
      );
      return;
    }

    /*
      Ainda não envio o pedido para o servidor.
      Depois vou conectar essa ação à API PHP para iniciar
      o processo de recuperação de forma segura.
    */
    Alert.alert(
      'Solicitação validada',
      'O e-mail foi preenchido corretamente. A recuperação será conectada ao servidor posteriormente.'
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      {/* Ajusto a tela quando o teclado aparece. */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Volto para a tela anterior. */}
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            activeOpacity={0.8}
          >
            <Text style={styles.backText}>← Voltar</Text>
          </TouchableOpacity>

          {/* Mantenho a identidade visual do Meu Técnico. */}
          <View style={styles.header}>
            <Text style={styles.logo}>
              Meu <Text style={styles.logoHighlight}>Técnico</Text>
            </Text>

            <Text style={styles.subtitle}>
              Recuperação de acesso
            </Text>
          </View>

          {/* Conteúdo principal da recuperação. */}
          <View style={styles.content}>
            <View style={styles.iconContainer}>
              <Text style={styles.icon}>?</Text>
            </View>

            <Text style={styles.title}>
              Esqueceu sua senha?
            </Text>

            <Text style={styles.description}>
              Informe o e-mail cadastrado. Depois, você poderá
              receber as instruções para recuperar o acesso.
            </Text>

            {/* Campo para informar o e-mail da conta. */}
            <Text style={styles.label}>E-mail cadastrado</Text>

            <TextInput
              style={styles.input}
              placeholder="Digite seu e-mail"
              placeholderTextColor="#8795A8"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="send"
              onSubmitEditing={handleRecuperacao}
            />

            {/* Valido o campo antes de continuar. */}
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleRecuperacao}
              activeOpacity={0.8}
            >
              <Text style={styles.primaryButtonText}>
                Solicitar recuperação
              </Text>
            </TouchableOpacity>

            {/* Volto diretamente para a tela de login. */}
            <TouchableOpacity
              style={styles.loginButton}
              onPress={() => router.replace('/auth/login')}
              activeOpacity={0.8}
            >
              <Text style={styles.loginText}>
                Voltar para o login
              </Text>
            </TouchableOpacity>
          </View>

          {/* Identificação do aplicativo no rodapé. */}
          <Text style={styles.footer}>
            MEU TÉCNICO © 2026
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// Mantenho o mesmo padrão visual das outras telas.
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
    paddingBottom: 16,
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

  content: {
    flex: 1,
    justifyContent: 'center',
  },

  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: '#1D3049',
    borderWidth: 1,
    borderColor: '#FF8500',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },

  icon: {
    color: '#FF8500',
    fontSize: 36,
    fontWeight: 'bold',
  },

  title: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
  },

  description: {
    color: '#B8C4D6',
    fontSize: 15,
    lineHeight: 23,
    marginTop: 12,
    marginBottom: 28,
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
    marginBottom: 22,
  },

  primaryButton: {
    backgroundColor: '#FF8500',
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: 'center',
  },

  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  loginButton: {
    alignItems: 'center',
    paddingVertical: 16,
    marginTop: 10,
  },

  loginText: {
    color: '#FF8500',
    fontSize: 15,
    fontWeight: '600',
  },

  footer: {
    color: '#718096',
    textAlign: 'center',
    fontSize: 11,
    marginTop: 32,
    marginBottom: 16,
  },
});
