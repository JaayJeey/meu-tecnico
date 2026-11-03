
import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

type Mensagem = {
  id: string;
  autor: string;
  texto: string;
  horario: string;
  propria: boolean;
};

const MENSAGENS_INICIAIS: Mensagem[] = [
  {
    id: '1',
    autor: 'Suporte técnico',
    texto: 'Olá! Recebemos seu chamado e estamos analisando o problema.',
    horario: '09:30',
    propria: false,
  },
  {
    id: '2',
    autor: 'Você',
    texto: 'Obrigado! O problema acontece desde o início da manhã.',
    horario: '09:35',
    propria: true,
  },
  {
    id: '3',
    autor: 'Suporte técnico',
    texto: 'Entendido. Você poderia informar se aparece alguma mensagem de erro?',
    horario: '09:42',
    propria: false,
  },
];

export default function ConversaChamadoScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [mensagens, setMensagens] = useState<Mensagem[]>(
    MENSAGENS_INICIAIS,
  );
  const [textoMensagem, setTextoMensagem] = useState('');

  function enviarMensagem() {
    const texto = textoMensagem.trim();

    if (!texto) {
      Alert.alert('Mensagem vazia', 'Digite uma mensagem antes de enviar.');
      return;
    }

    const horario = new Date().toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const novaMensagem: Mensagem = {
      id: `${Date.now()}`,
      autor: 'Você',
      texto,
      horario,
      propria: true,
    };

    setMensagens((atuais) => [...atuais, novaMensagem]);
    setTextoMensagem('');
  }

  function renderizarMensagem({ item }: { item: Mensagem }) {
    return (
      <View
        style={[
          styles.messageRow,
          item.propria && styles.ownMessageRow,
        ]}
      >
        <View
          style={[
            styles.messageBubble,
            item.propria && styles.ownMessageBubble,
          ]}
        >
          {!item.propria && (
            <Text style={styles.messageAuthor}>{item.autor}</Text>
          )}

          <Text
            style={[
              styles.messageText,
              item.propria && styles.ownMessageText,
            ]}
          >
            {item.texto}
          </Text>

          <Text
            style={[
              styles.messageTime,
              item.propria && styles.ownMessageTime,
            ]}
          >
            {item.horario}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={8}
      >
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
            accessibilityRole="button"
            activeOpacity={0.8}
          >
            <Text style={styles.backButtonText}>‹</Text>
          </TouchableOpacity>

          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle}>Conversa do chamado</Text>
            <Text style={styles.headerSubtitle}>
              Chamado {id ?? 'não informado'}
            </Text>
          </View>

          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>Em atendimento</Text>
          </View>
        </View>

        <View style={styles.notice}>
          <Text style={styles.noticeText}>
            As mensagens exibidas são demonstrativas. Elas ainda não são
            enviadas ao suporte.
          </Text>
        </View>

        <FlatList
          data={mensagens}
          keyExtractor={(item) => item.id}
          renderItem={renderizarMensagem}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        />

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.messageInput}
            value={textoMensagem}
            onChangeText={setTextoMensagem}
            placeholder="Digite sua mensagem..."
            placeholderTextColor="#8795A8"
            multiline
            maxLength={2000}
            accessibilityLabel="Mensagem para o suporte"
          />

          <TouchableOpacity
            style={styles.sendButton}
            onPress={enviarMensagem}
            accessibilityRole="button"
            accessibilityLabel="Enviar mensagem"
            activeOpacity={0.85}
          >
            <Text style={styles.sendButtonText}>Enviar</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F1B2D',
  },
  keyboardContainer: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#344761',
    gap: 12,
  },
  backButton: {
    width: 36,
    height: 40,
    justifyContent: 'center',
  },
  backButtonText: {
    color: '#FF8500',
    fontSize: 32,
  },
  headerInfo: {
    flex: 1,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: '#B8C4D6',
    fontSize: 12,
    marginTop: 5,
  },
  statusBadge: {
    backgroundColor: '#263D59',
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 7,
  },
  statusText: {
    color: '#FFB366',
    fontSize: 10,
    fontWeight: '600',
  },
  notice: {
    backgroundColor: '#263D59',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  noticeText: {
    color: '#B8C4D6',
    fontSize: 11,
    lineHeight: 17,
  },
  messagesList: {
    padding: 16,
    flexGrow: 1,
  },
  messageRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginBottom: 16,
  },
  ownMessageRow: {
    justifyContent: 'flex-end',
  },
  messageBubble: {
    maxWidth: '85%',
    backgroundColor: '#263D59',
    borderRadius: 14,
    borderBottomLeftRadius: 4,
    padding: 12,
  },
  ownMessageBubble: {
    backgroundColor: '#FF8500',
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 4,
  },
  messageAuthor: {
    color: '#FFB366',
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 7,
  },
  messageText: {
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 21,
  },
  ownMessageText: {
    color: '#0F1B2D',
  },
  messageTime: {
    color: '#B8C4D6',
    fontSize: 10,
    textAlign: 'right',
    marginTop: 7,
  },
  ownMessageTime: {
    color: '#59320E',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    padding: 14,
    borderTopWidth: 1,
    borderTopColor: '#344761',
  },
  messageInput: {
    flex: 1,
    minHeight: 46,
    maxHeight: 120,
    backgroundColor: '#1D3049',
    borderWidth: 1,
    borderColor: '#40536C',
    borderRadius: 12,
    color: '#FFFFFF',
    fontSize: 14,
    paddingHorizontal: 13,
    paddingVertical: 12,
  },
  sendButton: {
    backgroundColor: '#FF8500',
    borderRadius: 10,
    paddingHorizontal: 16,
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonText: {
    color: '#0F1B2D',
    fontSize: 13,
    fontWeight: 'bold',
  },
});
