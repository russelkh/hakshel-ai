import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Camera, Image, FileText, ArrowLeft, Upload, Zap } from 'lucide-react-native';
import { theme } from '@/constants/theme';
import { OCRService } from '@/services/ocrService';
import { AIService } from '@/services/aiService';
import { HealthService } from '@/services/healthService';
import { router } from 'expo-router';

export default function ScanDocumentScreen() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('');
  
  const ocrService = new OCRService();
  const aiService = new AIService();
  const healthService = new HealthService();

  const scanWithCamera = async () => {
    setIsProcessing(true);
    setProcessingStep('Taking photo...');

    try {
      const result = await ocrService.scanDocument();
      
      if (!result.success) {
        Alert.alert('Error', result.error || 'Failed to scan document');
        return;
      }

      await processDocument(result.text!);
    } catch (error) {
      Alert.alert('Error', 'Failed to process document');
    } finally {
      setIsProcessing(false);
      setProcessingStep('');
    }
  };

  const selectFromGallery = async () => {
    setIsProcessing(true);
    setProcessingStep('Selecting image...');

    try {
      const result = await ocrService.selectFromGallery();
      
      if (!result.success) {
        Alert.alert('Error', result.error || 'Failed to process image');
        return;
      }

      await processDocument(result.text!);
    } catch (error) {
      Alert.alert('Error', 'Failed to process document');
    } finally {
      setIsProcessing(false);
      setProcessingStep('');
    }
  };

  const processDocument = async (extractedText: string) => {
    setProcessingStep('Extracting text...');
    
    // Short delay to show extraction step
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setProcessingStep('Analyzing with AI...');
    
    const analysisResult = await aiService.analyzeDocument(extractedText);
    
    if (!analysisResult.success) {
      Alert.alert('Error', 'Failed to analyze document');
      return;
    }

    // Save the analysis (for demo, we'll associate with first family member)
    const familyMembers = await healthService.getFamilyMembers();
    if (familyMembers.length > 0) {
      await healthService.saveAnalysis({
        documentType: 'Medical Report',
        extractedText,
        analysis: JSON.stringify(analysisResult.analysis),
        summary: analysisResult.analysis?.summary || '',
        recommendations: analysisResult.analysis?.recommendations || [],
        alerts: analysisResult.analysis?.alerts || [],
        createdAt: new Date(),
        memberId: familyMembers[0].id
      });
    }

    setProcessingStep('Complete!');
    
    // Navigate to results
    setTimeout(() => {
      router.replace('/analysis-results');
    }, 1000);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft color={theme.colors.text} size={24} />
        </TouchableOpacity>
        <Text style={styles.title}>Scan Document</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.content}>
        {!isProcessing ? (
          <>
            <View style={styles.instructionsCard}>
              <FileText color={theme.colors.primary} size={48} />
              <Text style={styles.instructionsTitle}>Upload Medical Report</Text>
              <Text style={styles.instructionsText}>
                Take a photo or select an image of your medical report, lab results, 
                or prescription. Our AI will extract and analyze the information.
              </Text>
            </View>

            <View style={styles.optionsContainer}>
              <TouchableOpacity style={styles.optionButton} onPress={scanWithCamera}>
                <View style={styles.optionIcon}>
                  <Camera color={theme.colors.primary} size={32} />
                </View>
                <Text style={styles.optionTitle}>Take Photo</Text>
                <Text style={styles.optionDescription}>Use camera to capture document</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.optionButton} onPress={selectFromGallery}>
                <View style={styles.optionIcon}>
                  <Image color={theme.colors.secondary} size={32} />
                </View>
                <Text style={styles.optionTitle}>Choose from Gallery</Text>
                <Text style={styles.optionDescription}>Select existing photo</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.tipCard}>
              <Text style={styles.tipTitle}>💡 Tips for Best Results</Text>
              <Text style={styles.tipText}>
                • Ensure good lighting{'\n'}
                • Keep document flat and in frame{'\n'}
                • Avoid shadows or glare{'\n'}
                • Use high resolution if possible
              </Text>
            </View>
          </>
        ) : (
          <View style={styles.processingContainer}>
            <View style={styles.processingIcon}>
              <Zap color={theme.colors.primary} size={48} />
            </View>
            <Text style={styles.processingTitle}>Processing Document</Text>
            <Text style={styles.processingStep}>{processingStep}</Text>
            <ActivityIndicator 
              size="large" 
              color={theme.colors.primary} 
              style={styles.loader}
            />
            <Text style={styles.processingNote}>
              This may take a few moments while we extract and analyze your document...
            </Text>
          </View>
        )}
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
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    padding: theme.spacing.md,
  },
  instructionsCard: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.xl,
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  instructionsTitle: {
    fontSize: theme.typography.sizes.xl,
    fontFamily: 'Inter-Bold',
    color: theme.colors.text,
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  instructionsText: {
    fontSize: theme.typography.sizes.md,
    fontFamily: 'Inter-Regular',
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  optionsContainer: {
    marginBottom: theme.spacing.xl,
  },
  optionButton: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.xl,
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  optionIcon: {
    width: 80,
    height: 80,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.md,
  },
  optionTitle: {
    fontSize: theme.typography.sizes.lg,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  optionDescription: {
    fontSize: theme.typography.sizes.sm,
    fontFamily: 'Inter-Regular',
    color: theme.colors.textSecondary,
  },
  tipCard: {
    backgroundColor: `${theme.colors.accent}15`,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.accent,
  },
  tipTitle: {
    fontSize: theme.typography.sizes.md,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  tipText: {
    fontSize: theme.typography.sizes.sm,
    fontFamily: 'Inter-Regular',
    color: theme.colors.textSecondary,
    lineHeight: 20,
  },
  processingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  processingIcon: {
    width: 120,
    height: 120,
    borderRadius: theme.borderRadius.full,
    backgroundColor: `${theme.colors.primary}15`,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.xl,
  },
  processingTitle: {
    fontSize: theme.typography.sizes.xl,
    fontFamily: 'Inter-Bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  processingStep: {
    fontSize: theme.typography.sizes.md,
    fontFamily: 'Inter-SemiBold',
    color: theme.colors.primary,
    marginBottom: theme.spacing.xl,
  },
  loader: {
    marginBottom: theme.spacing.xl,
  },
  processingNote: {
    fontSize: theme.typography.sizes.sm,
    fontFamily: 'Inter-Regular',
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});