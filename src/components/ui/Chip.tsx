import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from './ThemeProvider';

interface ChipProps {
  label: string;
  color?: 'success' | 'error' | 'warning' | 'info' | 'primary';
  size?: 'small' | 'medium' | 'large';
}

export const Chip: React.FC<ChipProps> = ({
  label,
  color = 'primary',
  size = 'medium',
}) => {
  const { colors, spacing, borderRadius } = useTheme();

  const colorMap = {
    success: colors.success,
    error: colors.error,
    warning: colors.warning,
    info: colors.info,
    primary: colors.primary,
  };

  const bgColor = `${colorMap[color]}20`;
  const textColor = colorMap[color];

  const sizeStyles = {
    small: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, fontSize: 12 },
    medium: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, fontSize: 14 },
    large: { paddingHorizontal: spacing.lg, paddingVertical: spacing.md, fontSize: 16 },
  };

  return (
    <View
      style={[
        styles.chip,
        { backgroundColor: bgColor, borderRadius: borderRadius.round },
        sizeStyles[size],
      ]}
    >
      <Text style={[styles.text, { color: textColor, fontSize: sizeStyles[size].fontSize }]}>
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  chip: {
    alignSelf: 'flex-start',
  },
  text: {
    fontWeight: '600',
  },
});
