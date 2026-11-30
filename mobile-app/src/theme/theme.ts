import { extendTheme } from '@react-native-paper';

const colors = {
  primary: '#0891b2',
  background: '#f8fafc',
  card: '#ffffff',
  border: '#e2e8f0',
  muted: '#f1f5f9',
  'muted-foreground': '#64748b',
  primaryForeground: '#f1f5f9',
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  info: '#3b82f6',
};

const theme = extendTheme({
  colors,
  roundness: 8,
  shadow: {
    light: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 2,
    },
    dark: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 4,
      elevation: 4,
    },
  },
});

export default theme;