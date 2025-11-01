import React, {useEffect, useRef} from 'react';
import {View, Text, TouchableOpacity, Dimensions, Animated, DeviceEventEmitter} from 'react-native';
import {styles} from './TestExecution.styles';

const {width, height} = Dimensions.get('window');

const FVLTest = ({
  testStatus,
  timeElapsed,
  dataPointsReceived,
  currentFlow = 0,
  currentVolume = 0,
  flowVolumeData = [],
  onStopTest,
  onRetryTest,
  onViewResults,
  getStatusMessage,
}) => {
  // Animation values
  const liquidAnimation = useRef(new Animated.Value(0)).current;
  const waveAnimation = useRef(new Animated.Value(0)).current;

  // Track exhale peak and current liquid position
  const exhaleStoppedHeight = useRef(0); // Height where exhale phase ended
  const lastFlowDirection = useRef('stable'); // 'exhale', 'inhale', 'stable'
  const inhaleStartVolume = useRef(0); // Volume when inhale phase started

  useEffect(() => {
    // Start wave animation
    const waveLoop = Animated.loop(
      Animated.timing(waveAnimation, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: false,
      }),
    );
    waveLoop.start();

    return () => waveLoop.stop();
  }, []);

  useEffect(() => {
    // Determine flow direction based on current flow
    let flowDirection = 'stable';
    if (currentFlow > 0.1) {
      flowDirection = 'exhale';
    } else if (currentFlow < -0.1) {
      flowDirection = 'inhale';
    }

    // Handle phase transitions
    if (lastFlowDirection.current === 'exhale' && flowDirection !== 'exhale') {
      // Exhale just ended - save the current height as stopping point
      exhaleStoppedHeight.current = Math.max(0, Math.min(1, currentVolume / 6));
    }

    if (lastFlowDirection.current !== 'inhale' && flowDirection === 'inhale') {
      // Inhale just started - record starting volume
      inhaleStartVolume.current = Math.abs(currentVolume);
    }

    // Calculate target liquid height based on phase
    let targetHeight = 0;

    if (flowDirection === 'exhale') {
      // During exhale: liquid rises with current volume
      targetHeight = Math.max(0, Math.min(1, currentVolume / 6)); // Assuming max volume ~6L
    } else if (flowDirection === 'inhale') {
      // During inhale: fall from exhale stopped height based on inhale progress
      const currentInhaleVolume = Math.abs(currentVolume);
      const inhaleProgress = Math.abs(
        currentInhaleVolume - inhaleStartVolume.current,
      );
      // Fall down from the exhale stopped height proportionally
      targetHeight = Math.max(
        0,
        exhaleStoppedHeight.current - inhaleProgress / 6,
      );
    } else {
      // Stable: maintain position
      if (lastFlowDirection.current === 'exhale') {
        // Just stopped exhaling - stay at current volume height
        targetHeight = Math.max(0, Math.min(1, currentVolume / 6));
        exhaleStoppedHeight.current = targetHeight;
      } else if (lastFlowDirection.current === 'inhale') {
        // Just stopped inhaling - stay at current position
        const currentInhaleVolume = Math.abs(currentVolume);
        const inhaleProgress = Math.abs(
          currentInhaleVolume - inhaleStartVolume.current,
        );
        targetHeight = Math.max(
          0,
          exhaleStoppedHeight.current - inhaleProgress / 6,
        );
      } else {
        // Was already stable - maintain current animated value
        return;
      }
    }

    // Animate to target height
    Animated.timing(liquidAnimation, {
      toValue: targetHeight,
      duration: 150,
      useNativeDriver: false,
    }).start();

    lastFlowDirection.current = flowDirection;
  }, [currentFlow, currentVolume]);

  // Reset when test restarts
  const resetLiquid = React.useCallback(() => {
  // stop any running animation first
  liquidAnimation.stopAnimation(() => {
    liquidAnimation.setValue(0); // instantly reset the height
  });
  // optional: snap the wave to start so UI looks fresh
  waveAnimation.setValue(0);

  exhaleStoppedHeight.current = 0;
  inhaleStartVolume.current   = 0;
  lastFlowDirection.current   = 'stable';
}, [liquidAnimation, waveAnimation]);

// Reset on every "retry" / fresh start
useEffect(() => {
    const sub = DeviceEventEmitter.addListener('FVL_RESET', resetLiquid);
    return () => sub.remove();
  
}, [resetLiquid]);

  // Liquid height interpolation
  const liquidHeight = liquidAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, height * 0.46],
    extrapolate: 'clamp',
  });

  // Wave offset for animation
  const waveOffset = waveAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, width],
    extrapolate: 'clamp',
  });

  // Real-time Progress Circle: shows up to 100% when minimum 150 points
  const progress = Math.min(Math.round((dataPointsReceived / 150) * 100), 100);

  // Key value displays
  const displayFlow = isNaN(currentFlow) ? 0 : currentFlow;
  const displayVolume = isNaN(currentVolume) ? 0 : currentVolume;

  // Determine current phase for liquid color
  const getLiquidColor = () => {
    if (currentFlow > 0.1) return '#2196F3';
    if (currentFlow < -0.1) return '#2196F3';
    return '#2196F3'; // Green for stable
  };

  // Calculate percentage of predicted volume
  const volumePercentage = React.useMemo(() => {
    const volume = Math.abs(currentVolume);
    // Assuming average adult FVC is around 4-5L, using 5L as reference
    return Math.min(Math.round((volume / 5) * 100), 150);
  }, [currentVolume]);

  return (
    <View style={styles.testContainer}>
      <View style={styles.testHeader}>
        <Text style={styles.testTitle}>FVL Test - Flow/Volume Loop</Text>
      </View>
      {/* <View style={styles.testPoints}>
        <Text style={styles.timerText}>{timeElapsed.toFixed(1)}s</Text>
        <Text style={styles.dataPointsText}>Points: {dataPointsReceived}</Text>
      </View> */}

      {/* Progress visualization */}

      {/* Liquid Animation Container - Replacing SVG Chart */}
      <View style={styles.liquidSection}>
        <View style={styles.liquidContainer}>
          <View style={styles.uShapedContainer}>
            <Animated.View
              style={[
                styles.liquidFill,
                {
                  height: liquidHeight,
                  backgroundColor: getLiquidColor(),
                },
              ]}
            />
            <Animated.View
              style={[
                styles.wave,
                {
                  transform: [{translateX: waveOffset}],
                  backgroundColor: `${getLiquidColor()}8`,
                },
              ]}
            />

            <View style={styles.progressDisplay}>
              <Text style={styles.progressText}>{volumePercentage}%</Text>

              {testStatus === 'active' && (
                <View style={styles.realTimeData}>
                  <Text style={styles.dataText}>
                    {currentFlow > 0.1
                      ? 'EXHALING'
                      : currentFlow < -0.1
                      ? 'INHALING'
                      : ''}
                  </Text>
                  <Text style={styles.dataText}>
                    {' '}
                    {timeElapsed < 1.0
                      ? 'Take the DEEPEST breath you can!'
                      : timeElapsed < 1.5
                      ? 'Now BLAST out'
                      : timeElapsed < 3.5
                      ? 'EXHALE PHASE'
                      : timeElapsed < 4.0
                      ? 'Get ready to breathe in...'
                      : timeElapsed < 7.0
                      ? 'INHALE PHASE'
                      : dataPointsReceived < 120
                      ? 'COLLECTING'
                      : 'FINISHING'}
                    : {exhaleStoppedHeight.current.toFixed(2)} L
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={{...styles.actionButtons, marginTop: 10}}>
        {testStatus === 'active' && (
          <TouchableOpacity style={styles.stopButton} onPress={onStopTest}>
            <Text style={styles.stopButtonText}>Stop Test</Text>
          </TouchableOpacity>
        )}
        {(testStatus === 'failed' || testStatus === 'complete') && (
          <>
            <TouchableOpacity style={styles.retryButton} onPress={onRetryTest}>
              <Text style={styles.retryButtonText}>Retake Test</Text>
            </TouchableOpacity>
            {/* {testStatus === 'complete' && onViewResults && (
              <TouchableOpacity
                style={styles.resultsButton}
                onPress={onViewResults}>
                <Text style={styles.resultsButtonText}>View Results</Text>
              </TouchableOpacity>
            )} */}
          </>
        )}
      </View>
    </View>
  );
};

export default FVLTest;
