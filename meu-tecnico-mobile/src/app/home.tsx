
import { useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import {
  Alert,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

const API_URL =
  'http://localhost/Meu-Tecnico/api/lista-chamados-cliente.php';

type StatusChamado = 'Aberto' | 'Em andamento' | 'Concluído';

type ChamadoApi = {
  id: number | string;
  titulo: string;
  status: string;
};

type RespostaApi = {
  sucesso?: boolean;
  mensagem?: string;
  chamados?: ChamadoApi[];
  dados?: ChamadoApi[];
};

function normalizarStatus(status: string): StatusChamado {
  const valor = status.trim().toLowerCase();

  if (valor === 'aberto') {
    return 'Aberto';
  }

  if (
    valor === 'em andamento' ||
    valor === 'em_andamento' ||
    valor === 'andamento'
  ) {
    return 'Em andamento';
  }

  if (
    valor === 'concluído' ||
    valor === 'concluido' ||
    valor === 'finalizado'
  ) {
    return 'Concluído';
  }

  return 'Aberto';
}

export default function HomeScreen() {
  // Recebe os dados enviados pela tela de login.
  const { nome, email, usuarioId, tipo } = useLocalSearchParams<{
    nome?: string | string[];
    email?: string | string[];
    usuarioId?: string | string[];
    tipo?: string | string[];
  }>();

  // Normaliza os parâmetros recebidos pela rota.
  const nomeCompleto = Array.isArray(nome)
    ? nome[0]?.trim() ?? ''
    : nome?.trim() ?? '';

  const emailUsuario = Array.isArray(email)
    ? email[0] ?? ''
    : email ?? '';

  const idUsuario = Array.isArray(usuarioId)
    ? usuarioId[0] ?? ''
    : usuarioId ?? '';

  const tipoUsuario = Array.isArray(tipo)
    ? tipo[0] ?? ''
    : tipo ?? '';

  // Os valores começam indefinidos até a API responder.
  const [resumoChamados, setResumoChamados] = useState<{
    emAndamento: number | null;
    concluidos: number | null;
  }>({
    emAndamento: null,
    concluidos: null,
  });

  // Busca os chamados reais do cliente para calcular os indicadores.
  useEffect(() => {
    let ativo = true;

    async function carregarResumoChamados() {
      if (
        !idUsuario ||
        !Number.isInteger(Number(idUsuario)) ||
        Number(idUsuario) <= 0
      ) {
        return;
      }

      try {
        const resposta = await fetch(API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: new URLSearchParams({
            id_cliente: idUsuario,
          }).toString(),
        });

        const resultado: RespostaApi = await resposta.json();

        if (!resposta.ok || resultado.sucesso === false) {
          throw new Error(
            resultado.mensagem ||
              'Não foi possível carregar o resumo dos chamados.',
          );
        }

        const lista = resultado.chamados ?? resultado.dados;

        if (!Array.isArray(lista)) {
          throw new Error('Resposta inválida da API.');
        }

        const emAndamento = lista.filter(
          (chamado) =>
            normalizarStatus(chamado.status) === 'Em andamento',
        ).length;

        const concluidos = lista.filter(
          (chamado) =>
            normalizarStatus(chamado.status) === 'Concluído',
        ).length;

        if (ativo) {
          setResumoChamados({
            emAndamento,
            concluidos,
          });
        }
      } catch (erro: unknown) {
        if (ativo) {
          setResumoChamados({
            emAndamento: null,
            concluidos: null,
          });
        }

        console.error('Erro ao carregar resumo dos chamados:', erro);
      }
    }

    void carregarResumoChamados();

    return () => {
      ativo = false;
    };
  }, [idUsuario]);

  function abrirPerfil() {
    router.push({
      pathname: '/perfil',
      params: {
        nome: nomeCompleto,
        email: emailUsuario,
        usuarioId: idUsuario,
        tipo: tipoUsuario,
      },
    });
  }

  function validarSessao(): boolean {
    if (
      !idUsuario ||
      !Number.isInteger(Number(idUsuario)) ||
      Number(idUsuario) <= 0
    ) {
      Alert.alert(
        'Sessão inválida',
        'Não foi possível identificar o cliente. Entre novamente na sua conta.',
      );

      return false;
    }

    return true;
  }

  function abrirChamados() {
    if (!validarSessao()) {
      return;
    }

    router.push({
      pathname: '/chamados',
      params: {
        nome: nomeCompleto,
        email: emailUsuario,
        usuarioId: idUsuario,
        tipo: tipoUsuario,
      },
    });
  }

  // Abre Meus chamados já filtrado pelo status selecionado na Home.
  function abrirChamadosPorStatus(
    status: 'Em andamento' | 'Concluído',
  ) {
    if (!validarSessao()) {
      return;
    }

    router.push({
      pathname: '/chamados',
      params: {
        nome: nomeCompleto,
        email: emailUsuario,
        usuarioId: idUsuario,
        tipo: tipoUsuario,
        status,
      },
    });
  }

  function abrirNovoChamado() {
    if (!validarSessao()) {
      return;
    }

    // Preserva todos os dados do cliente na abertura do formulário.
    router.push({
      pathname: '/chamados/novo',
      params: {
        nome: nomeCompleto,
        email: emailUsuario,
        usuarioId: idUsuario,
        tipo: tipoUsuario,
      },
    });
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Identidade visual do aplicativo */}
        <View style={styles.brandHeader}>
          <View style={styles.brandContainer}>
            <Text style={styles.brand}>
              MEU <Text style={styles.brandHighlight}>TÉCNICO</Text>
            </Text>

            <Text style={styles.brandSubtitle}>
              Área do cliente
            </Text>
          </View>

          <TouchableOpacity
            style={styles.profileButton}
            onPress={abrirPerfil}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Abrir meu perfil"
          >
            <Text style={styles.profileIcon}>👤</Text>
          </TouchableOpacity>
        </View>

        {/* Saudação personalizada do cliente */}
        <View style={styles.greetingContainer}>
          <Text style={styles.greeting}>
            Olá, {nomeCompleto || 'usuário'}!
          </Text>

          <Text style={styles.headerSubtitle}>
            Como podemos ajudar hoje?
          </Text>
        </View>

        {/* Destaque para abertura de chamados */}
        <View style={styles.heroCard}>
          <Text style={styles.heroEyebrow}>
            SUPORTE TÉCNICO
          </Text>

          <Text style={styles.heroTitle}>
            Precisa de ajuda com algum equipamento?
          </Text>

          <Text style={styles.heroDescription}>
            Abra um chamado e acompanhe o atendimento pelo aplicativo.
          </Text>

          <TouchableOpacity
            style={styles.heroButton}
            onPress={abrirNovoChamado}
            activeOpacity={0.8}
            accessibilityRole="button"
          >
            <Text style={styles.heroButtonText}>
              + Abrir chamado
            </Text>
          </TouchableOpacity>
        </View>

        {/* Resumo calculado a partir dos chamados reais da API */}
        <Text style={styles.sectionTitle}>
          Resumo dos chamados
        </Text>

        <View style={styles.statsRow}>
          <TouchableOpacity
            style={styles.statCard}
            onPress={() => abrirChamadosPorStatus('Em andamento')}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Ver chamados em andamento"
          >
            <Text style={styles.statNumber}>
              {resumoChamados.emAndamento ?? '—'}
            </Text>

            <Text style={styles.statLabel}>
              Em andamento
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.statCard}
            onPress={() => abrirChamadosPorStatus('Concluído')}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Ver chamados concluídos"
          >
            <Text style={styles.statNumber}>
              {resumoChamados.concluidos ?? '—'}
            </Text>

            <Text style={styles.statLabel}>
              Concluídos
            </Text>
          </TouchableOpacity>
        </View>

        {/* Atalhos */}
        <Text style={styles.sectionTitle}>
          Acesso rápido
        </Text>

        <TouchableOpacity
          style={styles.menuCard}
          onPress={abrirChamados}
          activeOpacity={0.8}
          accessibilityRole="button"
        >
          <View style={styles.menuIconContainer}>
            <Text style={styles.menuIcon}>📋</Text>
          </View>

          <View style={styles.menuTextContainer}>
            <Text style={styles.menuTitle}>
              Meus chamados
            </Text>

            <Text style={styles.menuDescription}>
              Consulte o andamento das suas solicitações.
            </Text>
          </View>

          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuCard}
          onPress={abrirPerfil}
          activeOpacity={0.8}
          accessibilityRole="button"
        >
          <View style={styles.menuIconContainer}>
            <Text style={styles.menuIcon}>⚙️</Text>
          </View>

          <View style={styles.menuTextContainer}>
            <Text style={styles.menuTitle}>
              Meu perfil
            </Text>

            <Text style={styles.menuDescription}>
              Consulte seus dados pessoais.
            </Text>
          </View>

          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>

        <Text style={styles.footer}>
          MEU TÉCNICO © 2026
        </Text>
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
    paddingTop: 18,
    paddingBottom: 28,
  },
  brandHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  brandContainer: {
    flex: 1,
  },
  brand: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  brandHighlight: {
    color: '#FF8500',
  },
  brandSubtitle: {
    color: '#B8C4D6',
    fontSize: 13,
    marginTop: 5,
  },
  greetingContainer: {
    marginBottom: 28,
  },
  greeting: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: '#B8C4D6',
    fontSize: 14,
    marginTop: 6,
  },
  profileButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#1D3049',
    borderWidth: 1,
    borderColor: '#344761',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileIcon: {
    fontSize: 23,
  },
  heroCard: {
    backgroundColor: '#1D3049',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#344761',
    padding: 22,
    marginBottom: 30,
  },
  heroEyebrow: {
    color: '#FF8500',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 12,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 23,
    lineHeight: 30,
    fontWeight: 'bold',
  },
  heroDescription: {
    color: '#B8C4D6',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 12,
    marginBottom: 22,
  },
  heroButton: {
    backgroundColor: '#FF8500',
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
  },
  heroButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 14,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 30,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#1D3049',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#344761',
    padding: 18,
  },
  statNumber: {
    color: '#FF8500',
    fontSize: 30,
    fontWeight: 'bold',
  },
  statLabel: {
    color: '#B8C4D6',
    fontSize: 13,
    marginTop: 6,
  },
  menuCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1D3049',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#344761',
    padding: 14,
    marginBottom: 12,
  },
  menuIconContainer: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: '#263D59',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 13,
  },
  menuIcon: {
    fontSize: 22,
  },
  menuTextContainer: {
    flex: 1,
  },
  menuTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  menuDescription: {
    color: '#B8C4D6',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },
  arrow: {
    color: '#FF8500',
    fontSize: 28,
    marginLeft: 8,
  },
  footer: {
    color: '#718096',
    textAlign: 'center',
    fontSize: 11,
    marginTop: 28,
  },
});
