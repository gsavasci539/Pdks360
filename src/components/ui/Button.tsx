import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, View, StyleSheet } from 'react-native';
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
  style?: any;
  className?: string;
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
  className = '',
}) => {
  const { colors } = useTheme();
  const buttonColor = color || colors.primary;

  const buttonStyles = [
    styles.button,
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
      className={className}
      activeOpacity={0.7}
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
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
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
