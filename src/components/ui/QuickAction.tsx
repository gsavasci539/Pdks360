import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from './ThemeProvider';

interface QuickActionProps {
  title: string;
  icon: string;
  color: string;
  onPress: () => void;
}

export const QuickAction: React.FC<QuickActionProps> = ({
  title,
  icon,
  color,
  onPress,
}) => {
  const { colors, spacing, borderRadius } = useTheme();

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.card,
        { 
          backgroundColor: colors.surface, 
          borderColor: colors.border,
          borderRadius: borderRadius.lg,
          padding: spacing.lg,
        },
      ]}
      activeOpacity={0.6}
    >
      <View style={[styles.iconContainer, { backgroundColor: `${color}20`, borderRadius: borderRadius.round, marginBottom: spacing.sm }]}>
        <MaterialIcons name={icon as any} size={24} color={color} />
      </View>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    alignItems: 'center',
    minHeight: 110,
  },
  iconContainer: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
});
