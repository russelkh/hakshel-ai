import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Brain, Plus, Activity, Bell, TrendingUp } from 'lucide-react-native';
import { theme } from '@/constants/theme';
import { FamilyMember } from '@/types/health';
import { HealthService } from '@/services/healthService';
import { FamilyMemberCard } from '@/components/FamilyMemberCard';
import { router } from 'expo-router';

export default function DashboardScreen() {
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const healthService = new HealthService();

  useEffect(() => {
    loadFamilyMembers();
  }, []);

  const loadFamilyMembers = async () => {
    const members = await healthService.getFamilyMembers();
    setFamilyMembers(members);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadFamilyMembers();
    setRefreshing(false);
  };

  const navigateToMemberProfile = (memberId: string) => {
    router.push(`/member/${memberId}`);
  };

  const getHealthOverview = () => {
    const totalMembers = familyMembers.length;
    const membersWithRecentVitals = familyMembers.filter(
      member => new Date().getTime() - member.vitals.lastUpdated.getTime() < 24 * 60 * 60 * 1000
    ).length;
    const upcomingAppointments = familyMembers.reduce(
      (total, member) => total + member.appointments.length, 0
    );
    const activeMedications = familyMembers.reduce(
      (total, member) => total + member.medications.length, 0
    );

    return {
      totalMembers,
      membersWithRecentVitals,
      upcomingAppointments,
      activeMedications
    };
  };

  const overview = getHealthOverview();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good morning! ☀️</Text>
            <Text style={styles.subtitle}>Here's your family's health overview</Text>
          </View>
          <TouchableOpacity style={styles.notificationButton}>
            <Bell color={theme.colors.textSecondary} size={24} />
          </TouchableOpacity>
        </View>

        {/* AI Nurse Message */}
        <View style={styles.aiMessageCard}>
          <View style={styles.aiAvatar}>
            <Brain color={theme.colors.primary} size={28} />
          </View>
          <View style={styles.aiMessageContent}>
            <Text style={styles.aiMessage}>
              All family vitals are looking stable today! 
              {overview.upcomingAppointments > 0 && ` You have ${overview.upcomingAppointments} upcoming appointment${overview.upcomingAppointments !== 1 ? 's' : ''}.`}
            </Text>
          </View>
        </View>

        {/* Health Overview Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <Activity color={theme.colors.success} size={20} />
            </View>
            <Text style={styles.statNumber}>{overview.membersWithRecentVitals}/{overview.totalMembers}</Text>
            <Text style={styles.statLabel}>Recent Vitals</Text>
          </View>
          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <TrendingUp color={theme.colors.accent} size={20} />
            </View>
            <Text style={styles.statNumber}>{overview.activeMedications}</Text>
            <Text style={styles.statLabel}>Active Meds</Text>
          </View>
          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <Bell color={theme.colors.primary} size={20} />
            </View>
            <Text style={styles.statNumber}>{overview.upcomingAppointments}</Text>
            <Text style={styles.statLabel}>Appointments</Text>
          </View>
        </View>

        {/* Family Members */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Family Members</Text>
            <TouchableOpacity 
              style={styles.addButton}
              onPress={() => router.push('/family')}
            >
              <Plus color={theme.colors.primary} size={20} />
            </TouchableOpacity>
          </View>

          {familyMembers.map((member) => (
            <FamilyMemberCard
              key={member.id}
              member={member}
              onPress={() => navigateToMemberProfile(member.id)}
            />
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity 
              style={[styles.actionCard, styles.primaryAction]}
              onPress={() => router.push('/scan-document')}
            >
              <Text style={styles.actionText}>📄 Scan Document</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.actionCard, styles.secondaryAction]}
              onPress={() => router.push('/symptoms')}
            >
              <Text style={[styles.actionText, styles.secondaryActionText]}>🩺 Check Symptoms</Text>
            </TouchableOpacity>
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
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.md,
    paddingTop: theme.spacing.sm,
  },
  greeting: {
    fontSize: theme.typography.sizes.title,
    fontFamily: 'Inter-Bold',
    color: theme.colors.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: theme.typography.sizes.md,
    fontFamily: 'Inter-Regular',
    color: theme.colors.textSecondary,
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  aiMessageCard: {
    backgroundColor: `${theme.colors.primary}15`,
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.primary,
  },
  aiAvatar: {
    width: 48,
    height: 48,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.sm,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  aiMessageContent: {
    flex: 1,
  },
  aiMessage: {
    fontSize: theme.typography.sizes.md,
    fontFamily: 'Inter-Medium',
    color: theme.colors.text,
    lineHeight: 22,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginHorizontal: theme.spacing.xs,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.xs,
  },
  statNumber: {
    fontSize: theme.typography.sizes.xl,
    fontFamily: 'Inter-Bold',
    color: theme.colors.text,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: theme.typography.sizes.xs,
    fontFamily: 'Inter-Regular',
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  section: {
    paddingHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  sectionTitle: {
    fontSize: theme.typography.sizes.lg,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.text,
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: theme.borderRadius.full,
    backgroundColor: `${theme.colors.primary}15`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  actionCard: {
    flex: 1,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 60,
  },
  primaryAction: {
    backgroundColor: theme.colors.primary,
  },
  secondaryAction: {
    backgroundColor: theme.colors.background,
    borderWidth: 2,
    borderColor: theme.colors.border,
  },
  actionText: {
    fontSize: theme.typography.sizes.md,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.background,
  },
  secondaryActionText: {
    color: theme.colors.text,
  },
});