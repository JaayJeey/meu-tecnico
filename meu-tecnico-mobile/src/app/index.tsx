/**
 * TELA INICIAL — MEU TÉCNICO
 *
 * Primeira tela do aplicativo, com opções para entrar
 * em uma conta existente ou criar uma nova.
 */

// Barra de status do celular.
import { StatusBar } from 'expo-status-bar';

// Componentes usados na tela.
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
} from 'react-native';

// Área segura do dispositivo.
import { SafeAreaView } from 'react-native-safe-area-context';

// Navegação entre as telas.
import { router } from 'expo-router';

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      {/* Cabeçalho */}
      <View style={styles.header}>
        <Text style={styles.logo}>
          Meu <Text style={styles.logoHighlight}>Técnico</Text>
        </Text>

        <Text style={styles.subtitle}>
          Suporte técnico na palma da sua mão
        </Text>
      </View>

      {/* Conteúdo principal */}
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>⚙</Text>
        </View>

        <Text style={styles.title}>
          Como podemos ajudar?
        </Text>

        <Text style={styles.description}>
          Encontre suporte técnico, abra chamados e acompanhe seus
          atendimentos em um só lugar.
        </Text>

        {/* Botão para entrar */}
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => router.push('/auth/login')}
          activeOpacity={0.8}
        >
          <Text style={styles.primaryButtonText}>
            Entrar na plataforma
          </Text>
        </TouchableOpacity>

        {/* Botão para cadastro */}
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => router.push('/auth/cadastro')}
          activeOpacity={0.8}
        >
          <Text style={styles.secondaryButtonText}>
            Criar minha conta
          </Text>
        </TouchableOpacity>
      </View>

      {/* Rodapé */}
      <Text style={styles.footer}>
        MEU TÉCNICO © 2026
      </Text>
    </SafeAreaView>
  );
}

// Estilos da tela inicial.
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F1B2D',
    paddingHorizontal: 24,
  },

  header: {
    marginTop: 32,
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
    alignItems: 'center',
  },

  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 24,
    backgroundColor: '#1D3049',
    borderWidth: 1,
    borderColor: '#FF8500',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 28,
  },

  icon: {
    color: '#FF8500',
    fontSize: 52,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  description: {
    color: '#B8C4D6',
    fontSize: 15,
    lineHeight: 23,
    textAlign: 'center',
    marginTop: 14,
    marginBottom: 32,
  },

  primaryButton: {
    backgroundColor: '#FF8500',
    width: '100%',
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: 'center',
  },

  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  secondaryButton: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FF8500',
    alignItems: 'center',
    marginTop: 14,
  },

  secondaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },

  footer: {
    color: '#718096',
    textAlign: 'center',
    fontSize: 11,
    marginBottom: 20,
  },
});