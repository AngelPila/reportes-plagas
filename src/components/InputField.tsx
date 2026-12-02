import React from 'react';
import {
  TextInput,
  View,
  Text,
  StyleSheet,
  ViewStyle,
  KeyboardTypeOptions,
} from 'react-native';
import { theme } from '../theme/theme';

interface InputFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  multiline?: boolean;
  numberOfLines?: number;
  maxLength?: number;
  error?: string;
  disabled?: boolean;
  style?: ViewStyle;
  secureTextEntry?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
}

export const InputField: React.FC<InputFieldProps> = ({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  multiline = false,
  numberOfLines = 1,
  maxLength,
  error,
  disabled = false,
  style,
  secureTextEntry = false,
  autoCapitalize,
}: InputFieldProps) => {
  const input = theme.components.input;

  return (
    <View style={[styles.container, style]}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: input.backgroundColor,
            borderColor: error ? input.errorBorderColor : input.borderColor,
            borderWidth: input.borderWidth,
            borderRadius: input.borderRadius,
            color: input.textColor,
            fontSize: input.fontSize,
            paddingHorizontal: input.paddingHorizontal,
            paddingVertical: input.paddingVertical,
            height: multiline ? undefined : input.height,
            minHeight: multiline ? input.height * 2 : input.height,
            opacity: disabled ? theme.opacity.disabled : 1,
          },
        ]}
        placeholder={placeholder}
        placeholderTextColor={input.placeholderColor}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        multiline={multiline}
        numberOfLines={numberOfLines}
        maxLength={maxLength}
        editable={!disabled}
        secureTextEntry={secureTextEntry}
        autoCapitalize={
          autoCapitalize ??
          (secureTextEntry || keyboardType === 'email-address' ? 'none' : 'sentences')
        }
        autoCorrect={!(secureTextEntry || keyboardType === 'email-address')}
      />
      {!!error && (
        <Text style={[styles.error, { color: input.errorBorderColor }]}>
          {error}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacing.md,
  },
  label: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '600',
    color: theme.colors.neutral.darker,
    marginBottom: theme.spacing.sm,
  },
  input: {
    fontFamily: theme.typography.fonts.default,
  },
  error: {
    fontSize: theme.typography.sizes.xs,
    marginTop: theme.spacing.xs,
    fontWeight: '500',
  },
});
