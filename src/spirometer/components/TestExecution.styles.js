// TestExecution.styles.js - Updated with additional styles for FVL test

import {StyleSheet, Dimensions} from 'react-native';
import { appColor } from '../../assets/colors';

const {width: screenWidth, height: screenHeight} = Dimensions.get('window');

export const styles = StyleSheet.create({
  testContainer: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },

  testHeader: {
    alignItems: 'center',
    marginTop: screenHeight * 0.01,
    marginBottom: screenHeight * 0.03,
    // marginBottom: screenHeight * 0.01,
    paddingHorizontal: screenHeight * 0.01,
  },
  testPoints: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 20,
    marginBottom: screenHeight * 0.01,
    alignItems: 'center',
    marginTop: screenHeight * 0.01,
    marginBottom: screenHeight * 0.01,
    paddingHorizontal: 20,
  },

  testTitle: {
    fontSize: screenWidth * 0.05,
    fontWeight: 'bold',
    color: '#050505ff',
    marginBottom: screenHeight * 0.008,
    textAlign: 'center',
  },

  timerText: {
    fontSize: screenWidth * 0.06,
    fontWeight: 'bold',
    color: '#0c0c0cff',
    marginBottom: screenHeight * 0.004,
  },

  dataPointsText: {
    fontSize: screenWidth * 0.03,
    color: '#070707ff',
    opacity: 0.9,
  },

  // Chart Section (FVL) - matching Android GraphFragment
  chartSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: screenWidth * 0.025,
  },

  chartContainer: {
    alignItems: 'center',
    marginVertical: screenHeight * 0.025,
    backgroundColor: '#1565C0',
    borderRadius: 0,
    padding: 10,
  },

  chart: {
    borderRadius: 0,
    marginVertical: screenHeight * 0.01,
  },

  noDataContainer: {
    width: screenWidth * 0.9,
    height: screenHeight * 0.3,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1565C0',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },

  noDataText: {
    color: '#070707ff',
    fontSize: screenWidth * 0.04,
    fontWeight: '500',
    opacity: 0.8,
    textAlign: 'center',
    paddingHorizontal: screenWidth * 0.05,
  },

  instructionSubText: {
    color: '#0e0d0dff',
    fontSize: screenWidth * 0.03,
    opacity: 0.6,
    textAlign: 'center',
    marginTop: screenHeight * 0.0125,
  },

  chartLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '90%',
    marginTop: screenHeight * 0.0125,
    paddingHorizontal: screenWidth * 0.05,
  },

  chartLabelText: {
    color: '#030303ff',
    fontSize: screenWidth * 0.035,
    fontWeight: '500',
  },

  // Chart quality indicator
  chartQualityContainer: {
    alignItems: 'center',
    marginTop: screenHeight * 0.008,
  },

  chartQualityText: {
    color: '#0c0c0cff',
    fontSize: screenWidth * 0.03,
    opacity: 0.8,
  },

  // Liquid Section (FEVC) - matching Android SafeyLiquidFillView
  liquidSection: {
    flex: 1,

    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: screenWidth * 0.05,
  },

  liquidContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: screenHeight * 0.025,
  },

  // U-shaped container like Android SafeyLiquidFillView
  uShapedContainer: {
    width: screenWidth * 0.5,
    height: screenWidth * 0.95,
    backgroundColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
    justifyContent: 'flex-end',
    alignItems: 'center',
    position: 'relative',
    borderWidth: screenWidth * 0.0075,
    borderColor: 'rgba(19, 4, 4, 0.4)',
    borderTopLeftRadius: (screenWidth * 0.5) / 2,
    borderTopRightRadius: (screenWidth * 0.5) / 2,
    borderBottomLeftRadius: (screenWidth * 0.5) / 2,
    borderBottomRightRadius: (screenWidth * 0.5) / 2,
  },

  liquidFill: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderBottomLeftRadius: (screenWidth * 0.5) / 2,
    borderBottomRightRadius: (screenWidth * 0.5) / 2,
  },

  wave: {
    position: 'absolute',
    top: -10,
    width: screenWidth * 2,
    height: screenHeight * 0.025,
    backgroundColor: 'rgba(33, 150, 243, 0.5)',
  },

  progressDisplay: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    top: '30%',
  },

  progressText: {
    fontSize: screenWidth * 0.1,
    fontWeight: 'bold',
    color: '#080808ff',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: {width: 2, height: 2},
    textShadowRadius: 3,
  },

  realTimeData: {
    alignItems: 'center',
    marginTop: screenHeight * 0.019,
  },

  dataText: {
    fontSize: screenWidth * 0.025,
    color: '#0e0d0dff',
    fontWeight: '600',
    marginVertical: screenHeight * 0.0025,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: {width: 1, height: 1},
    textShadowRadius: 2,
  },

  // Chart wrapper for volume-time chart
  chartWrapper: {
    alignItems: 'center',
    marginVertical: screenHeight * 0.019,
    width: '100%',
  },

  noChartContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    height: screenHeight * 0.175,
    width: screenWidth * 0.9,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 8,
  },

  noChartText: {
    color: '#030303ff',
    fontSize: 14,
    opacity: 0.7,
  },

  // Status and Stats
  statusContainer: {
    alignItems: 'center',
    marginVertical: 20,
    paddingHorizontal: 20,
  },

  statusMessage: {
    fontSize: screenWidth * 0.045,
    color: '#070707ff',
    textAlign: 'center',
    fontWeight: 'bold',
    marginBottom: screenHeight * 0.01,
  },

  instructionText: {
    fontSize: screenWidth * 0.035,
    color: '#050505ff',
    textAlign: 'center',
    opacity: 0.9,
    lineHeight: screenHeight * 0.025,
  },

  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    width: '100%',
    paddingHorizontal: screenWidth * 0.025,
    marginBottom: screenHeight * 0.025,
  },

  statItem: {
    alignItems: 'center',
    minWidth: '30%',
    marginBottom: screenHeight * 0.019,
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: screenWidth * 0.025,
    borderRadius: screenWidth * 0.02,
  },

  statLabel: {
    fontSize: screenWidth * 0.026,
    color: '#070707ff',
    opacity: 0.8,
    marginBottom: screenHeight * 0.005,
    textAlign: 'center',
    fontWeight: '500',
  },

  statValue: {
    fontSize: screenWidth * 0.03,
    fontWeight: 'bold',
    color: '#0a0a0aff',
  },

  // Breathing Guide (FVL specific)
  breathingGuide: {
    alignItems: 'center',
    marginBottom: screenHeight * 0.02,
  },

  breathingIndicator: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: screenWidth * 0.05,
    paddingVertical: screenHeight * 0.0125,
    borderRadius: screenWidth * 0.05,
    alignItems: 'center',
  },

  breathingPhase: {
    fontSize: screenWidth * 0.04,
    fontWeight: 'bold',
    color: '#080808ff',
    marginBottom: screenHeight * 0.0025,
  },

  breathingStrength: {
    fontSize: screenWidth * 0.03,
    color: '#050505ff',
    opacity: 0.8,
  },

  // Buttons - matching Android button styles
  buttonContainer: {
    paddingHorizontal: screenWidth * 0.05,
    paddingBottom: screenHeight * 0.0375,
    width: '100%',
  },

  stopButton: {
    backgroundColor: '#F44336',
    paddingVertical: screenHeight * 0.013,
    borderRadius: screenWidth * 0.03,
    paddingHorizontal: screenWidth * 0.03,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    marginBottom: screenWidth * 0.03,
  },

  stopButtonText: {
    color: '#080808ff',
    fontSize: screenWidth * 0.035,
    fontWeight: 'bold',
  },

  actionButtons: {
    flexDirection: 'row',
    gap: screenWidth * 0.0375,
  },

  retryButton: {
        backgroundColor: appColor,
    paddingVertical: screenHeight * 0.02,
    paddingHorizontal: screenWidth * 0.075,
    borderRadius: screenWidth * 0.02,
    width: screenWidth * 0.4,
    flex: 1,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
  },

  retryButtonText: {
    color: '#fff',
    fontSize: screenWidth * 0.04,
    fontWeight: 'bold',
  },

  resultsButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: screenHeight * 0.02,
    paddingHorizontal: screenWidth * 0.075,
    borderRadius: screenWidth * 0.02,
    flex: 1,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  resultsButtonText: {
    color: '#0c0c0cff',
    fontSize: screenWidth * 0.04,
    fontWeight: 'bold',
  },
  instructionsContainer: {
    alignItems: 'center',
    marginVertical: Math.max(4, screenHeight * 0.01),
  },
  instructionText: {
    fontSize: Math.max(12, Math.min(22, screenWidth * 0.045)),
    color: '#1565C0',
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: Math.max(2, screenHeight * 0.005),
    paddingHorizontal: Math.max(8, Math.min(20, screenWidth * 0.03)),
  },
  phaseIndicator: {
    fontSize: Math.max(10, Math.min(16, screenWidth * 0.03)),
    color: '#666',
    fontStyle: 'italic',
    textAlign: 'center',
  },
});
