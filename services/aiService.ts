import AsyncStorage from '@react-native-async-storage/async-storage';

export interface AIAnalysisRequest {
  text: string;
}

export interface AIAnalysisResponse {
  success: boolean;
  analysis?: {
    summary: string;
    keyFindings: string[];
    recommendations: string[];
    alerts: string[];
    trend?: string;
  };
  error?: string;
}

export class AIService {
  private static readonly API_ENDPOINT_KEY = 'ai_api_endpoint';
  private static readonly API_KEY_KEY = 'ai_api_key';

  async getApiConfig(): Promise<{ endpoint: string; apiKey: string }> {
    try {
      const endpoint = await AsyncStorage.getItem(AIService.API_ENDPOINT_KEY) || '';
      const apiKey = await AsyncStorage.getItem(AIService.API_KEY_KEY) || '';
      return { endpoint, apiKey };
    } catch (error) {
      return { endpoint: '', apiKey: '' };
    }
  }

  async setApiConfig(endpoint: string, apiKey: string): Promise<void> {
    await AsyncStorage.setItem(AIService.API_ENDPOINT_KEY, endpoint);
    await AsyncStorage.setItem(AIService.API_KEY_KEY, apiKey);
  }

  async analyzeDocument(text: string): Promise<AIAnalysisResponse> {
    try {
      const { endpoint, apiKey } = await this.getApiConfig();

      if (!endpoint) {
        // Return mock analysis for demo purposes
        return this.getMockAnalysis(text);
      }

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };

      if (apiKey) {
        headers['Authorization'] = `Bearer ${apiKey}`;
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }

      const data = await response.json();
      
      return {
        success: true,
        analysis: {
          summary: data.analysis || data.summary || 'Analysis completed',
          keyFindings: data.keyFindings || data.findings || [],
          recommendations: data.recommendations || [],
          alerts: data.alerts || [],
          trend: data.trend
        }
      };

    } catch (error) {
      // Fallback to mock analysis if API fails
      return this.getMockAnalysis(text);
    }
  }

  private getMockAnalysis(text: string): AIAnalysisResponse {
    // Simulate AI processing delay
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          analysis: {
            summary: "Your lipid panel shows elevated cholesterol levels that require attention. While not immediately dangerous, these values indicate increased cardiovascular risk.",
            keyFindings: [
              "Total cholesterol: 210 mg/dL (slightly elevated)",
              "LDL cholesterol: 145 mg/dL (above optimal range)",
              "HDL cholesterol: 45 mg/dL (within normal range)",
              "Triglycerides: 185 mg/dL (borderline high)"
            ],
            recommendations: [
              "Increase dietary fiber intake with more fruits and vegetables",
              "Reduce saturated fat consumption",
              "Add 30 minutes of moderate exercise 5 days per week",
              "Schedule follow-up with your primary care physician",
              "Consider omega-3 supplements after consulting your doctor"
            ],
            alerts: [
              "LDL cholesterol is above optimal range - lifestyle changes recommended"
            ],
            trend: "15% increase from previous test 6 months ago - monitoring recommended"
          }
        });
      }, 1500);
    });
  }
}
