import {useState, useEffect, useCallback, useRef} from 'react';
import {Animated, Alert} from 'react-native';

export const useTestExecution = (
  safeySpiro,
  onTestComplete,
  onConnectionLost,
  onError,
) => {
  // Enhanced test state management
  const [testStatus, setTestStatus] = useState('idle');
  const [error, setError] = useState(null);

  const [timeElapsed, setTimeElapsed] = useState(0);
  const [dataPointsReceived, setDataPointsReceived] = useState(0);
  const [lastDataTime, setLastDataTime] = useState(0);

  // Enhanced real-time measurements
  const [currentFlow, setCurrentFlow] = useState(0);
  const [currentVolume, setCurrentVolume] = useState(0);
  const [maxFlow, setMaxFlow] = useState(0);
  const [totalVolume, setTotalVolume] = useState(0);
  const [accumulatedVolume, setAccumulatedVolume] = useState(0);
  const [volumeProgress, setVolumeProgress] = useState(0);
  const [peakExpiratoryFlow, setPeakExpiratoryFlow] = useState(0);
  const [peakInspiratoryFlow, setPeakInspiratoryFlow] = useState(0);
  const [averageFlow, setAverageFlow] = useState(0);

  // Test quality and performance
  const [testQuality, setTestQuality] = useState('unknown');
  const [effortLevel, setEffortLevel] = useState('unknown');
  const [consistencyScore, setConsistencyScore] = useState(0);
  const [dataDropouts, setDataDropouts] = useState(0);

  // Animation references
  const liquidAnimation = useRef(new Animated.Value(0)).current;
  const waveAnimation = useRef(new Animated.Value(0)).current;

  // Timer and monitoring references
  const timerRef = useRef(null);
  const dataTimeoutRef = useRef(null);
  const animationLoopRef = useRef(null);
  const qualityMonitorRef = useRef(null);

  // FIXED: Add completion tracking refs
  const completionProcessedRef = useRef(false);
  const lastProcessedResultRef = useRef(null);

  // NEW: Error callback ref
  const errorCallbackRef = useRef(null);

  // Test session data
  const [canRetake, setCanRetake] = useState(false);
  const [testAttempts, setTestAttempts] = useState(0);
  const [sessionStartTime, setSessionStartTime] = useState(null);

  // Performance metrics
  const [performanceMetrics, setPerformanceMetrics] = useState({
    effortScore: 0,
    consistencyScore: 0,
    qualityGrade: 'unknown',
    dataCompleteness: 0,
    signalStrength: 'unknown',
    volumeConsistency: 0,
    flowStability: 0,
  });

  // Constants
  const TEST_TIMEOUT = 60000;
  const MIN_TEST_DURATION = 3000;
  const DATA_TIMEOUT = 5000;
  const QUALITY_UPDATE_INTERVAL = 500;
  const MAX_RETRY_ATTEMPTS = 3;

  // NEW: Set error callback for specific error handling
  const setErrorCallback = useCallback(callback => {
    errorCallbackRef.current = callback;
  }, []);

  // NEW: Enhanced error handling function
  const handleTestError = useCallback(
    errorData => {
      console.log('ðŸš¨ Test execution error:', errorData);

      const errorCode = errorData.code || errorData;
      const errorMessage = errorData.message || 'Unknown error occurred';

      setLastErrorCode(errorCode);
      setError({code: errorCode, message: errorMessage});

      // Handle specific error types
      switch (errorCode) {
        case 'INF_17': // Insufficient breathing data
          console.log('ðŸ”„ INF_17 - Insufficient flow detected');
          setIsRetryableError(true);
          setTestStatus('error-retryable');

          // Stop timers but keep session alive
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }

          // Call error callback instead of navigating away
          if (errorCallbackRef.current) {
            errorCallbackRef.current(errorData);
          } else {
            // Fallback alert if no callback set
            showRetryAlert(errorData);
          }
          break;

        case 'INF_18': // Test timeout
          console.log('â° INF_18 - Test timeout');
          setIsRetryableError(true);
          setTestStatus('error-retryable');
          if (errorCallbackRef.current) {
            errorCallbackRef.current(errorData);
          } else {
            showRetryAlert(errorData);
          }
          break;

        case 'INF_19': // Poor signal quality
          console.log('ðŸ“¶ INF_19 - Poor signal quality');
          setIsRetryableError(true);
          setTestStatus('error-retryable');
          if (errorCallbackRef.current) {
            errorCallbackRef.current(errorData);
          } else {
            showRetryAlert(errorData);
          }
          break;

        case 'INF_13': // Device disconnected
          console.log('ðŸ”Œ INF_13 - Device disconnected');
          setIsRetryableError(false);
          setTestStatus('error-connection');
          handleStopTest();
          if (onConnectionLost) {
            onConnectionLost();
          }
          break;

        case 'INF_101': // Low battery
        case 'INF_102': // Calibration required
        case 'INF_103': // Sensor malfunction
        case 'INF_104': // Temperature out of range
        case 'INF_105': // Humidity out of range
          console.log(`âš ï¸ ${errorCode} - Device warning`);
          setIsRetryableError(true);
          setTestStatus('error-warning');
          showWarningAlert(errorData);
          break;

        case 'INF_201': // Data validation failed
        case 'INF_202': // Quality check failed
        case 'INF_203': // Session timeout
          console.log(`âŒ ${errorCode} - Data validation error`);
          setIsRetryableError(true);
          setTestStatus('error-retryable');
          if (errorCallbackRef.current) {
            errorCallbackRef.current(errorData);
          } else {
            showRetryAlert(errorData);
          }
          break;

        default:
          console.log(`âŒ ${errorCode} - Unknown error`);
          setIsRetryableError(false);
          setTestStatus('error-fatal');
          setCanRetake(true);
          handleStopTest();
          if (onError) {
            onError(errorData);
          }
          break;
      }
    },
    [onConnectionLost, onError],
  );

  // NEW: Show retry alert for recoverable errors
  const showRetryAlert = useCallback(errorData => {
    const errorCode = errorData.code || 'UNKNOWN';
    let title = 'Trial Failed';
    let message = errorData.message || 'An error occurred during the test.';

    // Customize message based on error type
    switch (errorCode) {
      case 'INF_17':
        title = 'Insufficient Breathing Data';
        message =
          "The breathing maneuver was not adequate for analysis. This can happen if:\n\nâ€¢ You didn't blow hard enough\nâ€¢ You stopped breathing too early\nâ€¢ The device lost connection briefly\n\nWould you like to retry this trial?";
        break;
      case 'INF_18':
        title = 'Test Timeout';
        message =
          'The test took too long to complete. Please try again with a more forceful breathing maneuver.';
        break;
      case 'INF_19':
        title = 'Poor Signal Quality';
        message =
          'Poor signal detected. Please check the device connection and try again.';
        break;
    }

    Alert.alert(
      title,
      message,
      [
        {
          text: 'Retry Trial',
          onPress: () => handleRetryTest(),
          style: 'default',
        },
        {
          text: 'End Session',
          onPress: () => handleEndSession(),
          style: 'destructive',
        },
      ],
      {cancelable: false},
    );
  }, []);

  // NEW: Show warning alert for device warnings
  const showWarningAlert = useCallback(errorData => {
    const errorCode = errorData.code || 'UNKNOWN';
    let title = 'Device Warning';
    let message = errorData.message || 'A device warning occurred.';

    Alert.alert(title, message, [
      {
        text: 'Continue Anyway',
        onPress: () => {
          setError(null);
          setTestStatus('active');
        },
      },
      {
        text: 'Stop Test',
        onPress: () => handleStopTest(),
        style: 'destructive',
      },
    ]);
  }, []);

  // NEW: Handle end session from error
  const handleEndSession = useCallback(() => {
    console.log('ðŸ›‘ Ending session due to error');
    setTestStatus('failed');
    setCanRetake(true);
    handleStopTest();

    if (onError) {
      onError({
        code: 'USER_CANCELLED',
        message: 'User ended session after error',
      });
    }
  }, [onError]);

  // NEW: Clear error state
  const clearError = useCallback(() => {
    setError(null);
    setLastErrorCode(null);
    setIsRetryableError(false);
    setErrorRetryCount(0);
  }, []);

  // All existing functions remain the same...
  const startTestTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    setTimeElapsed(0);
    setTestStatus('active');
    setSessionStartTime(Date.now());

    timerRef.current = setInterval(() => {
      setTimeElapsed(prev => {
        const newTime = prev + 0.1;
        if (newTime >= TEST_TIMEOUT / 1000) {
          handleStopTest();
          return TEST_TIMEOUT / 1000;
        }
        return newTime;
      });
    }, 100);
  }, []);

  const startLiquidAnimation = useCallback(() => {
    liquidAnimation.setValue(0);
    waveAnimation.setValue(0);

    const waveLoop = Animated.loop(
      Animated.timing(waveAnimation, {
        toValue: 1,
        duration: 2500,
        useNativeDriver: false,
      }),
    );

    waveLoop.start();
    animationLoopRef.current = waveLoop;
  }, [liquidAnimation, waveAnimation]);

  const updateLiquidAnimation = useCallback(
    (progress, trialData, predictedFVC) => {
      if (!predictedFVC || predictedFVC === 0 || !trialData?.volume?.length)
        return;

      const volumes = trialData.volume || [];
      if (volumes.length === 0) return;

      const maxVolume = Math.max(...volumes.map(v => Math.abs(v)));
      const volumePercentage = Math.min(
        200,
        Math.max(0, (maxVolume / predictedFVC) * 100),
      );

      setAccumulatedVolume(maxVolume);
      setVolumeProgress(volumePercentage);

      const liquidProgress = Math.min(1, maxVolume / predictedFVC);
      Animated.timing(liquidAnimation, {
        toValue: liquidProgress,
        duration: 300,
        useNativeDriver: false,
      }).start();

      updateQualityMetrics(trialData, predictedFVC);
    },
    [liquidAnimation],
  );

  const updateQualityMetrics = useCallback(
    (trialData, predictedFVC) => {
      if (!trialData || !trialData.flow) return;

      const {flow, volume, time} = trialData;
      const maxFlowValue = Math.max(...flow.map(f => Math.abs(f)));
      const avgFlow =
        flow.reduce((sum, f) => sum + Math.abs(f), 0) / flow.length;
      const testDuration =
        time && time.length > 0
          ? Math.max(...time) - Math.min(...time)
          : timeElapsed;

      let effortScore = 0;

      if (maxFlowValue >= 8) effortScore += 40;
      else if (maxFlowValue >= 6) effortScore += 30;
      else if (maxFlowValue >= 4) effortScore += 20;
      else if (maxFlowValue >= 2) effortScore += 10;

      if (testDuration >= 6) effortScore += 30;
      else if (testDuration >= 4) effortScore += 20;
      else if (testDuration >= 2) effortScore += 10;

      if (predictedFVC > 0 && volume) {
        const maxVol = Math.max(...volume.map(v => Math.abs(v)));
        const volPercent = (maxVol / predictedFVC) * 100;
        if (volPercent >= 80) effortScore += 30;
        else if (volPercent >= 60) effortScore += 20;
        else if (volPercent >= 40) effortScore += 10;
      }

      const flowVariance = calculateVariance(flow);
      const volumeConsistency = volume ? calculateConsistency(volume) : 0;
      const consistencyScore = Math.max(
        0,
        100 - (flowVariance * 10 + (100 - volumeConsistency)),
      );

      const overallScore = (effortScore + consistencyScore) / 2;
      let qualityGrade = 'poor';
      if (overallScore >= 90) qualityGrade = 'excellent';
      else if (overallScore >= 75) qualityGrade = 'good';
      else if (overallScore >= 50) qualityGrade = 'fair';

      setPerformanceMetrics(prev => ({
        ...prev,
        effortScore,
        consistencyScore,
        qualityGrade,
        dataCompleteness: (flow.length / 200) * 100,
        volumeConsistency,
        flowStability: 100 - flowVariance,
      }));

      setTestQuality(qualityGrade);
    },
    [timeElapsed],
  );

  const calculateVariance = values => {
    if (values.length < 2) return 0;
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
    const variance =
      squaredDiffs.reduce((sum, val) => sum + val, 0) / values.length;
    return Math.sqrt(variance);
  };

  const calculateConsistency = values => {
    if (values.length < 10) return 0;
    const sortedValues = [...values].sort((a, b) => a - b);
    const q1 = sortedValues[Math.floor(values.length * 0.25)];
    const q3 = sortedValues[Math.floor(values.length * 0.75)];
    const iqr = q3 - q1;
    const median = sortedValues[Math.floor(values.length * 0.5)];
    return median > 0 ? Math.max(0, 100 - (iqr / median) * 100) : 0;
  };

  const handleStopTest = useCallback(async () => {
    console.log('ðŸ›‘ Stopping test...');
    setCanRetake(true);
    setTestStatus('complete');

    // Clear all timers
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (dataTimeoutRef.current) {
      clearTimeout(dataTimeoutRef.current);
      dataTimeoutRef.current = null;
    }
    if (qualityMonitorRef.current) {
      clearInterval(qualityMonitorRef.current);
      qualityMonitorRef.current = null;
    }

    // Stop animations
    if (animationLoopRef.current) {
      animationLoopRef.current.stop();
      animationLoopRef.current = null;
    }

    try {
      await safeySpiro.stopTrial();
      console.log('âœ… Trial stopped successfully');
    } catch (error) {
      console.error('âŒ Error stopping trial:', error);
    }
  }, [safeySpiro]);

  const handleRetryTest = useCallback(async () => {
    console.log('ðŸ”„ Retrying test...');
    setTestAttempts(prev => prev + 1);

    // Reset completion tracking
    completionProcessedRef.current = false;
    lastProcessedResultRef.current = null;

    resetTestState();

    try {
      const result = await safeySpiro.startTrial();
      if (result.success) {
        startTestTimer();
        startLiquidAnimation();
        startQualityMonitoring();
        console.log('âœ… Retry test started successfully');
      } else {
        Alert.alert('Error', 'Failed to start retry test');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to retry test');
      console.error('âŒ Retry test error:', error);
    }
  }, [safeySpiro, startTestTimer, startLiquidAnimation]);

  const resetTestState = useCallback(() => {
    setTestStatus('idle');
    setTimeElapsed(0);
    setDataPointsReceived(0);
    setCurrentFlow(0);
    setCurrentVolume(0);
    setMaxFlow(0);
    setTotalVolume(0);
    setAccumulatedVolume(0);
    setVolumeProgress(0);
    setPeakExpiratoryFlow(0);
    setPeakInspiratoryFlow(0);
    setAverageFlow(0);
    setLastDataTime(0);
    setCanRetake(false);
    setTestQuality('unknown');
    setDataDropouts(0);

    // CRITICAL: Reset completion tracking with explicit logging
    const wasProcessed = completionProcessedRef.current;
    const lastResult = lastProcessedResultRef.current;

    // Reset completion tracking
    completionProcessedRef.current = false;
    lastProcessedResultRef.current = null;

    setPerformanceMetrics({
      effortScore: 0,
      consistencyScore: 0,
      qualityGrade: 'unknown',
      dataCompleteness: 0,
      signalStrength: 'unknown',
      volumeConsistency: 0,
      flowStability: 0,
    });

    liquidAnimation.setValue(0);
    waveAnimation.setValue(0);
    // Clear all timers and intervals
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (dataTimeoutRef.current) {
      clearTimeout(dataTimeoutRef.current);
      dataTimeoutRef.current = null;
    }
    if (qualityMonitorRef.current) {
      clearInterval(qualityMonitorRef.current);
      qualityMonitorRef.current = null;
    }
    if (animationLoopRef.current) {
      animationLoopRef.current.stop();
      animationLoopRef.current = null;
    }
  }, [liquidAnimation, waveAnimation]);

  const startQualityMonitoring = useCallback(() => {
    if (qualityMonitorRef.current) {
      clearInterval(qualityMonitorRef.current);
    }

    qualityMonitorRef.current = setInterval(() => {
      if (safeySpiro.currentTrialData && testStatus === 'active') {
        updateQualityMetrics(
          safeySpiro.currentTrialData,
          safeySpiro.predictedValues?.fvc,
        );
      }
    }, QUALITY_UPDATE_INTERVAL);
  }, [testStatus, updateQualityMetrics]);

  const monitorDataTimeout = useCallback(() => {
    if (dataTimeoutRef.current) {
      clearTimeout(dataTimeoutRef.current);
    }

    dataTimeoutRef.current = setTimeout(() => {
      if (
        testStatus === 'active' &&
        timeElapsed > 10 &&
        !completionProcessedRef.current
      ) {
        console.warn(' Data timeout - no data received for 5 seconds');
        setDataDropouts(prev => prev + 1);
        setTestStatus('failed');
        setCanRetake(true);
        handleStopTest();
        Alert.alert(
          'Test Failed',
          'No breathing data received. Please check device connection and try again.',
          [{text: 'Retry', onPress: handleRetryTest}],
        );
      } else if (completionProcessedRef.current) {
        // Test already completed, clear timeout
        console.log('ðŸ“‹ Test completed, clearing data timeout');
        if (dataTimeoutRef.current) {
          clearTimeout(dataTimeoutRef.current);
          dataTimeoutRef.current = null;
        }
      }
    }, DATA_TIMEOUT);
  }, [testStatus, timeElapsed, handleStopTest, handleRetryTest]);

  const getStatusMessage = useCallback(() => {
    switch (testStatus) {
      case 'idle':
        return 'Ready to begin test';
      case 'active':
        if (timeElapsed < 2) {
          return 'Starting test... Take a deep breath!';
        } else if (dataPointsReceived < 10) {
          return 'Waiting for breathing data...';
        } else if (timeElapsed < 6) {
          const qualityMsg =
            testQuality !== 'unknown' ? ` (${testQuality} quality)` : '';
          return `Good! Keep blowing steadily...${qualityMsg}`;
        } else {
          return `Excellent effort! Continue until empty... (${Math.round(
            performanceMetrics.effortScore,
          )}% effort)`;
        }
      case 'complete':
        return `Test completed successfully! Quality: ${testQuality}`;
      case 'failed':
        return 'Test failed - insufficient data received';
      case 'paused':
        return 'Test paused - resume when ready';
      default:
        return 'Preparing test...';
    }
  }, [
    testStatus,
    timeElapsed,
    dataPointsReceived,
    testQuality,
    performanceMetrics.effortScore,
  ]);

  // FIXED: Enhanced real-time data processing with stable dependencies
  useEffect(() => {
    if (safeySpiro.currentTrialData && testStatus === 'active') {
      const {flow, volume, time} = safeySpiro.currentTrialData;

      if (flow && flow.length > 0) {
        const latestFlow = flow[flow.length - 1] || 0;
        const latestVolume =
          volume && volume.length > 0 ? volume[volume.length - 1] : 0;

        const displayVolume = Math.abs(latestVolume);
        const maxVolumeInSession = volume
          ? Math.max(...volume.map(v => Math.abs(v)))
          : 0;

        const positiveFlows = flow.filter(f => f > 0);
        const negativeFlows = flow.filter(f => f < 0);
        const peakExpFlow =
          positiveFlows.length > 0 ? Math.max(...positiveFlows) : 0;
        const peakInspFlow =
          negativeFlows.length > 0 ? Math.min(...negativeFlows) : 0;
        const avgFlow =
          flow.reduce((sum, f) => sum + Math.abs(f), 0) / flow.length;

        setCurrentFlow(latestFlow);
        setCurrentVolume(displayVolume);
        setMaxFlow(prev => Math.max(prev, Math.abs(latestFlow)));
        setTotalVolume(displayVolume);
        setAccumulatedVolume(maxVolumeInSession);
        setPeakExpiratoryFlow(peakExpFlow);
        setPeakInspiratoryFlow(Math.abs(peakInspFlow));
        setAverageFlow(avgFlow);
        setDataPointsReceived(flow.length);
        setLastDataTime(Date.now());

        monitorDataTimeout();
      }
    }
  }, [safeySpiro.currentTrialData, testStatus]); // FIXED: Stable dependencies

  // FIXED: Test completion handling with proper deduplication and no infinite loops
  useEffect(() => {
    // Only process if we have results and haven't processed this result yet
    if (safeySpiro.testResults && safeySpiro.testResults.length > 0) {
      const latestResult =
        safeySpiro.testResults[safeySpiro.testResults.length - 1];

      // Create unique identifier for this result
      const resultId =
        latestResult.timestamp ||
        latestResult.completedAt ||
        JSON.stringify(latestResult);

      // Check if already processed
      // CRITICAL: Better duplicate detection
      if (
        completionProcessedRef.current ||
        lastProcessedResultRef.current === resultId
      ) {
        console.log('ðŸŽ¯ Result already processed, skipping...', {
          resultId: resultId.toString().substring(0, 20),
          alreadyProcessed: completionProcessedRef.current,
          lastProcessed: lastProcessedResultRef.current
            ?.toString()
            .substring(0, 20),
        });
        return;
      }
      // IMPORTANT: Process only if test is active or complete
      if (testStatus !== 'active' && testStatus !== 'complete') {
        console.log('ðŸŽ¯ Test not in active/complete state, skipping...', {
          testStatus,
        });
        return;
      }
      // CRITICAL: Check if this result is from the current session
      const resultTimestamp =
        latestResult.timestamp || latestResult.completedAt || 0;
      const sessionStartTimestamp = sessionStartTime || 0;

      // Only process results that are from after the current session started
      if (resultTimestamp < sessionStartTimestamp) {
        console.log('ðŸŽ¯ Result is from previous session, skipping...', {
          resultTime: new Date(resultTimestamp).toISOString(),
          sessionStart: new Date(sessionStartTimestamp).toISOString(),
        });
        return;
      }

      // ADDITIONAL: Ensure we have meaningful data
      if (!latestResult || Object.keys(latestResult).length === 0) {
        console.log('ðŸŽ¯ Empty result object, skipping...');
        return;
      }
      completionProcessedRef.current = true;
      lastProcessedResultRef.current = resultId;

      console.log('ðŸŽ¯ Processing test completion...', {
        resultId: resultId.toString().substring(0, 20),
        testStatus,
        sessionTime: sessionStartTime,
        resultTime: resultTimestamp,

        hasFlowData: !!safeySpiro.currentTrialData?.flow?.length,
        hasVolumeData: !!safeySpiro.currentTrialData?.volume?.length,
        timeElapsed: timeElapsed.toFixed(1),
        dataPoints: dataPointsReceived,
      });

      // Mark as processed immediately
      // completionProcessedRef.current = true;
      // lastProcessedResultRef.current = resultId;

      // Update test status to complete
      setTestStatus('complete');
      setCanRetake(true);

      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      if (dataTimeoutRef.current) {
        clearTimeout(dataTimeoutRef.current);
        dataTimeoutRef.current = null;
      }
      if (qualityMonitorRef.current) {
        clearInterval(qualityMonitorRef.current);
        qualityMonitorRef.current = null;
      }

      // Stop animations
      if (animationLoopRef.current) {
        animationLoopRef.current.stop();
        animationLoopRef.current = null;
      }

      // Enhanced result processing
      const enhancedResult = {
        ...latestResult,
        testDuration: timeElapsed,
        dataPointCount: dataPointsReceived,
        maxFlowAchieved: maxFlow,
        totalVolumeAchieved: accumulatedVolume,
        volumePercentage: volumeProgress,
        peakExpiratoryFlow,
        peakInspiratoryFlow,
        averageFlow,
        performanceMetrics,
        testQuality,
        sessionStartTime,
        completedAt: Date.now(),
        attempts: testAttempts + 1,

        // Include raw data
        flowData: safeySpiro.currentTrialData?.flow || [],
        volumeData: safeySpiro.currentTrialData?.volume || [],
        timeData: safeySpiro.currentTrialData?.time || [],
        ...calculateSpirometryValues(safeySpiro.currentTrialData),
        dataQuality: {
          pointCount: dataPointsReceived,
          duration: timeElapsed,
          maxFlow,
          totalVolume: accumulatedVolume,
          volumePercentage: volumeProgress,
          dropouts: dataDropouts,
          qualityGrade: testQuality,
          timestamp: Date.now(),
        },
      };

      // Call the completion handler
      if (onTestComplete && typeof onTestComplete === 'function') {
        console.log('âœ… Calling onTestComplete with enhanced results');
        onTestComplete(enhancedResult);
      }
    }
  }, [safeySpiro.testResults.length, testStatus, sessionStartTime]); // FIXED: Only depend on results length

  const calculateSpirometryValues = useCallback(trialData => {
    if (!trialData?.flow?.length || !trialData?.volume?.length) {
      return {
        fvc: 0,
        fev1: 0,
        pef: 0,
        fef25: 0,
        fef50: 0,
        fef75: 0,
        fef2575: 0,
        fet: 0,
        fivc: 0,
        fiv1: 0,
        pif: 0,
      };
    }

    const {flow, volume, time} = trialData;

    try {
      // Calculate FVC (maximum volume achieved)
      const fvc = Math.max(...volume.map(v => Math.abs(v)));

      // Calculate PEF (maximum positive flow)
      const pef = Math.max(...flow.filter(f => f > 0));

      // Calculate PIF (maximum negative flow)
      const pif = Math.abs(Math.min(...flow.filter(f => f < 0)));

      // Calculate FEV1 (volume at 1 second)
      let fev1 = 0;
      if (time && time.length > 0) {
        const oneSecondIndex = time.findIndex(t => t >= 1.0);
        if (oneSecondIndex > 0) {
          fev1 = Math.abs(volume[oneSecondIndex] || 0);
        }
      }

      // Calculate FET (forced expiratory time - duration of positive flow)
      let fet = 0;
      if (time && time.length > 0) {
        const lastPositiveFlowIndex = flow
          .map((f, i) => (f > 0.5 ? i : -1))
          .filter(i => i >= 0)
          .pop();
        if (lastPositiveFlowIndex >= 0) {
          fet = time[lastPositiveFlowIndex] || 0;
        }
      }

      // Calculate flow at different volume percentages
      const volumeSteps = volume
        .map((v, i) => ({volume: Math.abs(v), index: i}))
        .sort((a, b) => b.volume - a.volume);

      const maxVol = volumeSteps[0]?.volume || 0;
      const vol25Index =
        volumeSteps.find(v => v.volume <= maxVol * 0.75)?.index || 0;
      const vol50Index =
        volumeSteps.find(v => v.volume <= maxVol * 0.5)?.index || 0;
      const vol75Index =
        volumeSteps.find(v => v.volume <= maxVol * 0.25)?.index || 0;

      const fef25 = Math.abs(flow[vol25Index] || 0);
      const fef50 = Math.abs(flow[vol50Index] || 0);
      const fef75 = Math.abs(flow[vol75Index] || 0);

      // Calculate FEF25-75 (average flow between 25% and 75% of FVC)
      const flowSegment = flow.slice(vol75Index, vol25Index);
      const fef2575 =
        flowSegment.length > 0
          ? flowSegment.reduce((sum, f) => sum + Math.abs(f), 0) /
            flowSegment.length
          : 0;

      // For inspiratory values, use similar logic with negative flows
      const negativeVolumes = volume.filter(v => v < 0);
      const fivc =
        negativeVolumes.length > 0 ? Math.abs(Math.min(...negativeVolumes)) : 0;

      // Calculate FIV1 (inspiratory volume at 1 second)
      let fiv1 = 0;
      if (time && time.length > 0) {
        const negativeFlowStart = flow.findIndex(f => f < -0.5);
        if (negativeFlowStart >= 0) {
          const oneSecAfterInsp = time.findIndex(
            (t, i) =>
              i > negativeFlowStart && t >= time[negativeFlowStart] + 1.0,
          );
          if (oneSecAfterInsp >= 0) {
            fiv1 = Math.abs(volume[oneSecAfterInsp] || 0);
          }
        }
      }

      console.log('ðŸ“Š Calculated spirometry values:', {
        fvc: fvc.toFixed(3),
        fev1: fev1.toFixed(3),
        pef: pef.toFixed(3),
        dataPoints: flow.length,
      });

      return {
        fvc: fvc,
        fev1: fev1,
        pef: pef,
        fef25: fef25,
        fef50: fef50,
        fef75: fef75,
        fef2575: fef2575,
        fet: fet,
        fivc: fivc,
        fiv1: fiv1,
        pif: pif,
        // Calculate FEV1/FVC ratio
        fev1FvcRatio: fvc > 0 ? (fev1 / fvc) * 100 : 0,
      };
    } catch (error) {
      console.error('âŒ Error calculating spirometry values:', error);
      return {
        fvc: 0,
        fev1: 0,
        pef: 0,
        fef25: 0,
        fef50: 0,
        fef75: 0,
        fef2575: 0,
        fet: 0,
        fivc: 0,
        fiv1: 0,
        pif: 0,
        fev1FvcRatio: 0,
      };
    }
  }, []);
  // Handle connection issues
  useEffect(() => {
    if (!safeySpiro.isConnected && testStatus === 'active') {
      console.warn('ðŸ”Œ Connection lost during test');
      setTestStatus('failed');
      setCanRetake(true);
      handleStopTest();
      onConnectionLost?.();
    }
  }, [safeySpiro.isConnected, testStatus, handleStopTest, onConnectionLost]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (dataTimeoutRef.current) clearTimeout(dataTimeoutRef.current);
      if (qualityMonitorRef.current) clearInterval(qualityMonitorRef.current);
      if (animationLoopRef.current) animationLoopRef.current.stop();
    };
  }, []);

  return {
    // State
    testStatus,
    timeElapsed,
    dataPointsReceived,
    currentFlow,
    currentVolume,
    maxFlow,
    totalVolume,
    accumulatedVolume,
    volumeProgress,
    peakExpiratoryFlow,
    peakInspiratoryFlow,
    averageFlow,
    lastDataTime,
    canRetake,
    testAttempts,
    testQuality,
    effortLevel,
    consistencyScore,
    dataDropouts,
    performanceMetrics,
    sessionStartTime,

    // Animations
    liquidAnimation,
    waveAnimation,

    // Actions
    startTestTimer,
    startLiquidAnimation,
    updateLiquidAnimation,
    handleStopTest,
    handleRetryTest,
    getStatusMessage,
    setTestStatus,
    setLastDataTime,
    resetTestState,
    startQualityMonitoring,

    // NEW: Error handling actions
    setErrorCallback,
    handleTestError,
    clearError,
    handleEndSession,

    // Utilities
    monitorDataTimeout,
    calculateVariance,
    calculateConsistency,
  };
};

export default useTestExecution;
