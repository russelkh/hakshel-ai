import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Share, Download, CircleCheck as CheckCircle } from 'lucide-react-native';
import { theme } from '@/constants/theme';
import { AIAnalysisCard } from '@/components/AIAnalysisCard';
import { router } from 'expo-router';

export default function AnalysisResultsScreen() {
  const [showSuccess, setShowSuccess] = useState(true);

  // Mock analysis data - in real implementation, this would come from params or state
  const mockAnalysis = {
    summary: "Your lipid panel shows elevated cholesterol levels that require attention. While not immediately dangerous, these values indicate increased cardiovascular risk.",
    keyFindings: [
      "Total cholesterol: 210 mg/dL (slightly elevated)",
      "LDL cholesterol: 145 mg/dL (above optimal range)",
      "HDL cholesterol: 45 mg/dL (within normal range)",
      "Triglycerides: 185 mg/dL (borderline high)"
    ],
    recommendations: [
      "Increase dietary fiber intake with more fruits and vegetables",
      "Reduce saturated fat consumption",
      "Add 30 minutes of moderate exercise 5 days per week",
      "Schedule follow-up with your primary care physician",
      "Consider omega-3 supplements after consulting your doctor"
    ],
    alerts: [
      "LDL cholesterol is above optimal range - lifestyle changes recommended"
    ],
    trend: "15% increase from previous test 6 months ago - monitoring recommended"
  };

  useEffect(() => {
    const timer = setTimeout(() => setShowSuccess(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  const shareAnalysis = () => {
    // In real implementation, would use React Native Share API
    Alert.alert('Share', 'Analysis will be shared with selected contacts');
  };

  const downloadReport = () => {
    Alert.alert('Download', 'Analysis report will be saved to your device');
  };

  if (showSuccess) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.successContainer}>
          <View style={styles.successIcon}>
            <CheckCircle color={theme.colors.success} size={64} />
          </View>
          <Text style={styles.successTitle}>Analysis Complete!</Text>
          <Text style={styles.successSubtitle}>
            Your document has been processed and analyzed
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft color={theme.colors.text} size={24} />
        </TouchableOpacity>
        <Text style={styles.title}>Analysis Results</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={shareAnalysis} style={styles.actionButton}>
            <Share color={theme.colors.primary} size={20} />
          </TouchableOpacity>
          <TouchableOpacity onPress={downloadReport} style={styles.actionButton}>
            <Download color={theme.colors.primary} size={20} />
          </TouchableOpacity>
        </View>
      </View>

      <AIAnalysisCard
        analysis={mockAnalysis}
        createdAt={new Date()}
        documentType="Lipid Panel Report"
      />

      <View style={styles.actionBar}>
        <TouchableOpacity 
          style={styles.primaryAction}
          onPress={() => router.push('/(tabs)')}
        >
          <Text style={styles.primaryActionText}>Back to Dashboard</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.secondaryAction}
          onPress={() => router.push('/scan-document')}
        >
          <Text style={styles.secondaryActionText}>Scan Another</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing.md,
    backgroundColor: theme.colors.background,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: theme.typography.sizes.lg,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.text,
    flex: 1,
    textAlign: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  actionButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
  },
  successContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.xl,
  },
  successIcon: {
    width: 120,
    height: 120,
    borderRadius: theme.borderRadius.full,
    backgroundColor: `${theme.colors.success}15`,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.xl,
  },
  successTitle: {
    fontSize: theme.typography.sizes.hero,
    fontFamily: 'Inter-Bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  successSubtitle: {
    fontSize: theme.typography.sizes.md,
    fontFamily: 'Inter-Regular',
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  actionBar: {
    flexDirection: 'row',
    padding: theme.spacing.md,
    backgroundColor: theme.colors.background,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    gap: theme.spacing.sm,
  },
  primaryAction: {
    flex: 1,
    backgroundColor: theme.colors.primary,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
  },
  primaryActionText: {
    fontSize: theme.typography.sizes.md,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.background,
  },
  secondaryAction: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  secondaryActionText: {
    fontSize: theme.typography.sizes.md,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.text,
  },
});