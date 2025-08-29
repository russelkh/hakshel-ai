import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Heart, Activity, Pill, Calendar, Upload, User, CreditCard as Edit3, Save } from 'lucide-react-native';
import { theme } from '@/constants/theme';
import { FamilyMember, HealthVitals } from '@/types/health';
import { HealthService } from '@/services/healthService';
import { router, useLocalSearchParams } from 'expo-router';
import { format } from 'date-fns';

export default function MemberProfileScreen() {
  const { id } = useLocalSearchParams();
  const [member, setMember] = useState<FamilyMember | null>(null);
  const [editing, setEditing] = useState(false);
  const [editedVitals, setEditedVitals] = useState<Partial<HealthVitals>>({});
  const healthService = new HealthService();

  useEffect(() => {
    loadMember();
  }, [id]);

  const loadMember = async () => {
    const members = await healthService.getFamilyMembers();
    const foundMember = members.find(m => m.id === id);
    if (foundMember) {
      setMember(foundMember);
      setEditedVitals(foundMember.vitals);
    }
  };

  const saveVitals = async () => {
    if (!member) return;
    
    await healthService.updateMemberVitals(member.id, editedVitals);
    setEditing(false);
    loadMember();
    Alert.alert('Success', 'Vitals updated successfully');
  };

  const scanDocument = () => {
    router.push('/scan-document');
  };

  if (!member) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text>Loading...</Text>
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
        <Text style={styles.title}>{member.name}</Text>
        <TouchableOpacity 
          onPress={() => setEditing(!editing)}
          style={styles.editButton}
        >
          {editing ? (
            <Save color={theme.colors.primary} size={20} />
          ) : (
            <Edit3 color={theme.colors.primary} size={20} />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Profile Header */}
          <View style={styles.profileCard}>
            <View style={styles.avatarContainer}>
              {member.avatar ? (
                <Image source={{ uri: member.avatar }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <User color={theme.colors.primary} size={32} />
                </View>
              )}
            </View>
            <Text style={styles.memberName}>{member.name}</Text>
            <Text style={styles.memberDetails}>{member.relationship} • {member.age} years old</Text>
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            <TouchableOpacity style={styles.actionCard} onPress={scanDocument}>
              <Upload color={theme.colors.primary} size={24} />
              <Text style={styles.actionText}>Scan Report</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionCard}>
              <Calendar color={theme.colors.secondary} size={24} />
              <Text style={styles.actionText}>Appointments</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionCard}>
              <Pill color={theme.colors.accent} size={24} />
              <Text style={styles.actionText}>Medications</Text>
            </TouchableOpacity>
          </View>

          {/* Health Vitals */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Health Vitals</Text>
              {editing && (
                <TouchableOpacity onPress={saveVitals} style={styles.saveButton}>
                  <Text style={styles.saveButtonText}>Save</Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.vitalsGrid}>
              {/* Heart Rate */}
              <View style={styles.vitalCard}>
                <View style={styles.vitalHeader}>
                  <Heart color={theme.colors.error} size={20} />
                  <Text style={styles.vitalLabel}>Heart Rate</Text>
                </View>
                {editing ? (
                  <TextInput
                    style={styles.vitalInput}
                    value={editedVitals.heartRate?.toString() || ''}
                    onChangeText={(text) => setEditedVitals({
                      ...editedVitals,
                      heartRate: parseInt(text) || undefined
                    })}
                    placeholder="BPM"
                    keyboardType="numeric"
                  />
                ) : (
                  <>
                    <Text style={styles.vitalValue}>
                      {member.vitals.heartRate || '--'} BPM
                    </Text>
                    <Text style={styles.vitalStatus}>Normal</Text>
                  </>
                )}
              </View>

              {/* Blood Pressure */}
              <View style={styles.vitalCard}>
                <View style={styles.vitalHeader}>
                  <Activity color={theme.colors.primary} size={20} />
                  <Text style={styles.vitalLabel}>Blood Pressure</Text>
                </View>
                {editing ? (
                  <View style={styles.bloodPressureInputs}>
                    <TextInput
                      style={styles.bpInput}
                      value={editedVitals.bloodPressure?.systolic?.toString() || ''}
                      onChangeText={(text) => setEditedVitals({
                        ...editedVitals,
                        bloodPressure: {
                          ...editedVitals.bloodPressure,
                          systolic: parseInt(text) || 0,
                          diastolic: editedVitals.bloodPressure?.diastolic || 0
                        }
                      })}
                      placeholder="Sys"
                      keyboardType="numeric"
                    />
                    <Text style={styles.bpSeparator}>/</Text>
                    <TextInput
                      style={styles.bpInput}
                      value={editedVitals.bloodPressure?.diastolic?.toString() || ''}
                      onChangeText={(text) => setEditedVitals({
                        ...editedVitals,
                        bloodPressure: {
                          systolic: editedVitals.bloodPressure?.systolic || 0,
                          diastolic: parseInt(text) || 0
                        }
                      })}
                      placeholder="Dia"
                      keyboardType="numeric"
                    />
                  </View>
                ) : (
                  <>
                    <Text style={styles.vitalValue}>
                      {member.vitals.bloodPressure 
                        ? `${member.vitals.bloodPressure.systolic}/${member.vitals.bloodPressure.diastolic}`
                        : '--/--'
                      } mmHg
                    </Text>
                    <Text style={styles.vitalStatus}>Normal</Text>
                  </>
                )}
              </View>

              {/* Weight */}
              <View style={styles.vitalCard}>
                <View style={styles.vitalHeader}>
                  <Activity color={theme.colors.secondary} size={20} />
                  <Text style={styles.vitalLabel}>Weight</Text>
                </View>
                {editing ? (
                  <TextInput
                    style={styles.vitalInput}
                    value={editedVitals.weight?.toString() || ''}
                    onChangeText={(text) => setEditedVitals({
                      ...editedVitals,
                      weight: parseFloat(text) || undefined
                    })}
                    placeholder="kg"
                    keyboardType="numeric"
                  />
                ) : (
                  <>
                    <Text style={styles.vitalValue}>
                      {member.vitals.weight || '--'} kg
                    </Text>
                    <Text style={styles.vitalStatus}>Stable</Text>
                  </>
                )}
              </View>

              {/* Blood Glucose */}
              <View style={styles.vitalCard}>
                <View style={styles.vitalHeader}>
                  <Activity color={theme.colors.accent} size={20} />
                  <Text style={styles.vitalLabel}>Blood Glucose</Text>
                </View>
                {editing ? (
                  <TextInput
                    style={styles.vitalInput}
                    value={editedVitals.bloodGlucose?.toString() || ''}
                    onChangeText={(text) => setEditedVitals({
                      ...editedVitals,
                      bloodGlucose: parseInt(text) || undefined
                    })}
                    placeholder="mg/dL"
                    keyboardType="numeric"
                  />
                ) : (
                  <>
                    <Text style={styles.vitalValue}>
                      {member.vitals.bloodGlucose || '--'} mg/dL
                    </Text>
                    <Text style={styles.vitalStatus}>--</Text>
                  </>
                )}
              </View>
            </View>

            <Text style={styles.lastUpdated}>
              Last updated: {format(member.vitals.lastUpdated, 'MMM d, yyyy h:mm a')}
            </Text>
          </View>

          {/* Recent Activity */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            
            <View style={styles.activityCard}>
              <Text style={styles.activityText}>No recent health reports analyzed</Text>
              <TouchableOpacity style={styles.uploadButton} onPress={scanDocument}>
                <Upload color={theme.colors.primary} size={16} />
                <Text style={styles.uploadButtonText}>Upload First Report</Text>
              </TouchableOpacity>
            </View>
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
  editButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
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
  scrollView: {
    flex: 1,
  },
  content: {
    padding: theme.spacing.md,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileCard: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.xl,
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  avatarContainer: {
    marginBottom: theme.spacing.md,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: theme.borderRadius.full,
  },
  avatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: theme.borderRadius.full,
    backgroundColor: `${theme.colors.primary}15`,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: theme.colors.primary,
  },
  memberName: {
    fontSize: theme.typography.sizes.xl,
    fontFamily: 'Inter-Bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  memberDetails: {
    fontSize: theme.typography.sizes.md,
    fontFamily: 'Inter-Regular',
    color: theme.colors.textSecondary,
  },
  quickActions: {
    flexDirection: 'row',
    marginBottom: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  actionCard: {
    flex: 1,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  actionText: {
    fontSize: theme.typography.sizes.sm,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.text,
    marginTop: theme.spacing.xs,
  },
  section: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: theme.typography.sizes.lg,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.text,
  },
  saveButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
  },
  saveButtonText: {
    fontSize: theme.typography.sizes.sm,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.background,
  },
  vitalsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  vitalCard: {
    width: '48%',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
  },
  vitalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  vitalLabel: {
    fontSize: theme.typography.sizes.sm,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.text,
    marginLeft: theme.spacing.xs,
  },
  vitalValue: {
    fontSize: theme.typography.sizes.xl,
    fontFamily: 'Inter-Bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  vitalStatus: {
    fontSize: theme.typography.sizes.xs,
    fontFamily: 'Inter-Medium',
    color: theme.colors.success,
  },
  vitalInput: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.sm,
    padding: theme.spacing.sm,
    fontSize: theme.typography.sizes.md,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.text,
    backgroundColor: theme.colors.background,
  },
  bloodPressureInputs: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bpInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.sm,
    padding: theme.spacing.sm,
    fontSize: theme.typography.sizes.md,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.text,
    backgroundColor: theme.colors.background,
    textAlign: 'center',
  },
  bpSeparator: {
    fontSize: theme.typography.sizes.lg,
    fontFamily: 'Inter-Bold',
    color: theme.colors.text,
    marginHorizontal: theme.spacing.xs,
  },
  lastUpdated: {
    fontSize: theme.typography.sizes.xs,
    fontFamily: 'Inter-Regular',
    color: theme.colors.textLight,
    textAlign: 'center',
    marginTop: theme.spacing.md,
  },
  activityCard: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xl,
  },
  activityText: {
    fontSize: theme.typography.sizes.md,
    fontFamily: 'Inter-Regular',
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.md,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${theme.colors.primary}15`,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
  },
  uploadButtonText: {
    fontSize: theme.typography.sizes.sm,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.primary,
    marginLeft: theme.spacing.xs,
  },
});