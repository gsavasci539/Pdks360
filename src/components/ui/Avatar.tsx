import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from './ThemeProvider';

interface AvatarProps {
  name?: string;
  uri?: string;
  size?: 'small' | 'medium' | 'large' | 'xlarge';
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
  name = '',
  uri,
  size = 'medium',
  className = '',
}) => {
  const { colors } = useTheme();

  const sizeMap = {
    small: { width: 32, height: 32, fontSize: 12 },
    medium: { width: 40, height: 40, fontSize: 14 },
    large: { width: 56, height: 56, fontSize: 20 },
    xlarge: { width: 80, height: 80, fontSize: 28 },
  };

  const { width, height, fontSize } = sizeMap[size];

  const getInitials = (name: string) => {
    const parts = name.trim().split(' ');
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const getAvatarColor = (name: string) => {
    const colors = ['#2196f3', '#e91e63', '#4caf50', '#ff9800', '#9c27b0', '#00bcd4'];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % colors.length;
    return colors[index];
  };

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={[styles.avatar, { width, height, borderRadius: width / 2 }]}
        className={className}
      />
    );
  }

  const initials = getInitials(name);
  const avatarColor = getAvatarColor(name);

  return (
    <View
      style={[
        styles.avatar,
        styles.placeholder,
        { width, height, borderRadius: width / 2, backgroundColor: avatarColor },
      ]}
      className={className}
    >
      <Text style={[styles.text, { fontSize, color: '#ffffff' }]}>{initials}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  avatar: {
    overflow: 'hidden',
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: '600',
  },
});
