import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, View, StyleSheet, ViewStyle } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from './ThemeProvider';

interface ButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'contained' | 'outlined' | 'text';
  color?: string;
  icon?: keyof typeof MaterialIcons.glyphMap;
  style?: ViewStyle;
  testID?: string;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = 'contained',
  color,
  icon,
  style,
  testID,
}) => {
  const { colors, spacing, borderRadius } = useTheme();
  const buttonColor = color || colors.primary;

  const buttonStyles = [
    styles.button,
    {
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.xl,
      borderRadius: borderRadius.lg,
    },
    variant === 'contained' && { backgroundColor: buttonColor },
    variant === 'outlined' && {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: buttonColor,
    },
    variant === 'text' && { backgroundColor: 'transparent' },
    disabled && styles.disabled,
    style,
  ];

  const textStyles = [
    styles.text,
    variant === 'contained' && { color: '#ffffff' },
    variant !== 'contained' && { color: buttonColor },
  ];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={buttonStyles}
      activeOpacity={0.6}
      testID={testID}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'contained' ? '#ffffff' : buttonColor} />
      ) : (
        <View style={styles.content}>
          {icon && (
            <MaterialIcons
              name={icon}
              size={20}
              color={variant === 'contained' ? '#ffffff' : buttonColor}
              style={styles.icon}
            />
          )}
          <Text style={textStyles}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  icon: {
    marginRight: 8,
  },
  disabled: {
    opacity: 0.5,
  },
});
