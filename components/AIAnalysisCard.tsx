import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Brain, AlertTriangle, CheckCircle, TrendingUp } from 'lucide-react-native';
import { theme } from '@/constants/theme';
import { format } from 'date-fns';

interface AIAnalysisCardProps {
  analysis: {
    summary: string;
    keyFindings: string[];
    recommendations: string[];
    alerts: string[];
    trend?: string;
  };
  createdAt: Date;
  documentType: string;
}

export function AIAnalysisCard({ analysis, createdAt, documentType }: AIAnalysisCardProps) {
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <Brain color={theme.colors.primary} size={24} />
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.title}>AI Analysis</Text>
          <Text style={styles.subtitle}>
            {documentType} • {format(createdAt, 'MMM d, yyyy h:mm a')}
          </Text>
        </View>
      </View>

      {analysis.summary && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Summary</Text>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryText}>{analysis.summary}</Text>
          </View>
        </View>
      )}

      {analysis.alerts.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            <AlertTriangle color={theme.colors.warning} size={16} /> Alerts
          </Text>
          {analysis.alerts.map((alert, index) => (
            <View key={index} style={styles.alertCard}>
              <Text style={styles.alertText}>{alert}</Text>
            </View>
          ))}
        </View>
      )}

      {analysis.keyFindings.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Key Findings</Text>
          {analysis.keyFindings.map((finding, index) => (
            <View key={index} style={styles.findingItem}>
              <CheckCircle color={theme.colors.success} size={16} />
              <Text style={styles.findingText}>{finding}</Text>
            </View>
          ))}
        </View>
      )}

      {analysis.trend && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            <TrendingUp color={theme.colors.accent} size={16} /> Trend Analysis
          </Text>
          <View style={styles.trendCard}>
            <Text style={styles.trendText}>{analysis.trend}</Text>
          </View>
        </View>
      )}

      {analysis.recommendations.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recommendations</Text>
          {analysis.recommendations.map((rec, index) => (
            <View key={index} style={styles.recommendationItem}>
              <View style={styles.recommendationBullet} />
              <Text style={styles.recommendationText}>{rec}</Text>
            </View>
          ))}
        </View>
      )}

      <View style={styles.disclaimer}>
        <Text style={styles.disclaimerText}>
          ⚕️ This analysis is for informational purposes only and does not constitute medical advice. 
          Always consult with healthcare professionals for medical decisions.
        </Text>
      </View>
    </ScrollView>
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
    padding: theme.spacing.md,
    backgroundColor: theme.colors.background,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: theme.borderRadius.full,
    backgroundColor: `${theme.colors.primary}15`,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.sm,
  },
  headerInfo: {
    flex: 1,
  },
  title: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textSecondary,
  },
  section: {
    padding: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryCard: {
    backgroundColor: theme.colors.background,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.primary,
  },
  summaryText: {
    fontSize: theme.typography.sizes.md,
    color: theme.colors.text,
    lineHeight: 24,
  },
  alertCard: {
    backgroundColor: `${theme.colors.warning}15`,
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.sm,
    marginBottom: theme.spacing.xs,
    borderLeftWidth: 3,
    borderLeftColor: theme.colors.warning,
  },
  alertText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text,
    fontWeight: theme.typography.weights.medium,
  },
  findingItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.sm,
  },
  findingText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text,
    marginLeft: theme.spacing.sm,
    flex: 1,
    lineHeight: 20,
  },
  trendCard: {
    backgroundColor: `${theme.colors.accent}15`,
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.sm,
    borderLeftWidth: 3,
    borderLeftColor: theme.colors.accent,
  },
  trendText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text,
    fontStyle: 'italic',
  },
  recommendationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.sm,
  },
  recommendationBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: theme.colors.secondary,
    marginTop: 8,
    marginRight: theme.spacing.sm,
  },
  recommendationText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text,
    flex: 1,
    lineHeight: 20,
  },
  disclaimer: {
    backgroundColor: `${theme.colors.textLight}10`,
    margin: theme.spacing.md,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
  },
  disclaimerText: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
});