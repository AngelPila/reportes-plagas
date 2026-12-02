import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';
import { theme } from '../theme/theme';

interface ReportSummaryCardProps {
  clientName: string;
  reportDate: string;
  reportNumber?: string;
  status?: 'draft' | 'completed' | 'signed';
  onPress?: () => void;
  style?: ViewStyle;
}

export const ReportSummaryCard: React.FC<ReportSummaryCardProps> = ({
  clientName,
  reportDate,
  reportNumber,
  status = 'draft',
  onPress,
  style,
}: ReportSummaryCardProps) => {
  const card = theme.components.card;

  const statusConfig = {
    draft: {
      label: 'Borrador',
      color: theme.colors.status.warning,
      backgroundColor: theme.colors.status.warningLight,
    },
    completed: {
      label: 'Completado',
      color: theme.colors.status.success,
      backgroundColor: theme.colors.status.successLight,
    },
    signed: {
      label: 'Firmado',
      color: theme.colors.status.success,
      backgroundColor: theme.colors.status.successLight,
    },
  };

  const currentStatus = statusConfig[status];

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: card.backgroundColor,
          borderColor: card.borderColor,
          borderWidth: card.borderWidth,
          borderRadius: card.borderRadius,
          padding: card.padding,
        },
        style,
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.clientName}>{clientName}</Text>
          <Text style={styles.date}>
            {reportNumber ? `${reportNumber} · ${reportDate}` : reportDate}
          </Text>
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: currentStatus.backgroundColor },
          ]}
        >
          <Text
            style={[styles.statusText, { color: currentStatus.color }]}
          >
            {currentStatus.label}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: theme.spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleContainer: {
    flex: 1,
  },
  clientName: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '600',
    color: theme.colors.neutral.darker,
    marginBottom: theme.spacing.xs,
  },
  date: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.neutral.dark,
    fontWeight: '400',
  },
  statusBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.base,
  },
  statusText: {
    fontSize: theme.typography.sizes.xs,
    fontWeight: '600',
  },
});
