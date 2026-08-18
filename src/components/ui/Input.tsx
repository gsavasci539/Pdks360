import React from 'react';
import { View, TextInput, Text, StyleSheet, TextInputProps, ViewStyle } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from './ThemeProvider';

interface InputProps extends TextInputProps {
  label?: string;
  icon?: keyof typeof MaterialIcons.glyphMap;
  error?: boolean;
  errorText?: string;
  style?: ViewStyle;
}

export const Input: React.FC<InputProps> = ({
  label,
  icon,
  error = false,
  errorText,
  style,
  ...props
}) => {
  const { colors, spacing, borderRadius } = useTheme();

  return (
    <View style={style}>
      {label && (
        <Text style={[styles.label, { color: colors.text, marginBottom: spacing.sm }]}>{label}</Text>
      )}
      <View
        style={[
          styles.inputContainer,
          {
            borderColor: error ? colors.error : colors.border,
            backgroundColor: colors.background,
            borderRadius: borderRadius.lg,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.md,
          },
        ]}
      >
        {icon && (
          <MaterialIcons
            name={icon}
            size={20}
            color={error ? colors.error : colors.textSecondary}
            style={{ marginRight: spacing.md }}
          />
        )}
        <TextInput
          style={[
            styles.input,
            { color: colors.text },
            icon ? { flex: 1 } : {},
          ]}
          placeholderTextColor={colors.textSecondary}
          {...props}
        />
      </View>
      {error && errorText && (
        <Text style={[styles.errorText, { color: colors.error, marginTop: spacing.sm }]}>{errorText}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    minHeight: 48,
  },
  input: {
    fontSize: 16,
    padding: 0,
  },
  errorText: {
    fontSize: 12,
  },
});
