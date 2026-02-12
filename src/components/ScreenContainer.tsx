import React from 'react';
import { View, ScrollView, StyleSheet, ViewStyle, SafeAreaView } from 'react-native';
import { theme } from '../theme/theme';

interface ScreenContainerProps {
  children: React.ReactNode;
  scrollable?: boolean;
  style?: ViewStyle;
}

export const ScreenContainer: React.FC<ScreenContainerProps> = ({
  children,
  scrollable = true,
  style,
}: ScreenContainerProps) => {
  const container = theme.components.screenContainer;

  if (scrollable) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          style={[
            styles.screen,
            {
              backgroundColor: container.backgroundColor,
              paddingHorizontal: container.paddingHorizontal,
              paddingVertical: container.paddingVertical,
            },
            style,
          ]}
          contentContainerStyle={styles.contentContainer}
        >
          {children}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View
        style={[
          styles.screen,
          {
            backgroundColor: container.backgroundColor,
            paddingHorizontal: container.paddingHorizontal,
            paddingVertical: container.paddingVertical,
          },
          style,
        ]}
      >
        {children}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  screen: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: theme.spacing.lg,
  },
});
