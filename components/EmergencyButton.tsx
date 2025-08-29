import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Linking } from 'react-native';
import { TriangleAlert as AlertTriangle } from 'lucide-react-native';
import { theme } from '@/constants/theme';
import { LinearGradient } from 'expo-linear-gradient';

interface EmergencyButtonProps {
  onPress?: () => void;
  style?: any;
}

export function EmergencyButton({ onPress, style }: EmergencyButtonProps) {
  const handleEmergencyPress = () => {
    Alert.alert(
      'Emergency',
      'Call emergency services?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Call 911', 
          style: 'destructive',
          onPress: () => Linking.openURL('tel:911')
        }
      ]
    );
  };

  return (
    <TouchableOpacity 
      style={[styles.container, style]}
      onPress={onPress || handleEmergencyPress}
    >
      <LinearGradient
        colors={[theme.colors.emergency, theme.colors.emergencyDark]}
        style={styles.gradient}
      >
        <AlertTriangle color={theme.colors.background} size={24} />
        <Text style={styles.text}>EMERGENCY</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    shadowColor: theme.colors.emergency,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  gradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
  },
  text: {
    fontSize: theme.typography.sizes.md,
    fontFamily: 'Inter-Bold',
    color: theme.colors.background,
    marginLeft: theme.spacing.sm,
    letterSpacing: 1,
  },
});