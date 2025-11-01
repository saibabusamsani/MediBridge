import {StyleSheet, Dimensions, PixelRatio} from 'react-native';

const {width, height} = Dimensions.get('window');

// Responsive design breakpoints
const SCREEN_BREAKPOINTS = {
  small: 320, // Small phones
  medium: 375, // Standard phones
  large: 414, // Large phones
  tablet: 768, // Tablets
  desktop: 1024, // Large tablets/desktop
};

// Device type detection
const isSmallDevice = width < SCREEN_BREAKPOINTS.medium;
const isMediumDevice =
  width >= SCREEN_BREAKPOINTS.medium && width < SCREEN_BREAKPOINTS.large;
const isLargeDevice =
  width >= SCREEN_BREAKPOINTS.large && width < SCREEN_BREAKPOINTS.tablet;
const isTablet = width >= SCREEN_BREAKPOINTS.tablet;
const isLandscape = width > height;

// Responsive scaling functions
const guidelineBaseWidth = 375;
const guidelineBaseHeight = 812;

const scale = size => {
  const ratio = width / guidelineBaseWidth;
  return Math.round(PixelRatio.roundToNearestPixel(size * ratio));
};

const verticalScale = size => {
  const ratio = height / guidelineBaseHeight;
  return Math.round(PixelRatio.roundToNearestPixel(size * ratio));
};

const moderateScale = (size, factor = 0.5) => {
  return Math.round(size + (scale(size) - size) * factor);
};

// Responsive font sizes
const getFontSize = base => {
  if (isSmallDevice) return moderateScale(base * 0.9);
  if (isMediumDevice) return moderateScale(base);
  if (isLargeDevice) return moderateScale(base * 1.05);
  if (isTablet) return moderateScale(base * 1.1);
  return moderateScale(base);
};

// Responsive spacing
const getSpacing = base => {
  if (isSmallDevice) return scale(base * 0.8);
  if (isMediumDevice) return scale(base);
  if (isLargeDevice) return scale(base * 1.1);
  if (isTablet) return scale(base * 1.2);
  return scale(base);
};

// Responsive container widths
const getContainerWidth = () => {
  if (isTablet) return '95%';
  return '100%';
};

// Chart dimensions
const getChartDimensions = () => {
  const chartWidth = isTablet ? width * 0.8 : width - getSpacing(32);
  const chartHeight = isLandscape ? height * 0.5 : height * 0.35;

  return {
    width: Math.max(280, Math.min(chartWidth, 600)),
    height: Math.max(200, Math.min(chartHeight, 400)),
  };
};

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#d0e9f3ff',
    // paddingBottom: width,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    paddingHorizontal: getSpacing(10),
  },

  loadingText: {
    marginTop: getSpacing(10),
    fontSize: getFontSize(16),
    color: '#6c757d',
    textAlign: 'center',
  },

  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: getSpacing(20),
    backgroundColor: '#f8f9fa',
  },

  errorText: {
    fontSize: getFontSize(16),
    color: '#dc3545',
    textAlign: 'center',
    marginBottom: getSpacing(20),
    lineHeight: getFontSize(22),
  },

  retryButton: {
    paddingVertical: getSpacing(12),
    paddingHorizontal: getSpacing(24),
    backgroundColor: '#007bff',
    borderRadius: getSpacing(8),
    minWidth: scale(120),
  },

  retryButtonText: {
    color: '#fff',
    fontSize: getFontSize(16),
    fontWeight: 'bold',
    textAlign: 'center',
  },

  header: {
    backgroundColor: '#fff',
    padding: getSpacing(20),
    alignItems: 'center',
    marginBottom: getSpacing(16),
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    width: getContainerWidth(),
    alignSelf: 'center',
  },

  title: {
    fontSize: getFontSize(24),
    fontWeight: 'bold',
    color: '#333',
    marginBottom: verticalScale(8),
    textAlign: 'center',
  },

  subtitle: {
    fontSize: getFontSize(16),
    color: '#666',
    textAlign: 'center',
  },

  // Progress Section - Responsive Grid
  progressSection: {
    backgroundColor: '#fff',
    margin: getSpacing(16),
    padding: getSpacing(20),
    borderRadius: getSpacing(12),
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    width: getContainerWidth(),
    alignSelf: 'center',
  },

  progressGrid: {
    flexDirection: isTablet ? 'row' : isSmallDevice ? 'column' : 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginTop: getSpacing(15),
    flexWrap: 'wrap',
  },

  progressItem: {
    alignItems: 'center',
    marginVertical: isSmallDevice ? getSpacing(8) : 0,
    minWidth: isTablet ? scale(120) : scale(80),
  },

  progressLabel: {
    fontSize: getFontSize(14),
    fontWeight: 'bold',
    color: '#333',
    marginTop: getSpacing(8),
    textAlign: 'center',
  },

  progressValue: {
    fontSize: getFontSize(12),
    color: '#666',
    marginTop: getSpacing(4),
    textAlign: 'center',
  },

  // Responsive Tab Container
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: getSpacing(16),
    marginBottom: getSpacing(16),
    borderRadius: getSpacing(8),
    elevation: 1,
    width: getContainerWidth(),
    alignSelf: 'center',
  },

  tab: {
    flex: 1,
    paddingVertical: getSpacing(12),
    paddingHorizontal: getSpacing(8),
    alignItems: 'center',
    borderRadius: getSpacing(8),
    minHeight: scale(44), // Minimum touch target
  },

  activeTab: {
    backgroundColor: '#1565C0',
  },

  tabText: {
    fontSize: getFontSize(14),
    fontWeight: '600',
    color: '#666',
    textAlign: 'center',
  },

  activeTabText: {
    color: '#fff',
  },

  // Responsive Chart Card
  chartCard: {
    backgroundColor: '#fff',
    margin: getSpacing(16),
    borderRadius: getSpacing(12),
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    width: getContainerWidth(),
    alignSelf: 'center',
  },

  chartHeader: {
    flexDirection: isSmallDevice ? 'column' : 'row',
    justifyContent: 'space-between',
    alignItems: isSmallDevice ? 'stretch' : 'center',
    padding: getSpacing(16),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },

  cardTitle: {
    fontSize: getFontSize(16),
    fontWeight: 'bold',
    color: '#1565C0',
    marginBottom: isSmallDevice ? getSpacing(12) : 0,
    textAlign: isSmallDevice ? 'center' : 'left',
  },

  chartToggle: {
    flexDirection: 'row',
    backgroundColor: '#f0f0f0',
    borderRadius: getSpacing(6),
    padding: getSpacing(2),
    alignSelf: isSmallDevice ? 'center' : 'flex-end',
  },

  toggleButton: {
    paddingHorizontal: getSpacing(12),
    paddingVertical: getSpacing(6),
    borderRadius: getSpacing(4),
    minWidth: scale(60),
  },

  activeToggle: {
    backgroundColor: '#FFD54F',
  },

  toggleText: {
    fontSize: getFontSize(12),
    color: '#666',
    fontWeight: '500',
    textAlign: 'center',
  },

  activeToggleText: {
    color: '#333',
    fontWeight: 'bold',
  },

  chartWrapper: {
    padding: getSpacing(16),
    alignItems: 'center',
  },

  chart: {
    borderRadius: getSpacing(8),
    ...getChartDimensions(),
  },

  chartLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: getSpacing(8),
    paddingHorizontal: getSpacing(20),
  },

  chartLabel: {
    fontSize: getFontSize(12),
    color: '#666',
    fontWeight: '500',
  },

  noChartData: {
    padding: getSpacing(40),
    alignItems: 'center',
    minHeight: getChartDimensions().height,
    justifyContent: 'center',
  },

  noChartText: {
    fontSize: getFontSize(16),
    color: '#999',
    fontStyle: 'italic',
    textAlign: 'center',
  },

  // Responsive Trial Selection
  trialContainer: {
    backgroundColor: '#fff',
    margin: getSpacing(16),
    padding: getSpacing(16),
    borderRadius: getSpacing(12),
    elevation: 1,
    width: getContainerWidth(),
    alignSelf: 'center',
  },

  sectionTitle: {
    fontSize: getFontSize(16),
    fontWeight: 'bold',
    color: '#333',
    marginBottom: getSpacing(12),
    textAlign: isSmallDevice ? 'center' : 'left',
  },

  trialButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: getSpacing(8),
    justifyContent: isSmallDevice ? 'center' : 'flex-start',
  },

  trialButton: {
    paddingHorizontal: getSpacing(16),
    paddingVertical: getSpacing(8),
    borderRadius: getSpacing(20),
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
    minWidth: scale(80),
    minHeight: scale(36),
    justifyContent: 'center',
    alignItems: 'center',
  },

  activeTrialButton: {
    backgroundColor: '#1565C0',
    borderColor: '#1565C0',
  },

  allTrialsButton: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },

  trialButtonText: {
    fontSize: getFontSize(14),
    color: '#666',
    fontWeight: '600',
    textAlign: 'center',
  },

  activeTrialButtonText: {
    color: '#fff',
  },

  // Responsive Results Table
  resultsCard: {
    backgroundColor: '#fff',
    margin: getSpacing(16),
    borderRadius: getSpacing(12),
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    width: getContainerWidth(),
    alignSelf: 'center',
  },

  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f8f9fa',
    paddingVertical: getSpacing(12),
    paddingHorizontal: getSpacing(8),
    borderTopLeftRadius: getSpacing(12),
    borderTopRightRadius: getSpacing(12),
  },

  headerText: {
    flex: 1,
    fontSize: getFontSize(isSmallDevice ? 10 : 12),
    fontWeight: 'bold',
    color: '#666',
    textAlign: 'center',
    paddingHorizontal: getSpacing(2),
  },

  parameterRow: {
    flexDirection: isSmallDevice ? 'column' : 'row',
    alignItems: isSmallDevice ? 'stretch' : 'center',
    paddingVertical: getSpacing(12),
    paddingHorizontal: getSpacing(8),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },

  parameterInfo: {
    flex: isSmallDevice ? 1 : 2,
    marginBottom: isSmallDevice ? getSpacing(8) : 0,
  },

  parameterName: {
    fontSize: getFontSize(16),
    fontWeight: 'bold',
    color: '#333',
    marginBottom: getSpacing(2),
    textAlign: isSmallDevice ? 'center' : 'left',
  },

  parameterDescription: {
    fontSize: getFontSize(12),
    color: '#666',
    textAlign: isSmallDevice ? 'center' : 'left',
  },

  // Responsive parameter values container for small devices
  parameterValues: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    flex: 1,
  },

  measuredValue: {
    flex: 1,
    fontSize: getFontSize(14),
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    paddingHorizontal: getSpacing(2),
  },

  percentageValue: {
    flex: 1,
    fontSize: getFontSize(14),
    fontWeight: 'bold',
    textAlign: 'center',
    paddingHorizontal: getSpacing(2),
  },

  normalValue: {
    color: '#00A86B',
  },

  abnormalValue: {
    color: '#FF4444',
  },

  llnValue: {
    flex: 1,
    fontSize: getFontSize(12),
    color: '#666',
    textAlign: 'center',
    paddingHorizontal: getSpacing(2),
  },

  zScoreValue: {
    flex: 1,
    fontSize: getFontSize(12),
    color: '#666',
    textAlign: 'center',
    paddingHorizontal: getSpacing(2),
  },

  // Responsive Session Summary
  sessionCard: {
    backgroundColor: '#fff',
    margin: getSpacing(16),
    padding: getSpacing(16),
    borderRadius: getSpacing(12),
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    width: getContainerWidth(),
    alignSelf: 'center',
  },

  summaryRow: {
    flexDirection: isSmallDevice ? 'column' : 'row',
    justifyContent: 'space-between',
    alignItems: isSmallDevice ? 'center' : 'center',
    marginBottom: getSpacing(12),
  },

  summaryLabel: {
    fontSize: getFontSize(16),
    color: '#666',
    fontWeight: '500',
    textAlign: isSmallDevice ? 'center' : 'left',
    marginBottom: isSmallDevice ? getSpacing(4) : 0,
  },

  summaryValue: {
    fontSize: getFontSize(16),
    fontWeight: 'bold',
    color: '#333',
    flex: isSmallDevice ? 0 : 1,
    textAlign: isSmallDevice ? 'center' : 'right',
  },

  interpretationContainer: {
    marginTop: getSpacing(16),
    padding: getSpacing(12),
    backgroundColor: '#f8f9fa',
    borderRadius: getSpacing(8),
  },

  interpretationTitle: {
    fontSize: getFontSize(14),
    fontWeight: 'bold',
    color: '#333',
    marginBottom: getSpacing(8),
    textAlign: 'center',
  },

  interpretationText: {
    fontSize: getFontSize(14),
    color: '#333',
    lineHeight: getFontSize(20),
    textAlign: 'center',
  },

  // Responsive Action Buttons
  buttonContainer: {
    padding: getSpacing(16),
    gap: getSpacing(12),
    flexDirection: isTablet && isLandscape ? 'row' : 'column',
    width: getContainerWidth(),
    alignSelf: 'center',
  },

  shareButton: {
    backgroundColor: '#00A86B',
    paddingVertical: getSpacing(16),
    borderRadius: getSpacing(8),
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    flex: isTablet && isLandscape ? 1 : 0,
    marginHorizontal: isTablet && isLandscape ? getSpacing(4) : 0,
    minHeight: scale(48),
    justifyContent: 'center',
  },

  shareButtonText: {
    color: '#fff',
    fontSize: getFontSize(16),
    fontWeight: 'bold',
  },

  newTestButton: {
    backgroundColor: '#1565C0',
    paddingVertical: getSpacing(16),
    borderRadius: getSpacing(8),
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    flex: isTablet && isLandscape ? 1 : 0,
    marginHorizontal: isTablet && isLandscape ? getSpacing(4) : 0,
    minHeight: scale(48),
    justifyContent: 'center',
  },

  newTestButtonText: {
    color: '#fff',
    fontSize: getFontSize(16),
    fontWeight: 'bold',
  },

  finishButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: getSpacing(16),
    borderRadius: getSpacing(8),
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    flex: isTablet && isLandscape ? 1 : 0,
    marginHorizontal: isTablet && isLandscape ? getSpacing(4) : 0,
    minHeight: scale(48),
    justifyContent: 'center',
  },

  finishButtonText: {
    color: '#fff',
    fontSize: getFontSize(16),
    fontWeight: 'bold',
  },

  // Responsive Disclaimer
  disclaimerContainer: {
    margin: getSpacing(16),
    padding: getSpacing(12),
    backgroundColor: '#FFF3CD',
    borderRadius: getSpacing(8),
    borderWidth: 1,
    borderColor: '#FFEAA7',
    width: getContainerWidth(),
    alignSelf: 'center',
  },

  disclaimerText: {
    fontSize: getFontSize(12),
    color: '#856404',
    lineHeight: getFontSize(16),
    textAlign: 'center',
  },
  pdfContainer: {
    flex: 1,
    margin: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    overflow: 'hidden', // Prevent overflow
  },
});

// Export additional responsive utilities
export const responsiveUtils = {
  isSmallDevice,
  isMediumDevice,
  isLargeDevice,
  isTablet,
  isLandscape,
  scale,
  verticalScale,
  moderateScale,
  getFontSize,
  getSpacing,
  getChartDimensions,
  getContainerWidth,
  SCREEN_BREAKPOINTS,
};
