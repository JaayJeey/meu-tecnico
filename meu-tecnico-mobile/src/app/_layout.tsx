
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

// Define o layout principal e a navegação do aplicativo.
export default function RootLayout() {
  return (
    <>
      {/* Mantém os ícones e o texto da barra de status claros. */}
      <StatusBar style="light" />

      {/* Configura a navegação entre as telas do aplicativo. */}
      <Stack
        screenOptions={{
          // Oculta o cabeçalho padrão das telas.
          headerShown: false,

          // Define a cor de fundo durante a navegação.
          contentStyle: {
            backgroundColor: '#0F1B2D',
          },

          // Aplica uma transição suave ao trocar de tela.
          animation: 'fade',
        }}
      />
    </>
  );
}
