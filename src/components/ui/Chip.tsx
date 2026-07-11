import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from './ThemeProvider';

interface ChipProps {
  label: string;
  color?: 'success' | 'error' | 'warning' | 'info' | 'primary';
  size?: 'small' | 'medium' | 'large';
  className?: string;
}

export const Chip: React.FC<ChipProps> = ({
  label,
  color = 'primary',
  size = 'medium',
  className = '',
}) => {
  const { colors } = useTheme();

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
    small: { paddingHorizontal: 8, paddingVertical: 4, fontSize: 12 },
    medium: { paddingHorizontal: 12, paddingVertical: 6, fontSize: 14 },
    large: { paddingHorizontal: 16, paddingVertical: 8, fontSize: 16 },
  };

  return (
    <View
      style={[
        styles.chip,
        { backgroundColor: bgColor },
        sizeStyles[size],
      ]}
      className={className}
    >
      <Text style={[styles.text, { color: textColor, fontSize: sizeStyles[size].fontSize }]}>
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  chip: {
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  text: {
    fontWeight: '600',
  },
});
