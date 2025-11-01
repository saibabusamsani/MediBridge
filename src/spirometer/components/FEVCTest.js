import React from 'react';
import { View, Text, TouchableOpacity, Animated, Dimensions, ActivityIndicator } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { styles } from './TestExecution.styles';

const { width, height } = Dimensions.get('window');

const FEVCTest = ({
  testStatus,
  timeElapsed,
  dataPointsReceived,
  currentFlow,
  currentVolume,
  maxFlow,
  totalVolume,
  accumulatedVolume,
  volumeProgress,
  liquidAnimation,
  waveAnimation,
  predictedValues,
  volumeTimeData,
  currentTrialData,
  testQuality,
  performanceMetrics,

  canRetake,
  onStopTest,
  onRetryTest,
  onNewTest,
  onViewResults,
  getStatusMessage
}) => {
  // FIXED: Enhanced liquid animation calculations with null checks
  const liquidHeight = liquidAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, height * 0.4],
    extrapolate: 'clamp'

  });

  const waveOffset = waveAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, width],
    extrapolate: 'clamp'

  });

  // FIXED: Calculate percentage with proper null checks to prevent NaN
  const currentPercentage = React.useMemo(() => {
    if (!predictedValues?.fvc || predictedValues.fvc === 0) return 0;
    const volume = accumulatedVolume || totalVolume || currentVolume || 0;
    if (isNaN(volume) || volume === 0) return 0;
    return Math.min(Math.max(Math.round((volume / predictedValues.fvc) * 100), 0), 150);
  }, [accumulatedVolume, totalVolume, currentVolume, predictedValues?.fvc]);

  // FIXED: Enhanced volume display with null checks
  const displayVolume = React.useMemo(() => {
    const volume = accumulatedVolume || totalVolume || currentVolume || 0;
    return isNaN(volume) ? 0 : volume;
  }, [accumulatedVolume, totalVolume, currentVolume]);

  // FIXED: Safe flow display
  const displayFlow = React.useMemo(() => {
    return isNaN(currentFlow) ? 0 : currentFlow;
  }, [currentFlow]);

  // FIXED: Safe max flow display
  const displayMaxFlow = React.useMemo(() => {
    return isNaN(maxFlow) ? 0 : maxFlow;
  }, [maxFlow]);

  return (
    <View style={styles.testContainer}>
      {/* Header */}
      <View style={styles.testHeader}>
        <Text style={styles.testTitle}>FEVC Test - Volume Capacity</Text>
        <Text style={styles.timerText}>{timeElapsed.toFixed(1)}s</Text>
        <Text style={styles.dataPointsText}>Data Points: {dataPointsReceived}</Text>
      </View>

      {/* Progress Circle - NEW: Added circular progress */}
      {/* <View style={styles.progressSection}>
        <CircularProgress 
          progress={currentPercentage}
          size={150}
          strokeWidth={12}
          progressColor="#00A86B"
          backgroundColor="rgba(255,255,255,0.3)"
          maxValue={150}
        />
        <Text style={styles.progressLabel}>Volume Progress</Text>
      </View> */}

      {/* Liquid Animation Container */}
      <View style={styles.liquidSection}>
        <View style={styles.liquidContainer}>
          <View style={styles.uShapedContainer}>
            <Animated.View 
              style={[
                styles.liquidFill, 
                { 
                  height: liquidHeight,
                  backgroundColor: currentPercentage >= 100 ? '#4CAF50' : '#2196F3'
                }
              ]} 
            />
            <Animated.View 
              style={[
                styles.wave, 
                { 
                  transform: [{ translateX: waveOffset }] 
                }
              ]} 
            />
            
            <View style={styles.progressDisplay}>
              <Text style={styles.progressText}>{currentPercentage}%</Text>
              
              {testStatus === 'active' && (
                <View style={styles.realTimeData}>
                  {timeElapsed < 2 ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <>
                      <Text style={styles.dataText}>Flow: {displayFlow.toFixed(1)} L/s</Text>
                      <Text style={styles.dataText}>Volume: {displayVolume.toFixed(2)} L</Text>
                      {predictedValues?.fvc && (
                        <Text style={styles.dataText}>Target: {predictedValues.fvc.toFixed(2)} L</Text>
                      )}
                    </>
                  )}
                </View>
              )}
            </View>
          </View>
        </View>
      </View>

      {/* Status Message */}
      <View style={styles.statusContainer}>
        <Text style={styles.statusMessage}>{getStatusMessage()}</Text>
        
        {testStatus === 'active' && (
          <Text style={styles.instructionText}>
            {timeElapsed < 2
              ? 'Take a deep breath and blow as hard as you can!'
              : 'Continue until your lungs are completely empty'}
          </Text>
        )}
      </View>

      {/* Real-time Stats */}
      {testStatus === 'active' && timeElapsed > 1 && (
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Max Flow</Text>
            <Text style={styles.statValue}>{displayMaxFlow.toFixed(1)} L/s</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Total Volume</Text>
            <Text style={styles.statValue}>{displayVolume.toFixed(2)} L</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>% of Predicted</Text>
            <Text style={styles.statValue}>{currentPercentage}%</Text>
          </View>
        </View>
      )}

      {/* Mini Volume-Time Chart */}
      {volumeTimeData && volumeTimeData.length > 5 && (
        <View style={styles.chartWrapper}>
          <LineChart
            data={{
              labels: [],
              datasets: [{
                data: volumeTimeData.slice(-50).map(point => point.y || 0),
                color: () => '#fff',
                strokeWidth: 2,
              }],
            }}
            width={width * 0.8}
            height={120}
            chartConfig={{
              backgroundGradientFrom: 'transparent',
              backgroundGradientTo: 'transparent',
              color: () => '#fff',
              strokeWidth: 2,
              propsForDots: { r: '0' },
            }}
            withDots={false}
            withInnerLines={false}
            withOuterLines={false}
            withHorizontalLabels={false}
            withVerticalLabels={false}
            style={styles.chart}
          />
          <Text style={styles.chartLabelText}>Volume vs Time</Text>
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.buttonContainer}>
        {testStatus === 'active' && (
          <TouchableOpacity style={styles.stopButton} onPress={onStopTest}>
            <Text style={styles.stopButtonText}>Stop Test</Text>
          </TouchableOpacity>
        )}

        {(testStatus === 'failed' || testStatus === 'complete') && (
          <View style={styles.actionButtons}>
            {canRetake && (
              <TouchableOpacity style={styles.retryButton} onPress={onRetryTest}>
                <Text style={styles.retryButtonText}>Retry Test</Text>
              </TouchableOpacity>
            )}
            
            {onNewTest && (
              <TouchableOpacity style={styles.retryButton} onPress={onNewTest}>
                <Text style={styles.retryButtonText}>Add Trial</Text>
              </TouchableOpacity>
            )}
            
            {testStatus === 'complete' && onViewResults && (
              <TouchableOpacity style={styles.resultsButton} onPress={onViewResults}>
                <Text style={styles.resultsButtonText}>View Results</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    </View>
  );
};

export default FEVCTest;
