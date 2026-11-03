
import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

type Anexo = {
  id: string;
  nome: string;
  tamanho: number;
  uri: string;
  mimeType: string | null;
};

const TAMANHO_MAXIMO = 10 * 1024 * 1024;
const MAXIMO_ANEXOS = 5;

function formatarTamanho(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function AnexosChamadoScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [anexos, setAnexos] = useState<Anexo[]>([]);
  const [selecionando, setSelecionando] = useState(false);

  async function selecionarArquivos() {
    if (selecionando) {
      return;
    }

    if (anexos.length >= MAXIMO_ANEXOS) {
      Alert.alert(
        'Limite atingido',
        `Você pode selecionar até ${MAXIMO_ANEXOS} arquivos.`,
      );
      return;
    }

    try {
      setSelecionando(true);

      const resultado = await DocumentPicker.getDocumentAsync({
        type: ['image/*', 'application/pdf'],
        multiple: true,
        copyToCacheDirectory: true,
      });

      if (resultado.canceled) {
        return;
      }

      const arquivosSelecionados = resultado.assets;
      const espacoDisponivel = MAXIMO_ANEXOS - anexos.length;

      const novosAnexos: Anexo[] = arquivosSelecionados
        .filter((arquivo) => {
          if (arquivo.size !== undefined && arquivo.size > TAMANHO_MAXIMO) {
            Alert.alert(
              'Arquivo muito grande',
              `${arquivo.name} ultrapassa o limite de 10 MB.`,
            );
            return false;
          }

          return true;
        })
        .slice(0, espacoDisponivel)
        .map((arquivo) => ({
          id: `${arquivo.uri}-${arquivo.name}`,
          nome: arquivo.name,
          tamanho: arquivo.size ?? 0,
          uri: arquivo.uri,
          mimeType: arquivo.mimeType ?? null,
        }));

      setAnexos((atuais) => {
        const novos = novosAnexos.filter(
          (novo) =>
            !atuais.some(
              (atual) =>
                atual.uri === novo.uri && atual.nome === novo.nome,
            ),
        );

        return [...atuais, ...novos].slice(0, MAXIMO_ANEXOS);
      });
    } catch {
      Alert.alert(
        'Erro ao selecionar',
        'Não foi possível selecionar os arquivos. Tente novamente.',
      );
    } finally {
      setSelecionando(false);
    }
  }

  function removerAnexo(idAnexo: string) {
    setAnexos((atuais) =>
      atuais.filter((anexo) => anexo.id !== idAnexo),
    );
  }

  function confirmarAnexos() {
    if (anexos.length === 0) {
      Alert.alert(
        'Nenhum anexo selecionado',
        'Selecione pelo menos um arquivo ou volte para o chamado.',
      );
      return;
    }

    Alert.alert(
      'Arquivos selecionados',
      `${anexos.length} arquivo(s) selecionado(s). O envio ao servidor será implementado na integração com a API.`,
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.8}
          accessibilityRole="button"
        >
          <Text style={styles.backButtonText}>‹ Voltar</Text>
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={styles.eyebrow}>SUPORTE TÉCNICO</Text>
          <Text style={styles.title}>Anexos do chamado</Text>
          <Text style={styles.subtitle}>
            Adicione imagens ou documentos que ajudem a explicar o problema.
          </Text>
          <Text style={styles.ticketId}>
            Chamado: {id ?? 'não informado'}
          </Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Arquivos permitidos</Text>
          <Text style={styles.infoText}>
            Imagens e documentos PDF. Limite de 10 MB por arquivo e até 5
            anexos por seleção acumulada.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.pickerButton}
          onPress={selecionarArquivos}
          disabled={selecionando}
          activeOpacity={0.85}
          accessibilityRole="button"
        >
          <Text style={styles.pickerIcon}>＋</Text>
          <Text style={styles.pickerTitle}>
            {selecionando ? 'Abrindo arquivos...' : 'Selecionar arquivos'}
          </Text>
          <Text style={styles.pickerDescription}>
            Escolha imagens ou documentos no seu dispositivo.
          </Text>
        </TouchableOpacity>

        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>Arquivos selecionados</Text>
          <Text style={styles.counter}>
            {anexos.length}/{MAXIMO_ANEXOS}
          </Text>
        </View>

        {anexos.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Nenhum arquivo selecionado</Text>
            <Text style={styles.emptyText}>
              Os arquivos escolhidos aparecerão aqui.
            </Text>
          </View>
        ) : (
          <View style={styles.fileList}>
            {anexos.map((anexo) => (
              <View key={anexo.id} style={styles.fileCard}>
                <View style={styles.fileIcon}>
                  <Text style={styles.fileIconText}>
                    {anexo.mimeType?.includes('pdf') ? 'PDF' : 'IMG'}
                  </Text>
                </View>

                <View style={styles.fileInfo}>
                  <Text style={styles.fileName} numberOfLines={2}>
                    {anexo.nome}
                  </Text>
                  <Text style={styles.fileSize}>
                    {formatarTamanho(anexo.tamanho)}
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => removerAnexo(anexo.id)}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityLabel={`Remover ${anexo.nome}`}
                >
                  <Text style={styles.removeButtonText}>Remover</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        <TouchableOpacity
          style={styles.confirmButton}
          onPress={confirmarAnexos}
          activeOpacity={0.85}
          accessibilityRole="button"
        >
          <Text style={styles.confirmButtonText}>Confirmar anexos</Text>
        </TouchableOpacity>

        <Text style={styles.footerText}>
          Os arquivos permanecem selecionados nesta tela. O envio e o
          armazenamento no chamado ainda dependem da API.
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
    fontSize: 27,
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#B8C4D6',
    fontSize: 14,
    lineHeight: 22,
    marginTop: 10,
  },
  ticketId: {
    color: '#FFB366',
    fontSize: 12,
    marginTop: 12,
  },
  infoCard: {
    backgroundColor: '#263D59',
    borderLeftWidth: 3,
    borderLeftColor: '#FF8500',
    borderRadius: 10,
    padding: 16,
    marginBottom: 20,
  },
  infoTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 7,
  },
  infoText: {
    color: '#B8C4D6',
    fontSize: 12,
    lineHeight: 20,
  },
  pickerButton: {
    borderWidth: 1,
    borderColor: '#FF8500',
    borderStyle: 'dashed',
    borderRadius: 14,
    padding: 24,
    alignItems: 'center',
    backgroundColor: '#1D3049',
  },
  pickerIcon: {
    color: '#FF8500',
    fontSize: 32,
    marginBottom: 8,
  },
  pickerTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  pickerDescription: {
    color: '#B8C4D6',
    fontSize: 12,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 8,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 26,
    marginBottom: 12,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  counter: {
    color: '#FFB366',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyCard: {
    backgroundColor: '#1D3049',
    borderRadius: 12,
    padding: 22,
    alignItems: 'center',
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  emptyText: {
    color: '#B8C4D6',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 7,
  },
  fileList: {
    gap: 10,
  },
  fileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1D3049',
    borderWidth: 1,
    borderColor: '#344761',
    borderRadius: 12,
    padding: 12,
    gap: 10,
  },
  fileIcon: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: '#263D59',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileIconText: {
    color: '#FFB366',
    fontSize: 11,
    fontWeight: 'bold',
  },
  fileInfo: {
    flex: 1,
  },
  fileName: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  fileSize: {
    color: '#B8C4D6',
    fontSize: 11,
    marginTop: 5,
  },
  removeButton: {
    paddingVertical: 8,
    paddingHorizontal: 6,
  },
  removeButtonText: {
    color: '#FFB366',
    fontSize: 11,
    fontWeight: '600',
  },
  confirmButton: {
    backgroundColor: '#FF8500',
    borderRadius: 11,
    alignItems: 'center',
    paddingVertical: 15,
    marginTop: 24,
  },
  confirmButtonText: {
    color: '#0F1B2D',
    fontSize: 14,
    fontWeight: 'bold',
  },
  footerText: {
    color: '#8795A8',
    fontSize: 11,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 16,
  },
});
