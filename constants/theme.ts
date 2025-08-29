export const theme = {
  colors: {
    primary: '#4A7BFF',
    primaryLight: '#6B94FF',
    primaryDark: '#2D5BFF',
    secondary: '#34C759',
    secondaryLight: '#5ED577',
    accent: '#FF9500',
    accentLight: '#FFB340',
    background: '#FFFFFF',
    surface: '#F8FAFB',
    text: '#1A202C',
    textSecondary: '#4A5568',
    textLight: '#718096',
    border: '#E2E8F0',
    success: '#34C759',
    warning: '#FF9500',
    error: '#FF3B30',
    emergency: '#DC2626',
    emergencyDark: '#B91C1C'
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 40
  },
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    full: 9999
  },
  typography: {
    sizes: {
      xs: 12,
      sm: 14,
      md: 16,
      lg: 18,
      xl: 20,
      xxl: 24,
      title: 28,
      hero: 32
    },
    weights: {
      normal: '400' as const,
      medium: '500' as const,
      semibold: '600' as const,
      bold: '700' as const
    }
  }
};