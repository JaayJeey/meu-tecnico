import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import {
  atualizarStatusChamado,
  inscreverMudancasChamados,
  obterStatusChamado,
} from '../chamados-store';

type StatusChamado = 'Pendente' | 'Em andamento' | 'Concluído';
type PrioridadeChamado = 'Alta' | 'Média' | 'Baixa';

type Chamado = {
  id: string;
  titulo: string;
  cliente: string;
  email: string;
  telefone: string;
  equipamento: string;
  categoria: string;
  descricao: string;
  prioridade: PrioridadeChamado;
  status: StatusChamado;
  abertura: string;
  endereco: string;
};

type ChamadoApi = {
  id: number | string;
  titulo?: string | null;
  descricao?: string | null;
  categoria?: string | null;
  urgencia?: string | null;
  status?: string | null;
  data_abertura?: string | null;
  cliente_nome?: string | null;
};

type RespostaApi = {
  sucesso?: boolean;
  mensagem?: string;
  chamado?: ChamadoApi;
};

type ParametrosTela = {
  id?: string | string[];
  tecnico_id?: string | string[];
  tecnicoId?: string | string[];
  usuarioId?: string | string[];
};

const API_HOST =
  Platform.OS === 'android'
    ? 'http://10.0.2.2'
    : 'http://localhost';

const API_URL = `${API_HOST}/Meu-Tecnico/api/buscar-chamado-tecnico.php`;
const TIMEOUT_MS = 15000;

function obterParametro(valor?: string | string[]): string | undefined {
  return Array.isArray(valor) ? valor[0] : valor;
}

function normalizarTexto(valor?: string | null): string {
  return (valor ?? '').trim();
}

function normalizarStatus(status?: string | null): StatusChamado {
  const valor = normalizarTexto(status)
    .toLocaleLowerCase('pt-BR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[_-]/g, ' ');

  if (valor === 'em andamento' || valor === 'andamento') {
    return 'Em andamento';
  }

  if (
    valor === 'concluido' ||
    valor === 'finalizado' ||
    valor === 'fechado'
  ) {
    return 'Concluído';
  }

  return 'Pendente';
}

function normalizarPrioridade(
  urgencia?: string | null,
): PrioridadeChamado {
  const valor = normalizarTexto(urgencia)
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

function formatarData(data?: string | null): string {
  const valor = normalizarTexto(data);

  if (!valor) return 'Data não informada';

  const correspondencia = valor.match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (correspondencia) {
    const [, ano, mes, dia] = correspondencia;
    return `${dia}/${mes}/${ano}`;
  }

  return valor;
}

function mapearChamado(registro: ChamadoApi): Chamado {
  const descricaoOriginal = normalizarTexto(registro.descricao);

  const equipamentoNaDescricao = descricaoOriginal.match(
    /^\s*Equipamento\s*:\s*(.+)$/im,
  )?.[1]?.trim();

  const descricao = equipamentoNaDescricao
    ? descricaoOriginal
        .replace(/^\s*Equipamento\s*:\s*.+(?:\r?\n|$)/im, '')
        .trim()
    : descricaoOriginal;

  return {
    id: String(registro.id),
    titulo: normalizarTexto(registro.titulo) || 'Chamado sem título',
    cliente: normalizarTexto(registro.cliente_nome) || 'Não informado',
    email: 'Não informado',
    telefone: 'Não informado',
    equipamento:
      equipamentoNaDescricao ||
      normalizarTexto(registro.categoria) ||
      'Não informado',
    categoria: normalizarTexto(registro.categoria) || 'Não informada',
    descricao: descricao || 'Descrição não informada.',
    prioridade: normalizarPrioridade(registro.urgencia),
    status: normalizarStatus(registro.status),
    abertura: formatarData(registro.data_abertura),
    endereco: 'Não informado',
  };
}

export default function DetalhesChamadoTecnico() {
  const params = useLocalSearchParams<ParametrosTela>();

  const id = obterParametro(params.id);

  const tecnicoId =
    obterParametro(params.tecnico_id) ??
    obterParametro(params.tecnicoId) ??
    obterParametro(params.usuarioId);

  const [chamado, setChamado] = useState<Chamado | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let tempoEsgotado = false;

    const timeout = setTimeout(() => {
      tempoEsgotado = true;
      controller.abort();
    }, TIMEOUT_MS);

    async function carregarChamado(): Promise<void> {
      setCarregando(true);
      setErro('');
      setChamado(null);

      if (!id || !/^\d+$/.test(id) || Number(id) <= 0) {
        setErro(
          'O identificador do chamado é inválido. Volte à lista e tente novamente.',
        );
        setCarregando(false);
        clearTimeout(timeout);
        return;
      }

      try {
        const dados = new URLSearchParams({
          chamado_id: id,
        });

        if (
          tecnicoId &&
          /^\d+$/.test(tecnicoId) &&
          Number(tecnicoId) > 0
        ) {
          dados.append('tecnico_id', tecnicoId);
        }

        const resposta = await fetch(API_URL, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: dados.toString(),
          signal: controller.signal,
        });

        const textoResposta = (await resposta.text())
          .replace(/^\uFEFF/, '')
          .trim();

        let resultado: RespostaApi;

        try {
          resultado = JSON.parse(textoResposta) as RespostaApi;
        } catch {
          throw new Error(
            resposta.ok
              ? 'A API retornou uma resposta inválida.'
              : `O servidor retornou o erro HTTP ${resposta.status}.`,
          );
        }

        if (
          !resposta.ok ||
          resultado.sucesso !== true ||
          !resultado.chamado
        ) {
          throw new Error(
            resultado.mensagem ||
              'Não foi possível localizar este chamado.',
          );
        }

        const chamadoCarregado = mapearChamado(resultado.chamado);

        setChamado({
          ...chamadoCarregado,
          status: obterStatusChamado(
            chamadoCarregado.id,
            chamadoCarregado.status,
          ),
        });
      } catch (erroConsulta: unknown) {
        if (controller.signal.aborted && !tempoEsgotado) {
          return;
        }

        setErro(
          tempoEsgotado
            ? 'O servidor demorou para responder. Verifique o Apache/XAMPP e tente novamente.'
            : erroConsulta instanceof Error
              ? erroConsulta.message
              : 'Ocorreu um erro ao carregar o chamado.',
        );
      } finally {
        clearTimeout(timeout);

        if (!controller.signal.aborted || tempoEsgotado) {
          setCarregando(false);
        }
      }
    }

    void carregarChamado();

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [id, tecnicoId, tentativa]);

  // Mantém os detalhes atualizados quando o status muda em outra tela.
  useEffect(() => {
    return inscreverMudancasChamados(() => {
      setChamado((chamadoAtual) =>
        chamadoAtual
          ? {
              ...chamadoAtual,
              status: obterStatusChamado(
                chamadoAtual.id,
                chamadoAtual.status,
              ),
            }
          : null,
      );
    });
  }, []);

  function atualizarStatus(novoStatus: StatusChamado) {
    if (!chamado) {
      return;
    }

    if (chamado.status === 'Concluído') {
      Alert.alert(
        'Chamado finalizado',
        'Este chamado já foi concluído.',
      );
      return;
    }

    if (novoStatus === 'Concluído') {
      Alert.alert(
        'Concluir chamado',
        'A conclusão definitiva será implementada na tela de atendimento.',
      );
      return;
    }

    atualizarStatusChamado(chamado.id, novoStatus);

    setChamado({
      ...chamado,
      status: novoStatus,
    });
  }

  function abrirAtendimento() {
    if (!chamado) {
      return;
    }

    router.push({
      pathname: '/tecnico/atendimento/[id]',
      params: { id: chamado.id },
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

  if (carregando) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />

        <View style={styles.estadoVazio}>
          <ActivityIndicator size="large" color="#FF8500" />

          <Text style={styles.estadoVazioTitulo}>
            Carregando chamado
          </Text>

          <Text style={styles.estadoVazioDescricao}>
            Consultando as informações da solicitação.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!chamado) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />

        <View style={styles.estadoVazio}>
          <Text style={styles.estadoVazioTitulo}>
            {erro ? 'Não foi possível carregar' : 'Chamado não encontrado'}
          </Text>

          <Text style={styles.estadoVazioDescricao}>
            {erro || 'Não encontramos esse chamado no banco de dados.'}
          </Text>

          {erro ? (
            <TouchableOpacity
              style={styles.botaoPrincipal}
              onPress={() => setTentativa((valor) => valor + 1)}
              activeOpacity={0.8}
            >
              <Text style={styles.textoBotaoPrincipal}>
                Tentar novamente
              </Text>
            </TouchableOpacity>
          ) : null}

          <TouchableOpacity
            style={styles.botaoPrincipal}
            onPress={() => router.back()}
            activeOpacity={0.8}
          >
            <Text style={styles.textoBotaoPrincipal}>
              Voltar
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#0F1B2D"
      />

      <ScrollView
        contentContainerStyle={styles.conteudo}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.cabecalho}>
          <TouchableOpacity
            style={styles.botaoVoltar}
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Voltar"
          >
            <Text style={styles.textoVoltar}>‹</Text>
          </TouchableOpacity>

          <View style={styles.cabecalhoTexto}>
            <Text style={styles.tituloPagina}>
              Detalhes do chamado
            </Text>

            <Text style={styles.subtituloPagina}>
              Consulte as informações do atendimento
            </Text>
          </View>
        </View>

        <View style={styles.cardPrincipal}>
          <View style={styles.linhaPrincipal}>
            <Text style={styles.numeroChamado}>
              CHAMADO #{chamado.id}
            </Text>

            <View
              style={[
                styles.etiquetaStatus,
                obterEstiloStatus(chamado.status),
              ]}
            >
              <Text style={styles.textoStatus}>
                {chamado.status}
              </Text>
            </View>
          </View>

          <Text style={styles.tituloChamado}>
            {chamado.titulo}
          </Text>

          <Text style={styles.textoAbertura}>
            Aberto em {chamado.abertura}
          </Text>

          <View style={styles.separador} />

          <Text style={styles.rotulo}>Prioridade</Text>

          <View
            style={[
              styles.etiquetaPrioridade,
              obterEstiloPrioridade(chamado.prioridade),
            ]}
          >
            <Text style={styles.textoPrioridade}>
              {chamado.prioridade}
            </Text>
          </View>
        </View>

        <View style={styles.secao}>
          <Text style={styles.tituloSecao}>
            Descrição do problema
          </Text>

          <View style={styles.card}>
            <Text style={styles.descricao}>
              {chamado.descricao}
            </Text>
          </View>
        </View>

        <View style={styles.secao}>
          <Text style={styles.tituloSecao}>
            Informações do cliente
          </Text>

          <View style={styles.card}>
            <Text style={styles.rotulo}>Empresa / Cliente</Text>
            <Text style={styles.valor}>{chamado.cliente}</Text>

            <View style={styles.separador} />

            <Text style={styles.rotulo}>E-mail</Text>
            <Text style={styles.valor}>{chamado.email}</Text>

            <View style={styles.separador} />

            <Text style={styles.rotulo}>Telefone</Text>
            <Text style={styles.valor}>{chamado.telefone}</Text>

            <View style={styles.separador} />

            <Text style={styles.rotulo}>Endereço</Text>
            <Text style={styles.valor}>{chamado.endereco}</Text>
          </View>
        </View>

        <View style={styles.secao}>
          <Text style={styles.tituloSecao}>
            Equipamento e categoria
          </Text>

          <View style={styles.card}>
            <Text style={styles.rotulo}>Equipamento</Text>

            <Text style={styles.valor}>
              {chamado.equipamento}
            </Text>

            <View style={styles.separador} />

            <Text style={styles.rotulo}>Categoria</Text>

            <Text style={styles.valor}>
              {chamado.categoria}
            </Text>
          </View>
        </View>

        <View style={styles.secao}>
          <Text style={styles.tituloSecao}>
            Atualizar status
          </Text>

          <TouchableOpacity
            style={styles.botaoSecundario}
            onPress={() => atualizarStatus('Em andamento')}
            disabled={
              chamado.status === 'Em andamento' ||
              chamado.status === 'Concluído'
            }
            activeOpacity={0.8}
          >
            <Text style={styles.textoBotaoSecundario}>
              {chamado.status === 'Em andamento'
                ? 'Atendimento em andamento'
                : 'Iniciar atendimento'}
            </Text>
          </TouchableOpacity>
        </View>

        {chamado.status !== 'Concluído' && (
          <TouchableOpacity
            style={styles.botaoPrincipal}
            onPress={abrirAtendimento}
            activeOpacity={0.8}
          >
            <Text style={styles.textoBotaoPrincipal}>
              Abrir área de atendimento
            </Text>

            <Text style={styles.setaBotao}>›</Text>
          </TouchableOpacity>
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
    fontSize: 21,
    fontWeight: '800',
  },
  subtituloPagina: {
    color: '#9BA9BC',
    fontSize: 12,
    marginTop: 4,
  },
  cardPrincipal: {
    backgroundColor: '#192A40',
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: '#293B52',
    marginBottom: 28,
  },
  linhaPrincipal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 18,
  },
  numeroChamado: {
    color: '#FF8500',
    fontSize: 12,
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
    fontSize: 11,
    fontWeight: '700',
  },
  tituloChamado: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '800',
    lineHeight: 30,
  },
  textoAbertura: {
    color: '#9BA9BC',
    fontSize: 12,
    marginTop: 10,
  },
  rotulo: {
    color: '#8291A5',
    fontSize: 12,
    marginBottom: 7,
  },
  etiquetaPrioridade: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 7,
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
    fontSize: 12,
    fontWeight: '700',
  },
  secao: {
    marginBottom: 26,
  },
  tituloSecao: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 14,
  },
  card: {
    backgroundColor: '#192A40',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#293B52',
  },
  descricao: {
    color: '#DCE4EE',
    fontSize: 14,
    lineHeight: 23,
  },
  valor: {
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 21,
  },
  separador: {
    height: 1,
    backgroundColor: '#293B52',
    marginVertical: 15,
  },
  botaoPrincipal: {
    minHeight: 54,
    backgroundColor: '#FF8500',
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  textoBotaoPrincipal: {
    color: '#0F1B2D',
    fontSize: 14,
    fontWeight: '800',
  },
  setaBotao: {
    color: '#0F1B2D',
    fontSize: 25,
    fontWeight: '700',
  },
  botaoSecundario: {
    minHeight: 52,
    backgroundColor: '#192A40',
    borderWidth: 1,
    borderColor: '#FF8500',
    borderRadius: 14,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textoBotaoSecundario: {
    color: '#FF8500',
    fontSize: 13,
    fontWeight: '700',
  },
  estadoVazio: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  estadoVazioTitulo: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '800',
    textAlign: 'center',
  },
  estadoVazioDescricao: {
    color: '#9BA9BC',
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 24,
  },
  rodape: {
    color: '#718198',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 20,
  },
});