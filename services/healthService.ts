import AsyncStorage from '@react-native-async-storage/async-storage';
import uuid from 'react-native-uuid';
import { FamilyMember, HealthVitals, AIAnalysis } from '@/types/health';

export class HealthService {
  private static readonly FAMILY_MEMBERS_KEY = 'family_members';
  private static readonly ANALYSES_KEY = 'ai_analyses';

  async getFamilyMembers(): Promise<FamilyMember[]> {
    try {
      const data = await AsyncStorage.getItem(HealthService.FAMILY_MEMBERS_KEY);
      if (data) {
        const members = JSON.parse(data);
        // Convert date strings back to Date objects
        return members.map((member: any) => ({
          ...member,
          vitals: {
            ...member.vitals,
            lastUpdated: new Date(member.vitals.lastUpdated)
          },
          medications: member.medications?.map((med: any) => ({
            ...med,
            nextDue: new Date(med.nextDue)
          })) || [],
          appointments: member.appointments?.map((apt: any) => ({
            ...apt,
            date: new Date(apt.date)
          })) || []
        }));
      }
      return this.getDefaultFamilyMembers();
    } catch (error) {
      return this.getDefaultFamilyMembers();
    }
  }

  async saveFamilyMembers(members: FamilyMember[]): Promise<void> {
    await AsyncStorage.setItem(HealthService.FAMILY_MEMBERS_KEY, JSON.stringify(members));
  }

  async addFamilyMember(member: Omit<FamilyMember, 'id'>): Promise<FamilyMember> {
    const newMember: FamilyMember = {
      ...member,
      id: uuid.v4() as string
    };
    
    const members = await this.getFamilyMembers();
    members.push(newMember);
    await this.saveFamilyMembers(members);
    
    return newMember;
  }

  async updateMemberVitals(memberId: string, vitals: Partial<HealthVitals>): Promise<void> {
    const members = await this.getFamilyMembers();
    const memberIndex = members.findIndex(m => m.id === memberId);
    
    if (memberIndex >= 0) {
      members[memberIndex].vitals = {
        ...members[memberIndex].vitals,
        ...vitals,
        lastUpdated: new Date()
      };
      await this.saveFamilyMembers(members);
    }
  }

  async saveAnalysis(analysis: Omit<AIAnalysis, 'id'>): Promise<AIAnalysis> {
    const newAnalysis: AIAnalysis = {
      ...analysis,
      id: uuid.v4() as string
    };

    try {
      const existing = await AsyncStorage.getItem(HealthService.ANALYSES_KEY);
      const analyses = existing ? JSON.parse(existing) : [];
      analyses.push(newAnalysis);
      await AsyncStorage.setItem(HealthService.ANALYSES_KEY, JSON.stringify(analyses));
    } catch (error) {
      console.error('Failed to save analysis:', error);
    }

    return newAnalysis;
  }

  async getAnalysesForMember(memberId: string): Promise<AIAnalysis[]> {
    try {
      const data = await AsyncStorage.getItem(HealthService.ANALYSES_KEY);
      if (data) {
        const analyses = JSON.parse(data);
        return analyses
          .filter((analysis: AIAnalysis) => analysis.memberId === memberId)
          .map((analysis: any) => ({
            ...analysis,
            createdAt: new Date(analysis.createdAt)
          }));
      }
      return [];
    } catch (error) {
      return [];
    }
  }

  private getDefaultFamilyMembers(): FamilyMember[] {
    return [
      {
        id: '1',
        name: 'Sarah Johnson',
        relationship: 'Mom',
        age: 42,
        vitals: {
          heartRate: 72,
          bloodPressure: { systolic: 118, diastolic: 76 },
          weight: 65,
          lastUpdated: new Date()
        },
        medications: [
          {
            id: '1',
            name: 'Multivitamin',
            dosage: '1 tablet',
            frequency: 'Daily',
            nextDue: new Date(Date.now() + 2 * 60 * 60 * 1000),
            color: '#FF9500'
          }
        ],
        appointments: [
          {
            id: '1',
            title: 'Annual Checkup',
            doctor: 'Dr. Smith',
            date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            type: 'checkup'
          }
        ],
        emergencyContacts: [
          {
            id: '1',
            name: 'Michael Johnson',
            relationship: 'Spouse',
            phone: '+1-555-0123',
            priority: 1
          }
        ]
      },
      {
        id: '2',
        name: 'Michael Johnson',
        relationship: 'Dad',
        age: 45,
        vitals: {
          heartRate: 68,
          bloodPressure: { systolic: 125, diastolic: 82 },
          weight: 82,
          lastUpdated: new Date()
        },
        medications: [],
        appointments: [],
        emergencyContacts: [
          {
            id: '1',
            name: 'Sarah Johnson',
            relationship: 'Spouse',
            phone: '+1-555-0124',
            priority: 1
          }
        ]
      },
      {
        id: '3',
        name: 'Ella Johnson',
        relationship: 'Daughter',
        age: 8,
        vitals: {
          heartRate: 88,
          weight: 28,
          lastUpdated: new Date()
        },
        medications: [],
        appointments: [
          {
            id: '2',
            title: 'Pediatric Checkup',
            doctor: 'Dr. Williams',
            date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
            type: 'checkup'
          }
        ],
        emergencyContacts: [
          {
            id: '1',
            name: 'Sarah Johnson',
            relationship: 'Mother',
            phone: '+1-555-0124',
            priority: 1
          }
        ]
      }
    ];
  }
}