import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus, X, User } from 'lucide-react-native';
import { theme } from '@/constants/theme';
import { FamilyMember } from '@/types/health';
import { HealthService } from '@/services/healthService';
import { FamilyMemberCard } from '@/components/FamilyMemberCard';
import { router } from 'expo-router';

export default function FamilyScreen() {
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newMember, setNewMember] = useState({
    name: '',
    relationship: '',
    age: ''
  });
  const healthService = new HealthService();

  useEffect(() => {
    loadFamilyMembers();
  }, []);

  const loadFamilyMembers = async () => {
    const members = await healthService.getFamilyMembers();
    setFamilyMembers(members);
  };

  const addFamilyMember = async () => {
    if (!newMember.name || !newMember.relationship || !newMember.age) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const member = await healthService.addFamilyMember({
      name: newMember.name,
      relationship: newMember.relationship,
      age: parseInt(newMember.age),
      vitals: {
        lastUpdated: new Date()
      },
      medications: [],
      appointments: [],
      emergencyContacts: []
    });

    setFamilyMembers([...familyMembers, member]);
    setShowAddModal(false);
    setNewMember({ name: '', relationship: '', age: '' });
  };

  const navigateToMemberProfile = (memberId: string) => {
    router.push(`/member/${memberId}`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Family Health</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => setShowAddModal(true)}
        >
          <Plus color={theme.colors.background} size={24} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {familyMembers.map((member) => (
            <FamilyMemberCard
              key={member.id}
              member={member}
              onPress={() => navigateToMemberProfile(member.id)}
            />
          ))}
        </View>
      </ScrollView>

      {/* Add Member Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Family Member</Text>
            <TouchableOpacity onPress={() => setShowAddModal(false)}>
              <X color={theme.colors.textSecondary} size={24} />
            </TouchableOpacity>
          </View>

          <View style={styles.modalContent}>
            <View style={styles.avatarPlaceholder}>
              <User color={theme.colors.primary} size={48} />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Name</Text>
              <TextInput
                style={styles.input}
                value={newMember.name}
                onChangeText={(text) => setNewMember({...newMember, name: text})}
                placeholder="Enter full name"
                placeholderTextColor={theme.colors.textLight}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Relationship</Text>
              <TextInput
                style={styles.input}
                value={newMember.relationship}
                onChangeText={(text) => setNewMember({...newMember, relationship: text})}
                placeholder="e.g., Dad, Mom, Son, Daughter"
                placeholderTextColor={theme.colors.textLight}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Age</Text>
              <TextInput
                style={styles.input}
                value={newMember.age}
                onChangeText={(text) => setNewMember({...newMember, age: text})}
                placeholder="Age in years"
                keyboardType="numeric"
                placeholderTextColor={theme.colors.textLight}
              />
            </View>

            <TouchableOpacity style={styles.addMemberButton} onPress={addFamilyMember}>
              <Text style={styles.addMemberButtonText}>Add Family Member</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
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
  addButton: {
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
  modalContainer: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  modalTitle: {
    fontSize: theme.typography.sizes.lg,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.text,
  },
  modalContent: {
    flex: 1,
    padding: theme.spacing.md,
  },
  avatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: theme.borderRadius.full,
    backgroundColor: `${theme.colors.primary}15`,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: theme.spacing.xl,
    borderWidth: 3,
    borderColor: theme.colors.primary,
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
    backgroundColor: theme.colors.background,
  },
  addMemberButton: {
    backgroundColor: theme.colors.primary,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    marginTop: theme.spacing.xl,
  },
  addMemberButtonText: {
    fontSize: theme.typography.sizes.md,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.background,
  },
});