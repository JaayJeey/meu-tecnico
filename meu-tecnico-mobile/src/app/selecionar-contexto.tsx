
import { useState } from 'react';
import { useRouter } from 'expo-router';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

type Empresa = {
  id: string;
  nome: string;
  identificacao: string;
  equipamentos: Equipamento[];
};

type Equipamento = {
  id: string;
  nome: string;
  descricao: string;
};

const EMPRESAS: Empresa[] = [
  {
    id: '1',
    nome: 'Empresa demonstrativa',
    identificacao: 'Unidade principal',
    equipamentos: [
      {
        id: 'eq-1',
        nome: 'Computador',
        descricao: 'Estação de trabalho',
      },
      {
        id: 'eq-2',
        nome: 'Notebook',
        descricao: 'Equipamento portátil',
      },
      {
        id: 'eq-3',
        nome: 'Impressora',
        descricao: 'Impressão e digitalização',
      },
    ],
  },
  {
    id: '2',
    nome: 'Filial demonstrativa',
    identificacao: 'Unidade secundária',
    equipamentos: [
      {
        id: 'eq-4',
        nome: 'Computador',
        descricao: 'Estação de trabalho da filial',
      },
      {
        id: 'eq-5',
        nome: 'Tablet',
        descricao: 'Dispositivo móvel',
      },
    ],
  },
];

export default function SelecionarContextoScreen() {
  const router = useRouter();

  const [empresaSelecionada, setEmpresaSelecionada] =
    useState<Empresa | null>(null);
  const [equipamentoSelecionado, setEquipamentoSelecionado] =
    useState<Equipamento | null>(null);

  function selecionarEmpresa(empresa: Empresa) {
    setEmpresaSelecionada(empresa);
    setEquipamentoSelecionado(null);
  }

  function continuar() {
    if (!empresaSelecionada) {
      Alert.alert('Selecione uma empresa', 'Escolha uma empresa para continuar.');
      return;
    }

    if (!equipamentoSelecionado) {
      Alert.alert(
        'Selecione um equipamento',
        'Escolha o equipamento relacionado ao atendimento.',
      );
      return;
    }

    Alert.alert(
      'Seleção concluída',
      `Empresa: ${empresaSelecionada.nome}\nEquipamento: ${equipamentoSelecionado.nome}\n\nA persistência dessa escolha será implementada na integração com a API.`,
      [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ],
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
          <Text style={styles.eyebrow}>MEU TÉCNICO</Text>
          <Text style={styles.title}>Empresa e equipamento</Text>
          <Text style={styles.subtitle}>
            Selecione a unidade e o equipamento relacionados ao seu atendimento.
          </Text>
        </View>

        <Text style={styles.sectionTitle}>1. Escolha a empresa</Text>

        <View style={styles.optionsContainer}>
          {EMPRESAS.map((empresa) => {
            const selecionada = empresaSelecionada?.id === empresa.id;

            return (
              <TouchableOpacity
                key={empresa.id}
                style={[
                  styles.optionCard,
                  selecionada && styles.optionCardSelected,
                ]}
                onPress={() => selecionarEmpresa(empresa)}
                activeOpacity={0.8}
                accessibilityRole="radio"
                accessibilityState={{ selected: selecionada }}
              >
                <View style={styles.optionContent}>
                  <Text style={styles.optionTitle}>{empresa.nome}</Text>
                  <Text style={styles.optionDescription}>
                    {empresa.identificacao}
                  </Text>
                </View>

                <View
                  style={[
                    styles.radioOuter,
                    selecionada && styles.radioOuterSelected,
                  ]}
                >
                  {selecionada && <View style={styles.radioInner} />}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.sectionTitle}>2. Escolha o equipamento</Text>

        {!empresaSelecionada ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              Primeiro, selecione uma empresa para visualizar os equipamentos.
            </Text>
          </View>
        ) : (
          <View style={styles.optionsContainer}>
            {empresaSelecionada.equipamentos.map((equipamento) => {
              const selecionado =
                equipamentoSelecionado?.id === equipamento.id;

              return (
                <TouchableOpacity
                  key={equipamento.id}
                  style={[
                    styles.optionCard,
                    selecionado && styles.optionCardSelected,
                  ]}
                  onPress={() => setEquipamentoSelecionado(equipamento)}
                  activeOpacity={0.8}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: selecionado }}
                >
                  <View style={styles.optionContent}>
                    <Text style={styles.optionTitle}>
                      {equipamento.nome}
                    </Text>
                    <Text style={styles.optionDescription}>
                      {equipamento.descricao}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.radioOuter,
                      selecionado && styles.radioOuterSelected,
                    ]}
                  >
                    {selecionado && <View style={styles.radioInner} />}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Resumo da seleção</Text>

          <Text style={styles.summaryLabel}>Empresa</Text>
          <Text style={styles.summaryValue}>
            {empresaSelecionada?.nome ?? 'Nenhuma selecionada'}
          </Text>

          <Text style={styles.summaryLabel}>Equipamento</Text>
          <Text style={styles.summaryValue}>
            {equipamentoSelecionado?.nome ?? 'Nenhum selecionado'}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.continueButton}
          onPress={continuar}
          activeOpacity={0.85}
          accessibilityRole="button"
        >
          <Text style={styles.continueButtonText}>Confirmar seleção</Text>
        </TouchableOpacity>

        <Text style={styles.footerText}>
          Empresas e equipamentos exibidos são exemplos. A lista real deverá
          vir da API conforme as permissões do usuário.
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
    marginBottom: 26,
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
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    marginTop: 8,
  },
  optionsContainer: {
    gap: 10,
    marginBottom: 22,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1D3049',
    borderWidth: 1,
    borderColor: '#344761',
    borderRadius: 12,
    padding: 15,
    gap: 12,
  },
  optionCardSelected: {
    borderColor: '#FF8500',
    backgroundColor: '#263D59',
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  optionDescription: {
    color: '#B8C4D6',
    fontSize: 12,
    marginTop: 5,
  },
  radioOuter: {
    width: 21,
    height: 21,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#8795A8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    borderColor: '#FF8500',
  },
  radioInner: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: '#FF8500',
  },
  emptyCard: {
    backgroundColor: '#1D3049',
    borderRadius: 12,
    padding: 18,
    marginBottom: 22,
  },
  emptyText: {
    color: '#B8C4D6',
    fontSize: 13,
    lineHeight: 21,
  },
  summaryCard: {
    backgroundColor: '#263D59',
    borderRadius: 12,
    padding: 16,
    marginTop: 6,
  },
  summaryTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  summaryLabel: {
    color: '#B8C4D6',
    fontSize: 11,
    marginBottom: 5,
  },
  summaryValue: {
    color: '#FFB366',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 13,
  },
  continueButton: {
    backgroundColor: '#FF8500',
    borderRadius: 11,
    alignItems: 'center',
    paddingVertical: 15,
    marginTop: 22,
  },
  continueButtonText: {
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
