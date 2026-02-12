import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { theme } from '../theme/theme';

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  size?: 'sm' | 'md' | 'lg';
  style?: ViewStyle;
}

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  label,
  onPress,
  disabled = false,
  loading = false,
  size = 'md',
  style,
}: PrimaryButtonProps) => {
  const btn = theme.components.button.primary;
  const sizeStyle = theme.components.button.sizes[size as 'sm' | 'md' | 'lg'];

  return (
    <TouchableOpacity
      style={[
        styles.button,
        {
          backgroundColor: btn.backgroundColor,
          height: sizeStyle.height,
          borderRadius: btn.borderRadius,
        },
        disabled && { opacity: theme.opacity.disabled },
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={btn.textColor} size="small" />
      ) : (
        <Text
          style={[
            styles.text,
            {
              color: btn.textColor,
              fontSize: sizeStyle.fontSize,
              fontWeight: btn.fontWeight,
            },
          ]}
        >
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
  },
  text: {
    fontWeight: '600',
  },
});
