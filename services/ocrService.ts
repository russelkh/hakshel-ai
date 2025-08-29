import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';

export interface OCRResult {
  success: boolean;
  text?: string;
  error?: string;
}

export class OCRService {
  // Mock OCR implementation - in production you'd integrate with Google ML Kit or similar
  private mockExtractText(imageUri: string): Promise<string> {
    return new Promise((resolve) => {
      // Simulate OCR processing time
      setTimeout(() => {
        // Mock extracted text from a medical report
        const mockText = `
PATIENT: John Doe
DATE: 01/15/2025
TEST: Lipid Panel
PROVIDER: Central Medical Labs

RESULTS:
Total Cholesterol: 210 mg/dL (Normal: <200)
LDL Cholesterol: 145 mg/dL (Normal: <100)
HDL Cholesterol: 45 mg/dL (Normal: >40)
Triglycerides: 185 mg/dL (Normal: <150)

NOTES: Patient advised to follow up with primary care physician regarding elevated cholesterol levels.
        `;
        resolve(mockText.trim());
      }, 2000);
    });
  }

  async scanDocument(): Promise<OCRResult> {
    try {
      // Request camera permissions
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        return {
          success: false,
          error: 'Camera permission is required to scan documents'
        };
      }

      // Launch camera
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
      });

      if (result.canceled) {
        return {
          success: false,
          error: 'Image capture was cancelled'
        };
      }

      // Process the image
      const imageUri = result.assets[0].uri;
      
      // Enhance image for better OCR
      const manipulatedImage = await ImageManipulator.manipulateAsync(
        imageUri,
        [{ resize: { width: 1024 } }],
        { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
      );

      // Extract text using OCR
      const extractedText = await this.mockExtractText(manipulatedImage.uri);

      return {
        success: true,
        text: extractedText
      };

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  async selectFromGallery(): Promise<OCRResult> {
    try {
      // Request media library permissions
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        return {
          success: false,
          error: 'Gallery permission is required to select documents'
        };
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
      });

      if (result.canceled) {
        return {
          success: false,
          error: 'Image selection was cancelled'
        };
      }

      const imageUri = result.assets[0].uri;
      const extractedText = await this.mockExtractText(imageUri);

      return {
        success: true,
        text: extractedText
      };

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }
}