import React from 'react';
import {StyleSheet, Text, View, TouchableOpacity} from 'react-native';
import FVLTest from './FVLTest';
import FEVCTest from './FEVCTest';

const TestExecution = ({
  selectedTestType,
  testStatus,
  timeElapsed,
  dataPointsReceived,
  currentFlow,
  currentVolume,
  maxFlow,
  totalVolume,
  chartData,
  flowVolumeData,
  volumeTimeData,
  liquidAnimation,
  waveAnimation,
  predictedValues,
  currentTrialData,
  onStopTest,
  trialStatus,
  error,
  onRetryTest,
  onViewResults,
  getStatusMessage,
}) => {
  if (error && testStatus !== 'active') {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>Test Error</Text>
        <Text style={styles.errorMessage}>
          {error.message || 'An error occurred during the test'}
        </Text>

        <View style={styles.errorActions}>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={onRetryTest} // was onRetryTrial
          >
            <Text style={styles.retryButtonText}>Retry Trial</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelButton} onPress={onStopTest}>
            <Text style={styles.cancelButtonText}>Stop Test</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const renderTrialActions = () => {
    if (testStatus !== 'complete') return null;

    return (
      <View style={styles.trialActionsContainer}>
        <View style={styles.trialHeader}>
          <Text style={styles.trialStatusText}>
            Trial {trialStatus?.currentTrialNumber || 1} Complete!
          </Text>
          <Text style={styles.trialTypeText}>
            {trialStatus?.isPostTrial ? 'Post Trial' : 'Pre Trial'} Results
            Saved
          </Text>
        </View>

        <View style={styles.trialSummary}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>
              {trialStatus?.preTrialsCount || 0}
            </Text>
            <Text style={styles.summaryLabel}>Pre Trials</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>
              {trialStatus?.postTrialsCount || 0}
            </Text>
            <Text style={styles.summaryLabel}>Post Trials</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>
              {(trialStatus?.preTrialsCount || 0) +
                (trialStatus?.postTrialsCount || 0)}
            </Text>
            <Text style={styles.summaryLabel}>Total</Text>
          </View>
        </View>

        <Text style={styles.instructionText}>
          {trialStatus?.canAddTrial
            ? 'You can add more trials or finish the test session.'
            : 'Maximum trials reached. Please finish the test session.'}
        </Text>
      </View>
    );
  };

  const commonProps = {
    testStatus,
    timeElapsed,
    dataPointsReceived,
    currentFlow,
    currentVolume,
    maxFlow,
    totalVolume,
    currentTrialData,
    onStopTest,
    onRetryTest,
    onViewResults,
    getStatusMessage,
  };

  return (
    <View style={styles.container}>
      {selectedTestType?.key === 'FVL' ? (
        <FVLTest
          {...commonProps}
          chartData={chartData}
          flowVolumeData={flowVolumeData}
          liquidAnimation={liquidAnimation}
          waveAnimation={waveAnimation}
        />
      ) : (
        <FEVCTest
          {...commonProps}
          liquidAnimation={liquidAnimation}
          waveAnimation={waveAnimation}
          predictedValues={predictedValues}
          volumeTimeData={volumeTimeData}
        />
      )}
      {renderTrialActions()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1},

  // --- error styles you referenced (add if not already defined) ---
  errorContainer: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  errorTitle: {fontSize: 20, fontWeight: 'bold', marginBottom: 8},
  errorMessage: {fontSize: 14, color: '#7f8c8d', marginBottom: 16},
  errorActions: {flexDirection: 'row', gap: 12},
  retryButton: {
    backgroundColor: '#3498db',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  retryButtonText: {color: '#fff', fontWeight: '600'},
  cancelButton: {
    backgroundColor: '#e0e0e0',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  cancelButtonText: {color: '#2c3e50', fontWeight: '600'},

  // --- trial actions styles you had ---
  trialActionsContainer: {
    backgroundColor: '#fff',
    margin: 20,
    padding: 20,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  trialHeader: {alignItems: 'center', marginBottom: 20},
  trialStatusText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2c3e50',
    textAlign: 'center',
  },
  trialTypeText: {
    fontSize: 16,
    color: '#7f8c8d',
    marginTop: 5,
    textAlign: 'center',
  },
  trialSummary: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 10,
  },
  summaryItem: {alignItems: 'center'},
  summaryNumber: {fontSize: 24, fontWeight: 'bold', color: '#3498db'},
  summaryLabel: {fontSize: 12, color: '#666', marginTop: 4},
  instructionText: {
    fontSize: 14,
    color: '#495057',
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default TestExecution;
