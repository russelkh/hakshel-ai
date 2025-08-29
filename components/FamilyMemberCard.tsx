import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { User, Heart, Activity, Calendar } from 'lucide-react-native';
import { FamilyMember } from '@/types/health';
import { theme } from '@/constants/theme';
import { format } from 'date-fns';

interface FamilyMemberCardProps {
  member: FamilyMember;
  onPress: () => void;
}

export function FamilyMemberCard({ member, onPress }: FamilyMemberCardProps) {
  const hasUpcomingAppointment = member.appointments.length > 0;
  const nextAppointment = hasUpcomingAppointment 
    ? member.appointments.sort((a, b) => a.date.getTime() - b.date.getTime())[0]
    : null;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          {member.avatar ? (
            <Image source={{ uri: member.avatar }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <User color={theme.colors.primary} size={24} />
            </View>
          )}
        </View>
        <View style={styles.memberInfo}>
          <Text style={styles.name}>{member.name}</Text>
          <Text style={styles.relationship}>{member.relationship} • {member.age} years</Text>
        </View>
      </View>

      <View style={styles.vitals}>
        {member.vitals.heartRate && (
          <View style={styles.vital}>
            <Heart color={theme.colors.error} size={16} />
            <Text style={styles.vitalText}>{member.vitals.heartRate} BPM</Text>
          </View>
        )}
        {member.vitals.bloodPressure && (
          <View style={styles.vital}>
            <Activity color={theme.colors.primary} size={16} />
            <Text style={styles.vitalText}>
              {member.vitals.bloodPressure.systolic}/{member.vitals.bloodPressure.diastolic}
            </Text>
          </View>
        )}
        {hasUpcomingAppointment && nextAppointment && (
          <View style={styles.vital}>
            <Calendar color={theme.colors.accent} size={16} />
            <Text style={styles.vitalText}>
              {format(nextAppointment.date, 'MMM d')}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.footer}>
        <Text style={styles.lastUpdate}>
          Updated {format(member.vitals.lastUpdated, 'MMM d, h:mm a')}
        </Text>
        {member.medications.length > 0 && (
          <View style={styles.medicationIndicator}>
            <Text style={styles.medicationText}>
              {member.medications.length} medication{member.medications.length !== 1 ? 's' : ''}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  avatarContainer: {
    marginRight: theme.spacing.sm,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: theme.borderRadius.full,
  },
  avatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: theme.colors.primary,
  },
  memberInfo: {
    flex: 1,
  },
  name: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text,
    marginBottom: 2,
  },
  relationship: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textSecondary,
  },
  vitals: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: theme.spacing.sm,
  },
  vital: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: theme.spacing.md,
    marginBottom: theme.spacing.xs,
  },
  vitalText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textSecondary,
    marginLeft: theme.spacing.xs,
    fontWeight: theme.typography.weights.medium,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lastUpdate: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.textLight,
  },
  medicationIndicator: {
    backgroundColor: theme.colors.accent,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs / 2,
    borderRadius: theme.borderRadius.sm,
  },
  medicationText: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.background,
    fontWeight: theme.typography.weights.medium,
  },
});