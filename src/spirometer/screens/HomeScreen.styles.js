import {StyleSheet, Dimensions, Platform} from 'react-native';

const {width, height} = Dimensions.get('window');
const isIOS = Platform.OS === 'ios';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    height: height * 0.1,
  },
  section: {
    backgroundColor: '#b7cfeeff',
    borderRadius: width * 0.03,
    padding: width * 0.03,
    marginBottom: 12,
    // width: '100%',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  point: {
    flexDirection: 'row',
    gap: width * 0.001,
    marginBottom: height * 0.003,
  },
  bullet: {
    width: width * 0.04,
    textAlign: 'center',
    fontSize: width * 0.023,
    color: '#475569',
    marginTop: 1,
  },
  pointText: {fontSize: width * 0.023, textAlign: 'justify', color: '#0f172a'},

  stepContainer: {
    flex: 1,
    width: '100%',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 30,
    margin: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 10,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 16,
    color: '#7f8c8d',
    marginBottom: 30,
    textAlign: 'center',
  },
  modalButtons: {
    width: '100%',
    gap: 15,
  },
  modalButton: {
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 10,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#3498db',
  },
  secondaryButton: {
    backgroundColor: '#95a5a6',
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },

  // Status Bar and Header
  statusBarSpace: {
    height: isIOS ? 44 : 24,
    backgroundColor: '#1565C0',
  },

  header: {
    backgroundColor: '#1565C0',
    paddingVertical: 16,
    paddingHorizontal: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },

  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    marginTop: 4,
  },

  // Loading and Error States
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },

  loadingContent: {
    backgroundColor: '#fff',
    padding: 30,
    borderRadius: 15,
    alignItems: 'center',
    minWidth: 200,
  },

  loadingText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginTop: 15,
    textAlign: 'center',
  },

  errorContainer: {
    backgroundColor: '#ffebee',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#f44336',
  },

  errorTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#d32f2f',
    marginBottom: 8,
  },

  errorText: {
    fontSize: 14,
    color: '#d32f2f',
    lineHeight: 20,
  },

  // Step Navigation
  stepIndicator: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    backgroundColor: '#fff',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },

  stepItem: {
    alignItems: 'center',
    flex: 1,
  },

  stepCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },

  stepCircleActive: {
    backgroundColor: '#1565C0',
  },

  stepCircleCompleted: {
    backgroundColor: '#4CAF50',
  },

  stepNumber: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
  },

  stepNumberActive: {
    color: '#fff',
  },

  stepLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },

  stepLabelActive: {
    color: '#1565C0',
    fontWeight: '600',
  },

  stepConnector: {
    position: 'absolute',
    height: 2,
    backgroundColor: '#e0e0e0',
    top: 14,
    left: '50%',
    right: 0,
  },

  stepConnectorCompleted: {
    backgroundColor: '#4CAF50',
  },

  // Animations
  fadeContainer: {
    flex: 1,
  },

  slideContainer: {
    flex: 1,
  },

  // Button Styles
  primaryButton: {
    backgroundColor: '#1565C0',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    marginVertical: 8,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },

  primaryButtonDisabled: {
    backgroundColor: '#CCCCCC',
    elevation: 0,
    shadowOpacity: 0,
  },

  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },

  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#1565C0',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    marginVertical: 8,
  },

  secondaryButtonText: {
    color: '#1565C0',
    fontSize: 16,
    fontWeight: '600',
  },

  // Card Styles
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    padding: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },

  cardSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },

  cardContent: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },

  // Progress Indicators
  progressContainer: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },

  progressTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },

  progressGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },

  progressItem: {
    alignItems: 'center',
    flex: 1,
  },

  progressValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1565C0',
    marginBottom: 4,
  },

  progressLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },

  // Responsive Design
  tablet: {
    maxWidth: 600,
    alignSelf: 'center',
    width: '100%',
  },

  // Platform Specific
  ...Platform.select({
    ios: {
      shadow: {
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
    },
    android: {
      shadow: {
        elevation: 4,
      },
    },
  }),
});

// Helper function for responsive dimensions
export const responsive = {
  width: percentage => (width * percentage) / 100,
  height: percentage => (height * percentage) / 100,
  fontSize: size => {
    const scale = width / 375; // Base width (iPhone 8)
    return Math.round(size * scale);
  },
};

// Theme colors
export const colors = {
  primary: '#1565C0',
  primaryDark: '#0D47A1',
  primaryLight: '#42A5F5',
  secondary: '#4CAF50',
  secondaryDark: '#388E3C',
  secondaryLight: '#81C784',
  accent: '#FFD54F',
  error: '#F44336',
  warning: '#FF9800',
  info: '#2196F3',
  success: '#4CAF50',
  background: '#f5f5f5',
  surface: '#ffffff',
  text: '#333333',
  textSecondary: '#666666',
  textLight: '#999999',
  border: '#e0e0e0',
  divider: '#f0f0f0',
};
