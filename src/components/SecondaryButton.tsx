import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { theme } from '../theme/theme';

interface SecondaryButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  style?: ViewStyle;
}

export const SecondaryButton: React.FC<SecondaryButtonProps> = ({
  label,
  onPress,
  disabled = false,
  style,
}: SecondaryButtonProps) => {
  const btn = theme.components.button.secondary;

  return (
    <TouchableOpacity
      style={[
        styles.button,
        {
          backgroundColor: btn.backgroundColor,
          borderColor: btn.borderColor,
          borderWidth: btn.borderWidth,
          borderRadius: btn.borderRadius,
          height: btn.height,
        },
        disabled && { opacity: theme.opacity.disabled },
        style,
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.8}
    >
      <Text
        style={[
          styles.text,
          {
            color: btn.textColor,
            fontSize: btn.fontSize,
            fontWeight: btn.fontWeight,
          },
        ]}
      >
        {label}
      </Text>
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
