import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
  useImperativeHandle,
  forwardRef,
  useMemo,
} from 'react';
import {
  View,
  Alert,
  BackHandler,
  Animated,
  Modal,
  Text,
  TouchableOpacity,
  StyleSheet,
  AppState,
  Dimensions,
  Image,
  DeviceEventEmitter,
} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native'; // Add useNavigation import
import AsyncStorage from '@react-native-async-storage/async-storage';
import {styles} from './HomeScreen.styles';
// Components
import ProfileForm from '../components/ProfileForm';
import DeviceConnection from '../components/DeviceConnection';
import TestExecution from '../components/TestExecution';
import TestResults from '../components/TestResults';
import {createErrorHandler} from '../components/ErrorHandler';

// Hooks
import useSafeySpiro from '../useSafeySpiro';
import {useTestExecution} from '../hooks/useTestExecution';
import {useChartData} from '../hooks/useChartData';
import {useMedicalCalculations} from '../hooks/useMedicalCalculations';
import {ActivityIndicator} from 'react-native-paper';
import LoadingScreen from '../../Loading';
import {appColor} from '../../assets/colors';

const {width: screenWidth, height: screenHeight} = Dimensions.get('window');

// Constants
const TEST_TYPES = [
  {key: 'FVL', label: 'Flow Volume Loop', value: 1},
  {key: 'FEVC', label: 'Forced Expiratory Volume Capacity', value: 2},
];

const MAX_INIT_ATTEMPTS = 5;

// Updated LoadingOverlay component using your LoadingScreen
const LoadingOverlay = ({isVisible, message, progress = 0}) => {
  if (!isVisible) return null;

  return (
    <View style={loadingStyles.overlay}>
      <View style={loadingStyles.container}>
        {/* Use your LoadingScreen component */}
        <LoadingScreen text="Initializing Spirometry System" />

        {/* Dynamic message */}
        <Text style={loadingStyles.message}>{message}</Text>

        {/* Progress Bar */}
        <View style={loadingStyles.progressContainer}>
          <View style={loadingStyles.progressBar}>
            <View
              style={[loadingStyles.progressFill, {width: `${progress}%`}]}
            />
          </View>
          <Text style={loadingStyles.progressText}>
            {Math.round(progress)}%
          </Text>
        </View>

        {/* Loading Steps Indicator */}
        <View style={loadingStyles.stepsContainer}>
          <Text style={loadingStyles.stepsTitle}>Initialization Steps:</Text>
          <View style={loadingStyles.stepsList}>
            <Text
              style={[
                loadingStyles.step,
                progress > 0 && loadingStyles.stepCompleted,
              ]}>
              Loading Patient Data
            </Text>
            <Text
              style={[
                loadingStyles.step,
                progress > 25 && loadingStyles.stepCompleted,
              ]}>
              Creating SafeyPerson Profile
            </Text>
            <Text
              style={[
                loadingStyles.step,
                progress > 50 && loadingStyles.stepCompleted,
              ]}>
              Initializing SafeyLungManager
            </Text>
            <Text
              style={[
                loadingStyles.step,
                progress > 75 && loadingStyles.stepCompleted,
              ]}>
              Registering Callbacks
            </Text>
            <Text
              style={[
                loadingStyles.step,
                progress >= 100 && loadingStyles.stepCompleted,
              ]}>
              Calculating Medical Values
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const HomeScreen = forwardRef(
  (
    {
      patientId, // <-- coming from SensorVitals
      onBase64Data, // <-- callback to SensorVitals
    },
    ref,
  ) => {
    const navigation = useNavigation();
    const {width, height} = Dimensions.get('window');
    const isMountedRef = useRef(true);
    // NEW: Add refs for proper cleanup tracking
    const initializationRef = useRef(false);
    const callbacksRegisteredRef = useRef(false);
    const testResultsRef = useRef(null);

    const [profile, setProfile] = useState({
      firstName: 'Patient',
      lastName: 'Name',
      age: 30,
      gender: 'male',
      height: 170,
      weight: 70,
      ethnicity: 'Indian',
      library: 'CHHABRA',
      patientId: '',
      birthDate: null,
    });
    // NEW: Back press blocking state
    const [isBackPressBlocked, setIsBackPressBlocked] = useState(false);
    const backPressBlockedRef = useRef(false);

    // Step Management
    const [currentStep, setCurrentStep] = useState('touchToStart');
    const [isLoading, setIsLoading] = useState(false);
    const [initializationStatus, setInitializationStatus] = useState({
      attempts: 0,
      isInitializing: false,
      lastError: null,
      nativeReady: false,
    });
    const [profileLoaded, setProfileLoaded] = useState(false);
    const [isInitializing, setIsInitializing] = useState(false);
    const [initializationComplete, setInitializationComplete] = useState(false);

    // NEW: Base64 data state
    const [pdfBase64Data, setPdfBase64Data] = useState(null);

    // Device & Test Configuration
    const [selectedDevice, setSelectedDevice] = useState(null);
    const [selectedTestType, setSelectedTestType] = useState(TEST_TYPES[0]);

    // Test Results State
    const [processedResults, setProcessedResults] = useState(null);
    const [interpretation, setInterpretation] = useState('');
    const [suggestedDiagnosis, setSuggestedDiagnosis] = useState('');
    const [sessionScore, setSessionScore] = useState('');

    // NEW: Enhanced loading state management
    const [isFullLoading, setIsFullLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');
    const [loadingProgress, setLoadingProgress] = useState(0);
    // UPDATED: Add these state variables
    const [savedDevice, setSavedDevice] = useState(null);
    // NEW: Trial Management State
    const [trialStatus, setTrialStatus] = useState({
      currentTrialNumber: 1,
      maxTrials: 3,
      isPostTrial: false,
      preTrialsCount: 0,
      postTrialsCount: 0,
      canAddTrial: true,
    });
    const [showTrialOptions, setShowTrialOptions] = useState(false);
    const [showFinishOptions, setShowFinishOptions] = useState(false);
    const [allTrialResults, setAllTrialResults] = useState([]);
    const [preTrialResults, setPreTrialResults] = useState([]);
    const [postTrialResults, setPostTrialResults] = useState([]);

    //  processing state tracking
    const testCompletionProcessedRef = useRef(false);
    const lastProcessedTestRef = useRef(null);
    const processingRef = useRef(false);

    // Hooks
    const safeySpiro = useSafeySpiro();
    const chartData = useChartData();
    const medicalCalc = useMedicalCalculations();

    const [error, setError] = useState(null);

    // Animation refs
    const liquidAnimation = useRef(new Animated.Value(0)).current;
    const waveAnimation = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      const loadSavedDevice = async () => {
        try {
          const saved = await safeySpiro.getSavedDevice();
          setSavedDevice(saved);
        } catch (error) {
          console.error('Error loading saved device:', error);
        }
      };

      if (safeySpiro.isInitialized) {
        loadSavedDevice();
      }
    }, [safeySpiro.isInitialized]);

    // NEW: Add these handler functions
    const handleConnectToSaved = useCallback(async () => {
      if (!savedDevice) return;

      setIsLoading(true);
      try {
        const result = await safeySpiro.autoConnectToSavedDevice();
        if (result.success) {
          // Alert.alert('Success', 'Connected to saved device successfully!');
          // Update saved device info
          const updated = await safeySpiro.getSavedDevice();
          setSavedDevice(updated);
        } else {
          Alert.alert(
            'Connection Failed',
            result.error || 'Could not connect to saved device',
          );
        }
      } catch (error) {
        Alert.alert('Error', 'Failed to connect to saved device');
      } finally {
        setIsLoading(false);
      }
    }, [savedDevice, safeySpiro]);

    const handleRemoveSavedDevice = useCallback(async () => {
      try {
        const ok = await safeySpiro.deleteDeviceAndDisconnect();
        if (ok !== false) {
          setSavedDevice(null);
          Alert.alert('Success', 'Saved device has been removed');
        }
      } catch (e) {
        console.log(e);
        Alert.alert('Error', 'Failed to remove saved device');
      }
    }, [safeySpiro]);
    // UPDATED: Enhanced force disconnect method exposed via ref
    const forceDisconnect = useCallback(async () => {
      if (!isMountedRef.current) {
        console.log('âš ï¸ Component unmounted, skipping disconnect');
        return;
      }

      try {
        console.log('ðŸ”Œ Force disconnect called from parent');
        // Stop any active processes first
        if (safeySpiro.isTrialActive) {
          await safeySpiro.stopTrial();
        }
        if (safeySpiro.isScanning) {
          await safeySpiro.stopScan();
        }
        // SDK Step 10: Disconnect device
        if (safeySpiro.isConnected) {
          await safeySpiro.disconnectDevice();
        }
        // Reset states
        testExecution.resetTestState();
        chartData.resetChartData();

        console.log(' Force disconnect completed');
      } catch (err) {
        console.error(' Force disconnect failed:', err);
      }
    }, [safeySpiro, testExecution, chartData]);

    // Expose forceDisconnect via ref
    useImperativeHandle(
      ref,
      () => ({
        forceDisconnect,
      }),
      [forceDisconnect],
    );

    const loadPatientDataFromStorage = useCallback(async () => {
      try {
        console.log(' Loading patient data from AsyncStorage...');

        const patientDataJson = await AsyncStorage.getItem('patientData');
        const patientData = patientDataJson
          ? JSON.parse(patientDataJson)
          : null;
        // console.log("patient data is ", patientData )
        if (patientData) {
          setProfileLoaded(true);
          console.log(' Patient data loaded:', {
            firstName: patientData.firstName,
            lastName: patientData.lastName,
            patientId: patientData.patientId,
            dateOfBirth: patientData.dateOfBirth,
          });
          setProfileLoaded(true);
          // Calculate age from dateOfBirth timestamp
          let calculatedAge = 30;
          if (patientData.dateOfBirth) {
            const birthTimestamp = patientData.dateOfBirth;
            calculatedAge = Math.floor(
              (Date.now() - birthTimestamp) / (365.25 * 24 * 60 * 60 * 1000),
            );

            if (
              isNaN(calculatedAge) ||
              calculatedAge < 5 ||
              calculatedAge > 120
            ) {
              console.warn(
                'âš ï¸ Invalid age calculated:',
                calculatedAge,
                'using default 30',
              );
              calculatedAge = 30;
            }
          }

          // Map patient data to profile format
          const updatedProfile = {
            firstName: patientData.firstName || 'Patient',
            lastName: patientData.lastName || 'Name',
            patientId: patientData.patientId,
            age: calculatedAge,
            gender:
              patientData.gender?.toLowerCase() === 'male'
                ? 'male'
                : patientData.gender?.toLowerCase() === 'female'
                ? 'female'
                : 'male',
            height: patientData.height || 170,
            weight: patientData.weight || 70,
            ethnicity: 'Indian',
            library: 'CHHABRA',
            // patientId: patientData.patientId || '',
            birthDate: patientData.dateOfBirth || null,
            // profilePicture: patientData.profilePicture || '',
            // contactNumber: patientData.contactNumber || '',
            // email: patientData.email || '',
            // address: patientData.address || '',
          };
          console.log('frofile from update', updatedProfile);

          setProfile(updatedProfile);
          setProfileLoaded(true);

          console.log(' Profile updated from AsyncStorage');
        } else {
          console.warn(
            '  No patient data found in AsyncStorage, using defaults',
          );
          setProfileLoaded(true);
        }
      } catch (error) {
        console.error(' Error loading patient data from AsyncStorage:', error);
        Alert.alert('Error', 'Failed to load patient data from storage');
        setProfileLoaded(true);
      }
    }, []);

    // UPDATED: Add cleanup in useEffect for unmount/disconnect
    // UPDATED: Add cleanup in useEffect for unmount/disconnect
    useEffect(() => {
      isMountedRef.current = true;
      initializationRef.current = false;
      callbacksRegisteredRef.current = false;

      return () => {
        console.log(' HomeScreen unmounting - Starting full cleanup...');
        isMountedRef.current = false;

        // Execute cleanup sequence
        performCompleteCleanup();
      };
    }, []); // Empty dependency array to run only on mount/unmount

    // NEW: Comprehensive cleanup method following SDK requirements
    const performCompleteCleanup = async () => {
      try {
        console.log(' Starting comprehensive SafeySpiro cleanup...');

        // Step 1: Stop any active trial
        if (safeySpiro.isTrialActive) {
          console.log(' Stopping active trial...');
          await safeySpiro.stopTrial();
          testExecution.handleStopTest();
        }

        // Step 2: Stop scanning if active
        if (safeySpiro.isScanning) {
          console.log(' Stopping scan...');
          await safeySpiro.stopScan();
        }

        // Step 3: Disconnect device following SDK Step 10
        if (safeySpiro.isConnected) {
          console.log(' Disconnecting device (SDK Step 10)...');
          if (safeySpiro.lungManager) {
            await safeySpiro.lungManager.disconnect();
          }
        }

        // Step 4: Unregister all callbacks (reverse of SDK Step 3)
        if (callbacksRegisteredRef.current && safeySpiro.lungManager) {
          console.log(' Unregistering all callbacks...');
          try {
            // Note: Actual unregister methods may vary based on SDK implementation
            safeySpiro.lungManager.unregisterScannerCallback?.();
            safeySpiro.lungManager.unregisterErrorCallback?.();
            safeySpiro.lungManager.unregisterDeviceCallback?.();
            safeySpiro.lungManager.unregisterConnectionCallback?.();
            safeySpiro.lungManager.unregisterTrialCallback?.();
            safeySpiro.lungManager.unregisterTestTypeCallback?.();
          } catch (error) {
            console.warn('  Some callbacks could not be unregistered:', error);
          }
          callbacksRegisteredRef.current = false;
        }

        // Step 5: Stop watchdogs and heartbeats
        console.log(' Stopping watchdogs and heartbeats...');
        safeySpiro.stopHeartbeat?.();
        safeySpiro.stopDataWatchdog?.();

        // Step 6: Clear all data and reset states
        console.log(' Clearing all data and resetting states...');
        testExecution.resetTestState();
        chartData.resetChartData();

        // Step 7: Reset component states
        setCurrentStep('touchToStart');
        setProcessedResults(null);
        setInterpretation('');
        setSuggestedDiagnosis('');
        setSessionScore('');
        setSelectedDevice(null);
        setTrialStatus({
          currentTrialNumber: 1,
          maxTrials: 3,
          isPostTrial: false,
          preTrialsCount: 0,
          postTrialsCount: 0,
          canAddTrial: true,
          sessionActive: false,
        });

        // Step 8: Reset processing refs
        testCompletionProcessedRef.current = false;
        lastProcessedTestRef.current = null;
        processingRef.current = false;
        initializationRef.current = false;

        console.log('âœ… Complete cleanup finished');
      } catch (error) {
        console.error('âŒ Error during cleanup:', error);
      }
    };
    useEffect(() => {
      handleTouchHere();
    }, []);

    useEffect(() => {
      if (currentStep === 'connect') {
        handleConnectToSaved();
      }
    }, [currentStep]);

    // useEffect(() => {
    //   // Only run this effect when profileLoaded becomes true and we are in an initializing state
    //   if (profileLoaded && isInitializing) {
    //     handleProfileSubmit();
    //   }
    // }, [profileLoaded, isInitializing, handleProfileSubmit]);

    const handleTouchHere = useCallback(async () => {
      try {
        await loadPatientDataFromStorage();

        setIsInitializing(true); // This tells the useEffect to run once profileLoaded is true
        setIsFullLoading(true);
        setLoadingProgress(0);
        // setCurrentStep('connect');

        setLoadingMessage('Starting initialization...');

        console.log(' Touch Here button pressed - Starting initialization...');
        setLoadingMessage('Loading patient data from storage...');
        setLoadingProgress(10);

        setLoadingProgress(20);
        setLoadingMessage('Patient data loaded successfully');
        await new Promise(resolve => setTimeout(resolve, 500));
        // Continue with normal initialization
        // await new Promise(resolve => setTimeout(resolve, 500));
      } catch (error) {
        console.error(' Touch here initialization error:', error);
        Alert.alert(
          'Initialization Error',
          'Failed to initialize spirometry system',
        );
        setIsFullLoading(false);
        setLoadingProgress(0);
      } finally {
        setIsInitializing(false);
      }
    }, [loadPatientDataFromStorage, safeySpiro]);

    // CRITICAL: Handle base64 data from TestResults and pass to SensorVitals
    const handleReportBase64 = useCallback(
      base64String => {
        try {
          console.log('ðŸ“„ Base64 data received in HomeScreen:', {
            dataLength: base64String?.length || 0,
            hasData: !!base64String,
            timestamp: new Date().toISOString(),
          });

          if (base64String && base64String.length > 0) {
            // Store locally
            setPdfBase64Data(base64String);

            // CRITICAL: Pass to SensorVitals immediately
            if (onBase64Data) {
              console.log('ðŸ“¤ Sending base64 data to SensorVitals...');
              onBase64Data(base64String);
              console.log('âœ… Base64 data sent to SensorVitals successfully');
            } else {
              console.warn('âš ï¸ onBase64Data callback not provided');
            }
          } else {
            console.warn('âš ï¸ Invalid base64 data received');
            Alert.alert('Error', 'Invalid spirometry report data received');
          }
        } catch (error) {
          console.error('âŒ Error handling base64 data:', error);
          Alert.alert('Error', 'Failed to process spirometry report');
        }
      },
      [onBase64Data],
    );

    // Enhanced retry trial function
    const handleRetryTrial = useCallback(async () => {
      try {
        console.log('🔄 Starting direct retry trial...');

        // STEP 1: Clear all error states first
        safeySpiro.clearError();
        setError(null);

        // STEP 2: Reset test execution with validation
        console.log('📊 Resetting test execution state...');
        testExecution.resetTestState();
        chartData.resetChartData();

        // STEP 3: Delay to ensure complete state reset
        await new Promise(resolve => setTimeout(resolve, 2000));

        // STEP 4: Ensure test session is active (skip connection checks)
        console.log('🧪 Validating test session state...');

        if (!safeySpiro.testSessionStarted) {
          console.log('🧪 Test session not active, restarting session...');

          // Set test type before starting session
          if (safeySpiro.setDesiredTestType && selectedTestType) {
            console.log('🧪 Setting test type:', selectedTestType.value);
            await safeySpiro.setDesiredTestType(selectedTestType.value);
            await new Promise(resolve => setTimeout(resolve, 500));
          }

          const sessionResult = await safeySpiro.startTestSession();
          if (!sessionResult.success) {
            throw new Error(
              `Failed to restart test session: ${sessionResult.error}`,
            );
          }

          // Wait for session to be fully established
          await new Promise(resolve => setTimeout(resolve, 1500));

          console.log(' Test session restarted successfully');
        } else {
          console.log(' Test session is active, proceeding with retry');
        }

        // STEP 5: Clear any cached results before new trial
        console.log(' Clearing previous trial results...');
        if (safeySpiro.clearTestResults) {
          safeySpiro.clearTestResults();
        }

        // STEP 6: Additional delay for SafeySpiro SDK stability
        await new Promise(resolve => setTimeout(resolve, 1000));

        // STEP 7: Start new trial directly (no connection checks)
        console.log(' Starting retry trial...');
        const trialResult = await safeySpiro.startTrial();

        if (!trialResult || !trialResult.success) {
          const errorMessage =
            trialResult?.error || 'Unknown trial start error';
          throw new Error(`Failed to start retry trial: ${errorMessage}`);
        }

        // STEP 8: Update UI state for active test
        console.log(' Updating UI for active retry trial...');
        setCurrentStep('test');
        testExecution.setTestStatus('active');
        testExecution.setLastDataTime(Date.now());

        // Start liquid animation if applicable
        if (selectedTestType.key === 'FEVC') {
          testExecution.startLiquidAnimation();
        }

        // STEP 9: Start test timer with delay
        setTimeout(() => {
          console.log(' Starting test timer...');
          testExecution.startTestTimer();
        }, 1500);

        console.log('✅ Retry trial started successfully');
      } catch (error) {
        console.error(' Direct retry error:', error);

        Alert.alert('Retry Failed', `Failed to retry trial: ${error.message}`, [
          {
            text: 'Try Again',
            onPress: handleRetryTrial,
          },
          {
            text: 'Manual Connection',
            onPress: () => setCurrentStep('connect'),
          },
          {
            text: 'Cancel',
            style: 'cancel',
          },
        ]);
      }
    }, [
      safeySpiro,
      testExecution,
      chartData,
      setCurrentStep,
      selectedTestType,
    ]);

    // Enhanced reconnect device function
    const handleReconnectDevice = useCallback(async () => {
      try {
        console.log(' Enhanced device reconnection...');

        const lastDevice = await safeySpiro.getLastConnectedDevice?.();

        if (lastDevice && lastDevice.deviceAddress) {
          const result = await safeySpiro.connectToDevice(
            lastDevice.deviceAddress,
          );
          if (result.success) {
            Alert.alert('Success', 'Device reconnected successfully!');
            safeySpiro.clearError();
          } else {
            throw new Error(result.error);
          }
        } else {
          setCurrentStep('connect');
        }
      } catch (error) {
        console.error('âŒ Enhanced reconnection error:', error);
        Alert.alert(
          'Reconnection Failed',
          'Failed to reconnect. Please scan for devices again.',
          [{text: 'OK', onPress: () => setCurrentStep('connect')}],
        );
      }
    }, [safeySpiro, setCurrentStep]);

    const handleNavigateToConnection = useCallback(() => {
      console.log('ðŸ”„ Navigating to connection screen');
      setCurrentStep('connect');
      safeySpiro.clearError();
    }, [setCurrentStep, safeySpiro]);

    const handleClearError = useCallback(() => {
      console.log('ðŸ”„ Clearing error state');
      safeySpiro.clearError();
    }, [safeySpiro]);

    const errorHandler = useMemo(() => {
      console.log('ðŸ”§ Creating stable errorHandler');
      return createErrorHandler({
        onRetryTrial: handleRetryTrial,
        onReconnectDevice: handleReconnectDevice,
        onNavigateToConnection: handleNavigateToConnection,
        onClearError: handleClearError,
      });
    }, []); // FIXED: Empty dependency array to prevent constant recreation

    // Set up error event listener
    useEffect(() => {
      const handleSafeySpiroError = errorData => {
        console.log(' SafeySpiro error received:', errorData);

        DeviceEventEmitter.emit('FVL_RESET');

        // Use our enhanced error handler
        errorHandler(errorData);
      };

      // Listen for errors from the safeySpiro hook
      if (safeySpiro.error) {
        // Parse error if it's a string
        let errorData;
        if (typeof safeySpiro.error === 'string') {
          const match = safeySpiro.error.match(/^(\w+):\s*(.+)$/);
          if (match) {
            errorData = {code: match[1], message: match[2]};
          } else {
            errorData = {code: 'UNKNOWN', message: safeySpiro.error};
          }
        } else {
          errorData = safeySpiro.error;
        }

        handleSafeySpiroError(errorData);
      }
    }, [safeySpiro.error, errorHandler]);

    // ENHANCED: Results Mapping Function
    const mapTestResults = useCallback(
      rawResults => {
        console.log(' Mapping test results:', rawResults);

        if (!rawResults || !rawResults.testResult) {
          console.warn(' No test results to map');
          return null;
        }

        try {
          let testSessionResults =
            rawResults.testResult?.preTestSessionResults ||
            rawResults.preTestSessionResults ||
            rawResults.testResult ||
            rawResults;
          if (!testSessionResults) {
            console.error('❌ No test session results found');
            return null;
          }
          // Extract trial data - handle both structures
          let trialData = null;

          // Structure 1: Has trials array
          if (testSessionResults?.trials?.length) {
            trialData =
              testSessionResults.trials.find(t => t.trialNumber === 1) ||
              testSessionResults.trials[0];
          } else if (testSessionResults?.preTrials?.length) {
            // Safey payload uses preTrials/postTrials
            trialData =
              testSessionResults.preTrials[
                testSessionResults.preTrials.length - 1
              ];
          }
          // Structure 2: Direct parameters
          else if (rawResults.parameters || testSessionResults.parameters) {
            trialData =
              rawResults?.parameters || testSessionResults?.parameters;
          }
          // Structure 3: Direct values
          else {
            trialData = rawResults;
          }

          if (!trialData) {
            console.error('❌ No trial data found');
            return null;
          }

          // Initialize with default values
          let mappedResults = {
            trialNumber: trialStatus.currentTrialNumber,
            isPostTrial: trialStatus.isPostTrial,
            timestamp: Date.now(),
            // Core spirometry parameters
            fvc: 0,
            fev1: 0,
            pef: 0,
            fev1FvcRatio: 0,
            // Flow parameters
            fef25: 0,
            fef50: 0,
            fef75: 0,
            fef2575: 0,
            // Inspiratory parameters
            fivc: 0,
            fiv1: 0,
            pif: 0,
            // Time parameter
            fet: 0,
            // Lung capacity (defaults)
            tv: 0.5,
            erv: 1.2,
            irv: 3.1,
            ic: 3.6,
          };

          // Method 1: Extract from direct properties
          const directKeys = [
            'fvc',
            'fev1',
            'pef',
            'fef25',
            'fef50',
            'fef75',
            'fef2575',
            'fivc',
            'fiv1',
            'pif',
            'fet',
          ];
          directKeys.forEach(key => {
            if (trialData[key] !== undefined) {
              mappedResults[key] = parseFloat(trialData[key]) || 0;
            }
          });

          // Method 2: Extract from parameters array
          if (trialData.parameters && Array.isArray(trialData.parameters)) {
            console.log(
              ' Processing parameters array:',
              trialData.parameters.length,
            );

            trialData.parameters.forEach((param, index) => {
              const value = parseFloat(param.value) || 0;
              const name = param.name.toUpperCase().replace(/[^A-Z0-9]/g, '');

              console.log(
                `Parameter ${index}: ${param.name} (${name}) = ${value}`,
              );

              switch (name) {
                case 'FVC':
                case 'FORCEDVITALCAPACITY':
                  mappedResults.fvc = value;
                  break;
                case 'FEV1':
                case 'FORCEDEXPIRATORYVOLUME1S':
                case 'FORCEDEXPIRATORYVOLUME1':
                  mappedResults.fev1 = value;
                  break;
                case 'PEF':
                case 'PEAKEXPIRATORYFLOW':
                  mappedResults.pef = value;
                  break;
                case 'FEF25':
                case 'FORCEDEXPIRATORYFLOW25':
                  mappedResults.fef25 = value;
                  break;
                case 'FEF50':
                case 'FORCEDEXPIRATORYFLOW50':
                  mappedResults.fef50 = value;
                  break;
                case 'FEF75':
                case 'FORCEDEXPIRATORYFLOW75':
                  mappedResults.fef75 = value;
                  break;
                case 'FEF2575':
                case 'FORCEDEXPIRATORYFLOW2575':
                  mappedResults.fef2575 = value;
                  break;
                case 'FIVC':
                case 'FORCEDINSPIRATORYVCITALCAPACITY':
                  mappedResults.fivc = value;
                  break;
                case 'FIV1':
                case 'FORCEDINSPIRATORYVOLUME1':
                  mappedResults.fiv1 = value;
                  break;
                case 'PIF':
                case 'PEAKINSPIRATORYFLOW':
                  mappedResults.pif = value;
                  break;
                case 'FET':
                case 'FORCEDEXPIRATORYTIME':
                  mappedResults.fet = value;
                  break;
              }
            });
          }
          // Method 2b: Extract from parameters object (current Safey payload)
          else if (
            trialData.parameters &&
            typeof trialData.parameters === 'object'
          ) {
            const p = trialData.parameters;
            const num = v => (typeof v === 'number' ? v : parseFloat(v)) || 0;
            const val = k => p[k]?.value ?? p[k]?.Value ?? p[k]?.val ?? p[k]?.v;

            mappedResults.fvc ||= num(val('fvc'));
            mappedResults.fev1 ||= num(val('fev1'));
            mappedResults.pef ||= num(val('pef'));
            mappedResults.fivc ||= num(val('fivc'));
            mappedResults.fiv1 ||= num(val('fiv1'));
            // PIF can be negative (inspiratory); report as magnitude
            mappedResults.pif ||= Math.abs(num(val('pif')));
            mappedResults.fet ||= num(val('fet'));
            // Ratio key contains a slash—must use bracket notation
            mappedResults.fev1FvcRatio ||= num(p['fev1/fvc']?.value);
          }

          // Method 3: Calculate from flow/volume data if still no values
          if (
            mappedResults.fvc === 0 &&
            safeySpiro.currentTrialData?.volume?.length > 0
          ) {
            console.log(' Calculating spirometry from real-time data...');
            const calculatedValues = calculateSpirometryFromArrays(
              safeySpiro.currentTrialData.flow || [],
              safeySpiro.currentTrialData.volume || [],
              safeySpiro.currentTrialData.time || [],
            );

            // Only use calculated values if we don't have extracted ones
            Object.keys(calculatedValues).forEach(key => {
              if (mappedResults[key] === 0) {
                mappedResults[key] = calculatedValues[key];
              }
            });
          }

          // Calculate FEV1/FVC ratio
          if (mappedResults.fvc > 0 && mappedResults.fev1 > 0) {
            mappedResults.fev1FvcRatio =
              (mappedResults.fev1 / mappedResults.fvc) * 100;
          }

          // Include chart data
          mappedResults.flowData = safeySpiro.currentTrialData?.flow || [];
          mappedResults.volumeData = safeySpiro.currentTrialData?.volume || [];
          mappedResults.timeData = safeySpiro.currentTrialData?.time || [];

          // Session info
          mappedResults.sessionScore =
            testSessionResults.sessionScore || trialData.sessionScore || 'A';
          mappedResults.suggestedDiagnosis =
            trialData.suggestedDiagnosis || 'Normal spirometry';

          console.log(' Final mapped results:', {
            fvc: mappedResults.fvc?.toFixed(3),
            fev1: mappedResults.fev1?.toFixed(3),
            pef: mappedResults.pef?.toFixed(3),
            fef25: mappedResults.fef25?.toFixed(3),
            fef50: mappedResults.fef50?.toFixed(3),
            ratio: mappedResults.fev1FvcRatio?.toFixed(1),
            hasFlowData: mappedResults.flowData?.length > 0,
            parametersProcessed: trialData.parameters?.length || 0,
          });

          return mappedResults;
        } catch (error) {
          console.error(' Error mapping test results:', error);
          return null;
        }
      },
      [trialStatus, safeySpiro.currentTrialData, calculateSpirometryFromArrays],
    );
    // ENHANCED: Calculate spirometry values from arrays
    const calculateSpirometryFromArrays = useCallback(
      (flowArray, volumeArray, timeArray) => {
        if (!flowArray?.length || !volumeArray?.length || !timeArray?.length) {
          return {fvc: 0, fev1: 0, pef: 0, fev1FvcRatio: 0};
        }

        try {
          console.log(' Calculating from arrays:', {
            flowLength: flowArray.length,
            volumeLength: volumeArray.length,
            timeLength: timeArray.length,
          });

          // Calculate FVC (maximum absolute volume achieved)
          const fvc = Math.max(...volumeArray.map(v => Math.abs(v)));

          // Calculate PEF (maximum positive flow)
          const pef = Math.max(...flowArray.filter(f => f > 0));

          // Calculate FEV1 (volume at 1 second)
          let fev1 = 0;
          const oneSecondIndex = timeArray.findIndex(t => t >= 1.0);
          if (oneSecondIndex >= 0 && volumeArray[oneSecondIndex]) {
            fev1 = Math.abs(volumeArray[oneSecondIndex]);
          } else if (timeArray.length > 0) {
            // Interpolate if exact 1-second point not found
            const maxTime = Math.max(...timeArray);
            if (maxTime >= 1.0) {
              const interpolationIndex = Math.floor(
                (timeArray.length - 1) * (1.0 / maxTime),
              );
              fev1 = Math.abs(volumeArray[interpolationIndex] || 0);
            }
          }

          // Calculate FEV1/FVC ratio
          const fev1FvcRatio = fvc > 0 ? (fev1 / fvc) * 100 : 0;

          const results = {
            fvc,
            fev1,
            pef,
            fev1FvcRatio,
            // Add basic values for other parameters
            fef25: 0,
            fef50: 0,
            fef75: 0,
            fef2575: 0,
            fivc: 0,
            fiv1: 0,
            pif: Math.abs(Math.min(...flowArray.filter(f => f < 0))) || 0,
            fet: timeArray.length > 0 ? Math.max(...timeArray) : 0,
            tv: 0.5,
            erv: 1.2,
            irv: 3.1,
            ic: 3.6,
          };

          console.log(' Calculated spirometry values:', {
            fvc: results.fvc.toFixed(3),
            fev1: results.fev1.toFixed(3),
            pef: results.pef.toFixed(3),
            ratio: results.fev1FvcRatio.toFixed(1),
          });

          return results;
        } catch (error) {
          console.error(' Error calculating spirometry values:', error);
          return {fvc: 0, fev1: 0, pef: 0, fev1FvcRatio: 0};
        }
      },
      [],
    );

    // NEW: Trial Management Functions
    const startPreTrials = async () => {
      try {
        console.log('Ã°Å¸Â§Âª Starting pre trials...');
        const result = await safeySpiro.startPreTrials();
        if (result.success) {
          setTrialStatus(prev => ({
            ...prev,
            currentTrialNumber: result.trialNumber,
            isPostTrial: false,
          }));
          // Continue with regular test start flow
          await startSpirometryTest();
        }
      } catch (error) {
        Alert.alert('Error', 'Failed to start pre trials');
        console.error('Pre trials error:', error);
      }
    };

    const startPostTrials = useCallback(async () => {
      try {
        console.log(' === Starting Post Trials ===');
        setIsLoading(true);

        // CRITICAL: Complete state reset for post trials
        testCompletionProcessedRef.current = false;
        lastProcessedTestRef.current = null;
        processingRef.current = false;

        // Reset test execution completely
        testExecution.resetTestState();
        chartData.resetChartData();

        // IMPORTANT: Clear all test results and reset SafeySpiro state
        if (safeySpiro.clearTestResults) {
          safeySpiro.clearTestResults();
        }

        // Update trial status for post trials
        setTrialStatus(prev => ({
          ...prev,
          currentTrialNumber: 1, // Reset to trial 1 for post trials
          isPostTrial: true,
          postTrialsCount: 0,
          canAddTrial: true,
          sessionActive: true, // Keep session active
        }));

        setShowFinishOptions(false);

        // CRITICAL: Longer delay to ensure complete state reset
        console.log(' Waiting for post trial state reset...');
        await new Promise(resolve => setTimeout(resolve, 2500));

        // Start first post trial
        console.log(' Starting first post trial...');
        await startRegularTrial();

        console.log(' Post trials started successfully');
      } catch (error) {
        console.error(' Start post trials error:', error);
        Alert.alert('Error', 'Failed to start post trials');
      } finally {
        setIsLoading(false);
      }
    }, [testExecution, chartData, safeySpiro, startRegularTrial]);

    const addNewTrial = useCallback(async () => {
      try {
        console.log(' === Adding New Trial ===');
        console.log('Current trial status:', {
          currentTrialNumber: trialStatus.currentTrialNumber,
          maxTrials: trialStatus.maxTrials,
          isPostTrial: trialStatus.isPostTrial,
          canAddTrial: trialStatus.canAddTrial,
        });

        if (trialStatus.currentTrialNumber >= trialStatus.maxTrials) {
          Alert.alert(
            'Maximum Trials Reached',
            `You have completed the maximum of ${trialStatus.maxTrials} trials.`,
          );
          return;
        }

        setIsLoading(true);
        setShowTrialOptions(false); // Close the modal

        // CRITICAL: Reset processing states to allow new trial
        testCompletionProcessedRef.current = false;
        lastProcessedTestRef.current = null;
        processingRef.current = false;

        // Reset test execution state completely
        testExecution.resetTestState();
        chartData.resetChartData();

        // IMPORTANT: Clear current trial data but keep session active
        console.log(' Clearing current trial data for new trial');

        // Update trial status for next trial
        setTrialStatus(prev => ({
          ...prev,
          currentTrialNumber: prev.currentTrialNumber + 1,
          canAddTrial: prev.currentTrialNumber + 1 < prev.maxTrials,
          sessionActive: true, // Keep session active
        }));

        // CRITICAL: Wait for state updates
        await new Promise(resolve => setTimeout(resolve, 1000));

        console.log(' Starting new trial', trialStatus.currentTrialNumber + 1);

        // Start the new trial directly
        await startRegularTrial();

        console.log(' New trial started successfully');
      } catch (error) {
        console.error(' Add trial error:', error);
        Alert.alert('Error', 'Failed to add new trial: ' + error.message);
      } finally {
        setIsLoading(false);
      }
    }, [trialStatus, testExecution, chartData, startRegularTrial]);

    // ENHANCED: Generate Final Report
    const generateFinalReport = useCallback(async () => {
      try {
        console.log(' === Generating Final Report ===');
        setIsLoading(true);

        // Find best trial from all results
        const allResults = [...preTrialResults, ...postTrialResults];
        console.log(' All trial results for report:', {
          preTrials: preTrialResults.length,
          postTrials: postTrialResults.length,
          totalTrials: allResults.length,
        });

        if (allResults.length === 0) {
          Alert.alert(
            'Error',
            'No trial results available for report generation',
          );
          return;
        }

        const bestTrial = findBestTrial(allResults);
        console.log('🏆 Best trial selected:', {
          trialNumber: bestTrial?.trialNumber,
          isPostTrial: bestTrial?.isPostTrial,
          fvc: bestTrial?.fvc?.toFixed(3),
          fev1: bestTrial?.fev1?.toFixed(3),
        });

        // Calculate medical predictions and interpretations
        const predicted = medicalCalc.predictedValues || {};

        // Enhanced results with all trials data
        const enhancedResults = {
          // Best trial data
          ...bestTrial,

          // All trial collections
          allTrials: allResults,
          preTrials: preTrialResults,
          postTrials: postTrialResults,

          // Session summary
          trialSummary: {
            totalTrials: allResults.length,
            preTrialsCount: preTrialResults.length,
            postTrialsCount: postTrialResults.length,
            bestTrialNumber: bestTrial?.trialNumber,
            bestTrialType: bestTrial?.isPostTrial ? 'Post Trial' : 'Pre Trial',
            testDate: new Date().toISOString(),
            deviceName: safeySpiro.connectedDevice?.name || 'SafeySpirometer',
          },

          // Predicted values for comparison
          predictedValues: predicted,
        };

        // Calculate percentages for best trial
        if (predicted.fvc > 0) {
          enhancedResults.fvcPercent =
            medicalCalc.calculatePercentPredicted?.(
              enhancedResults.fvc,
              predicted.fvc,
            ) || 0;
          enhancedResults.fvcZScore =
            medicalCalc.calculateZScore?.(enhancedResults.fvc, predicted.fvc) ||
            0;
        }

        if (predicted.fev1 > 0) {
          enhancedResults.fev1Percent =
            medicalCalc.calculatePercentPredicted?.(
              enhancedResults.fev1,
              predicted.fev1,
            ) || 0;
          enhancedResults.fev1ZScore =
            medicalCalc.calculateZScore?.(
              enhancedResults.fev1,
              predicted.fev1,
            ) || 0;
        }

        if (predicted.pef > 0) {
          enhancedResults.pefPercent =
            medicalCalc.calculatePercentPredicted?.(
              enhancedResults.pef,
              predicted.pef,
            ) || 0;
        }

        // Generate comprehensive interpretation
        const interpretationResult =
          medicalCalc.generateEnhancedInterpretation?.(
            enhancedResults,
            predicted,
          ) || {
            interpretation: generateBasicInterpretation(enhancedResults),
            diagnosis: bestTrial?.suggestedDiagnosis || 'Normal spirometry',
            score: bestTrial?.sessionScore || 'A',
          };

        // Set the final processed results
        setProcessedResults(enhancedResults);
        setInterpretation(interpretationResult.interpretation);
        setSuggestedDiagnosis(interpretationResult.diagnosis);
        setSessionScore(interpretationResult.score);

        // Close modals and navigate to results
        setShowFinishOptions(false);
        setCurrentStep('results');

        console.log(' Final report generated successfully');
        setTimeout(() => testResultsRef.current?.generatePDF(), 0);
      } catch (error) {
        console.error(' Generate report error:', error);
        Alert.alert(
          'Error',
          'Failed to generate final report: ' + error.message,
        );
      } finally {
        setIsLoading(false);
      }
    }, [
      preTrialResults,
      postTrialResults,
      medicalCalc,
      safeySpiro.connectedDevice,
    ]);

    // Helper function to find best trial
    // Helper function to find best trial
    const findBestTrial = useCallback(trials => {
      if (!trials || trials.length === 0) return null;

      return trials.reduce((best, current) => {
        const bestScore =
          (parseFloat(best.fvc) || 0) + (parseFloat(best.fev1) || 0);
        const currentScore =
          (parseFloat(current.fvc) || 0) + (parseFloat(current.fev1) || 0);
        return currentScore > bestScore ? current : best;
      });
    }, []);

    // Helper function to generate basic interpretation
    const generateBasicInterpretation = results => {
      const fvc = parseFloat(results.fvc) || 0;
      const fev1 = parseFloat(results.fev1) || 0;
      const ratio = parseFloat(results.fev1FvcRatio) || 0;

      if (fvc === 0 && fev1 === 0) {
        return 'Insufficient data for interpretation. Please ensure proper test execution.';
      }

      let interpretation = 'Spirometry results indicate ';

      if (fvc >= 3.0 && fev1 >= 2.5 && ratio >= 70) {
        interpretation +=
          'normal lung function parameters within expected range for this patient population.';
      } else if (ratio < 70) {
        interpretation +=
          'possible obstructive lung disease pattern with reduced FEV1/FVC ratio suggesting airway obstruction.';
      } else if (fvc < 3.0 && ratio >= 70) {
        interpretation +=
          'possible restrictive lung disease pattern with preserved ratio but reduced lung volumes.';
      } else {
        interpretation +=
          'mixed or atypical pattern requiring additional clinical correlation and possibly further pulmonary function testing.';
      }

      interpretation +=
        " These results should be interpreted in the context of the patient's clinical presentation and medical history.";

      return interpretation;
    };

    // Regular trial start function
    // ENHANCED: Regular trial start with proper session management
    const startRegularTrial = useCallback(async () => {
      try {
        console.log(' === Starting Regular Trial ===', {
          trialNumber: trialStatus.currentTrialNumber,
          isPostTrial: trialStatus.isPostTrial,
          testStatus: testExecution.testStatus,
        });

        // CRITICAL: Ensure we're starting from clean state
        if (testExecution.testStatus !== 'idle') {
          console.log(' Test not in idle state, resetting...');
          testExecution.resetTestState();
          await new Promise(resolve => setTimeout(resolve, 1000));
        }

        setIsLoading(true);

        // Set test type
        if (safeySpiro.setDesiredTestType) {
          console.log(' Setting test type:', selectedTestType.value);
          await safeySpiro.setDesiredTestType(selectedTestType.value);
          await new Promise(resolve => setTimeout(resolve, 500));
        }

        // Session management - don't start new session for additional trials
        if (
          trialStatus.currentTrialNumber === 1 &&
          !trialStatus.sessionActive
        ) {
          console.log(' Starting new test session for first trial...');
          const sessionResult = await safeySpiro.startTestSession();
          if (!sessionResult.success) {
            throw new Error(
              sessionResult.error || 'Failed to start test session',
            );
          }

          // Mark session as active
          setTrialStatus(prev => ({...prev, sessionActive: true}));
          await new Promise(resolve => setTimeout(resolve, 1000));
        } else {
          console.log(
            ' Using existing session for trial',
            trialStatus.currentTrialNumber,
          );
        }

        // CRITICAL: Clear any previous results before starting new trial
        console.log(' Clearing previous results...');
        safeySpiro.clearTestResults();

        // Additional delay to ensure clean state
        await new Promise(resolve => setTimeout(resolve, 500));

        // Start the trial
        console.log(' Starting trial...');
        const trialResult = await safeySpiro.startTrial();
        if (!trialResult.success) {
          throw new Error(trialResult.error || 'Failed to start trial');
        }

        // Initialize UI state for new trial
        console.log(' Initializing UI state...');
        chartData.resetChartData();
        testExecution.setTestStatus('active');
        testExecution.setLastDataTime(Date.now());
        testExecution.startLiquidAnimation();

        // Start timer with delay
        setTimeout(() => {
          console.log(' Starting test timer...');
          testExecution.startTestTimer();
        }, 800); // Slightly longer delay

        setCurrentStep('test');
        console.log(' Trial started successfully');
      } catch (error) {
        console.error(' Trial start error:', error);
        Alert.alert('Test Error', error.message || 'Failed to start trial');
      } finally {
        setIsLoading(false);
      }
    }, [safeySpiro, selectedTestType, chartData, testExecution, trialStatus]);

    // UPDATED: Enhanced handleTestComplete for trial management
    // ENHANCED: Handle test completion with trial management
    const handleTestComplete = useCallback(
      async results => {
        console.log(' Raw results received:', JSON.stringify(results, null, 2));

        if (processingRef.current) return;

        const resultId =
          results.timestamp ||
          results.completedAt ||
          JSON.stringify(results).slice(0, 50);
        if (lastProcessedTestRef.current === resultId) return;

        processingRef.current = true;
        lastProcessedTestRef.current = resultId;

        try {
          console.log(' === Trial Completed ===');
          console.log('Raw results received:', results);

          // FIXED: Extract the actual results data from the native structure
          const testResultsData =
            results.preTestSessionResults || results.testResult || results;

          if (!testResultsData) {
            console.error(' No valid test results data found');
            return;
          }

          // Process the results using the enhanced mapping function
          const mappedResult = mapTestResults({
            testResult: {preTestSessionResults: testResultsData},
            ...results,
          });
          console.log(' Mapped result:', JSON.stringify(mappedResult, null, 2));

          if (!mappedResult) {
            console.error(' Failed to map test results');
            return;
          }

          console.log(' Successfully mapped trial results:', {
            trialNumber: mappedResult.trialNumber,
            isPostTrial: mappedResult.isPostTrial,
            fvc: mappedResult.fvc?.toFixed(3),
            fev1: mappedResult.fev1?.toFixed(3),
            hasFlowData: mappedResult.flowData?.length > 0,
          });

          // Store results in appropriate arrays
          if (mappedResult.isPostTrial) {
            setPostTrialResults(prev => [...prev, mappedResult]);
          } else {
            setPreTrialResults(prev => [...prev, mappedResult]);
          }

          setAllTrialResults(prev => [...prev, mappedResult]);

          // CRITICAL: Set processedResults for TestResults component
          setProcessedResults({
            preTrials: mappedResult.isPostTrial
              ? preTrialResults
              : [...preTrialResults, mappedResult],
            postTrials: mappedResult.isPostTrial
              ? [...postTrialResults, mappedResult]
              : postTrialResults,
            bestTrial: mappedResult,
            sessionScore: mappedResult.sessionScore || 'A',
            interpretation:
              mappedResult.suggestedDiagnosis || 'Normal spirometry',
          });

          // Update trial status
          setTrialStatus(prev => ({
            ...prev,
            preTrialsCount: mappedResult.isPostTrial
              ? prev.preTrialsCount
              : prev.preTrialsCount + 1,
            postTrialsCount: mappedResult.isPostTrial
              ? prev.postTrialsCount + 1
              : prev.postTrialsCount,
            canAddTrial: prev.currentTrialNumber < prev.maxTrials,
            sessionActive: true,
          }));

          // Navigate to results
          setCurrentStep('results');

          // FIXED: Show trial options modal
          setTimeout(() => {
            setShowTrialOptions(true);
          }, 1500);
        } catch (error) {
          console.error(' Error processing trial completion:', error);
          Alert.alert('Error', 'Failed to process trial results');
        } finally {
          processingRef.current = false;
        }
      },
      [trialStatus, preTrialResults, postTrialResults, mapTestResults],
    );

    // NEW: Process test results from native module
    const processTestResults = useCallback(
      async rawResults => {
        try {
          console.log(' Processing test results:', rawResults);

          // Extract the actual test session results
          const testSessionResults = rawResults.preTestSessionResults;
          if (
            !testSessionResults ||
            !testSessionResults.trials ||
            testSessionResults.trials.length === 0
          ) {
            console.error(' No trial data found in results');
            return null;
          }

          // Get the latest trial (should be the one that just completed)
          const latestTrial =
            testSessionResults.trials[testSessionResults.trials.length - 1];
          console.log(' Latest trial data:', latestTrial);

          // Extract parameters from the trial
          const parameters = {};
          if (latestTrial.parameters) {
            latestTrial.parameters.forEach(param => {
              const key = param.name.toLowerCase();
              parameters[key] = {
                value: parseFloat(param.value) || 0,
                predicted: parseFloat(param.predicted) || 0,
                predictedPercentage: parseFloat(param.predictedPercentage) || 0,
                lln: parseFloat(param.lln) || 0,
                zScore: parseFloat(param.zScore) || 0,
                unit: param.unit,
              };
            });
          }

          // Create processed result object
          const processedResult = {
            // Basic trial info
            trialNumber: trialStatus.currentTrialNumber,
            isPostTrial: trialStatus.isPostTrial,
            timestamp: Date.now(),

            // Extract spirometry values from parameters
            fvc: parameters.fvc?.value || 0,
            fev1: parameters.fev1?.value || 0,
            pef: parameters.pef?.value || 0,
            fev1FvcRatio:
              parameters.fev1?.value && parameters.fvc?.value
                ? (parameters.fev1.value / parameters.fvc.value) * 100
                : 0,

            // Additional parameters
            fef25: parameters.fef25?.value || 0,
            fef50: parameters.fef50?.value || 0,
            fef75: parameters.fef75?.value || 0,
            fef2575: parameters.fef2575?.value || 0,
            fivc: parameters.fivc?.value || 0,
            fiv1: parameters.fiv1?.value || 0,
            pif: parameters.pif?.value || 0,
            fet: parameters.fet?.value || 0,

            // Predicted values
            predictedValues: {
              fvc: parameters.fvc?.predicted || 0,
              fev1: parameters.fev1?.predicted || 0,
              pef: parameters.pef?.predicted || 0,
            },

            // Percentages
            percentages: {
              fvc: parameters.fvc?.predictedPercentage || 0,
              fev1: parameters.fev1?.predictedPercentage || 0,
              pef: parameters.pef?.predictedPercentage || 0,
            },

            // Chart data (use real-time data if available)
            flowData: safeySpiro.currentTrialData?.flow || [],
            volumeData: safeySpiro.currentTrialData?.volume || [],
            timeData: safeySpiro.currentTrialData?.time || [],

            // Session info
            sessionScore: testSessionResults.sessionScore || 'A',
            suggestedDiagnosis:
              latestTrial.suggestedDiagnosis || 'Normal spirometry',

            // Raw data for debugging
            rawParameters: parameters,
            rawTrial: latestTrial,
          };

          console.log('✅ Processed result:', {
            fvc: processedResult.fvc,
            fev1: processedResult.fev1,
            pef: processedResult.pef,
            diagnosis: processedResult.suggestedDiagnosis,
          });

          return processedResult;
        } catch (error) {
          console.error(' Error processing test results:', error);
          return null;
        }
      },
      [trialStatus, safeySpiro.currentTrialData],
    );

    // Test execution hook
    const testExecution = useTestExecution(safeySpiro, handleTestComplete, () =>
      setCurrentStep('connect'),
    );

    // Initialize with retry logic
    const initializeWithRetry = async (profileData, attemptNumber = 1) => {
      setInitializationStatus(prev => ({
        ...prev,
        attempts: attemptNumber,
        isInitializing: true,
        lastError: null,
      }));

      try {
        safeySpiro.clearError();

        if (attemptNumber > 1) {
          const delay =
            [1000, 2000, 3000, 5000, 8000][attemptNumber - 2] || 5000;
          await new Promise(resolve => setTimeout(resolve, delay));
        }

        const result = await safeySpiro.initializeSpiro(profileData);

        if (result.success) {
          setInitializationStatus(prev => ({
            ...prev,
            isInitializing: false,
            nativeReady: true,
            lastError: null,
          }));
          return {success: true, data: result};
        } else {
          throw new Error(result.error || 'Initialization failed');
        }
      } catch (error) {
        setInitializationStatus(prev => ({
          ...prev,
          lastError: error.message,
        }));

        if (attemptNumber < MAX_INIT_ATTEMPTS) {
          return await initializeWithRetry(profileData, attemptNumber + 1);
        } else {
          setInitializationStatus(prev => ({
            ...prev,
            isInitializing: false,
          }));
          throw new Error(
            `Initialization failed after ${MAX_INIT_ATTEMPTS} attempts: ${error.message}`,
          );
        }
      }
    };

    // Event Handlers
    // UPDATED: Enhanced profile submission following SDK Steps 1-3
    const handleProfileSubmit = useCallback(async () => {
      setIsLoading(true);
      try {
        console.log(' Starting SafeySpiro initialization (SDK Steps 1-3)...');

        if (!profileLoaded) {
          throw new Error('Profile data not loaded yet');
        }
        setLoadingMessage('Creating SafeyPerson profile...');
        setLoadingProgress(25);

        // if (isLoading) {
        //   console.log(' Initialization already in progress, skipping...');
        //   return;
        // }
        setIsLoading(true);

        // SDK Step 1: Create user profile using SafeyPerson class
        const safeyPersonProfile = {
          firstName: profile.firstName,
          lastName: profile.lastName,
          age: profile.age,
          gender: profile.gender,
          height: profile.height,
          weight: profile.weight,
          ethnicity: 'Indian', // Fixed to Indian
          library: 'CHHABRA', // Fixed to CHHABRA
          birthDate:
            profile.birthDate ||
            new Date().setFullYear(new Date().getFullYear() - profile.age),
        };

        console.log(' Created SafeyPerson profile (SDK Step 1):', {
          name: `${safeyPersonProfile.firstName} ${safeyPersonProfile.lastName}`,
          age: safeyPersonProfile.age,
          gender: safeyPersonProfile.gender,
          library: safeyPersonProfile.library,
          ethnicity: safeyPersonProfile.ethnicity,
        });
        setLoadingProgress(40);
        setLoadingMessage('Profile created successfully');
        await new Promise(resolve => setTimeout(resolve, 300));

        // SDK Step 2: Create safeyLungManager using SafeyLungManager object
        console.log(' Initializing SafeyLungManager (SDK Step 2)...');

        const result = await safeySpiro.initializeSpiro(safeyPersonProfile);
        console.log('result1', result);

        if (!result.success) {
          throw new Error(
            result.error || 'Failed to initialize SafeyLungManager',
          );
        }
        setLoadingProgress(65);
        setLoadingMessage('LungManager initialized');
        await new Promise(resolve => setTimeout(resolve, 100));

        // if (!safeySpiro.lungManager) {
        //   throw new Error('LungManager not available after initialization');
        // }
        // Prefer the instance returned by initialize; fallback to the ref-based getter
        const lm = result.lungManager || safeySpiro.getLungManager?.();
        if (!lm) {
          // tiny micro-yield if needed; avoids busy loops
          await new Promise(r => setTimeout(r, 0));
        }
        const lungManager = result.lungManager || safeySpiro.getLungManager?.();
        if (!lungManager) {
          throw new Error('LungManager not available after initialization');
        }

        initializationRef.current = true;
        setLoadingMessage('Registering system callbacks...');
        setLoadingProgress(75);

        // SDK Step 3: Register all required listener callbacks
        console.log(' Registering all callbacks (SDK Step 3)...');
        await registerAllCallbacks();
        setLoadingProgress(85);
        await new Promise(resolve => setTimeout(resolve, 300));

        setLoadingMessage('Setting medical reference values...');
        setLoadingProgress(90);

        // Initialize medical calculations
        medicalCalc.calculatePredictedValues(safeyPersonProfile);
        setLoadingProgress(95);
        await new Promise(resolve => setTimeout(resolve, 300));
        setLoadingProgress(100);
        setLoadingMessage('Initialization completed successfully!');
        await new Promise(resolve => setTimeout(resolve, 500));

        // NEW: Try auto-connect after successful initialization
        console.log(' Checking for saved devices after initialization...');
        const savedDevice = await safeySpiro.getSavedDevice();
        if (savedDevice) {
          console.log('Found saved device, attempting auto-connection...');
          setLoadingMessage(`Connecting to ${savedDevice.name}...`);

          const autoConnectResult = await safeySpiro.autoConnectToSavedDevice();
          if (autoConnectResult.success) {
            console.log(' Auto-connected successfully after initialization');
            setLoadingMessage('Device connected successfully!');
            await new Promise(resolve => setTimeout(resolve, 1000));
            setCurrentStep('connect'); // Skip connection step
            setIsFullLoading(false);
            return;
          } else {
            console.log(
              '⚠️ Auto-connect failed after initialization, showing manual connection',
            );
          }
        }
        // Move to device connection step
        setIsLoading(false);
        setCurrentStep('connect');
        console.log(' SafeySpiro initialization completed successfully');
      } catch (error) {
        console.error(' SafeySpiro initialization error:', error);
        // handleTouchHere();
        // Alert.alert(
        //   'Initialization Error',
        //   `Failed to initialize SafeySpiro:\n\n${error.message}`,
        //   [
        //     { text: 'Retry', onPress: handleTouchHere },
        //     { text: 'Cancel', style: 'cancel' }
        //   ]
        // );
      } finally {
        setIsLoading(false);
      }
    }, [profile, profileLoaded, medicalCalc, safeySpiro, registerAllCallbacks]);

    // NEW: Register all required callbacks as per SDK Step 3
    // FIXED: Register all required callbacks as per SDK Step 3
    const registerAllCallbacks = async lm => {
      try {
        console.log('Registering SafeySpiro callbacks...');

        // Check if safeySpiro has the lung manager initialized
        // if (!safeySpiro.lungManager) {
        //   throw new Error('SafeyLungManager not initialized');
        // }
        const manager =
          lm || safeySpiro.getLungManager?.() || safeySpiro.lungManager;
        if (!manager) throw new Error('SafeyLungManager not initialized');
        // Register callbacks on the lung manager

        // Register callbacks on the lung manager, not the hook
        manager.registerScannerCallback({
          getBluetoothDevice: device => {
            console.log('Scanner callback - Device discovered:', device);
            safeySpiro.addDiscoveredDevice(device);
          },
        });

        manager.registerErrorCallback({
          onError: error => {
            console.log('âŒ Error callback:', error);
            errorHandler(error);
          },
        });

        manager.registerDeviceCallback({
          onDeviceEvent: (device, event) => {
            console.log('ðŸ”— Device callback:', device, event);
          },
        });

        manager.registerConnectionCallback({
          getConnected: isConnected => {
            console.log('ðŸ”Œ Connection callback - Connected:', isConnected);
            safeySpiro.setConnectionStatus(isConnected);
          },
        });

        // CRITICAL FIX: Register trial callback with proper handling
        manager.registerTrialCallback({
          onProgressChange: (progress, flow, volume, time) => {
            // console.log('ðŸ“Š Trial callback - Progress:', progress);

            // FIXED: Handle trial data updates directly instead of calling updateTrialData
            if (testExecution && testExecution.setLastDataTime) {
              testExecution.setLastDataTime(Date.now());
            }

            // Update chart data directly
            if (chartData && chartData.updateChartData) {
              const trialDataForChart = {flow, volume, time};
              chartData.updateChartData(
                trialDataForChart,
                selectedTestType.key,
              );
            }

            // Update trial progress if available
            if (typeof testExecution?.setTrialProgress === 'function') {
              testExecution.setTrialProgress(progress);
            }
          },
          getTestResults: testResult => {
            console.log('ðŸ“Š Test results callback:', testResult);
            handleTestComplete(testResult);
          },
        });

        // FIXED: Register test type callback
        manager.registerTestTypeCallback({
          getTestType: (device, availableTypes) => {
            // console.log('Test type callback:', availableTypes);
            safeySpiro.setAvailableTestTypes(availableTypes);
          },
          selectTestType: () => {
            return selectedTestType.value;
          },
        });

        callbacksRegisteredRef.current = true;
        console.log(' All callbacks registered successfully');
      } catch (error) {
        console.error('Failed to register callbacks:', error);
        throw error;
      }
    };

    const handleScan = async () => {
      setIsLoading(true);
      try {
        if (safeySpiro.isScanning) {
          await safeySpiro.stopScan();
        } else {
          const result = await safeySpiro.startScan();
          if (!result.success) {
            throw new Error(result.error || 'Scan failed');
          }
        }
      } catch (error) {
        Alert.alert(
          'Scan Error',
          error.message || 'Failed to scan for devices',
        );
      } finally {
        setIsLoading(false);
      }
    };

    const renderTouchHereScreen = () => (
      <View style={touchStyles.container}>
        <View style={touchStyles.card}>
          {/* Patient Info Header */}
          <View style={touchStyles.patientHeader}>
            <Text style={touchStyles.hospitalTitle}>SPIROMETRY TEST</Text>
          </View>

          {/* Spirometer Icon */}
          <View style={touchStyles.iconContainer}>
            <View style={touchStyles.circle}>
              {isInitializing ? (
                <View style={touchStyles.loadingContainer}>
                  <ActivityIndicator size="large" color="#007bff" />
                </View>
              ) : (
                <View style={touchStyles.stepsContainer}>
                  {/* Step 1 */}
                  <View style={touchStyles.stepIconContainer}>
                    <Image
                      source={require('../../assets/spiro_step3.png')}
                      style={touchStyles.iconImage}
                      resizeMode="contain"
                    />
                    <Text style={touchStyles.stepLabel}>Step 1</Text>
                  </View>

                  {/* Step 2 */}
                  <View style={touchStyles.stepIconContainer}>
                    <Image
                      source={require('../../assets/spiro_step4.png')}
                      style={touchStyles.iconImage}
                      resizeMode="contain"
                    />
                    <Text style={touchStyles.stepLabel}>Step 2</Text>
                  </View>
                </View>
              )}
            </View>
          </View>
          {/* Execution Section */}

          {/* EXECUTION */}
          <View style={styles.section}>
            <View style={styles.point}>
              <Text style={styles.bullet}>1.</Text>
              <Text style={styles.pointText}>
                Take the biggest breath and Fill your lungs completely
              </Text>
            </View>

            <View style={styles.point}>
              <Text style={styles.bullet}>2.</Text>
              <Text style={styles.pointText}>
                Seal lips completely around mouthpiece
              </Text>
            </View>

            <View style={styles.point}>
              <Text style={styles.bullet}>3.</Text>
              <Text style={styles.pointText}>
                BLAST out air like blowing up a balloon
              </Text>
            </View>

            <View style={styles.point}>
              <Text style={[styles.bullet, styles.accentNum]}>4.</Text>
              <Text style={[styles.pointText, styles.strong]}>
                Keep going until you can’t breathe out anymore
              </Text>
            </View>

            <View style={styles.point}>
              <Text style={styles.bullet}>5.</Text>
              <Text style={styles.pointText}>
                Don’t cough, stop, or hesitate
              </Text>
            </View>

            {/* <View style={styles.point}>
            <Text style={styles.bullet}>6.</Text>
            <Text style={styles.pointText}>Don’t cough, stop, or hesitate</Text>
          </View> */}
          </View>

          {/* Instructions */}

          {/* Touch Here Button */}
          <TouchableOpacity
            style={[
              touchStyles.touchButton,
              (isInitializing || isLoading) && touchStyles.touchButtonDisabled,
            ]}
            onPress={handleProfileSubmit}
            disabled={isInitializing}
            activeOpacity={0.7}>
            <Text style={touchStyles.touchButtonText}>
              {isInitializing || isLoading ? 'INITIALIZING...' : 'TOUCH HERE'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Bottom Info */}
        {/* <View style={touchStyles.bottomInfo}>
      <Text style={touchStyles.bottomInfoText}>
        📋 Using CHHABRA (Indian) Reference Values
      </Text>
      <Text style={touchStyles.bottomInfoText}>
        🔬 Advanced Lung Function Analysis
      </Text>
    </View> */}
      </View>
    );

    const handleConnect = async device => {
      setIsLoading(true);
      try {
        const result = await safeySpiro.connectToDevice(device.address);
        if (result.success) {
          setSelectedDevice(device);
          await AsyncStorage.setItem('@SafeySpiro:deviceId', device.address);
          await AsyncStorage.setItem(
            '@SafeySpiro:deviceName',
            device.name || 'SafeySpirometer',
          );
        } else {
          throw new Error(result.error || 'Connection failed');
        }
      } catch (error) {
        Alert.alert(
          'Connection Error',
          error.message || 'Failed to connect to device',
        );
      } finally {
        setIsLoading(false);
      }
    };

    const handleTestTypeChange = value => {
      const selected = TEST_TYPES.find(t => t.key === value) || TEST_TYPES[0];
      setSelectedTestType(selected);
    };

    // NEW: Modified startSpirometryTest for trial support
    const startSpirometryTest = async () => {
      if (!safeySpiro.isConnected || !safeySpiro.connectedDevice) {
        Alert.alert('Error', 'No device connected');
        return;
      }

      setIsLoading(true);
      testCompletionProcessedRef.current = false;
      lastProcessedTestRef.current = null;
      processingRef.current = false;

      try {
        if (safeySpiro.setDesiredTestType) {
          await safeySpiro.setDesiredTestType(selectedTestType.value);
        }
        const sessionResult = await safeySpiro.startTestSession();
        if (!sessionResult.success) {
          throw new Error(
            sessionResult.error || 'Failed to start test session',
          );
        }
        setTrialStatus(prev => ({...prev, sessionActive: true}));

        // Only start test session if not already started
        await new Promise(resolve => setTimeout(resolve, 1500));

        const trialResult = await safeySpiro.startTrial();
        if (!trialResult.success) {
          throw new Error(trialResult.error || 'Failed to start trial');
        }
        chartData.resetChartData();
        testExecution.setTestStatus('active');
        testExecution.setLastDataTime(Date.now());
        testExecution.startLiquidAnimation();

        setTimeout(() => {
          testExecution.startTestTimer();
        }, 500);

        setCurrentStep('test');
        console.log(' Trial started successfully');
      } catch (error) {
        console.error('Ã°Å¸Â«Â Test start error:', error);
        Alert.alert('Test Error', error.message || 'Failed to start test');
      } finally {
        setIsLoading(false);
      }
    };

    const handleNewTest = useCallback(() => {
      // FIXED: Reset completion tracking
      testCompletionProcessedRef.current = false;
      lastProcessedTestRef.current = null;
      processingRef.current = false;

      // Reset all test-related state
      setProcessedResults(null);
      setInterpretation('');
      setSuggestedDiagnosis('');
      setSessionScore('');
      chartData.resetChartData();

      // Navigate to connect step
      setCurrentStep('connect');
    }, [chartData]);

    const handleNewPatient = useCallback(() => {
      // FIXED: Reset completion tracking
      testCompletionProcessedRef.current = false;
      lastProcessedTestRef.current = null;
      processingRef.current = false;

      // Reset all state completely
      setProcessedResults(null);
      setInterpretation('');
      setSuggestedDiagnosis('');
      setSessionScore('');
      setSelectedDevice(null);
      chartData.resetChartData();

      // Navigate to profile step
      setCurrentStep('profile');
    }, [chartData]);

    // FIXED: Stable useEffect dependencies
    // useEffect(() => {
    //   if (profile.age && profile.height && profile.gender) {
    //     medicalCalc.calculatePredictedValues(profile);
    //   }
    // }, [
    //   profile.age,
    //   profile.height,
    //   profile.gender,
    //   profile.ethnicity,
    //   profile.library
    // ]);

    // FIXED: Chart data update with change detection
    const previousTrialDataRef = useRef();
    useEffect(() => {
      if (
        safeySpiro.currentTrialData &&
        safeySpiro.currentTrialData !== previousTrialDataRef.current
      ) {
        previousTrialDataRef.current = safeySpiro.currentTrialData;
        chartData.updateChartData(
          safeySpiro.currentTrialData,
          selectedTestType.key,
        );
      }
    }, [safeySpiro.currentTrialData, selectedTestType.key]);

    // FIXED: Liquid animation update with proper change detection
    const previousAnimationDataRef = useRef();
    useEffect(() => {
      if (selectedTestType.key === 'FEVC') {
        const animationData = {
          progress: safeySpiro.trialProgress,
          data: safeySpiro.currentTrialData,
          fvc: medicalCalc.predictedValues.fvc,
        };

        const previousData = previousAnimationDataRef.current;
        if (
          !previousData ||
          animationData.progress !== previousData.progress ||
          animationData.data !== previousData.data ||
          animationData.fvc !== previousData.fvc
        ) {
          previousAnimationDataRef.current = animationData;
          testExecution.updateLiquidAnimation(
            animationData.progress,
            animationData.data,
            animationData.fvc,
          );
        }
      }
    }, [
      selectedTestType.key,
      safeySpiro.trialProgress,
      safeySpiro.currentTrialData,
      medicalCalc.predictedValues.fvc,
    ]);

    useFocusEffect(
      useCallback(() => {
        const backAction = () => {
          if (safeySpiro.isTrialActive) {
            Alert.alert(
              'Stop Test',
              'Are you sure you want to stop the current test?',
              [
                {text: 'Continue Test', style: 'cancel'},
                {text: 'Stop Test', onPress: testExecution.handleStopTest},
              ],
            );
            return true;
          }
          return false;
        };

        const backHandler = BackHandler.addEventListener(
          'hardwareBackPress',
          backAction,
        );
        return () => backHandler.remove();
      }, [safeySpiro.isTrialActive, testExecution.handleStopTest]),
    );
    useFocusEffect(
      useCallback(() => {
        const onBackPress = () => {
          if (!isMountedRef.current) return false;

          console.log('ðŸ”™ Back button pressed - checking state...');

          if (safeySpiro.isTrialActive) {
            Alert.alert(
              'Stop Test',
              'Are you sure you want to stop the current test?',
              [
                {text: 'Continue Test', style: 'cancel'},
                {
                  text: 'Stop & Exit',
                  onPress: async () => {
                    await performCompleteCleanup();
                    BackHandler.exitApp();
                  },
                },
              ],
            );
            return true;
          } else if (safeySpiro.isConnected) {
            performCompleteCleanup().then(() => {
              BackHandler.exitApp();
            });
            return true;
          }

          return false;
        };

        const backHandler = BackHandler.addEventListener(
          'hardwareBackPress',
          onBackPress,
        );
        return () => backHandler.remove();
      }, [safeySpiro.isTrialActive, safeySpiro.isConnected]),
    );
    // ENHANCED: Handle navigation events (when navigating to other screens)
    // UPDATED: Enhanced navigation listener with proper cleanup
    useEffect(() => {
      const unsubscribe = navigation?.addListener('beforeRemove', async e => {
        if (safeySpiro.isConnected && isMountedRef.current) {
          console.log('ðŸ”„ Navigation detected - performing cleanup...');
          e.preventDefault();

          // Perform cleanup before navigation
          await performCompleteCleanup();

          // Allow navigation after cleanup
          navigation.dispatch(e.data.action);
        }
      });

      return unsubscribe;
    }, [navigation, safeySpiro.isConnected]);

    // UPDATED: Back press handler with cleanup
    useFocusEffect(
      useCallback(() => {
        const onBackPress = () => {
          if (!isMountedRef.current) return false;

          console.log('ðŸ”™ Back button pressed - checking state...');

          if (safeySpiro.isTrialActive) {
            Alert.alert(
              'Stop Test',
              'Are you sure you want to stop the current test?',
              [
                {text: 'Continue Test', style: 'cancel'},
                {
                  text: 'Stop & Exit',
                  onPress: async () => {
                    await performCompleteCleanup();
                    BackHandler.exitApp();
                  },
                },
              ],
            );
            return true;
          } else if (safeySpiro.isConnected) {
            performCompleteCleanup().then(() => {
              BackHandler.exitApp();
            });
            return true;
          }

          return false;
        };

        const backHandler = BackHandler.addEventListener(
          'hardwareBackPress',
          onBackPress,
        );
        return () => backHandler.remove();
      }, [safeySpiro.isTrialActive, safeySpiro.isConnected]),
    );

    // ENHANCED: Centralized disconnect and cleanup function
    const handleDisconnectAndExit = useCallback(async () => {
      try {
        console.log(' Starting disconnect sequence...');

        // Stop any active trial first
        if (safeySpiro.isTrialActive) {
          console.log(' Stopping active trial...');
          await testExecution.handleStopTest();
        }

        // Stop scanning if active
        if (safeySpiro.isScanning) {
          console.log(' Stopping scan...');
          await safeySpiro.stopScan();
        }

        // Disconnect device
        if (safeySpiro.isConnected) {
          console.log(' Disconnecting device...');
          const result = await safeySpiro.disconnect();
          if (result.success) {
            console.log(' Device disconnected successfully');
          } else {
            console.warn('  Disconnect failed:', result.error);
          }
        }

        // Reset all states
        testExecution.resetTestState();
        chartData.resetChartData();

        console.log(' Disconnect sequence completed');
      } catch (error) {
        console.error(' Error during disconnect sequence:', error);
      }
    }, [safeySpiro, testExecution, chartData]);
    // ENHANCED: App state handling (when app goes to background)
    useEffect(() => {
      const handleAppStateChange = nextAppState => {
        if (nextAppState === 'background' || nextAppState === 'inactive') {
          console.log(' App going to background - maintaining connection');
          // Don't disconnect on background - keep connection alive
          // But stop any active trials
          if (safeySpiro.isTrialActive) {
            testExecution.handleStopTest();
          }
        } else if (nextAppState === 'active') {
          console.log(' App becoming active again');
          // Check connection status when returning
          if (safeySpiro.isConnected && safeySpiro.connectedDevice) {
            console.log(' App resumed - connection still active');
          }
        }
      };

      const subscription = AppState.addEventListener(
        'change',
        handleAppStateChange,
      );
      return () => subscription?.remove();
    }, [safeySpiro.isTrialActive, safeySpiro.isConnected, testExecution]);

    // ENHANCED: Trial Options Modal
    const renderTrialOptionsModal = () => (
      <Modal
        visible={showTrialOptions}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowTrialOptions(false)}>
        <View style={modalStyles.modalOverlay}>
          <View style={modalStyles.modalContent}>
            <Text style={modalStyles.modalTitle}>
              Trial {trialStatus.currentTrialNumber} Completed! 🎉
            </Text>

            <Text style={modalStyles.modalSubtitle}>
              {trialStatus.isPostTrial ? 'Post Trial' : 'Pre Trial'} Results
              Recorded
            </Text>

            <View style={modalStyles.trialSummary}>
              <Text style={modalStyles.summaryText}>
                Pre Trials: {trialStatus.preTrialsCount}
              </Text>
              <Text style={modalStyles.summaryText}>
                Post Trials: {trialStatus.postTrialsCount}
              </Text>
              <Text style={modalStyles.summaryText}>
                Total Completed:{' '}
                {trialStatus.preTrialsCount + trialStatus.postTrialsCount}
              </Text>

              {/* Show current trial results preview */}
              {processedResults?.bestTrial && (
                <>
                  <Text style={modalStyles.summaryText}>
                    Best FVC:{' '}
                    {processedResults.bestTrial.fvc?.toFixed(2) || '0.00'} L
                  </Text>
                  <Text style={modalStyles.summaryText}>
                    Best FEV1:{' '}
                    {processedResults.bestTrial.fev1?.toFixed(2) || '0.00'} L
                  </Text>
                </>
              )}
            </View>

            <View style={modalStyles.modalButtons}>
              {/* Add Trial Button - only show if can add more trials */}
              {trialStatus.canAddTrial && (
                <TouchableOpacity
                  style={[modalStyles.modalButton, modalStyles.primaryButton]}
                  onPress={addNewTrial}
                  disabled={isLoading}>
                  <Text style={modalStyles.modalButtonText}>
                    {isLoading
                      ? 'Starting...'
                      : `Add ${trialStatus.isPostTrial ? 'Post ' : ''}Trial ${
                          trialStatus.currentTrialNumber + 1
                        }`}
                  </Text>
                </TouchableOpacity>
              )}

              {/* Finish Section Button */}
              <TouchableOpacity
                style={[modalStyles.modalButton, modalStyles.secondaryButton]}
                onPress={() => {
                  setShowTrialOptions(false);
                  if (trialStatus.isPostTrial) {
                    generateFinalReport();
                  } else {
                    setShowFinishOptions(true);
                  }
                }}>
                <Text style={modalStyles.modalButtonText}>
                  {trialStatus.isPostTrial
                    ? 'Finish Test & Generate Report'
                    : 'Finish Pre Trials'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );

    // NEW: Render Finish Options Modal
    const renderFinishOptionsModal = () => (
      <Modal
        visible={showFinishOptions}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowFinishOptions(false)}>
        <View style={modalStyles.modalOverlay}>
          <View style={modalStyles.modalContent}>
            <Text style={modalStyles.modalTitle}>Pre Trials Complete!</Text>
            <Text style={modalStyles.modalSubtitle}>
              Completed {trialStatus.preTrialsCount} pre trials
            </Text>

            <View style={modalStyles.trialSummary}>
              <Text style={modalStyles.summaryText}>
                Best Trial: {findBestTrial(preTrialResults)?.trialNumber || 1}
              </Text>
              <Text style={modalStyles.summaryText}>
                Ready for post-medication trials?
              </Text>
            </View>

            <View style={modalStyles.modalButtons}>
              <TouchableOpacity
                style={[modalStyles.modalButton, modalStyles.primaryButton]}
                onPress={startPostTrials}>
                <Text style={modalStyles.modalButtonText}>Add Post Trials</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[modalStyles.modalButton, modalStyles.secondaryButton]}
                onPress={generateFinalReport}>
                <Text style={modalStyles.modalButtonText}>Finish Test</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );

    // Render
    const renderCurrentStep = () => {
      switch (currentStep) {
        case 'touchToStart':
          return renderTouchHereScreen();
        case 'profile':
          return (
            <ProfileForm
              profile={profile}
              onProfileChange={setProfile}
              onSubmit={handleProfileSubmit}
              isLoading={isLoading}
              initializationStatus={initializationStatus}
              predictedValues={medicalCalc.predictedValues}
              MAX_INIT_ATTEMPTS={MAX_INIT_ATTEMPTS}
            />
          );

        case 'connect':
          return (
            <DeviceConnection
              profile={profile}
              isInitialized={safeySpiro.isInitialized}
              isConnected={safeySpiro.isConnected}
              connectedDevice={safeySpiro.connectedDevice}
              batteryStatus={safeySpiro.batteryStatus}
              isScanning={safeySpiro.isScanning}
              isLoading={isLoading}
              discoveredDevices={safeySpiro.discoveredDevices}
              selectedDevice={selectedDevice}
              selectedTestType={selectedTestType}
              testTypes={TEST_TYPES}
              // NEW: Add saved device props
              savedDevice={savedDevice}
              onConnectToSaved={handleConnectToSaved}
              onRemoveSavedDevice={handleRemoveSavedDevice}
              DeviceConnection
              onScan={handleScan}
              onConnect={handleConnect}
              onStartTest={startPreTrials} // Start with pre trials
              onTestTypeChange={handleTestTypeChange}
              connectionMessage={safeySpiro.connectionMessage} // ← Pass real message from useSafeySpiro
              isConnecting={safeySpiro.isConnecting} // ← Real-time from useSafeySpiro
              connectingDevice={safeySpiro.connectingDevice} // ← Real-time from useSafeySpiro
              error={safeySpiro.error}
              clearError={safeySpiro.clearError}
            />
          );

        case 'test':
          return (
            <TestExecution
              selectedTestType={selectedTestType}
              testStatus={testExecution.testStatus}
              timeElapsed={testExecution.timeElapsed}
              dataPointsReceived={testExecution.dataPointsReceived}
              currentFlow={testExecution.currentFlow}
              currentVolume={testExecution.currentVolume}
              maxFlow={testExecution.maxFlow}
              totalVolume={testExecution.totalVolume}
              chartData={chartData.chartData}
              flowVolumeData={chartData.flowVolumeData}
              volumeTimeData={chartData.volumeTimeData}
              liquidAnimation={liquidAnimation}
              waveAnimation={waveAnimation}
              predictedValues={medicalCalc.predictedValues}
              trialStatus={trialStatus} // Pass trial status
              onStopTest={testExecution.handleStopTest}
              onRetryTest={testExecution.handleRetryTest}
              onViewResults={() => setCurrentStep('results')}
              getStatusMessage={testExecution.getStatusMessage}
            />
          );

        case 'results':
          return (
            <TestResults
              ref={testResultsRef}
              profile={profile}
              selectedTestType={selectedTestType}
              processedResults={processedResults}
              predictedValues={medicalCalc.predictedValues}
              interpretation={interpretation}
              suggestedDiagnosis={suggestedDiagnosis}
              sessionScore={sessionScore}
              trialStatus={trialStatus} // Pass trial status
              allTrialResults={allTrialResults} // Pass all trials
              onNewTest={handleNewTest}
              onNewPatient={handleNewPatient}
              onBase64Data={handleReportBase64} // CRITICAL: Pass callback to TestResults
            />
          );

        default:
          return null;
      }
    };

    return (
      <View style={{flex: 1, width: '100%', height: '100%'}}>
        {/* Test active indicator */}
        {isBackPressBlocked && (
          <View style={styles.testActiveIndicator}>
            <Text style={styles.testActiveText}>
              ðŸ”’ Test Active - Navigation Disabled
            </Text>
          </View>
        )}

        {/* âœ… Fixed container - only use flex: 1 */}
        <View style={{flex: 1, height: '100%', width: '100%'}}>
          {renderCurrentStep()}
          {renderTrialOptionsModal()}
          {renderFinishOptionsModal()}
        </View>
      </View>
    );
  },
);

// âœ… NEW: Touch Here Screen Styles
const touchStyles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#f0f8ff',
    justifyContent: 'center',
    alignItems: 'center',
    padding: screenWidth * 0.05,
    // paddingBottom: screenWidth,
  },

  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 20,
    padding: screenWidth * 0.08, // Reduced from 0.2 for better proportions
    alignItems: 'center',
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },

  patientHeader: {
    alignItems: 'center',
    marginBottom: screenHeight * 0.02, // Increased for better spacing
    width: '100%',
  },

  hospitalTitle: {
    fontSize: screenWidth * 0.045, // Increased for better readability
    fontWeight: 'bold',
    color: '#2c3e50',
    letterSpacing: 2,
    textAlign: 'center',
  },

  iconContainer: {
    marginVertical: screenHeight * 0.03,
    alignItems: 'center',
    justifyContent: 'center',
  },

  circle: {
    width: screenWidth * 0.6, // Slightly increased to accommodate step labels
    height: screenWidth * 0.4, // Increased height for labels
    borderRadius: screenWidth * 0.03,
    backgroundColor: '#e3f2fd',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: appColor,
    paddingVertical: screenWidth * 0.02,
  },

  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },

  // NEW: Container for steps with icons and labels
  stepsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    width: '95%',
    height: '100%',
  },

  // NEW: Individual step container
  stepIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },

  iconImage: {
    width: screenWidth * 0.42, // Increased for better visibility
    height: screenWidth * 0.42,
    maxWidth: '50%',
    maxHeight: '50%',
    marginBottom: screenHeight * 0.001, // Space between icon and label
  },

  // NEW: Step label styling
  stepLabel: {
    fontSize: screenWidth * 0.025, // Responsive font size
    fontWeight: '600',
    color: '#2c3e50',
    textAlign: 'center',
    marginTop: screenHeight * 0.005,
  },

  instructionText: {
    fontSize: screenWidth * 0.023, // Increased for better readability
    fontWeight: '600',
    color: '#2c3e50',
    textAlign: 'center',
    marginBottom: screenHeight * 0.023,
    lineHeight: screenWidth * 0.055,
    paddingHorizontal: screenWidth * 0.02,
  },

  touchButton: {
    backgroundColor: appColor,
    paddingVertical: screenHeight * 0.018,
    paddingHorizontal: screenWidth * 0.12,
    borderRadius: 30,
    marginBottom: screenHeight * 0.025,
    minWidth: Math.min(screenWidth * 0.6, 220),
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },

  touchButtonDisabled: {
    backgroundColor: '#6c757d',
    opacity: 0.7,
  },

  touchButtonText: {
    color: '#fff',
    fontSize: screenWidth * 0.024, // Increased for better readability
    fontWeight: 'bold',
    letterSpacing: 1,
  },

  bottomInfo: {
    position: 'absolute',
    bottom: screenHeight * 0.02,
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: screenWidth * 0.05,
  },

  bottomInfoText: {
    fontSize: screenWidth * 0.02, // Increased for better readability
    color: '#495057',
    marginVertical: screenHeight * 0.003,
    textAlign: 'center',
  },
});

// ENHANCED: Modal Styles
const modalStyles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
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
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
    minWidth: 320,
    maxWidth: 400,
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
    marginBottom: 20,
    textAlign: 'center',
  },
  trialSummary: {
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 10,
    marginBottom: 25,
    width: '100%',
  },
  summaryText: {
    fontSize: 14,
    color: '#495057',
    textAlign: 'center',
    marginBottom: 5,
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
});
const loadingStyles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  container: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 30,
    margin: 20,
    minWidth: 300,
    maxWidth: 400,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  message: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
    marginTop: -10, // Adjust spacing after your LoadingScreen
  },
  progressContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 20,
  },
  progressBar: {
    width: '100%',
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#007bff',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#007bff',
  },
  stepsContainer: {
    width: '100%',
    marginTop: 10,
  },
  stepsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 10,
    textAlign: 'center',
  },
  stepsList: {
    paddingLeft: 10,
  },
  step: {
    fontSize: 12,
    color: '#999',
    marginBottom: 5,
    paddingLeft: 15,
  },
  stepCompleted: {
    color: '#28a745',
    fontWeight: '500',
  },
});

export default HomeScreen;
