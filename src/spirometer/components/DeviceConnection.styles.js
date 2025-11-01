import {StyleSheet, Dimensions, Platform} from 'react-native';
import {colors, responsive} from '../screens/HomeScreen.styles';
import {appColor} from '../../assets/colors';

const {width: screenWidth, height: screenHeight} = Dimensions.get('window');

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#d2dfecff',
  },

  scrollContainer: {
    paddingBottom: screenHeight * 0.0375,
  },

  title: {
    fontSize: screenWidth * 0.04,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
    marginVertical: screenHeight * 0.02,
    paddingHorizontal: screenWidth * 0.04,
  },

  // Summary Cards
  summaryCard: {
    backgroundColor: colors.surface,
    marginHorizontal: screenWidth * 0.035,
    marginBottom: screenHeight * 0.02,
    padding: screenWidth * 0.04,
    borderRadius: screenWidth * 0.03,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },

  statusCard: {
    backgroundColor: colors.surface,
    marginHorizontal: screenWidth * 0.03,
    marginBottom: screenHeight * 0.01,
    padding: screenWidth * 0.03,
    borderRadius: screenWidth * 0.03,
    borderLeftWidth: screenWidth * 0.01,
    borderLeftColor: colors.primary,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },

  cardTitle: {
    fontSize: screenWidth * 0.025,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: screenHeight * 0.0004,
  },

  summaryText: {
    fontSize: screenWidth * 0.02,
    color: colors.textSecondary,
    marginBottom: screenHeight * 0.0075,
    lineHeight: screenHeight * 0.025,
  },

  // Status Rows
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: screenHeight * 0.0125,
    paddingVertical: screenHeight * 0.005,
  },

  statusLabel: {
    fontSize: screenWidth * 0.02,
    color: colors.textSecondary,
    fontWeight: '500',
  },

  statusValue: {
    fontSize: screenWidth * 0.02,
    fontWeight: 'bold',
    color: colors.text,
  },

  statusIndicator: {
    width: screenWidth * 0.02,
    height: screenWidth * 0.02,
    borderRadius: screenWidth * 0.01,
    marginLeft: screenWidth * 0.02,
  },

  statusIndicatorGood: {
    backgroundColor: colors.success,
  },

  statusIndicatorFair: {
    backgroundColor: colors.warning,
  },

  statusIndicatorPoor: {
    backgroundColor: colors.error,
  },

  // Error Display
  errorCard: {
    backgroundColor: '#ffebee',
    marginHorizontal: screenWidth * 0.04,
    marginBottom: screenHeight * 0.02,
    padding: screenWidth * 0.04,
    borderRadius: screenWidth * 0.03,
    borderLeftWidth: screenWidth * 0.01,
    borderLeftColor: colors.error,
  },

  errorTitle: {
    fontSize: screenWidth * 0.03,
    fontWeight: 'bold',
    color: '#d32f2f',
    marginBottom: screenHeight * 0.01,
  },

  errorText: {
    fontSize: screenWidth * 0.025,
    color: '#d32f2f',
    marginBottom: screenHeight * 0.015,
    lineHeight: screenHeight * 0.025,
  },

  clearErrorButton: {
    backgroundColor: colors.error,
    paddingVertical: screenHeight * 0.01,
    paddingHorizontal: screenWidth * 0.04,
    borderRadius: screenWidth * 0.015,
    alignSelf: 'flex-start',
  },

  clearErrorButtonText: {
    color: colors.surface,
    fontSize: screenWidth * 0.035,
    fontWeight: '600',
  },

  // Last Connected Device
  lastConnectedCard: {
    backgroundColor: '#e8f5e9',
    marginHorizontal: screenWidth * 0.03,
    marginBottom: screenHeight * 0.02,
    padding: screenWidth * 0.04,
    borderRadius: screenWidth * 0.03,
    borderWidth: 1,
    borderColor: colors.success,
  },

  lastConnectedItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: screenHeight * 0.01,
  },

  reconnectText: {
    fontSize: screenWidth * 0.025,
    color: colors.success,
    fontWeight: 'bold',
  },

  // Scan Section
  scanSection: {
    marginHorizontal: screenWidth * 0.04,
    marginBottom: screenHeight * 0.02,
  },

  scanHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: screenHeight * 0.015,
  },

  sortControls: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: screenWidth * 0.02,
    paddingHorizontal: screenWidth * 0.03,
    paddingVertical: screenHeight * 0.005,
  },

  sortLabel: {
    fontSize: screenWidth * 0.02,
    color: colors.textSecondary,
    marginRight: screenWidth * 0.02,
  },

  sortPicker: {
    width: screenWidth * 0.25,
    height: screenHeight * 0.0375,
  },

  // Buttons
  button: {
    backgroundColor: appColor,
    width: '50%',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: screenHeight * 0.015,
    borderRadius: screenWidth * 0.025,
    marginBottom: screenHeight * 0.01,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
      },
      android: {
        elevation: 3,
      },
    }),
  },

  buttonDisabled: {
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

  buttonText: {
    color: colors.surface,
    fontSize: screenWidth * 0.035,
    fontWeight: '600',
  },

  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: screenWidth * 0.02,
  },

  startTestButton: {
    backgroundColor: '#00A86B',
  },

  // Scanning Status
  scanningStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: screenHeight * 0.015,
    paddingHorizontal: screenWidth * 0.04,
    backgroundColor: '#e3f2fd',
    borderRadius: screenWidth * 0.02,
    marginBottom: screenHeight * 0.02,
  },

  scanningText: {
    color: colors.primary,
    fontSize: screenWidth * 0.035,
    fontWeight: '500',
    marginLeft: screenWidth * 0.02,
  },

  // Device List
  deviceList: {
    backgroundColor: colors.surface,
    marginHorizontal: screenWidth * 0.03,
    marginBottom: screenHeight * 0.02,
    borderRadius: screenWidth * 0.03,
    borderLeftWidth: screenWidth * 0.01,
    borderLeftColor: colors.primary,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },

  deviceListHeader: {
    backgroundColor: '#f8f9fa',
    paddingVertical: screenHeight * 0.015,
    paddingHorizontal: screenWidth * 0.04,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },

  deviceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: screenHeight * 0.01,
    paddingHorizontal: screenWidth * 0.03,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
    backgroundColor: colors.surface,
  },

  deviceItemLast: {
    borderBottomWidth: 0,
  },

  selectedDevice: {
    backgroundColor: '#e3f2fd',
    borderLeftWidth: screenWidth * 0.01,
    borderLeftColor: colors.primary,
  },

  connectedDevice: {
    backgroundColor: '#e8f5e9',
    borderLeftWidth: screenWidth * 0.01,
    borderLeftColor: colors.success,
  },

  deviceInfo: {
    flex: 1,
    marginRight: screenWidth * 0.03,
  },

  deviceName: {
    fontSize: screenWidth * 0.03,
    fontWeight: '600',
    color: colors.text,
    marginBottom: screenHeight * 0.005,
  },

  deviceAddress: {
    fontSize: screenWidth * 0.02,
    color: colors.textSecondary,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    marginBottom: screenHeight * 0.0025,
  },

  deviceRssi: {
    fontSize: screenWidth * 0.0275,
    color: colors.textLight,
  },

  deviceLastSeen: {
    fontSize: screenWidth * 0.025,
    color: colors.textLight,
    fontStyle: 'italic',
  },

  deviceStatus: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },

  connectedIndicator: {
    fontSize: screenWidth * 0.03,
    color: colors.success,
    fontWeight: 'bold',
  },

  selectedIndicator: {
    fontSize: screenWidth * 0.02,
    color: colors.primary,
    fontWeight: 'bold',
  },

  signalIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: screenHeight * 0.005,
  },

  signalBar: {
    width: screenWidth * 0.0075,
    marginRight: screenWidth * 0.0025,
    backgroundColor: colors.textLight,
    borderRadius: screenWidth * 0.0025,
  },

  signalBarActive: {
    backgroundColor: colors.success,
  },

  // No Devices Found
  noDevicesCard: {
    backgroundColor: '#fff3e0',
    marginHorizontal: screenWidth * 0.04,
    marginBottom: screenHeight * 0.02,
    padding: screenWidth * 0.05,
    borderRadius: screenWidth * 0.03,
    borderWidth: 1,
    borderColor: '#ffb74d',
    alignItems: 'center',
  },

  noDevicesTitle: {
    fontSize: screenWidth * 0.032,
    fontWeight: 'bold',
    color: '#ef6c00',
    marginBottom: screenHeight * 0.01,
    textAlign: 'center',
  },

  noDevicesText: {
    fontSize: screenWidth * 0.025,
    color: '#ef6c00',
    lineHeight: screenHeight * 0.0275,
    textAlign: 'center',
  },

  noDevicesIcon: {
    fontSize: screenWidth * 0.12,
    color: '#ffb74d',
    marginBottom: screenHeight * 0.02,
  },

  // Test Type Selection
  testTypeCard: {
    backgroundColor: colors.surface,
    marginHorizontal: screenWidth * 0.04,
    marginBottom: screenHeight * 0.02,
    padding: screenWidth * 0.04,
    borderRadius: screenWidth * 0.03,
    borderLeftWidth: screenWidth * 0.01,
    borderLeftColor: colors.primary,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },

  pickerContainer: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: screenWidth * 0.02,
    backgroundColor: '#fafafa',
    marginBottom: screenHeight * 0.015,
    // overflow: 'hidden',
  },

  picker: {
    height: screenHeight * 0.068,
    color: colors.text,
  },

  testTypeDescription: {
    backgroundColor: '#f0f8ff',
    padding: screenWidth * 0.03,
    borderRadius: screenWidth * 0.02,
    borderLeftWidth: screenWidth * 0.01,
    borderLeftColor: colors.primary,
  },

  descriptionText: {
    fontSize: screenWidth * 0.02,
    color: colors.primary,
    lineHeight: screenHeight * 0.025,
    fontWeight: '500',
  },

  // Responsive Design for tablets
  tabletLayout: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: screenWidth * 0.04,
  },

  tabletColumn: {
    flex: 1,
  },

  // Animation
  fadeIn: {
    opacity: 1,
  },

  fadeOut: {
    opacity: 0.5,
  },

  // Accessibility
  accessibleTouchArea: {
    minHeight: screenHeight * 0.055,
    minWidth: screenWidth * 0.11,
  },
  savedDeviceActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: screenHeight * 0.015,
    gap: screenWidth * 0.02,
  },

  connectToSavedButton: {
    backgroundColor: '#4CAF50',
    flex: 1,
  },

  removeSavedButton: {
    backgroundColor: '#f44336',
    flex: 1,
  },

  savedDeviceInfo: {
    backgroundColor: '#e8f5e9',
    padding: screenWidth * 0.03,
    borderRadius: screenWidth * 0.02,
    marginBottom: screenHeight * 0.01,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  savedDeviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },

  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },

  radioConnected: {
    borderColor: '#28a745',
    backgroundColor: '#d4edda',
  },

  radioDisconnected: {
    borderColor: '#dc3545',
    backgroundColor: '#f8d7da',
  },

  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },

  radioInnerConnected: {
    backgroundColor: '#28a745',
  },

  radioInnerDisconnected: {
    backgroundColor: '#dc3545',
  },

  deviceNameContainer: {
    flex: 1,
    marginRight: 15,
  },

  deviceNameText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 2,
  },

  deviceStatusText: {
    fontSize: 12,
    color: '#6c757d',
    fontStyle: 'italic',
  },

  deleteButton: {
    padding: 8,
    borderRadius: 6,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#dee2e6',
  },

  deleteIcon: {
    fontSize: 18,
    color: '#dc3545',
  },
  radioConnecting: {
    borderColor: '#ffc107',
    backgroundColor: '#fff3cd',
  },

  connectingDevice: {
    backgroundColor: '#fff3cd',
    borderColor: '#ffc107',
  },

  connectingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  connectingText: {
    color: '#ffc107',
    fontSize: 12,
    fontWeight: '500',
  },
});
