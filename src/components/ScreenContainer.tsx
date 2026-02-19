import React from 'react';
import { View, ScrollView, StyleSheet, ViewStyle, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '../theme/theme';

interface ScreenContainerProps {
  children: React.ReactNode;
  scrollable?: boolean;
  style?: ViewStyle;
  refreshing?: boolean;
  onRefresh?: () => void;
}

/**
 * 📱 Contenedor de Pantalla con Áreas Seguras
 * 
 * Usa useSafeAreaInsets para obtener los espacios seguros del dispositivo:
 * - top: Espacio de la barra de estado / notch
 * - bottom: Espacio de los botones de navegación / barra de gestos
 * - left/right: Espacios laterales en dispositivos con pantallas curvas
 */
export const ScreenContainer: React.FC<ScreenContainerProps> = ({
  children,
  scrollable = true,
  style,
  refreshing = false,
  onRefresh,
}: ScreenContainerProps) => {
  const container = theme.components.screenContainer;
  const insets = useSafeAreaInsets();

  if (scrollable) {
    return (
      <View
        style={[
          styles.screen,
          {
            backgroundColor: container.backgroundColor,
            paddingTop: insets.top, // Respeta la barra de estado
          },
        ]}
      >
        <ScrollView
          style={[
            styles.scrollView,
            {
              paddingHorizontal: container.paddingHorizontal,
            },
          ]}
          contentContainerStyle={[
            styles.contentContainer,
            {
              paddingTop: container.paddingVertical,
              paddingBottom: insets.bottom + theme.spacing.lg, // Respeta botones de navegación
            },
          ]}
          refreshControl={
            onRefresh ? (
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[theme.colors.primary]}
                tintColor={theme.colors.primary}
              />
            ) : undefined
          }
        >
          {children}
        </ScrollView>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.screen,
        {
          backgroundColor: container.backgroundColor,
          paddingTop: insets.top, // Respeta la barra de estado
          paddingBottom: insets.bottom, // Respeta botones de navegación
          paddingHorizontal: container.paddingHorizontal,
          paddingVertical: container.paddingVertical,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    flexGrow: 1,
  },
});
