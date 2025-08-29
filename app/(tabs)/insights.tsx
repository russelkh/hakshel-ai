import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Brain, TrendingUp, FileText, Plus } from 'lucide-react-native';
import { theme } from '@/constants/theme';
import { AIAnalysis, FamilyMember } from '@/types/health';
import { HealthService } from '@/services/healthService';
import { router } from 'expo-router';
import { format } from 'date-fns';

export default function InsightsScreen() {
  const [analyses, setAnalyses] = useState<(AIAnalysis & { memberName: string })[]>([]);
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const healthService = new HealthService();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const members = await healthService.getFamilyMembers();
    setFamilyMembers(members);

    // Load all analyses for all members
    const allAnalyses = [];
    for (const member of members) {
      const memberAnalyses = await healthService.getAnalysesForMember(member.id);
      for (const analysis of memberAnalyses) {
        allAnalyses.push({
          ...analysis,
          memberName: member.name
        });
      }
    }
    
    // Sort by creation date, most recent first
    allAnalyses.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    setAnalyses(allAnalyses);
  };

  const navigateToAnalysis = (analysis: AIAnalysis & { memberName: string }) => {
    router.push({
      pathname: '/analysis-detail',
      params: { analysisId: analysis.id }
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Health Insights</Text>
        <TouchableOpacity 
          style={styles.scanButton}
          onPress={() => router.push('/scan-document')}
        >
          <Plus color={theme.colors.background} size={20} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* AI Insights Header */}
          <View style={styles.insightsHeader}>
            <View style={styles.aiIcon}>
              <Brain color={theme.colors.primary} size={32} />
            </View>
            <View style={styles.insightsInfo}>
              <Text style={styles.insightsTitle}>AI-Powered Analysis</Text>
              <Text style={styles.insightsSubtitle}>
                Upload medical reports for instant insights and recommendations
              </Text>
            </View>
          </View>

          {/* Recent Analyses */}
          {analyses.length === 0 ? (
            <View style={styles.emptyState}>
              <FileText color={theme.colors.textLight} size={64} />
              <Text style={styles.emptyTitle}>No Reports Analyzed Yet</Text>
              <Text style={styles.emptySubtitle}>
                Upload your first medical report to get started with AI insights
              </Text>
              <TouchableOpacity 
                style={styles.uploadButton}
                onPress={() => router.push('/scan-document')}
              >
                <Text style={styles.uploadButtonText}>Upload Report</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.analysesSection}>
              <Text style={styles.sectionTitle}>Recent Analyses</Text>
              
              {analyses.map((analysis) => (
                <TouchableOpacity 
                  key={analysis.id}
                  style={styles.analysisCard}
                  onPress={() => navigateToAnalysis(analysis)}
                >
                  <View style={styles.analysisHeader}>
                    <View style={styles.analysisIcon}>
                      <Brain color={theme.colors.primary} size={20} />
                    </View>
                    <View style={styles.analysisInfo}>
                      <Text style={styles.analysisTitle}>
                        {analysis.documentType} Analysis
                      </Text>
                      <Text style={styles.analysisSubtitle}>
                        {analysis.memberName} • {format(analysis.createdAt, 'MMM d, h:mm a')}
                      </Text>
                    </View>
                    <View style={styles.statusIndicator}>
                      {analysis.alerts.length > 0 ? (
                        <View style={styles.alertBadge}>
                          <Text style={styles.alertBadgeText}>{analysis.alerts.length}</Text>
                        </View>
                      ) : (
                        <View style={styles.normalBadge} />
                      )}
                    </View>
                  </View>
                  
                  <Text style={styles.analysisPreview} numberOfLines={2}>
                    {analysis.summary}
                  </Text>

                  {analysis.recommendations.length > 0 && (
                    <View style={styles.recommendationsPreview}>
                      <TrendingUp color={theme.colors.success} size={16} />
                      <Text style={styles.recommendationsText}>
                        {analysis.recommendations.length} recommendation{analysis.recommendations.length !== 1 ? 's' : ''} available
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.md,
    backgroundColor: theme.colors.background,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  title: {
    fontSize: theme.typography.sizes.title,
    fontFamily: 'Inter-Bold',
    color: theme.colors.text,
  },
  scanButton: {
    width: 44,
    height: 44,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: theme.spacing.md,
  },
  insightsHeader: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    marginBottom: theme.spacing.md,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  aiIcon: {
    width: 64,
    height: 64,
    borderRadius: theme.borderRadius.full,
    backgroundColor: `${theme.colors.primary}15`,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
  },
  insightsInfo: {
    flex: 1,
  },
  insightsTitle: {
    fontSize: theme.typography.sizes.lg,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.text,
    marginBottom: 4,
  },
  insightsSubtitle: {
    fontSize: theme.typography.sizes.sm,
    fontFamily: 'Inter-Regular',
    color: theme.colors.textSecondary,
    lineHeight: 20,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xxl,
  },
  emptyTitle: {
    fontSize: theme.typography.sizes.lg,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.text,
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.xs,
  },
  emptySubtitle: {
    fontSize: theme.typography.sizes.sm,
    fontFamily: 'Inter-Regular',
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.xl,
    lineHeight: 20,
  },
  uploadButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
  },
  uploadButtonText: {
    fontSize: theme.typography.sizes.md,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.background,
  },
  analysesSection: {
    marginTop: theme.spacing.sm,
  },
  sectionTitle: {
    fontSize: theme.typography.sizes.lg,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  analysisCard: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  analysisHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  analysisIcon: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.full,
    backgroundColor: `${theme.colors.primary}15`,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.sm,
  },
  analysisInfo: {
    flex: 1,
  },
  analysisTitle: {
    fontSize: theme.typography.sizes.md,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.text,
  },
  analysisSubtitle: {
    fontSize: theme.typography.sizes.sm,
    fontFamily: 'Inter-Regular',
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  statusIndicator: {
    marginLeft: theme.spacing.sm,
  },
  alertBadge: {
    width: 24,
    height: 24,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.warning,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertBadgeText: {
    fontSize: theme.typography.sizes.xs,
    fontFamily: 'Inter-Bold',
    color: theme.colors.background,
  },
  normalBadge: {
    width: 12,
    height: 12,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.success,
  },
  analysisPreview: {
    fontSize: theme.typography.sizes.sm,
    fontFamily: 'Inter-Regular',
    color: theme.colors.text,
    lineHeight: 20,
    marginBottom: theme.spacing.sm,
  },
  recommendationsPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${theme.colors.success}10`,
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.sm,
  },
  recommendationsText: {
    fontSize: theme.typography.sizes.sm,
    fontFamily: 'Inter-Medium',
    color: theme.colors.success,
    marginLeft: theme.spacing.xs,
  },
});