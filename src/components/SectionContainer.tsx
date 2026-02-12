import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { theme } from '../theme/theme';

interface SectionContainerProps {
  title: string;
  children: React.ReactNode;
  style?: ViewStyle;
}

export const SectionContainer: React.FC<SectionContainerProps> = ({
  title,
  children,
  style,
}: SectionContainerProps) => {
  const section = theme.components.sectionContainer;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: section.backgroundColor,
          borderColor: section.borderColor,
          borderWidth: section.borderWidth,
          borderRadius: section.borderRadius,
          padding: section.padding,
          marginBottom: section.marginBottom,
        },
        style,
      ]}
    >
      <Text style={styles.title}>{title}</Text>
      <View style={styles.content}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {},
  title: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '600',
    color: theme.colors.primary,
    marginBottom: theme.spacing.md,
  },
  content: {},
});
