import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  StatusBar,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';

type StatusChamado = 'Pendente' | 'Em andamento' | 'Concluído';
type PrioridadeChamado = 'Alta' | 'Média' | 'Baixa';
type FiltroChamado = 'Todos' | StatusChamado;

type Chamado = {
  id: string;
  titulo: string;
  cliente: string;
  equipamento: string;
  status: StatusChamado;
  prioridade: PrioridadeChamado;
  data: string;
  dataOrdenacao: number;
};

type ChamadoApi = {
  id: number | string;
  titulo?: string | null;
  descricao?: string | null;
  categoria?: string | null;
  urgencia?: string | null;
  cidade?: string | null;
  status?: string | null;
  data_abertura?: string | null;
  cliente_nome?: string | null;
};

type RespostaApi = {
  sucesso?: boolean;
  mensagem?: string;
  chamados?: ChamadoApi[];
  atendimentos?: ChamadoApi[];
};

type ParametrosTela = {
  status?: string | string[];
  usuarioId?: string | string[];
  tecnicoId?: string | string[];
  tecnico_id?: string | string[];
};

const API_HOST =
  Platform.OS === 'android'
    ? 'http://10.0.2.2'
    : 'http://localhost';

const API_BASE = `${API_HOST}/Meu-Tecnico/api`;

const filtros: FiltroChamado[] = [
  'Todos',
  'Pendente',
  'Em andamento',
  'Concluído',
];

function obterParametro(valor?: string | string[]): string | undefined {
  return Array.isArray(valor) ? valor[0] : valor;
}

function normalizarStatus(status?: string | null): StatusChamado | null {
  const valor = (status ?? '')
    .trim()
    .toLocaleLowerCase('pt-BR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\_-]/g, ' ');

  if (valor === 'aberto' || valor === 'pendente') {
    return 'Pendente';
  }

  if (valor === 'andamento' || valor === 'em andamento') {
    return 'Em andamento';
  }

  if (valor === 'finalizado' || valor === 'concluido') {
    return 'Concluído';
  }

  // Chamados cancelados não entram na lista de concluídos.
  return null;
}

function normalizarPrioridade(
  urgencia?: string | null,
): PrioridadeChamado {
  const valor = (urgencia ?? '')
    .trim()
    .toLocaleLowerCase('pt-BR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (valor === 'alta' || valor === 'urgente' || valor === 'critica') {
    return 'Alta';
  }

  if (valor === 'baixa') {
    return 'Baixa';
  }

  return 'Média';
}

function formatarData(data?: string | null): {
  exibicao: string;
  ordenacao: number;
} {
  if (!data) {
    return { exibicao: 'Data não informada', ordenacao: 0 };
  }

  const correspondencia = data.match(/^(\d{4})-(\d{2})-(\d{2})/);
  const valorData = new Date(data.replace(' ', 'T'));

  const ordenacao = Number.isNaN(valorData.getTime())
    ? 0
    : valorData.getTime();

  if (correspondencia) {
    const [, ano, mes, dia] = correspondencia;

    return {
      exibicao: `${dia}/${mes}/${ano}`,
      ordenacao,
    };
  }

  if (ordenacao > 0) {
    return {
      exibicao: valorData.toLocaleDateString('pt-BR'),
      ordenacao,
    };
  }

  return { exibicao: data, ordenacao: 0 };
}

function mapearChamado(chamado: ChamadoApi): Chamado | null {
  const status = normalizarStatus(chamado.status);

  if (!status) {
    return null;
  }

  const descricao = chamado.descricao ?? '';

  const equipamentoNaDescricao = descricao.match(
    /^\s*Equipamento\s*:\s*(.+)$/im,
  )?.[1]?.trim();

  const equipamento =
    equipamentoNaDescricao ||
    chamado.categoria?.trim() ||
    'Não informado';

  const cliente = chamado.cliente_nome?.trim() || 'Não identificado';
  const data = formatarData(chamado.data_abertura);

  return {
    id: String(chamado.id),
    titulo: chamado.titulo?.trim() || 'Chamado sem título',
    cliente,
    equipamento,
    status,
    prioridade: normalizarPrioridade(chamado.urgencia),
    data: data.exibicao,
    dataOrdenacao: data.ordenacao,
  };
}

async function buscarListaApi(
  endpoint: string,
  corpo?: string,
): Promise<ChamadoApi[]> {
  const respostaHttp = await fetch(`${API_BASE}/${endpoint}`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      ...(corpo !== undefined
        ? { 'Content-Type': 'application/x-www-form-urlencoded' }
        : {}),
    },
    ...(corpo !== undefined ? { body: corpo } : {}),
  });

  const texto = await respostaHttp.text();

  if (!respostaHttp.ok) {
    throw new Error(`A API respondeu com HTTP ${respostaHttp.status}.`);
  }

  let dados: RespostaApi;

  try {
    dados = JSON.parse(texto.replace(/^\uFEFF/, '')) as RespostaApi;
  } catch {
    throw new Error('A API retornou uma resposta que não é um JSON válido.');
  }

  if (!dados.sucesso) {
    throw new Error(dados.mensagem || 'A API não conseguiu listar os chamados.');
  }

  const registros =
    endpoint === 'listar-chamados-disponiveis.php'
      ? dados.chamados
      : dados.atendimentos;

  return Array.isArray(registros) ? registros : [];
}

export default function ChamadosTecnico() {
  const params = useLocalSearchParams<ParametrosTela>();

  const statusRecebido = obterParametro(params.status);

  const tecnicoId =
    obterParametro(params.tecnico_id) ??
    obterParametro(params.tecnicoId) ??
    obterParametro(params.usuarioId);

  const filtroDaRota =
    filtros.find((filtro) => filtro === statusRecebido) ?? 'Todos';

  const [filtroSelecionado, setFiltroSelecionado] =
    useState<FiltroChamado>(filtroDaRota);

  const [pesquisa, setPesquisa] = useState('');
  const [chamados, setChamados] = useState<Chamado[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const carregarChamados = useCallback(async () => {
    setCarregando(true);
    setErro(null);

    try {
      const disponiveisPromise = buscarListaApi(
        'listar-chamados-disponiveis.php',
      );

      const tecnicoIdValido =
        tecnicoId && /^\d+$/.test(tecnicoId) && Number(tecnicoId) > 0;

      const atendimentosPromise = tecnicoIdValido
        ? buscarListaApi(
            'listar-meus-atendimentos.php',
            `tecnico_id=${encodeURIComponent(tecnicoId)}`,
          )
        : Promise.resolve<ChamadoApi[]>([]);

      const [resultadoDisponiveis, resultadoAtendimentos] =
        await Promise.allSettled([
          disponiveisPromise,
          atendimentosPromise,
        ]);

      if (resultadoDisponiveis.status === 'rejected') {
        throw resultadoDisponiveis.reason;
      }

      const listaDisponiveis = resultadoDisponiveis.value;

      let listaAtendimentos: ChamadoApi[] = [];
      let erroParcial: string | null = null;

      if (resultadoAtendimentos.status === 'fulfilled') {
        listaAtendimentos = resultadoAtendimentos.value;
      } else {
        erroParcial =
          'Os chamados disponíveis foram carregados, mas não foi possível consultar os atendimentos atribuídos.';
      }

      const listaMapeada = [...listaDisponiveis, ...listaAtendimentos]
        .map(mapearChamado)
        .filter((chamado): chamado is Chamado => chamado !== null)
        .sort((a, b) => b.dataOrdenacao - a.dataOrdenacao);

      setChamados(listaMapeada);
      setErro(erroParcial);
    } catch (erroConsulta) {
      const mensagem =
        erroConsulta instanceof Error
          ? erroConsulta.message
          : 'Erro desconhecido ao consultar a API.';

      setChamados([]);

      setErro(
        `Não foi possível carregar os chamados disponíveis. ${mensagem} Verifique o Apache/XAMPP e a comunicação do navegador com a API.`,
      );
    } finally {
      setCarregando(false);
    }
  }, [tecnicoId]);

  useEffect(() => {
    void carregarChamados();
  }, [carregarChamados]);

  useEffect(() => {
    setFiltroSelecionado(filtroDaRota);
    setPesquisa('');
  }, [filtroDaRota]);

  const chamadosFiltrados = useMemo(() => {
    const termo = pesquisa.trim().toLowerCase();

    return chamados.filter((chamado) => {
      const correspondeStatus =
        filtroSelecionado === 'Todos' ||
        chamado.status === filtroSelecionado;

      const correspondePesquisa =
        termo.length === 0 ||
        chamado.id.toLowerCase().includes(termo) ||
        chamado.titulo.toLowerCase().includes(termo) ||
        chamado.cliente.toLowerCase().includes(termo) ||
        chamado.equipamento.toLowerCase().includes(termo);

      return correspondeStatus && correspondePesquisa;
    });
  }, [chamados, filtroSelecionado, pesquisa]);

  function abrirDetalhesChamado(id: string) {
    router.push({
      pathname: '/tecnico/chamado/[id]',
      params: {
        id,
        ...(tecnicoId ? { tecnico_id: tecnicoId } : {}),
      },
    });
  }

  function obterEstiloStatus(status: StatusChamado) {
    switch (status) {
      case 'Pendente':
        return styles.statusPendente;
      case 'Em andamento':
        return styles.statusAndamento;
      case 'Concluído':
        return styles.statusConcluido;
    }
  }

  function obterEstiloPrioridade(prioridade: PrioridadeChamado) {
    switch (prioridade) {
      case 'Alta':
        return styles.prioridadeAlta;
      case 'Média':
        return styles.prioridadeMedia;
      case 'Baixa':
        return styles.prioridadeBaixa;
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0F1B2D" />

      <ScrollView
        contentContainerStyle={styles.conteudo}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.cabecalho}>
          <TouchableOpacity
            style={styles.botaoVoltar}
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace('/tecnico');
              }
            }}
            accessibilityRole="button"
            accessibilityLabel="Voltar"
          >
            <Text style={styles.textoVoltar}>‹</Text>
          </TouchableOpacity>

          <View style={styles.cabecalhoTexto}>
            <Text style={styles.tituloPagina}>Meus chamados</Text>
            <Text style={styles.subtituloPagina}>
              Gerencie seus atendimentos
            </Text>
          </View>
        </View>

        <View style={styles.resumo}>
          <Text style={styles.resumoNumero}>
            {chamadosFiltrados.length}
          </Text>
          <Text style={styles.resumoTexto}>
            {chamadosFiltrados.length === 1
              ? 'chamado encontrado'
              : 'chamados encontrados'}
          </Text>
        </View>

        <View style={styles.pesquisaContainer}>
          <Text style={styles.iconePesquisa}>⌕</Text>

          <TextInput
            style={styles.campoPesquisa}
            placeholder="Buscar por número, cliente ou problema"
            placeholderTextColor="#8291A5"
            value={pesquisa}
            onChangeText={setPesquisa}
            autoCapitalize="none"
            returnKeyType="search"
            accessibilityLabel="Buscar chamados"
          />

          {pesquisa.length > 0 && (
            <TouchableOpacity
              onPress={() => setPesquisa('')}
              accessibilityRole="button"
              accessibilityLabel="Limpar pesquisa"
            >
              <Text style={styles.limparPesquisa}>×</Text>
            </TouchableOpacity>
          )}
        </View>

        <Text style={styles.tituloFiltros}>Filtrar por status</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.listaFiltros}
        >
          {filtros.map((filtro) => {
            const selecionado = filtroSelecionado === filtro;

            return (
              <TouchableOpacity
                key={filtro}
                style={[
                  styles.botaoFiltro,
                  selecionado && styles.botaoFiltroSelecionado,
                ]}
                onPress={() => setFiltroSelecionado(filtro)}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityState={{ selected: selecionado }}
              >
                <Text
                  style={[
                    styles.textoFiltro,
                    selecionado && styles.textoFiltroSelecionado,
                  ]}
                >
                  {filtro === 'Todos' ? 'Todos' : filtro}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.cabecalhoLista}>
          <Text style={styles.tituloLista}>Lista de atendimentos</Text>
        </View>

        {erro ? (
          <View style={styles.avisoErro}>
            <Text style={styles.textoAvisoErro}>{erro}</Text>
          </View>
        ) : null}

        {carregando ? (
          <View style={styles.estadoCarregamento}>
            <ActivityIndicator size="small" color="#FF8500" />
            <Text style={styles.textoCarregamento}>
              Carregando chamados...
            </Text>
          </View>
        ) : chamadosFiltrados.length > 0 ? (
          chamadosFiltrados.map((chamado) => (
            <TouchableOpacity
              key={chamado.id}
              style={styles.cardChamado}
              onPress={() => abrirDetalhesChamado(chamado.id)}
              activeOpacity={0.8}
              accessibilityRole="button"
            >
              <View style={styles.linhaSuperior}>
                <Text style={styles.numeroChamado}>#{chamado.id}</Text>

                <View
                  style={[
                    styles.etiquetaStatus,
                    obterEstiloStatus(chamado.status),
                  ]}
                >
                  <Text style={styles.textoStatus}>{chamado.status}</Text>
                </View>
              </View>

              <Text style={styles.tituloChamado}>{chamado.titulo}</Text>

              <View style={styles.informacoes}>
                <Text style={styles.rotulo}>Cliente</Text>
                <Text style={styles.valor}>{chamado.cliente}</Text>
              </View>

              <View style={styles.informacoes}>
                <Text style={styles.rotulo}>Equipamento</Text>
                <Text style={styles.valor}>{chamado.equipamento}</Text>
              </View>

              <View style={styles.linhaInferior}>
                <View
                  style={[
                    styles.etiquetaPrioridade,
                    obterEstiloPrioridade(chamado.prioridade),
                  ]}
                >
                  <Text style={styles.textoPrioridade}>
                    Prioridade {chamado.prioridade}
                  </Text>
                </View>

                <Text style={styles.dataChamado}>{chamado.data}</Text>
              </View>

              <View style={styles.separador} />

              <View style={styles.acaoCard}>
                <Text style={styles.textoAcao}>Consultar detalhes</Text>
                <Text style={styles.setaAcao}>›</Text>
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.estadoVazio}>
            <Text style={styles.iconeVazio}>⌕</Text>

            <Text style={styles.tituloVazio}>
              Nenhum chamado encontrado
            </Text>

            <Text style={styles.descricaoVazio}>
              Tente alterar o filtro ou pesquisar por outro termo.
            </Text>

            <TouchableOpacity
              style={styles.botaoLimpar}
              onPress={() => {
                if (erro) {
                  void carregarChamados();
                  return;
                }

                setPesquisa('');
                setFiltroSelecionado('Todos');
              }}
              activeOpacity={0.8}
              accessibilityRole="button"
            >
              <Text style={styles.textoBotaoLimpar}>
                {erro ? 'Tentar novamente' : 'Limpar filtros'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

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
  conteudo: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
  },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  botaoVoltar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#192A40',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  textoVoltar: {
    color: '#FFFFFF',
    fontSize: 32,
    lineHeight: 36,
  },
  cabecalhoTexto: {
    flex: 1,
  },
  tituloPagina: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '800',
  },
  subtituloPagina: {
    color: '#9BA9BC',
    fontSize: 13,
    marginTop: 4,
  },
  resumo: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 18,
  },
  resumoNumero: {
    color: '#FF8500',
    fontSize: 29,
    fontWeight: '800',
    marginRight: 9,
  },
  resumoTexto: {
    color: '#AAB6C7',
    fontSize: 13,
  },
  pesquisaContainer: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#192A40',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#293B52',
    paddingHorizontal: 14,
    marginBottom: 24,
  },
  iconePesquisa: {
    color: '#FF8500',
    fontSize: 27,
    marginRight: 10,
  },
  campoPesquisa: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 13,
    paddingVertical: 14,
  },
  limparPesquisa: {
    color: '#FFFFFF',
    fontSize: 24,
    paddingLeft: 8,
  },
  tituloFiltros: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 12,
  },
  listaFiltros: {
    gap: 9,
    paddingBottom: 24,
  },
  botaoFiltro: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: '#192A40',
    borderWidth: 1,
    borderColor: '#293B52',
  },
  botaoFiltroSelecionado: {
    backgroundColor: '#FF8500',
    borderColor: '#FF8500',
  },
  textoFiltro: {
    color: '#C3CDDA',
    fontSize: 12,
    fontWeight: '600',
  },
  textoFiltroSelecionado: {
    color: '#0F1B2D',
    fontWeight: '800',
  },
  cabecalhoLista: {
    marginBottom: 14,
  },
  tituloLista: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  cardChamado: {
    backgroundColor: '#192A40',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#293B52',
  },
  linhaSuperior: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  numeroChamado: {
    color: '#FF8500',
    fontSize: 13,
    fontWeight: '800',
  },
  etiquetaStatus: {
    paddingHorizontal: 10,
    paddingVertical: 6,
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
  textoStatus: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  tituloChamado: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
    marginBottom: 16,
  },
  informacoes: {
    marginBottom: 11,
  },
  rotulo: {
    color: '#8291A5',
    fontSize: 11,
    marginBottom: 4,
  },
  valor: {
    color: '#DCE4EE',
    fontSize: 13,
  },
  linhaInferior: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 6,
  },
  etiquetaPrioridade: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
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
  textoPrioridade: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  dataChamado: {
    color: '#9BA9BC',
    fontSize: 11,
  },
  separador: {
    height: 1,
    backgroundColor: '#293B52',
    marginTop: 16,
    marginBottom: 12,
  },
  acaoCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textoAcao: {
    color: '#FF8500',
    fontSize: 12,
    fontWeight: '700',
  },
  setaAcao: {
    color: '#FF8500',
    fontSize: 23,
  },
  estadoVazio: {
    alignItems: 'center',
    backgroundColor: '#192A40',
    borderRadius: 16,
    paddingHorizontal: 24,
    paddingVertical: 32,
    borderWidth: 1,
    borderColor: '#293B52',
  },
  iconeVazio: {
    color: '#FF8500',
    fontSize: 38,
    marginBottom: 12,
  },
  tituloVazio: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  descricaoVazio: {
    color: '#9BA9BC',
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 8,
  },
  botaoLimpar: {
    backgroundColor: '#FF8500',
    borderRadius: 10,
    paddingHorizontal: 18,
    paddingVertical: 11,
    marginTop: 20,
  },
  textoBotaoLimpar: {
    color: '#0F1B2D',
    fontSize: 12,
    fontWeight: '800',
  },
  rodape: {
    color: '#718198',
    textAlign: 'center',
    fontSize: 11,
    marginTop: 12,
  },
  avisoErro: {
    backgroundColor: '#3B2929',
    borderWidth: 1,
    borderColor: '#754343',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
  },
  textoAvisoErro: {
    color: '#F2CACA',
    fontSize: 12,
    lineHeight: 18,
  },
  estadoCarregamento: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 28,
    gap: 10,
  },
  textoCarregamento: {
    color: '#AAB6C7',
    fontSize: 13,
  },
});