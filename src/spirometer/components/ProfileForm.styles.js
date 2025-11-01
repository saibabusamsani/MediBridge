import {StyleSheet, Dimensions} from 'react-native';
import {colors, responsive} from '../screens/HomeScreen.styles';

const {width} = Dimensions.get('window');

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  scrollContainer: {
    paddingBottom: 30,
  },

  title: {
    fontSize: responsive.fontSize(28),
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
    marginVertical: 30,
    paddingHorizontal: 20,
  },

  // Status Card
  statusCard: {
    backgroundColor: '#fff3cd',
    marginHorizontal: 16,
    marginBottom: 20,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ffeaa7',
  },

  statusTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#856404',
    marginBottom: 8,
  },

  statusText: {
    fontSize: 14,
    color: '#856404',
    marginBottom: 4,
  },

  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 8,
  },

  statusItem: {
    width: '48%',
    marginBottom: 4,
  },

  // Form Section
  formSection: {
    backgroundColor: colors.surface,
    borderRadius: 15,
    marginHorizontal: 16,
    marginBottom: 20,
    padding: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 20,
    textAlign: 'center',
  },

  // Input Groups
  inputGroup: {
    marginBottom: 20,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: -8,
  },

  halfWidth: {
    flex: 1,
    marginHorizontal: 8,
  },

  label: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },

  labelRequired: {
    color: colors.error,
  },

  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fafafa',
    color: colors.text,
  },

  inputError: {
    borderColor: colors.error,
    backgroundColor: '#ffebee',
  },

  inputFocused: {
    borderColor: colors.primary,
    backgroundColor: colors.surface,
    borderWidth: 2,
  },

  // Picker Styles
  pickerContainer: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: '#fafafa',
    overflow: 'hidden',
  },

  picker: {
    height: 50,
    color: colors.text,
  },

  pickerItem: {
    fontSize: 16,
    color: colors.text,
  },

  // Validation
  errorText: {
    fontSize: 14,
    color: colors.error,
    marginTop: 6,
    fontWeight: '500',
  },

  validationIcon: {
    position: 'absolute',
    right: 12,
    top: 12,
  },

  // Preview Card
  previewCard: {
    backgroundColor: '#e3f2fd',
    marginHorizontal: 16,
    marginBottom: 20,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.primary,
  },

  previewTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 12,
    textAlign: 'center',
  },

  previewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  previewItem: {
    fontSize: 14,
    color: colors.primary,
    marginBottom: 8,
    width: '48%',
    fontWeight: '500',
  },

  previewHighlight: {
    backgroundColor: 'rgba(21, 101, 192, 0.1)',
    padding: 8,
    borderRadius: 6,
    marginVertical: 4,
  },

  // Submit Button
  submitButton: {
    backgroundColor: colors.primary,
    marginHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
      },
      android: {
        elevation: 5,
      },
    }),
  },

  submitButtonDisabled: {
    backgroundColor: '#CCCCCC',
    ...Platform.select({
      ios: {
        shadowOpacity: 0,
      },
      android: {
        elevation: 0,
      },
    }),
  },

  submitButtonText: {
    color: colors.surface,
    fontSize: 18,
    fontWeight: 'bold',
  },

  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  // Help and Info
  helpButton: {
    position: 'absolute',
    right: 8,
    top: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.info,
    justifyContent: 'center',
    alignItems: 'center',
  },

  helpText: {
    fontSize: 12,
    color: colors.surface,
    fontWeight: 'bold',
  },

  tooltip: {
    backgroundColor: 'rgba(0,0,0,0.8)',
    padding: 8,
    borderRadius: 6,
    position: 'absolute',
    top: -40,
    right: 0,
    minWidth: 200,
    zIndex: 1000,
  },

  tooltipText: {
    color: colors.surface,
    fontSize: 12,
    lineHeight: 16,
  },

  // Footer
  disclaimer: {
    fontSize: 12,
    color: colors.textLight,
    textAlign: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
    lineHeight: 16,
  },

  required: {
    color: colors.error,
    fontSize: 12,
    marginTop: 4,
  },

  // Accessibility
  accessibilityHint: {
    fontSize: 12,
    color: colors.textSecondary,
    fontStyle: 'italic',
    marginTop: 4,
  },

  // Loading State
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },

  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
  },

  // Tablet Optimizations
  tabletContainer: {
    maxWidth: 600,
    alignSelf: 'center',
    width: '100%',
  },

  tabletRow: {
    flexDirection: width > 600 ? 'row' : 'column',
    gap: width > 600 ? 20 : 0,
  },

  tabletSection: {
    flex: width > 600 ? 1 : undefined,
  },
});
