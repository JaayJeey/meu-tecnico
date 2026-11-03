
import { useLocalSearchParams, router } from 'expo-router';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const COLORS = {
  background: '#0F1B2D',
  card: '#17263D',
  orange: '#FF8500',
  text: '#FFFFFF',
  secondary: '#B8C4D6',
  border: '#2A3A52',
  green: '#22C55E',
};

export default function PerfilTecnicoScreen() {
  const { nome, email, usuarioId } = useLocalSearchParams<{
    nome?: string;
    email?: string;
    usuarioId?: string;
  }>();

  const cliente = {
    nome: typeof nome === 'string' && nome.trim() ? nome : 'Cliente',
    email:
      typeof email === 'string' && email.trim()
        ? email
        : 'Não informado',
    identificacao:
      typeof usuarioId === 'string' && usuarioId.trim()
        ? `#${usuarioId}`
        : 'Não informado',
    status: 'Online',
  };

  const mostrarMensagem = (mensagem: string) => {
    Alert.alert('Meu Técnico', mensagem);
  };

  function sairDaConta() {
    Alert.alert(
      'Sair da conta',
      'Deseja realmente sair da sua conta?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: () => router.replace('/auth/login'),
        },
      ],
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Botão para retornar à Home do cliente. */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.replace('/home')}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Voltar para a página inicial"
        >
          <Text style={styles.backText}>‹ Voltar</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Meu Perfil</Text>

        <Text style={styles.subtitle}>
          Gerencie suas informações pessoais
        </Text>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {cliente.nome.charAt(0).toUpperCase()}
            </Text>
          </View>

          <Text style={styles.name}>{cliente.nome}</Text>

          <Text style={styles.email}>{cliente.email}</Text>

          <View style={styles.statusBadge}>
            <View style={styles.statusDot} />

            <Text style={styles.statusText}>{cliente.status}</Text>
          </View>

          <Text style={styles.clientType}>Cliente</Text>
        </View>

        <Text style={styles.sectionTitle}>
          Informações pessoais
        </Text>

        <View style={styles.infoCard}>
          <InfoItem label="Nome completo" value={cliente.nome} />

          <InfoItem label="E-mail" value={cliente.email} />

          <InfoItem label="Telefone" value="Não informado" />

          <InfoItem
            label="Identificação"
            value={cliente.identificacao}
            last
          />
        </View>

        <Text style={styles.sectionTitle}>Minha conta</Text>

        <View style={styles.menuCard}>
          <MenuItem
            title="Editar perfil"
            description="Atualizar dados pessoais"
            onPress={() =>
              mostrarMensagem(
                'A edição de perfil será implementada depois.',
              )
            }
          />

          <MenuItem
            title="Alterar senha"
            description="Atualizar sua senha de acesso"
            onPress={() =>
              mostrarMensagem(
                'A alteração de senha será implementada depois.',
              )
            }
          />

          <MenuItem
            title="Configurações"
            description="Preferências da sua conta"
            onPress={() =>
              mostrarMensagem(
                'As configurações serão implementadas posteriormente.',
              )
            }
            last
          />
        </View>

        <TouchableOpacity
          style={styles.logoutButton}
          activeOpacity={0.8}
          onPress={sairDaConta}
          accessibilityRole="button"
          accessibilityLabel="Sair da conta"
        >
          <Text style={styles.logoutText}>Sair da conta</Text>
        </TouchableOpacity>

        <Text style={styles.footer}>
          MEU TÉCNICO © 2026
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

type InfoItemProps = {
  label: string;
  value: string;
  last?: boolean;
};

function InfoItem({
  label,
  value,
  last = false,
}: InfoItemProps) {
  return (
    <View style={[styles.infoItem, !last && styles.infoItemBorder]}>
      <Text style={styles.infoLabel}>{label}</Text>

      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

type MenuItemProps = {
  title: string;
  description: string;
  onPress: () => void;
  last?: boolean;
};

function MenuItem({
  title,
  description,
  onPress,
  last = false,
}: MenuItemProps) {
  return (
    <TouchableOpacity
      style={[styles.menuItem, !last && styles.menuItemBorder]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.menuTextContainer}>
        <Text style={styles.menuTitle}>{title}</Text>

        <Text style={styles.menuDescription}>{description}</Text>
      </View>

      <Text style={styles.arrow}>›</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 20,
    paddingBottom: 36,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 6,
    marginBottom: 16,
  },
  backText: {
    color: COLORS.orange,
    fontSize: 15,
    fontWeight: '600',
  },
  title: {
    color: COLORS.text,
    fontSize: 30,
    fontWeight: '800',
  },
  subtitle: {
    color: COLORS.secondary,
    fontSize: 14,
    marginTop: 8,
    marginBottom: 24,
  },
  profileCard: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    alignItems: 'center',
    padding: 24,
    marginBottom: 28,
  },
  avatar: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: COLORS.orange,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarText: {
    color: COLORS.background,
    fontSize: 36,
    fontWeight: '800',
  },
  name: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },
  email: {
    color: COLORS.secondary,
    fontSize: 13,
    marginTop: 6,
    textAlign: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#163B30',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginTop: 16,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.green,
    marginRight: 7,
  },
  statusText: {
    color: COLORS.green,
    fontSize: 12,
    fontWeight: '700',
  },
  clientType: {
    color: COLORS.orange,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 12,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    marginBottom: 26,
  },
  infoItem: {
    paddingVertical: 15,
  },
  infoItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  infoLabel: {
    color: COLORS.secondary,
    fontSize: 12,
    marginBottom: 5,
  },
  infoValue: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
  },
  menuCard: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    marginBottom: 22,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 17,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  menuTextContainer: {
    flex: 1,
    marginRight: 12,
  },
  menuTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '700',
  },
  menuDescription: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 5,
  },
  arrow: {
    color: COLORS.orange,
    fontSize: 28,
  },
  logoutButton: {
    borderWidth: 1,
    borderColor: '#A83C3C',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
  },
  logoutText: {
    color: '#FF7777',
    fontSize: 14,
    fontWeight: '700',
  },
  footer: {
    color: '#718096',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 24,
  },
});
