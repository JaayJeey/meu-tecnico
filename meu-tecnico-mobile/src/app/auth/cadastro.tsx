import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { router } from 'expo-router';

// Se estiver testando em CELULAR FÍSICO, coloque aqui o IP do seu PC na rede Wi-Fi
// (ex.: '192.168.0.15'). Deixe null para emulador/simulador/navegador.
const IP_DO_PC: string | null = null;

const HOST =
  IP_DO_PC ?? (Platform.OS === 'android' ? '10.0.2.2' : 'localhost');

const API_URL = `http://${HOST}/Meu-Tecnico/api/cadastro.php`;

const TIMEOUT_MS = 15000;

type TipoConta = 'cliente' | 'tecnico';

type CampoProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  maxLength?: number;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  autoComplete?: 'off' | 'email' | 'name' | 'tel' | 'new-password';
};

function formatarTelefone(valor: string) {
  const numeros = valor.replace(/\D/g, '').slice(0, 11);

  if (numeros.length <= 2) {
    return numeros.length ? `(${numeros}` : '';
  }

  const ddd = numeros.slice(0, 2);
  const numero = numeros.slice(2);

  if (numero.length <= 4) {
    return `(${ddd}) ${numero}`;
  }

  if (numero.length <= 8) {
    return `(${ddd}) ${numero.slice(0, 4)}-${numero.slice(4)}`;
  }

  return `(${ddd}) ${numero.slice(0, 5)}-${numero.slice(5)}`;
}

function formatarCPF(valor: string) {
  const numeros = valor.replace(/\D/g, '').slice(0, 11);

  return numeros
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

function formatarNascimento(valor: string) {
  const numeros = valor.replace(/\D/g, '').slice(0, 8);

  if (numeros.length <= 2) {
    return numeros;
  }

  if (numeros.length <= 4) {
    return `${numeros.slice(0, 2)}/${numeros.slice(2)}`;
  }

  return `${numeros.slice(0, 2)}/${numeros.slice(2, 4)}/${numeros.slice(4)}`;
}

function cpfValido(cpf: string) {
  if (cpf.length !== 11) return false;

  // Rejeita sequências repetidas (111.111.111-11 etc.)
  if (/^(\d)\1{10}$/.test(cpf)) return false;

  const calcularDigito = (base: string, pesoInicial: number) => {
    let soma = 0;

    for (let i = 0; i < base.length; i++) {
      soma += Number(base[i]) * (pesoInicial - i);
    }

    const resto = (soma * 10) % 11;

    return resto === 10 ? 0 : resto;
  };

  const d1 = calcularDigito(cpf.slice(0, 9), 10);
  const d2 = calcularDigito(cpf.slice(0, 10), 11);

  return d1 === Number(cpf[9]) && d2 === Number(cpf[10]);
}

function Campo({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  keyboardType = 'default',
  maxLength,
  autoCapitalize = 'none',
  autoComplete = 'off',
}: CampoProps) {
  return (
    <View style={styles.campoContainer}>
      <Text style={styles.label}>{label}</Text>

      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#8795A8"
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        maxLength={maxLength}
        autoCapitalize={autoCapitalize}
        autoComplete={autoComplete}
        autoCorrect={false}
        selectionColor="#FF8500"
      />
    </View>
  );
}

export default function Cadastro() {
  const [nome, setNome] = useState('');
  const [cpf, setCpf] = useState('');
  const [nascimento, setNascimento] = useState('');
  const [tipo, setTipo] = useState<TipoConta | null>(null);
  const [telefone, setTelefone] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');

  const [carregando, setCarregando] = useState(false);
  const [modalVisivel, setModalVisivel] = useState(false);
  const [tituloModal, setTituloModal] = useState('');
  const [mensagemModal, setMensagemModal] = useState('');
  const [cadastroConcluido, setCadastroConcluido] = useState(false);

  function mostrarMensagem(titulo: string, mensagem: string) {
    setTituloModal(titulo);
    setMensagemModal(mensagem);
    setModalVisivel(true);
  }

  async function handleCadastro() {
    if (carregando) return;

    const nomeLimpo = nome.trim();
    const cpfLimpo = cpf.replace(/\D/g, '');
    const telefoneLimpo = telefone.replace(/\D/g, '');
    const emailLimpo = email.trim().toLowerCase();
    const nascimentoLimpo = nascimento.trim();

    if (!tipo) {
      mostrarMensagem(
        'Tipo de conta obrigatório',
        'Selecione se sua conta será de Cliente ou Técnico.',
      );
      return;
    }

    if (
      !nomeLimpo ||
      !cpfLimpo ||
      !nascimentoLimpo ||
      !telefoneLimpo ||
      !emailLimpo ||
      !senha ||
      !confirmarSenha
    ) {
      mostrarMensagem(
        'Campos obrigatórios',
        'Preencha todos os campos para continuar.',
      );
      return;
    }

    if (!cpfValido(cpfLimpo)) {
      mostrarMensagem('CPF inválido', 'Confira o CPF digitado.');
      return;
    }

    if (telefoneLimpo.length !== 11) {
      mostrarMensagem(
        'Telefone inválido',
        'Digite um celular com DDD e 9 dígitos.',
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpo)) {
      mostrarMensagem(
        'E-mail inválido',
        'Digite um endereço de e-mail válido.',
      );
      return;
    }

    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(nascimentoLimpo)) {
      mostrarMensagem(
        'Data inválida',
        'Digite a data de nascimento no formato DD/MM/AAAA.',
      );
      return;
    }

    const [dia, mes, ano] = nascimentoLimpo.split('/').map(Number);
    const dataNascimento = new Date(ano, mes - 1, dia);
    const hoje = new Date();

    if (
      dataNascimento.getFullYear() !== ano ||
      dataNascimento.getMonth() !== mes - 1 ||
      dataNascimento.getDate() !== dia ||
      dataNascimento > hoje ||
      ano < 1900
    ) {
      mostrarMensagem(
        'Data inválida',
        'Confira a data de nascimento informada.',
      );
      return;
    }

    if (senha.length < 6) {
      mostrarMensagem(
        'Senha muito curta',
        'Sua senha deve ter pelo menos 6 caracteres.',
      );
      return;
    }

    if (senha !== confirmarSenha) {
      mostrarMensagem(
        'Senhas diferentes',
        'As senhas informadas não coincidem.',
      );
      return;
    }

    setCarregando(true);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      const dados = new URLSearchParams();

      dados.append('nome', nomeLimpo);
      dados.append('cpf', cpfLimpo);
      dados.append(
        'nascimento',
        `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`,
      );
      dados.append('telefone', telefoneLimpo);
      dados.append('email', emailLimpo);
      dados.append('senha', senha);

      // Envia o tipo de conta selecionado pelo usuário.
      dados.append('tipo', tipo);

      if (__DEV__) {
        console.log('URL da API:', API_URL);
      }

      const resposta = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: dados.toString(),
        signal: controller.signal,
      });

      // Remove BOM e espaços; aceita texto puro ou JSON {"status": "..."}
      const bruto = (await resposta.text()).replace(/^\uFEFF/, '').trim();

      let resultado = bruto;

      try {
        const json = JSON.parse(bruto);

        if (json && typeof json.status === 'string') {
          resultado = json.status;
        }
      } catch {
        // Não é JSON, segue com o texto puro.
      }

      if (__DEV__) {
        console.log('Status HTTP:', resposta.status);
        console.log('Resposta da API:', bruto);
      }

      if (!resposta.ok) {
        throw new Error(
          `Erro HTTP ${resposta.status}: ${
            bruto || 'Resposta vazia do servidor.'
          }`,
        );
      }

      if (resultado === 'sucesso') {
        setCadastroConcluido(true);

        mostrarMensagem(
          'Cadastro realizado!',
          'Sua conta foi criada com sucesso. Agora você pode entrar.',
        );
      } else if (resultado === 'email_duplicado') {
        mostrarMensagem(
          'E-mail já cadastrado',
          'Este e-mail já está sendo utilizado. Tente entrar ou use outro endereço.',
        );
      } else {
        console.error('Resposta inesperada da API:', bruto);

        mostrarMensagem(
          'Não foi possível cadastrar',
          `O servidor respondeu: ${bruto || '(resposta vazia)'}`,
        );
      }
    } catch (erro) {
      console.error('Erro no cadastro:', erro);

      const expirou = erro instanceof Error && erro.name === 'AbortError';

      const mensagemErro =
        erro instanceof Error ? erro.message : String(erro);

      mostrarMensagem(
        'Erro de conexão',
        expirou
          ? 'O servidor demorou demais para responder. Verifique se o Apache está ligado e se o endereço da API está correto.'
          : `Não foi possível concluir a requisição.\n\nURL: ${API_URL}\nDetalhes: ${mensagemErro}`,
      );
    } finally {
      clearTimeout(timeout);
      setCarregando(false);
    }
  }

  function fecharModal() {
    setModalVisivel(false);

    if (cadastroConcluido) {
      router.replace('/auth/login');
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" backgroundColor="#0F1B2D" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          style={styles.voltar}
          onPress={() => router.back()}
          disabled={carregando}
        >
          <Text style={styles.voltarTexto}>← Voltar</Text>
        </TouchableOpacity>

        <View style={styles.cabecalho}>
          <Text style={styles.logo}>
            Meu <Text style={styles.logoDestaque}>Técnico</Text>
          </Text>

          <Text style={styles.subtitulo}>
            Crie sua conta gratuitamente
          </Text>
        </View>

        <View style={styles.formulario}>
          <Text style={styles.titulo}>Criar minha conta</Text>

          <Text style={styles.descricao}>
            Preencha seus dados para começar.
          </Text>

          <Campo
            label="Nome completo"
            value={nome}
            onChangeText={setNome}
            placeholder="Seu nome completo"
            autoCapitalize="words"
            autoComplete="name"
          />

          <Campo
            label="CPF"
            value={cpf}
            onChangeText={(valor) => setCpf(formatarCPF(valor))}
            placeholder="000.000.000-00"
            keyboardType="numeric"
            maxLength={14}
          />

          <Campo
            label="Data de nascimento"
            value={nascimento}
            onChangeText={(valor) =>
              setNascimento(formatarNascimento(valor))
            }
            placeholder="DD/MM/AAAA"
            keyboardType="numeric"
            maxLength={10}
          />

          {/* Seleção do tipo de conta */}
          <View style={styles.tipoContainer}>
            <Text style={styles.label}>Tipo de conta</Text>

            <View style={styles.tipoOpcoes}>
              <TouchableOpacity
                style={[
                  styles.tipoOpcao,
                  tipo === 'cliente' && styles.tipoOpcaoSelecionada,
                ]}
                onPress={() => setTipo('cliente')}
                disabled={carregando}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityState={{ selected: tipo === 'cliente' }}
              >
                <Text
                  style={[
                    styles.tipoTexto,
                    tipo === 'cliente' && styles.tipoTextoSelecionado,
                  ]}
                >
                  Cliente
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.tipoOpcao,
                  tipo === 'tecnico' && styles.tipoOpcaoSelecionada,
                ]}
                onPress={() => setTipo('tecnico')}
                disabled={carregando}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityState={{ selected: tipo === 'tecnico' }}
              >
                <Text
                  style={[
                    styles.tipoTexto,
                    tipo === 'tecnico' && styles.tipoTextoSelecionado,
                  ]}
                >
                  Técnico
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <Campo
            label="E-mail"
            value={email}
            onChangeText={setEmail}
            placeholder="seuemail@exemplo.com"
            keyboardType="email-address"
            autoComplete="email"
          />

          <Campo
            label="Telefone"
            value={telefone}
            onChangeText={(valor) =>
              setTelefone(formatarTelefone(valor))
            }
            placeholder="(11) 99999-9999"
            keyboardType="phone-pad"
            maxLength={15}
            autoComplete="tel"
          />

          <Campo
            label="Senha"
            value={senha}
            onChangeText={setSenha}
            placeholder="Crie uma senha"
            secureTextEntry
            autoComplete="new-password"
          />

          <Campo
            label="Confirmar senha"
            value={confirmarSenha}
            onChangeText={setConfirmarSenha}
            placeholder="Digite a senha novamente"
            secureTextEntry
            autoComplete="new-password"
          />

          <TouchableOpacity
            style={[
              styles.botao,
              carregando && styles.botaoDesabilitado,
            ]}
            onPress={handleCadastro}
            disabled={carregando}
            activeOpacity={0.8}
          >
            {carregando ? (
              <ActivityIndicator color="#0F1B2D" />
            ) : (
              <Text style={styles.botaoTexto}>Criar conta</Text>
            )}
          </TouchableOpacity>

          <View style={styles.loginContainer}>
            <Text style={styles.loginTexto}>
              Já tem uma conta?{' '}
            </Text>

            <TouchableOpacity
              onPress={() => router.replace('/auth/login')}
              disabled={carregando}
            >
              <Text style={styles.loginLink}>Entrar</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.rodape}>MEU TÉCNICO © 2026</Text>
      </ScrollView>

      <Modal
        visible={modalVisivel}
        transparent
        animationType="fade"
        onRequestClose={fecharModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitulo}>{tituloModal}</Text>

            <Text style={styles.modalMensagem}>
              {mensagemModal}
            </Text>

            <TouchableOpacity
              style={styles.modalBotao}
              onPress={fecharModal}
              activeOpacity={0.8}
            >
              <Text style={styles.modalBotaoTexto}>Entendi</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F1B2D',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 23,
    paddingTop: 25,
    paddingBottom: 25,
  },
  voltar: {
    alignSelf: 'flex-start',
    marginBottom: 35,
  },
  voltarTexto: {
    color: '#B8C4D6',
    fontSize: 14,
  },
  cabecalho: {
    marginBottom: 32,
  },
  logo: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
  },
  logoDestaque: {
    color: '#FF8500',
  },
  subtitulo: {
    color: '#B8C4D6',
    fontSize: 14,
    marginTop: 8,
  },
  formulario: {
    width: '100%',
  },
  titulo: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '800',
  },
  descricao: {
    color: '#B8C4D6',
    fontSize: 14,
    marginTop: 9,
    marginBottom: 27,
  },
  campoContainer: {
    marginBottom: 20,
  },
  label: {
    color: '#E0E6EF',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 9,
  },
  tipoContainer: {
    marginBottom: 20,
  },
  tipoOpcoes: {
    flexDirection: 'row',
    gap: 12,
  },
  tipoOpcao: {
    flex: 1,
    minHeight: 50,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#344761',
    borderRadius: 12,
    backgroundColor: '#1D3049',
  },
  tipoOpcaoSelecionada: {
    borderColor: '#FF8500',
    backgroundColor: '#2C3B50',
  },
  tipoTexto: {
    color: '#B8C4D6',
    fontSize: 14,
    fontWeight: '600',
  },
  tipoTextoSelecionado: {
    color: '#FF8500',
    fontWeight: '800',
  },
  input: {
    height: 52,
    borderWidth: 1,
    borderColor: '#344761',
    borderRadius: 12,
    backgroundColor: '#1D3049',
    color: '#FFFFFF',
    paddingHorizontal: 15,
    fontSize: 14,
  },
  botao: {
    minHeight: 53,
    borderRadius: 11,
    backgroundColor: '#FF8500',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 7,
  },
  botaoDesabilitado: {
    opacity: 0.65,
  },
  botaoTexto: {
    color: '#0F1B2D',
    fontSize: 15,
    fontWeight: '800',
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 25,
    marginBottom: 30,
  },
  loginTexto: {
    color: '#B8C4D6',
    fontSize: 13,
  },
  loginLink: {
    color: '#FF8500',
    fontSize: 13,
    fontWeight: '800',
  },
  rodape: {
    color: '#718096',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 'auto',
    paddingTop: 35,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 23,
  },
  modalCard: {
    width: '100%',
    backgroundColor: '#1D3049',
    borderColor: '#344761',
    borderWidth: 1,
    borderRadius: 17,
    padding: 24,
  },
  modalTitulo: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 14,
  },
  modalMensagem: {
    color: '#D5DFEC',
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 23,
  },
  modalBotao: {
    height: 46,
    backgroundColor: '#FF8500',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBotaoTexto: {
    color: '#0F1B2D',
    fontSize: 14,
    fontWeight: '800',
  },
});