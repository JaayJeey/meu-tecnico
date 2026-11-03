
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';

type StatusChamado = 'Pendente' | 'Em andamento' | 'Concluído';

type Chamado = {
  id: string;
  titulo: string;
  cliente: string;
  equipamento: string;
  status: StatusChamado;
  prioridade: 'Alta' | 'Média' | 'Baixa';
};

const todosChamados: Chamado[] = [
  {
    id: '1024',
    titulo: 'Computador não liga',
    cliente: 'Empresa ABC',
    equipamento: 'Computador',
    status: 'Pendente',
    prioridade: 'Alta',
  },
  {
    id: '1023',
    titulo: 'Problema de conexão',
    cliente: 'Empresa XYZ',
    equipamento: 'Rede',
    status: 'Em andamento',
    prioridade: 'Média',
  },
  {
    id: '1022',
    titulo: 'Instalação de impressora',
    cliente: 'Comercial Silva',
    equipamento: 'Impressora',
    status: 'Concluído',
    prioridade: 'Baixa',
  },
  {
    id: '1021',
    titulo: 'Sistema apresentando lentidão',
    cliente: 'Empresa ABC',
    equipamento: 'Computador',
    status: 'Pendente',
    prioridade: 'Alta',
  },
  {
    id: '1020',
    titulo: 'Configuração de e-mail',
    cliente: 'Escritório Central',
    equipamento: 'Software',
    status: 'Em andamento',
    prioridade: 'Baixa',
  },
  {
    id: '1019',
    titulo: 'Substituição de teclado',
    cliente: 'Comercial Silva',
    equipamento: 'Periférico',
    status: 'Concluído',
    prioridade: 'Média',
  },
];

// Mantém três chamados na seção visual de recentes.
const chamadosRecentes = todosChamados.slice(0, 3);

export default function HomeTecnico() {
  const params = useLocalSearchParams<{ nome?: string | string[] }>();

  const nomeRecebido = Array.isArray(params.nome)
    ? params.nome[0]
    : params.nome;

  const nomeTecnico = nomeRecebido?.trim() || 'Técnico';

  // Indicadores calculados sobre os seis chamados demonstrativos.
  const totalPendentes = todosChamados.filter(
    (chamado) => chamado.status === 'Pendente',
  ).length;

  const totalEmAndamento = todosChamados.filter(
    (chamado) => chamado.status === 'Em andamento',
  ).length;

  const totalConcluidos = todosChamados.filter(
    (chamado) => chamado.status === 'Concluído',
  ).length;

  function abrirChamados() {
    router.push('/tecnico/chamados');
  }

  // Abre a listagem já com o filtro escolhido na Home.
  function abrirChamadosPorStatus(status: StatusChamado) {
    router.push({
      pathname: '/tecnico/chamados',
      params: { status },
    });
  }

  function abrirHistorico() {
    router.push('/tecnico/historico');
  }

  function abrirPerfil() {
    router.push('/tecnico/perfil');
  }

  function abrirDetalhesChamado(id: string) {
    router.push({
      pathname: '/tecnico/chamado/[id]',
      params: { id },
    });
  }

  function obterCorStatus(status: StatusChamado) {
    switch (status) {
      case 'Pendente':
        return styles.statusPendente;
      case 'Em andamento':
        return styles.statusAndamento;
      case 'Concluído':
        return styles.statusConcluido;
      default:
        return styles.statusPendente;
    }
  }

  function obterCorPrioridade(prioridade: Chamado['prioridade']) {
    switch (prioridade) {
      case 'Alta':
        return styles.prioridadeAlta;
      case 'Média':
        return styles.prioridadeMedia;
      case 'Baixa':
        return styles.prioridadeBaixa;
      default:
        return styles.prioridadeMedia;
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0F1B2D" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>
              MEU <Text style={styles.logoDestaque}>TÉCNICO</Text>
            </Text>

            <Text style={styles.subtitulo}>Painel profissional</Text>
          </View>

          <TouchableOpacity
            style={styles.avatar}
            onPress={abrirPerfil}
            accessibilityRole="button"
            accessibilityLabel="Abrir meu perfil"
          >
            <Text style={styles.avatarTexto}>
              {nomeTecnico.charAt(0).toUpperCase()}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.boasVindas}>
          <Text style={styles.textoBoasVindas}>
            Olá, {nomeTecnico}!
          </Text>

          <Text style={styles.descricaoBoasVindas}>
            Confira seus atendimentos e acompanhe seus chamados.
          </Text>
        </View>

        <View style={styles.secao}>
          <Text style={styles.tituloSecao}>Resumo dos chamados</Text>

          <View style={styles.gradeIndicadores}>
            <TouchableOpacity
              style={styles.indicador}
              onPress={() => abrirChamadosPorStatus('Pendente')}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={`Ver ${totalPendentes} chamados pendentes`}
            >
              <View
                style={[
                  styles.indicadorIcone,
                  styles.fundoPendente,
                ]}
              >
                <Text style={styles.iconeTexto}>!</Text>
              </View>

              <Text style={styles.indicadorNumero}>
                {totalPendentes}
              </Text>

              <Text style={styles.indicadorLegenda}>
                Pendentes
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.indicador}
              onPress={() => abrirChamadosPorStatus('Em andamento')}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={`Ver ${totalEmAndamento} chamados em andamento`}
            >
              <View
                style={[
                  styles.indicadorIcone,
                  styles.fundoAndamento,
                ]}
              >
                <Text style={styles.iconeTexto}>↻</Text>
              </View>

              <Text style={styles.indicadorNumero}>
                {totalEmAndamento}
              </Text>

              <Text style={styles.indicadorLegenda}>
                Em andamento
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.indicador}
              onPress={() => abrirChamadosPorStatus('Concluído')}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={`Ver ${totalConcluidos} chamados concluídos`}
            >
              <View
                style={[
                  styles.indicadorIcone,
                  styles.fundoConcluido,
                ]}
              >
                <Text style={styles.iconeTexto}>✓</Text>
              </View>

              <Text style={styles.indicadorNumero}>
                {totalConcluidos}
              </Text>

              <Text style={styles.indicadorLegenda}>
                Concluídos
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          style={styles.botaoPrincipal}
          onPress={abrirChamados}
          activeOpacity={0.8}
          accessibilityRole="button"
        >
          <View style={styles.botaoPrincipalTextoContainer}>
            <Text style={styles.botaoPrincipalTitulo}>
              Acessar meus chamados
            </Text>

            <Text style={styles.botaoPrincipalDescricao}>
              Consulte e atualize seus atendimentos
            </Text>
          </View>

          <Text style={styles.botaoSeta}>›</Text>
        </TouchableOpacity>

        <View style={styles.secao}>
          <View style={styles.cabecalhoSecao}>
            <Text style={styles.tituloSecao}>Chamados recentes</Text>

            <TouchableOpacity
              onPress={abrirChamados}
              accessibilityRole="button"
            >
              <Text style={styles.linkAcao}>Ver todos</Text>
            </TouchableOpacity>
          </View>

          {chamadosRecentes.map((chamado) => (
            <TouchableOpacity
              key={chamado.id}
              style={styles.cardChamado}
              onPress={() => abrirDetalhesChamado(chamado.id)}
              activeOpacity={0.8}
              accessibilityRole="button"
            >
              <View style={styles.cardCabecalho}>
                <Text style={styles.numeroChamado}>
                  #{chamado.id}
                </Text>

                <View
                  style={[
                    styles.etiquetaStatus,
                    obterCorStatus(chamado.status),
                  ]}
                >
                  <Text style={styles.etiquetaTexto}>
                    {chamado.status}
                  </Text>
                </View>
              </View>

              <Text style={styles.chamadoTitulo}>
                {chamado.titulo}
              </Text>

              <Text style={styles.chamadoCliente}>
                Cliente: {chamado.cliente}
              </Text>

              <Text style={styles.chamadoEquipamento}>
                Equipamento: {chamado.equipamento}
              </Text>

              <View style={styles.cardRodape}>
                <View
                  style={[
                    styles.etiquetaPrioridade,
                    obterCorPrioridade(chamado.prioridade),
                  ]}
                >
                  <Text style={styles.prioridadeTexto}>
                    Prioridade {chamado.prioridade}
                  </Text>
                </View>

                <Text style={styles.linkDetalhes}>
                  Ver detalhes ›
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.secao}>
          <Text style={styles.tituloSecao}>Acesso rápido</Text>

          <View style={styles.gradeAtalhos}>
            <TouchableOpacity
              style={styles.atalho}
              onPress={abrirChamados}
              activeOpacity={0.8}
              accessibilityRole="button"
            >
              <Text style={styles.atalhoIcone}>▤</Text>

              <Text style={styles.atalhoTitulo}>
                Meus chamados
              </Text>

              <Text style={styles.atalhoDescricao}>
                Consultar atendimentos
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.atalho}
              onPress={abrirHistorico}
              activeOpacity={0.8}
              accessibilityRole="button"
            >
              <Text style={styles.atalhoIcone}>◷</Text>

              <Text style={styles.atalhoTitulo}>Histórico</Text>

              <Text style={styles.atalhoDescricao}>
                Serviços anteriores
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.atalho}
              onPress={abrirPerfil}
              activeOpacity={0.8}
              accessibilityRole="button"
            >
              <Text style={styles.atalhoIcone}>♙</Text>

              <Text style={styles.atalhoTitulo}>Meu perfil</Text>

              <Text style={styles.atalhoDescricao}>
                Meus dados
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.rodape}>
          Meu Técnico · Área do profissional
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
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },
  logo: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  logoDestaque: {
    color: '#FF8500',
  },
  subtitulo: {
    color: '#9BA9BC',
    fontSize: 12,
    marginTop: 4,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#FF8500',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarTexto: {
    color: '#0F1B2D',
    fontSize: 20,
    fontWeight: '800',
  },
  boasVindas: {
    marginBottom: 28,
  },
  textoBoasVindas: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: '800',
    marginBottom: 8,
  },
  descricaoBoasVindas: {
    color: '#AAB6C7',
    fontSize: 14,
    lineHeight: 21,
  },
  secao: {
    marginBottom: 26,
  },
  tituloSecao: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  gradeIndicadores: {
    flexDirection: 'row',
    gap: 10,
  },
  indicador: {
    flex: 1,
    minHeight: 142,
    backgroundColor: '#192A40',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#293B52',
  },
  indicadorIcone: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  fundoPendente: {
    backgroundColor: '#4B3525',
  },
  fundoAndamento: {
    backgroundColor: '#243E59',
  },
  fundoConcluido: {
    backgroundColor: '#204438',
  },
  iconeTexto: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  indicadorNumero: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '800',
  },
  indicadorLegenda: {
    color: '#AAB6C7',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 5,
  },
  botaoPrincipal: {
    backgroundColor: '#FF8500',
    borderRadius: 16,
    padding: 20,
    marginBottom: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  botaoPrincipalTextoContainer: {
    flex: 1,
  },
  botaoPrincipalTitulo: {
    color: '#0F1B2D',
    fontSize: 16,
    fontWeight: '800',
  },
  botaoPrincipalDescricao: {
    color: '#263346',
    fontSize: 12,
    marginTop: 5,
  },
  botaoSeta: {
    color: '#0F1B2D',
    fontSize: 32,
    fontWeight: '600',
    marginLeft: 12,
  },
  cabecalhoSecao: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  linkAcao: {
    color: '#FF8500',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 16,
  },
  cardChamado: {
    backgroundColor: '#192A40',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#293B52',
  },
  cardCabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  numeroChamado: {
    color: '#FF8500',
    fontSize: 13,
    fontWeight: '800',
  },
  etiquetaStatus: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  statusPendente: {
    backgroundColor: '#4B3525',
  },
  statusAndamento: {
    backgroundColor: '#243E59',
  },
  statusConcluido: {
    backgroundColor: '#204438',
  },
  etiquetaTexto: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  chamadoTitulo: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  chamadoCliente: {
    color: '#C3CDDA',
    fontSize: 13,
    marginBottom: 5,
  },
  chamadoEquipamento: {
    color: '#9BA9BC',
    fontSize: 12,
  },
  cardRodape: {
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#293B52',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  etiquetaPrioridade: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 7,
  },
  prioridadeAlta: {
    backgroundColor: '#542D32',
  },
  prioridadeMedia: {
    backgroundColor: '#4B4127',
  },
  prioridadeBaixa: {
    backgroundColor: '#204438',
  },
  prioridadeTexto: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  linkDetalhes: {
    color: '#FF8500',
    fontSize: 12,
    fontWeight: '700',
  },
  gradeAtalhos: {
    gap: 12,
  },
  atalho: {
    backgroundColor: '#192A40',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#293B52',
  },
  atalhoIcone: {
    color: '#FF8500',
    fontSize: 24,
    marginBottom: 10,
  },
  atalhoTitulo: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  atalhoDescricao: {
    color: '#9BA9BC',
    fontSize: 12,
    marginTop: 5,
  },
  rodape: {
    color: '#718198',
    textAlign: 'center',
    fontSize: 11,
    marginTop: 4,
  },
});
