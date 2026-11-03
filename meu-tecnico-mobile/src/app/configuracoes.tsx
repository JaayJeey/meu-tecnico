
import { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

export default function ConfiguracoesScreen() {
  // Guarda as preferências enquanto a tela está em uso.
  const [notificacoesAtivas, setNotificacoesAtivas] = useState(true);
  const [atualizacoesChamados, setAtualizacoesChamados] = useState(true);
  const [avisosSistema, setAvisosSistema] = useState(true);

  // Exibe uma opção que ainda depende de implementação.
  function exibirOpcaoEmDesenvolvimento(nome: string) {
    Alert.alert(
      'Em desenvolvimento',
      'A opção "' +
        nome +
        '" será disponibilizada em uma próxima etapa do projeto.',
    );
  }

  // Alterna uma preferência e informa que ela ainda não é persistida.
  function alternarNotificacoes(valor: boolean) {
    setNotificacoesAtivas(valor);

    if (!valor) {
      setAtualizacoesChamados(false);
      setAvisosSistema(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Cabeçalho da tela. */}
        <View style={styles.header}>
          <Text style={styles.eyebrow}>MEU TÉCNICO</Text>
          <Text style={styles.title}>Configurações</Text>
          <Text style={styles.subtitle}>
            Personalize suas preferências de uso do aplicativo.
          </Text>
        </View>

        {/* Preferências relacionadas às notificações. */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Notificações</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>
                Receber notificações
              </Text>
              <Text style={styles.settingDescription}>
                Ativa ou desativa as preferências de notificações abaixo.
              </Text>
            </View>

            <Switch
              value={notificacoesAtivas}
              onValueChange={alternarNotificacoes}
              trackColor={{
                false: '#40536C',
                true: '#A95A0A',
              }}
              thumbColor={notificacoesAtivas ? '#FF8500' : '#B8C4D6'}
              accessibilityLabel="Receber notificações"
            />
          </View>

          <View style={styles.separator} />

          <View style={styles.settingRow}>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>
                Atualizações de chamados
              </Text>
              <Text style={styles.settingDescription}>
                Avisos sobre mudanças no andamento das solicitações.
              </Text>
            </View>

            <Switch
              value={atualizacoesChamados}
              onValueChange={setAtualizacoesChamados}
              disabled={!notificacoesAtivas}
              trackColor={{
                false: '#40536C',
                true: '#A95A0A',
              }}
              thumbColor={
                atualizacoesChamados ? '#FF8500' : '#B8C4D6'
              }
              accessibilityLabel="Atualizações de chamados"
            />
          </View>

          <View style={styles.separator} />

          <View style={styles.settingRow}>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Avisos do sistema</Text>
              <Text style={styles.settingDescription}>
                Comunicados e informações gerais do aplicativo.
              </Text>
            </View>

            <Switch
              value={avisosSistema}
              onValueChange={setAvisosSistema}
              disabled={!notificacoesAtivas}
              trackColor={{
                false: '#40536C',
                true: '#A95A0A',
              }}
              thumbColor={avisosSistema ? '#FF8500' : '#B8C4D6'}
              accessibilityLabel="Avisos do sistema"
            />
          </View>
        </View>

        {/* Opções gerais do aplicativo. */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Preferências gerais</Text>

          <TouchableOpacity
            style={styles.optionRow}
            onPress={() => exibirOpcaoEmDesenvolvimento('Aparência')}
            activeOpacity={0.8}
            accessibilityRole="button"
          >
            <View style={styles.optionIcon}>
              <Text style={styles.optionIconText}>◐</Text>
            </View>

            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Aparência</Text>
              <Text style={styles.settingDescription}>
                Tema atual: azul-marinho e laranja.
              </Text>
            </View>

            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>

          <View style={styles.separator} />

          <TouchableOpacity
            style={styles.optionRow}
            onPress={() =>
              exibirOpcaoEmDesenvolvimento('Idioma')
            }
            activeOpacity={0.8}
            accessibilityRole="button"
          >
            <View style={styles.optionIcon}>
              <Text style={styles.optionIconText}>文</Text>
            </View>

            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Idioma</Text>
              <Text style={styles.settingDescription}>
                Português (Brasil)
              </Text>
            </View>

            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Informações e suporte do aplicativo. */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Sobre</Text>

          <View style={styles.aboutRow}>
            <Text style={styles.aboutLabel}>Aplicativo</Text>
            <Text style={styles.aboutValue}>Meu Técnico</Text>
          </View>

          <View style={styles.aboutRow}>
            <Text style={styles.aboutLabel}>Versão</Text>
            <Text style={styles.aboutValue}>1.0.0</Text>
          </View>

          <View style={styles.separator} />

          <TouchableOpacity
            style={styles.optionRow}
            onPress={() =>
              exibirOpcaoEmDesenvolvimento('Ajuda e suporte')
            }
            activeOpacity={0.8}
            accessibilityRole="button"
          >
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Ajuda e suporte</Text>
              <Text style={styles.settingDescription}>
                Consulte informações para utilizar o aplicativo.
              </Text>
            </View>

            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Explica o limite atual das preferências. */}
        <Text style={styles.footerNote}>
          As preferências são temporárias e serão persistidas quando
          implementarmos o armazenamento apropriado.
        </Text>

        <Text style={styles.footer}>
          MEU TÉCNICO © 2026
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

// Estilos alinhados à identidade visual do Meu Técnico.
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
  sectionCard: {
    backgroundColor: '#1D3049',
    borderWidth: 1,
    borderColor: '#344761',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 4,
    marginBottom: 18,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 16,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  settingDescription: {
    color: '#B8C4D6',
    fontSize: 11,
    lineHeight: 17,
    marginTop: 5,
  },
  separator: {
    height: 1,
    backgroundColor: '#344761',
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 16,
  },
  optionIcon: {
    width: 40,
    height: 40,
    borderRadius: 11,
    backgroundColor: '#263D59',
    borderWidth: 1,
    borderColor: '#40536C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionIconText: {
    color: '#FF8500',
    fontSize: 20,
    fontWeight: 'bold',
  },
  arrow: {
    color: '#8795A8',
    fontSize: 24,
  },
  aboutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 13,
  },
  aboutLabel: {
    color: '#B8C4D6',
    fontSize: 12,
  },
  aboutValue: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  footerNote: {
    color: '#8795A8',
    fontSize: 11,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 8,
  },
  footer: {
    color: '#718096',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 22,
  },
});
