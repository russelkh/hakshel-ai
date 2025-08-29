import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Settings as SettingsIcon, Brain, Key, Shield, Bell, Info } from 'lucide-react-native';
import { theme } from '@/constants/theme';
import { AIService } from '@/services/aiService';

export default function SettingsScreen() {
  const [apiEndpoint, setApiEndpoint] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [emergencyMode, setEmergencyMode] = useState(false);
  const aiService = new AIService();

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const { endpoint, apiKey: key } = await aiService.getApiConfig();
    setApiEndpoint(endpoint);
    setApiKey(key);
  };

  const saveApiConfig = async () => {
    await aiService.setApiConfig(apiEndpoint, apiKey);
    Alert.alert('Success', 'AI API configuration saved successfully');
  };

  const resetSettings = () => {
    Alert.alert(
      'Reset Settings',
      'This will clear all AI configuration. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Reset', 
          style: 'destructive',
          onPress: async () => {
            await aiService.setApiConfig('', '');
            setApiEndpoint('');
            setApiKey('');
          }
        }
      ]
    );
  };

  const showApiHelp = () => {
    Alert.alert(
      'API Configuration Help',
      'Enter your AI service endpoint URL and API key to enable document analysis. The endpoint should accept POST requests with JSON payload containing "text" field.',
      [{ text: 'Got it' }]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <SettingsIcon color={theme.colors.text} size={32} />
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>Configure your Hakshel AI Nurse experience</Text>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* AI Configuration */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Brain color={theme.colors.primary} size={24} />
              <Text style={styles.sectionTitle}>AI Configuration</Text>
              <TouchableOpacity onPress={showApiHelp}>
                <Info color={theme.colors.textSecondary} size={20} />
              </TouchableOpacity>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>API Endpoint URL</Text>
              <TextInput
                style={styles.input}
                value={apiEndpoint}
                onChangeText={setApiEndpoint}
                placeholder="https://your-ai-api.com/analyze"
                placeholderTextColor={theme.colors.textLight}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>API Key (Optional)</Text>
              <TextInput
                style={styles.input}
                value={apiKey}
                onChangeText={setApiKey}
                placeholder="Enter your API key"
                placeholderTextColor={theme.colors.textLight}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <View style={styles.buttonRow}>
              <TouchableOpacity style={styles.saveButton} onPress={saveApiConfig}>
                <Text style={styles.saveButtonText}>Save Configuration</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.resetButton} onPress={resetSettings}>
                <Text style={styles.resetButtonText}>Reset</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Notifications */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Bell color={theme.colors.accent} size={24} />
              <Text style={styles.sectionTitle}>Notifications</Text>
            </View>

            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>Health Alerts</Text>
                <Text style={styles.settingDescription}>
                  Receive notifications for important health changes
                </Text>
              </View>
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
                trackColor={{ false: theme.colors.border, true: `${theme.colors.primary}40` }}
                thumbColor={notificationsEnabled ? theme.colors.primary : theme.colors.textLight}
              />
            </View>
          </View>

          {/* Emergency Settings */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Shield color={theme.colors.emergency} size={24} />
              <Text style={styles.sectionTitle}>Emergency</Text>
            </View>

            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>Emergency Auto-Share</Text>
                <Text style={styles.settingDescription}>
                  Automatically share health data when emergency mode is activated
                </Text>
              </View>
              <Switch
                value={emergencyMode}
                onValueChange={setEmergencyMode}
                trackColor={{ false: theme.colors.border, true: `${theme.colors.emergency}40` }}
                thumbColor={emergencyMode ? theme.colors.emergency : theme.colors.textLight}
              />
            </View>
          </View>

          {/* About */}
          <View style={styles.section}>
            <Text style={styles.aboutTitle}>About Hakshel AI Nurse</Text>
            <Text style={styles.aboutText}>
              Version 1.0.0{'\n\n'}
              Your 24/7 intelligent health companion for the whole family. 
              Hakshel AI Nurse helps you manage health data, analyze medical reports, 
              and receive proactive insights to keep your loved ones healthy.
            </Text>
            <Text style={styles.disclaimer}>
              ⚕️ This application is for informational purposes only and does not 
              constitute medical advice. Always consult with healthcare professionals 
              for medical decisions.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.surface,
  },
  header: {
    alignItems: 'center',
    padding: theme.spacing.xl,
    backgroundColor: theme.colors.background,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  title: {
    fontSize: theme.typography.sizes.title,
    fontFamily: 'Inter-Bold',
    color: theme.colors.text,
    marginTop: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: theme.typography.sizes.md,
    fontFamily: 'Inter-Regular',
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingBottom: theme.spacing.xl,
  },
  section: {
    backgroundColor: theme.colors.background,
    margin: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: theme.typography.sizes.lg,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.text,
    marginLeft: theme.spacing.sm,
    flex: 1,
  },
  inputGroup: {
    marginBottom: theme.spacing.md,
  },
  label: {
    fontSize: theme.typography.sizes.md,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    fontSize: theme.typography.sizes.md,
    fontFamily: 'Inter-Regular',
    color: theme.colors.text,
    backgroundColor: theme.colors.surface,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  saveButton: {
    flex: 1,
    backgroundColor: theme.colors.primary,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: theme.typography.sizes.md,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.background,
  },
  resetButton: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  resetButtonText: {
    fontSize: theme.typography.sizes.md,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.textSecondary,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.sm,
  },
  settingInfo: {
    flex: 1,
    marginRight: theme.spacing.md,
  },
  settingLabel: {
    fontSize: theme.typography.sizes.md,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.text,
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: theme.typography.sizes.sm,
    fontFamily: 'Inter-Regular',
    color: theme.colors.textSecondary,
    lineHeight: 18,
  },
  aboutTitle: {
    fontSize: theme.typography.sizes.lg,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  aboutText: {
    fontSize: theme.typography.sizes.sm,
    fontFamily: 'Inter-Regular',
    color: theme.colors.textSecondary,
    lineHeight: 20,
    marginBottom: theme.spacing.md,
  },
  disclaimer: {
    fontSize: theme.typography.sizes.xs,
    fontFamily: 'Inter-Regular',
    color: theme.colors.textLight,
    lineHeight: 18,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});