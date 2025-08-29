import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TriangleAlert as AlertTriangle, Phone, Users, FileText, Navigation, Clock } from 'lucide-react-native';
import { theme } from '@/constants/theme';
import { FamilyMember } from '@/types/health';
import { HealthService } from '@/services/healthService';
import { LinearGradient } from 'expo-linear-gradient';

export default function EmergencyScreen() {
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [emergencyMode, setEmergencyMode] = useState(false);
  const healthService = new HealthService();

  useEffect(() => {
    loadFamilyMembers();
  }, []);

  const loadFamilyMembers = async () => {
    const members = await healthService.getFamilyMembers();
    setFamilyMembers(members);
  };

  const activateEmergencyMode = () => {
    Alert.alert(
      'Activate Emergency Mode',
      'This will compile and share critical health information with your emergency contacts. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Activate', 
          style: 'destructive',
          onPress: () => setEmergencyMode(true)
        }
      ]
    );
  };

  const call911 = () => {
    Alert.alert(
      'Emergency Call',
      'This will dial emergency services. Continue?',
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

  const callEmergencyContact = (phone: string, name: string) => {
    Alert.alert(
      'Call Emergency Contact',
      `Call ${name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Call', 
          onPress: () => Linking.openURL(`tel:${phone}`)
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {!emergencyMode ? (
          // Normal Emergency Preparation Mode
          <>
            <View style={styles.header}>
              <AlertTriangle color={theme.colors.warning} size={32} />
              <Text style={styles.title}>Emergency Center</Text>
              <Text style={styles.subtitle}>Quick access to emergency features and contacts</Text>
            </View>

            {/* Emergency Actions */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Emergency Actions</Text>
              
              <TouchableOpacity style={styles.emergencyButton} onPress={activateEmergencyMode}>
                <LinearGradient
                  colors={[theme.colors.emergency, theme.colors.emergencyDark]}
                  style={styles.emergencyButtonGradient}
                >
                  <AlertTriangle color={theme.colors.background} size={24} />
                  <Text style={styles.emergencyButtonText}>ACTIVATE EMERGENCY MODE</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity style={styles.call911Button} onPress={call911}>
                <Phone color={theme.colors.background} size={20} />
                <Text style={styles.call911Text}>CALL 911</Text>
              </TouchableOpacity>
            </View>

            {/* Emergency Contacts */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Emergency Contacts</Text>
              
              {familyMembers.map((member) => 
                member.emergencyContacts.map((contact) => (
                  <TouchableOpacity
                    key={`${member.id}-${contact.id}`}
                    style={styles.contactCard}
                    onPress={() => callEmergencyContact(contact.phone, contact.name)}
                  >
                    <View style={styles.contactInfo}>
                      <Text style={styles.contactName}>{contact.name}</Text>
                      <Text style={styles.contactDetails}>
                        {contact.relationship} of {member.name} • {contact.phone}
                      </Text>
                    </View>
                    <Phone color={theme.colors.primary} size={20} />
                  </TouchableOpacity>
                ))
              )}
            </View>

            {/* Medical Information Summary */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Medical Information Ready</Text>
              
              {familyMembers.map((member) => (
                <View key={member.id} style={styles.medicalCard}>
                  <Text style={styles.memberName}>{member.name}</Text>
                  <View style={styles.medicalStats}>
                    <View style={styles.medicalStat}>
                      <FileText color={theme.colors.textSecondary} size={16} />
                      <Text style={styles.medicalStatText}>
                        {member.medications.length} Medication{member.medications.length !== 1 ? 's' : ''}
                      </Text>
                    </View>
                    <View style={styles.medicalStat}>
                      <Clock color={theme.colors.textSecondary} size={16} />
                      <Text style={styles.medicalStatText}>
                        Last vitals: {format(member.vitals.lastUpdated, 'MMM d')}
                      </Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </>
        ) : (
          // Emergency Mode Activated
          <View style={styles.emergencyModeContainer}>
            <View style={styles.emergencyHeader}>
              <AlertTriangle color={theme.colors.background} size={48} />
              <Text style={styles.emergencyTitle}>EMERGENCY MODE ACTIVE</Text>
              <Text style={styles.emergencySubtitle}>
                Critical health information has been compiled and shared
              </Text>
            </View>

            <View style={styles.emergencyActions}>
              <TouchableOpacity style={styles.call911ButtonLarge} onPress={call911}>
                <Phone color={theme.colors.background} size={32} />
                <Text style={styles.call911TextLarge}>CALL 911</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.deactivateButton}
                onPress={() => setEmergencyMode(false)}
              >
                <Text style={styles.deactivateButtonText}>Deactivate Emergency Mode</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.sharedInfo}>
              <Text style={styles.sharedInfoTitle}>Information Shared:</Text>
              <Text style={styles.sharedInfoText}>
                • Current vitals for all family members{'\n'}
                • Active medications and dosages{'\n'}
                • Recent symptoms and health changes{'\n'}
                • Emergency contact information{'\n'}
                • Location data (if enabled)
              </Text>
            </View>
          </View>
        )}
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
  section: {
    padding: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: theme.typography.sizes.lg,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  emergencyButton: {
    marginBottom: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
  },
  emergencyButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.md,
  },
  emergencyButtonText: {
    fontSize: theme.typography.sizes.lg,
    fontFamily: 'Inter-Bold',
    color: theme.colors.background,
    marginLeft: theme.spacing.sm,
  },
  call911Button: {
    backgroundColor: theme.colors.emergencyDark,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
  },
  call911Text: {
    fontSize: theme.typography.sizes.md,
    fontFamily: 'Inter-Bold',
    color: theme.colors.background,
    marginLeft: theme.spacing.sm,
  },
  contactCard: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: theme.typography.sizes.md,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.text,
    marginBottom: 2,
  },
  contactDetails: {
    fontSize: theme.typography.sizes.sm,
    fontFamily: 'Inter-Regular',
    color: theme.colors.textSecondary,
  },
  medicalCard: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.success,
  },
  memberName: {
    fontSize: theme.typography.sizes.md,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  medicalStats: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  medicalStat: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  medicalStatText: {
    fontSize: theme.typography.sizes.sm,
    fontFamily: 'Inter-Regular',
    color: theme.colors.textSecondary,
    marginLeft: theme.spacing.xs,
  },
  // Emergency Mode Styles
  emergencyModeContainer: {
    flex: 1,
    backgroundColor: theme.colors.emergency,
    padding: theme.spacing.md,
  },
  emergencyHeader: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xl,
  },
  emergencyTitle: {
    fontSize: theme.typography.sizes.hero,
    fontFamily: 'Inter-Bold',
    color: theme.colors.background,
    textAlign: 'center',
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.xs,
  },
  emergencySubtitle: {
    fontSize: theme.typography.sizes.lg,
    fontFamily: 'Inter-Regular',
    color: theme.colors.background,
    textAlign: 'center',
    opacity: 0.9,
  },
  emergencyActions: {
    marginBottom: theme.spacing.xl,
  },
  call911ButtonLarge: {
    backgroundColor: theme.colors.emergencyDark,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.xl,
    borderRadius: theme.borderRadius.lg,
    marginBottom: theme.spacing.md,
  },
  call911TextLarge: {
    fontSize: theme.typography.sizes.xl,
    fontFamily: 'Inter-Bold',
    color: theme.colors.background,
    marginLeft: theme.spacing.sm,
  },
  deactivateButton: {
    borderWidth: 2,
    borderColor: theme.colors.background,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
  },
  deactivateButtonText: {
    fontSize: theme.typography.sizes.md,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.background,
  },
  sharedInfo: {
    backgroundColor: `${theme.colors.background}20`,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
  },
  sharedInfoTitle: {
    fontSize: theme.typography.sizes.lg,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.background,
    marginBottom: theme.spacing.sm,
  },
  sharedInfoText: {
    fontSize: theme.typography.sizes.sm,
    fontFamily: 'Inter-Regular',
    color: theme.colors.background,
    lineHeight: 20,
    opacity: 0.9,
  },
});