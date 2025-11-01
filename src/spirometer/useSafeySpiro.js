import {useState, useEffect, useCallback, useRef} from 'react';
import {AppState, DeviceEventEmitter} from 'react-native';
import SafeySpiroAPI, {EVENTS} from './SafeySpiroAPI';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  DEVICE_ID: '@SafeySpiro:deviceId',
  DEVICE_NAME: '@SafeySpiro:deviceName',
  USER_PROFILE: '@SafeySpiro:userProfile',
  CONNECTION_STATE: '@SafeySpiro:connectionState',
  TEST_HISTORY: '@SafeySpiro:testHistory',
  DEVICE_CACHE: '@SafeySpiro:deviceCache',
  SETTINGS: '@SafeySpiro:settings',
};

export const useSafeySpiro = () => {
  // Core state management
  const [isInitialized, setIsInitialized] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Enhanced device management
  const [discoveredDevices, setDiscoveredDevices] = useState([]);
  const [connectedDevice, setConnectedDevice] = useState(null);
  const [cachedDevices, setCachedDevices] = useState([]);
  const [lastConnectedDevice, setLastConnectedDevice] = useState(null);
  const [batteryStatus, setBatteryStatus] = useState(null);
  const [signalStrength, setSignalStrength] = useState(null);

  // Test state management
  const [availableTestTypes, setAvailableTestTypes] = useState([]);
  const [testSessionStarted, setTestSessionStarted] = useState(false);
  const [isTrialActive, setIsTrialActive] = useState(false);
  const [trialProgress, setTrialProgress] = useState(null);
  const [testResults, setTestResults] = useState([]);
  const [testHistory, setTestHistory] = useState([]);
  const [lungManager, setLungManager] = useState(null);
  const [callbacksRegistered, setCallbacksRegistered] = useState(false);
  const [connectionMessage, setConnectionMessage] = useState('');
  //  Add isConnecting state for real-time updates
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectingDevice, setConnectingDevice] = useState(null);

  //  trial data management
  const [currentTrialData, setCurrentTrialData] = useState({
    flow: [],
    volume: [],
    time: [],
    metadata: {
      startTime: null,
      endTime: null,
      dataPoints: 0,
      maxFlow: 0,
      totalVolume: 0,
      averageFlow: 0,
      peakExpiratoryFlow: 0,
      peakInspiratoryFlow: 0,
    },
  });

  // Connection management
  const [connectionRetries, setConnectionRetries] = useState(0);
  const [autoReconnect, setAutoReconnect] = useState(false);
  const [lastDataReceived, setLastDataReceived] = useState(0);
  const [deviceCapabilities, setDeviceCapabilities] = useState({});
  const [lastErrorTime, setLastErrorTime] = useState(0);
  const [lastErrorCode, setLastErrorCode] = useState(null);
  const errorDebounceRef = useRef(null);

  // Performance monitoring
  const [performanceMetrics, setPerformanceMetrics] = useState({
    effortScore: 0,
    consistencyScore: 0,
    qualityGrade: 'unknown',
    dataDropouts: 0,
    signalQuality: 'unknown',
  });

  // Refs for cleanup and state management
  const eventListenersRef = useRef([]);
  const heartbeatIntervalRef = useRef(null);
  const initializationRef = useRef(false);
  const connectionStateRef = useRef({isConnected: false, device: null});
  const dataWatchdogRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  const scanTimeoutRef = useRef(null);
  const lungManagerRef = useRef(null); //  Ref for lung manager

  // Enhanced trial management
  const [currentTrialStatus, setCurrentTrialStatus] = useState({
    sessionActive: false,
    trialActive: false,
    currentTrialNumber: 1,
    maxTrials: 3,
    isPostTrialMode: false,
    preTrialsCount: 0,
    postTrialsCount: 0,
    canAddTrial: true,
  });

  // Constants
  const MAX_CONNECTION_RETRIES = 3;
  const HEARTBEAT_INTERVAL = 30000; // 30 seconds
  const DATA_TIMEOUT = 10000; // 10 seconds
  const SCAN_TIMEOUT = 30000; // 30 seconds
  const RECONNECT_DELAY = 5000; // 5 seconds

  // Get current trial status
  const getCurrentTrialStatus = useCallback(async () => {
    if (!SafeySpiroAPI) return currentTrialStatus;

    try {
      const status = await SafeySpiroAPI.getCurrentTrialStatus();
      setCurrentTrialStatus(status);
      return status;
    } catch (error) {
      console.error('Error getting trial status:', error);
      return currentTrialStatus;
    }
  }, [currentTrialStatus]);
  /**
   * Enhanced initialization with comprehensive error handling
   */
  /**
   * Enhanced initialization following SDK Steps 1-3
   */
  const initializeSpiro = useCallback(
    async userProfile => {
      try {
        console.log('Initializing SafeySpiro with profile:', userProfile);

        if (initializationRef.current && isInitialized) {
          console.log('SafeySpiro already initialized');
          return {success: true, message: 'Already initialized', lungManager};
        }

        setIsLoading(true);
        setError(null);

        // Validate user profile
        const validationResult = validateUserProfile(userProfile);
        if (!validationResult.isValid) {
          throw new Error(
            `Invalid user profile: ${validationResult.errors.join(', ')}`,
          );
        }
        // CRITICAL: Create lung manager interface BEFORE API initialization
        const mockLungManager = createLungManagerInterface();
        setLungManager(mockLungManager);
        lungManagerRef.current = mockLungManager;

        // SDK Step 1 & 2: Initialize via SafeySpiroAPI
        const result = await SafeySpiroAPI.initialize(userProfile);

        if (result.success) {
          setIsInitialized(true);
          initializationRef.current = true;

          // Cache user profile and settings
          await AsyncStorage.setItem(
            STORAGE_KEYS.USER_PROFILE,
            JSON.stringify(userProfile),
          );
          await AsyncStorage.setItem('@SafeySpiro:initialized', 'true');

          // Load cached data
          await loadCachedData();

          // Start services
          startHeartbeat();

          return {success: true, data: result, lungManager: mockLungManager};
        } else {
          throw new Error(result.error || 'Initialization failed');
        }
      } catch (err) {
        const errorMsg = err.message || 'Initialization failed';
        console.error(' Initialize error:', errorMsg);
        setError(errorMsg);
        return {success: false, error: errorMsg};
      } finally {
        setIsLoading(false);
      }
    },
    [isInitialized, createLungManagerInterface, lungManager],
  );
  // NEW: Save device to AsyncStorage after successful connection
  const saveDeviceToStorage = useCallback(async device => {
    try {
      const deviceData = {
        address: device.address,
        name: device.name || 'SafeySpirometer',
        savedAt: Date.now(),
        lastConnected: Date.now(),
      };

      await AsyncStorage.setItem('@SavedDevice', JSON.stringify(deviceData));
      return deviceData;
    } catch (error) {
      console.error(' Error saving device to storage:', error);
      return null;
    }
  }, []);

  // NEW: Get saved device from AsyncStorage
  const getSavedDevice = useCallback(async () => {
    try {
      const deviceData = await AsyncStorage.getItem('@SavedDevice');
      if (deviceData) {
        const device = JSON.parse(deviceData);
        console.log('Found saved device:', device);
        return device;
      }
      return null;
    } catch (error) {
      console.error(' Error getting saved device:', error);
      return null;
    }
  }, []);

  // NEW: Remove saved device from AsyncStorage
  const removeSavedDevice = useCallback(async () => {
    try {
      await AsyncStorage.removeItem('@SavedDevice');
      return true;
    } catch (error) {
      console.error(' Error removing saved device:', error);
      return false;
    }
  }, []);

  // NEW: Auto-connect to saved device
  const autoConnectToSavedDevice = useCallback(async () => {
    try {
      setIsConnecting(true);
      setConnectingDevice(null);
      setConnectionMessage('Searching for device...');

      if (!isInitialized) {
        setIsConnecting(false);
        return {success: false, error: 'Not initialized'};
      }

      const savedDevice = await getSavedDevice();
      if (!savedDevice) {
        setConnectionMessage('No saved device found');
        setIsConnecting(false);
        return {success: false, error: 'No saved device'};
      }

      // Attempt 0: direct connect (fast-path)
      setConnectionMessage('Connecting to device…');
      let result = await connectToDevice(savedDevice.address);
      if (result?.success) {
        setConnectionMessage('Connected successfully!');
        setTimeout(() => setConnectionMessage(''), 2000);
        return {success: true};
      }

      // 1) Scan first so native discovered list gets populated
      setConnectionMessage('Looking for your spirometer…');
      await startScan(); // <— uses your existing scan helper
      await new Promise(r => setTimeout(r, 2500)); // brief wait for discovery
      await stopScan();

      // 2) Try connect
      setConnectionMessage('Connecting to device…');
      result = await connectToDevice(savedDevice.address);

      if (result?.success) {
        setConnectionMessage('Connected successfully!');
        setTimeout(() => setConnectionMessage(''), 2000);
        return {success: true};
      }

      // Attempt 2 (last chance): longer scan
      setConnectionMessage('Still looking… one more try');
      await startScan();
      const foundSlow = await waitForDeviceDiscovery(savedDevice.address, 9000);
      await stopScan();
      result = await connectToDevice(savedDevice.address);
      if (result?.success) {
        setConnectionMessage('Connected successfully!');
        setTimeout(() => setConnectionMessage(''), 2000);
        return {success: true};
      }

      // If native didn’t succeed, treat as not found
      throw new Error(result?.error || 'Device not found');
    } catch (err) {
      const msg = String(err?.message || '').trim();
      console.error(' Auto-connect failed:', msg);

      // If device can’t be found, clear saved device and fall back to manual connect
      if (/device not found/i.test(msg)) {
        try {
          await removeSavedDevice();
        } catch {}
        setConnectionMessage('Device not found. Please connect manually.');
      } else {
        setConnectionMessage(`Connection failed: ${msg}`);
      }

      setIsConnecting(false);
      setConnectingDevice(null);
      return {success: false, error: msg};
    }
  }, [
    isInitialized,
    getSavedDevice,
    startScan,
    stopScan,
    connectToDevice,
    removeSavedDevice,
  ]);

  const createLungManagerInterface = useCallback(() => {
    return {
      // SDK Step 3: Callback registration methods
      registerScannerCallback: callback => {
        if (typeof callback === 'function') {
          // Direct function callback
          const removeListener = SafeySpiroAPI.addEventListener(
            EVENTS.DEVICE_FOUND,
            callback,
          );
          return removeListener;
        } else if (
          typeof callback === 'object' &&
          callback.getBluetoothDevice
        ) {
          // Object with getBluetoothDevice method
          const removeListener = SafeySpiroAPI.addEventListener(
            EVENTS.DEVICE_FOUND,
            callback.getBluetoothDevice,
          );
          return removeListener;
        }
      },

      registerErrorCallback: callback => {
        if (typeof callback === 'function') {
          const removeListener = SafeySpiroAPI.addEventListener(
            EVENTS.ERROR,
            callback,
          );
          return removeListener;
        } else if (typeof callback === 'object' && callback.onError) {
          const removeListener = SafeySpiroAPI.addEventListener(
            EVENTS.ERROR,
            callback.onError,
          );
          return removeListener;
        }
      },

      registerDeviceCallback: callback => {
        // Device events can be mapped to multiple native events
        const removeListeners = [];
        if (typeof callback === 'object' && callback.onDeviceEvent) {
          removeListeners.push(
            SafeySpiroAPI.addEventListener(EVENTS.DEVICE_CONNECTED, data =>
              callback.onDeviceEvent(data, 'connected'),
            ),
          );
          removeListeners.push(
            SafeySpiroAPI.addEventListener(EVENTS.DEVICE_DISCONNECTED, data =>
              callback.onDeviceEvent(data, 'disconnected'),
            ),
          );
        }
        return () => removeListeners.forEach(remove => remove());
      },

      registerConnectionCallback: callback => {
        if (typeof callback === 'function') {
          const removeListener = SafeySpiroAPI.addEventListener(
            EVENTS.DEVICE_CONNECTED,
            data => callback(true),
          );
          const removeListener2 = SafeySpiroAPI.addEventListener(
            EVENTS.DEVICE_DISCONNECTED,
            data => callback(false),
          );
          return () => {
            removeListener();
            removeListener2();
          };
        } else if (typeof callback === 'object' && callback.getConnected) {
          const removeListener = SafeySpiroAPI.addEventListener(
            EVENTS.DEVICE_CONNECTED,
            data => callback.getConnected(true),
          );
          const removeListener2 = SafeySpiroAPI.addEventListener(
            EVENTS.DEVICE_DISCONNECTED,
            data => callback.getConnected(false),
          );
          return () => {
            removeListener();
            removeListener2();
          };
        }
      },

      registerTrialCallback: callback => {
        const removeListeners = [];

        if (typeof callback === 'object') {
          if (callback.onProgressChange) {
            removeListeners.push(
              SafeySpiroAPI.addEventListener(EVENTS.TRIAL_PROGRESS, data => {
                if (data.flow && data.volume && data.time) {
                  callback.onProgressChange(
                    data.progress,
                    data.flow,
                    data.volume,
                    data.time,
                  );
                }
              }),
            );
          }

          if (callback.getTestResults) {
            removeListeners.push(
              SafeySpiroAPI.addEventListener(EVENTS.TRIAL_COMPLETE, data => {
                if (data.testResult) {
                  callback.getTestResults(data.testResult);
                }
              }),
            );
          }
        }

        return () => removeListeners.forEach(remove => remove());
      },

      registerTestTypeCallback: callback => {
        if (typeof callback === 'object') {
          if (callback.getTestType) {
            const removeListener = SafeySpiroAPI.addEventListener(
              EVENTS.TEST_TYPES_AVAILABLE,
              data => {
                if (data.availableTypes) {
                  callback.getTestType(data, data.availableTypes);
                }
              },
            );
            return removeListener;
          }

          if (callback.selectTestType) {
            // Store the selectTestType function for later use
            lungManagerRef.current._selectTestTypeCallback =
              callback.selectTestType;
          }
        }
      },

      registerTestCallback: callback => {
        console.log(' Registering test callback');
        // This can be used for additional test events if needed
        return () => {}; // Return empty cleanup function
      },

      // Unregistration methods (may not exist in actual SDK but needed for cleanup)
      unregisterScannerCallback: () => {
        // Cleanup handled by individual removeListener functions
      },

      unregisterErrorCallback: () => {},

      unregisterDeviceCallback: () => {},

      unregisterConnectionCallback: () => {},

      unregisterTrialCallback: () => {},

      unregisterTestTypeCallback: () => {},

      // SDK Step 10: Disconnect method
      disconnect: async () => {
        return await SafeySpiroAPI.disconnect();
      },
    };
  }, []);
  /**
   * NEW: Helper methods for callback registration support
   */
  const addDiscoveredDevice = useCallback(device => {
    setDiscoveredDevices(prev => {
      const exists = prev.some(d => d.address === device.address);
      if (!exists) {
        return [...prev, {...device, discoveredAt: Date.now()}];
      }
      return prev;
    });
  }, []);

  const setConnectionStatus = useCallback(isConnected => {
    setIsConnected(isConnected);
    connectionStateRef.current.isConnected = isConnected;
  }, []);

  const setAvailableTestTypesCallback = useCallback(testTypes => {
    setAvailableTestTypes(testTypes);
  }, []);

  /**
   * Validate user profile data
   */
  const validateUserProfile = profile => {
    const errors = [];

    if (!profile.firstName || profile.firstName.trim().length === 0) {
      errors.push('First name is required');
    }

    if (!profile.age || profile.age < 5 || profile.age > 120) {
      errors.push('Valid age (5-120) is required');
    }

    if (!profile.height || profile.height < 100 || profile.height > 250) {
      errors.push('Valid height (100-250 cm) is required');
    }

    if (!profile.weight || profile.weight < 10 || profile.weight > 300) {
      errors.push('Valid weight (10-300 kg) is required');
    }

    if (!profile.gender || !['male', 'female'].includes(profile.gender)) {
      errors.push('Valid gender is required');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  };

  /**
   * Load cached data from storage
   */
  const loadCachedData = useCallback(async () => {
    try {
      const [cachedDevicesData, lastDeviceData, testHistoryData] =
        await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.DEVICE_CACHE),
          AsyncStorage.getItem(STORAGE_KEYS.DEVICE_ID),
          AsyncStorage.getItem(STORAGE_KEYS.TEST_HISTORY),
        ]);

      if (cachedDevicesData) {
        setCachedDevices(JSON.parse(cachedDevicesData));
      }

      if (lastDeviceData) {
        const deviceName = await AsyncStorage.getItem(STORAGE_KEYS.DEVICE_NAME);
        setLastConnectedDevice({
          address: lastDeviceData,
          name: deviceName || 'SafeySpirometer',
        });
      }

      if (testHistoryData) {
        setTestHistory(JSON.parse(testHistoryData));
      }
    } catch (error) {
      console.warn(' Error loading cached data:', error);
    }
  }, []);

  /**
   * Enhanced device scanning with timeout and caching
   */
  const startScan = useCallback(async () => {
    if (!isInitialized || !initializationRef.current) {
      console.log(' SafeySpiro not initialized, attempting to restore...');
      await restoreInitializationState();
      if (!isInitialized) {
        const msg = 'SafeySpiro not initialized';
        setError(msg);
        return {success: false, error: msg};
      }
    }

    if (isScanning) {
      return {success: true, message: 'Scan already in progress'};
    }

    try {
      console.log(' Starting device scan...');
      setDiscoveredDevices([]); // Clear previous devices
      setError(null);

      const result = await SafeySpiroAPI.startScan();
      console.log(' Scan result:', result);

      if (result.success) {
        // Set scan timeout
        scanTimeoutRef.current = setTimeout(() => {
          console.log(' Scan timeout reached, stopping scan');
          stopScan();
        }, SCAN_TIMEOUT);

        return {success: true, data: result};
      } else {
        throw new Error(result.error || 'Failed to start scan');
      }
    } catch (err) {
      const errorMsg = err.message || 'Scan failed';
      console.error(' Scan error:', errorMsg);
      setError(errorMsg);
      return {success: false, error: errorMsg};
    }
  }, [isInitialized]);

  /**
   * Stop scanning with cleanup
   */
  const stopScan = useCallback(async () => {
    try {
      console.log(' Stopping device scan...');

      // Clear scan timeout
      if (scanTimeoutRef.current) {
        clearTimeout(scanTimeoutRef.current);
        scanTimeoutRef.current = null;
      }

      const result = await SafeySpiroAPI.stopScan();
      console.log(' Stop scan result:', result);

      // Cache discovered devices
      if (discoveredDevices.length > 0) {
        await cacheDiscoveredDevices(discoveredDevices);
      }

      return {success: true, data: result};
    } catch (err) {
      console.error(' Stop scan error:', err);
      return {success: false, error: err.message};
    }
  }, [discoveredDevices]);

  /**
   * Start pre trials session
   */
  const startPreTrials = useCallback(async () => {
    try {
      console.log(' Hook: Starting pre trials...');
      const result = await SafeySpiroAPI.startPreTrials();
      return result;
    } catch (err) {
      const errorMsg = err.message || 'Failed to start pre trials';
      console.error(' Start pre trials error:', errorMsg);
      setError(errorMsg);
      return {success: false, error: errorMsg};
    }
  }, []);

  /**
   * Start post trials session
   */
  const startPostTrials = useCallback(async () => {
    try {
      const result = await SafeySpiroAPI.startPostTrials();
      if (result.success) {
        setCurrentTrialStatus(prev => ({
          ...prev,
          isPostTrialMode: true,
          trialActive: false,
          currentTrialNumber: result.trialNumber,
        }));
      }
      return result;
    } catch (error) {
      console.error('Error starting post trials:', error);
      return {success: false, error: error.message};
    }
  }, []);

  // Add new trial
  const addNewTrial = useCallback(async () => {
    try {
      const result = await SafeySpiroAPI.addTrial();
      if (result.success) {
        setCurrentTrialStatus(prev => ({
          ...prev,
          currentTrialNumber: result.trialNumber,
          canAddTrial: result.canAddMore,
        }));
      }
      return result;
    } catch (error) {
      console.error('Error adding trial:', error);
      return {success: false, error: error.message};
    }
  }, []);

  // Enhanced event handlers for missing callbacks
  const handleTrialEnabled = useCallback(data => {
    setCurrentTrialStatus(prev => ({
      ...prev,
      trialActive: false, // Ready for new trial
    }));
  }, []);

  const handleInvalidManeuver = useCallback(data => {
    setError(`Invalid maneuver in trial ${data.trialNumber}: ${data.reason}`);
    setIsTrialActive(false);

    // Update trial status
    setCurrentTrialStatus(prev => ({
      ...prev,
      trialActive: false,
    }));
  }, []);

  const handleTestCompleted = useCallback(data => {
    // console.log(' Test completed:', data);
    setTestSessionStarted(false);
    setIsTrialActive(false);

    setCurrentTrialStatus(prev => ({
      ...prev,
      sessionActive: false,
      trialActive: false,
    }));
  }, []);
  const handleTestResult = useCallback(data => {
    // console.log(' Test result received:', data);
    // Update trial counts
    setCurrentTrialStatus(prev => ({
      ...prev,
      preTrialsCount:
        data.preTestResults?.trials?.length || prev.preTrialsCount,
      postTrialsCount:
        data.postTestResults?.trials?.length || prev.postTrialsCount,
    }));
  }, []);

  const handleTestResultsComplete = useCallback(data => {
    // console.log(' Complete test results received:', data);

    try {
      // FIXED: Process the native results structure directly
      const processedData = processNativeTestResults(data);

      if (processedData) {
        console.log(' Successfully processed test results:', {
          hasPreTrials: processedData.preTrials?.length > 0,
          hasPostTrials: processedData.postTrials?.length > 0,
          bestTrialFVC: processedData.bestTrial?.fvc,
          bestTrialFEV1: processedData.bestTrial?.fev1,
          hasFlowData: processedData.bestTrial?.flowData?.length > 0,
        });

        // Store the processed results for TestResults component
        setTestResults(prev => [...prev, processedData]);
        setTestSessionStarted(false);

        // Update trial counts
        setCurrentTrialStatus(prev => ({
          ...prev,
          sessionActive: false,
          trialActive: false,
          preTrialsCount: processedData.preTrials?.length || 0,
          postTrialsCount: processedData.postTrials?.length || 0,
        }));
      } else {
        console.error(' Failed to process test results');
      }
    } catch (error) {
      console.error(' Error in handleTestResultsComplete:', error);
    }
  }, []);

  // NEW: Process native test results structure
  const processNativeTestResults = useCallback(nativeData => {
    try {
      console.log(' Processing native test results...');

      // Extract pre and post session data
      const preSession = nativeData.preTestSessionResults;
      const postSession = nativeData.postTestSessionResults;

      // Process pre-trials
      const preTrials = processSessionTrials(preSession, false);
      const postTrials = postSession
        ? processSessionTrials(postSession, true)
        : [];

      // Find best trial
      const allTrials = [...preTrials, ...postTrials];
      const bestTrial = allTrials.reduce((best, current) => {
        const bestScore = (best.fvc || 0) + (best.fev1 || 0);
        const currentScore = (current.fvc || 0) + (current.fev1 || 0);
        return currentScore > bestScore ? current : best;
      }, allTrials[0]);

      return {
        preTrials,
        postTrials,
        bestTrial,
        sessionScore: preSession?.sessionScore || 'A',
        interpretation: bestTrial?.suggestedDiagnosis || 'Normal spirometry',
        completedAt: nativeData.completedAt,
        enhancedResults: nativeData.enhancedResults,
      };
    } catch (error) {
      console.error(' Error processing native results:', error);
      return null;
    }
  }, []);

  // NEW: Process trials from session data
  // NEW: Process trials from session data (FEVC-only or BOTH handled in UI)
  const processSessionTrials = useCallback((session, isPostTrial) => {
    if (!session?.trials || !Array.isArray(session.trials)) return [];

    const sessionTestType =
      session.testTypeName ||
      (typeof session.testType === 'string' ? session.testType : null) ||
      'FEVC';

    return session.trials.map((trial, index) => {
      // Flatten parameters
      const parameters = {};
      if (Array.isArray(trial.parameters)) {
        trial.parameters.forEach(p => {
          if (!p?.name) return;
          const key = p.name.toString().trim().toLowerCase();
          const val = Number(p.value);
          parameters[key] = {
            name: p.name,
            unit: p.unit,
            value: isNaN(val) ? null : val,
            predicted: Number(p.predicted ?? null),
            predictedPercentage:
              Number(
                (p.predictedPercentage || '').toString().replace('%', ''),
              ) || null,
            lln: Number(p.lln ?? null),
            zScore: Number(p.zScore ?? null),
          };
        });
      }

      // const fvc  = (parameters.fvc?.value  ?? Number(trial.fvc))  || 0;
      // const fev1 = (parameters.fev1?.value ?? Number(trial.fev1)) || 0;
      // const pef  = (parameters.pef?.value  ?? Number(trial.pef))  || 0;
      const toNum = v =>
        (v ?? v === 0) && !Number.isNaN(Number(v)) ? Number(v) : undefined;
      const fvc = toNum(parameters.fvc?.value) ?? toNum(trial.fvc) ?? 0;
      const fev1 = toNum(parameters.fev1?.value) ?? toNum(trial.fev1) ?? 0;
      const pef = toNum(parameters.pef?.value) ?? toNum(trial.pef) ?? 0;

      const ratio = fvc > 0 && fev1 > 0 ? (fev1 / fvc) * 100 : 0;

      return {
        trialNumber: trial.trialNumber || index + 1,
        phase: isPostTrial ? 'POST' : 'PRE',
        testTypeName: sessionTestType, // <-- carry type per trial
        parameters,
        fvc,
        fev1,
        pef,
        fev1FvcRatio: ratio,

        // Time-series (if present in native payload)
        flowData: Array.isArray(trial.flowData) ? trial.flowData : [],
        volumeData: Array.isArray(trial.volumeData) ? trial.volumeData : [],
        timeData: Array.isArray(trial.timeData) ? trial.timeData : [],

        suggestedDiagnosis:
          trial.suggestedDiagnosis || session.suggestedDiagnosis || null,
        raw: trial,
      };
    });
  }, []);

  const handleLastConnectedDeviceFound = useCallback(data => {
    console.log(' Last connected device found:', data);
    setLastConnectedDevice({
      address: data.address,
      name: data.name,
      timestamp: data.timestamp,
    });
  }, []);
  const handleScanTimeout = useCallback(data => {
    console.log(' Scan timeout:', data);
    setIsScanning(false);
  }, []);
  /**
   * Add new trial
   */
  const addTrial = useCallback(async () => {
    try {
      console.log(' Hook: Adding trial...');
      const result = await SafeySpiroAPI.addTrial();
      return result;
    } catch (err) {
      const errorMsg = err.message || 'Failed to add trial';
      console.error(' Add trial error:', errorMsg);
      setError(errorMsg);
      return {success: false, error: errorMsg};
    }
  }, []);
  /**
   * Generate final report
   */
  const generateReport = useCallback(
    async (testData, patientInfo, notes = '') => {
      try {
        console.log(' Hook: Generating report...');
        const result = await SafeySpiroAPI.generateReport(
          testData,
          patientInfo,
          notes,
        );
        return result;
      } catch (err) {
        const errorMsg = err.message || 'Failed to generate report';
        console.error(' Generate report error:', errorMsg);
        setError(errorMsg);
        return {success: false, error: errorMsg};
      }
    },
    [],
  );
  /**
   * Get trial status
   */
  const getTrialStatus = useCallback(async () => {
    try {
      const result = await SafeySpiroAPI.getTrialStatus();
      return result;
    } catch (err) {
      console.warn(' Get trial status error:', err.message);
      return {success: false, error: err.message};
    }
  }, []);

  /**
   * Cache discovered devices for future use
   */
  const cacheDiscoveredDevices = useCallback(async devices => {
    try {
      const cacheData = devices.map(device => ({
        ...device,
        lastSeen: Date.now(),
        cached: true,
      }));

      await AsyncStorage.setItem(
        STORAGE_KEYS.DEVICE_CACHE,
        JSON.stringify(cacheData),
      );
      setCachedDevices(cacheData);
    } catch (error) {
      console.warn(' Error caching devices:', error);
    }
  }, []);

  const connectToDevice = useCallback(
    async (deviceAddress, retryCount = 0) => {
      if (!isInitialized || !initializationRef.current) {
        await restoreInitializationState();
        if (!isInitialized) {
          return {success: false, error: 'SafeySpiro not initialized'};
        }
      }

      try {
        console.log(
          ` Enhanced connection to: ${deviceAddress} (attempt ${
            retryCount + 1
          })`,
        );
        setIsConnecting(true);
        setConnectingDevice({address: deviceAddress});
        setConnectionMessage('Preparing connection…');
        setIsLoading(true);
        setError(null);
        try {
          await stopScan();
        } catch {}

        const alreadySeen = discoveredDevices.some(
          d => d.address === deviceAddress,
        );

        const result = await SafeySpiroAPI.connectToDevice(deviceAddress);
        console.log('Enhanced connection result:', result);

        if (result.success) {
          setConnectionRetries(0);
          setConnectionMessage('Device connected successfully!');

          setIsConnecting(false);
          setConnectingDevice(null);
          setIsConnected(true);
          const info = {
            address: deviceAddress,
            name: result.deviceName || 'SafeySpirometer',
            connectedAt: Date.now(),
          };
          setConnectedDevice(info);
          connectionStateRef.current = {isConnected: true, device: info};

          // Save connection info for persistence
          await AsyncStorage.multiSet([
            [STORAGE_KEYS.DEVICE_ID, deviceAddress],
            [STORAGE_KEYS.DEVICE_NAME, result.deviceName || 'SafeySpirometer'],
            [
              STORAGE_KEYS.CONNECTION_STATE,
              JSON.stringify({
                deviceAddress,
                deviceName: result.deviceName,
                connectedAt: Date.now(),
                autoReconnectEnabled: autoReconnect,
              }),
            ],
          ]);
          setTimeout(() => setConnectionMessage(''), 2000);
          return {success: true, data: result};
        } else {
          throw new Error(result.error || 'Connection failed');
        }
      } catch (err) {
        const errorMsg = err.message || 'Connection failed';
        console.error(
          ` Enhanced connection error (attempt ${retryCount + 1}):`,
          errorMsg,
        );
        setConnectionMessage(`Connection failed: ${errorMsg}`);

        // Enhanced retry with exponential backoff
        if (retryCount < MAX_CONNECTION_RETRIES && autoReconnect) {
          const delay = Math.min(
            RECONNECT_DELAY * Math.pow(1.5, retryCount),
            15000,
          );
          console.log(`Enhanced retry in ${delay}ms...`);
          setConnectionMessage(
            `Retrying connection... (${
              retryCount + 1
            }/${MAX_CONNECTION_RETRIES})`,
          );
          return new Promise(resolve => {
            reconnectTimeoutRef.current = setTimeout(async () => {
              const retryResult = await connectToDevice(
                deviceAddress,
                retryCount + 1,
              );
              resolve(retryResult);
            }, delay);
          });
        }

        setError(errorMsg);
        setConnectionRetries(retryCount + 1);
        setTimeout(() => setConnectionMessage(''), 3000);
        return {success: false, error: errorMsg};
      } finally {
        setIsLoading(false);
      }
    },
    [isInitialized, autoReconnect],
  );

  //  Get last connected device
  const getLastConnectedDevice = useCallback(async () => {
    try {
      const result = await SafeySpiroAPI.getLastConnectedDevice();
      if (result.success && result.deviceAddress) {
        setLastConnectedDevice({
          address: result.deviceAddress,
          name: result.deviceName,
          lastConnectedAt: result.lastConnectedAt,
        });
        return result;
      }
      return null;
    } catch (error) {
      console.warn('Error getting last connected device:', error);
      return null;
    }
  }, []);

  //  Auto-reconnect control
  const setAutoReconnectEnabled = useCallback(async enabled => {
    try {
      const result = await SafeySpiroAPI.setAutoReconnect(enabled);
      setAutoReconnect(enabled);
      return result;
    } catch (error) {
      console.error('Error setting auto-reconnect:', error);
      return {success: false, error: error.message};
    }
  }, []);
  /**
   * Set desired test type with validation
   */
  const setDesiredTestType = useCallback(async testTypeValue => {
    try {
      console.log('Setting desired test type:', testTypeValue);

      // Validate test type
      const validTestTypes = [1, 2, 3, 4]; // FEVC, FVL, SVC, MVV
      if (!validTestTypes.includes(testTypeValue)) {
        throw new Error(`Invalid test type: ${testTypeValue}`);
      }

      const result = await SafeySpiroAPI.setDesiredTestType(testTypeValue);
      console.log('Set test type result:', result);

      return {success: true, data: result};
    } catch (err) {
      const errorMsg = err.message || 'Failed to set test type';
      console.error('Set test type error:', errorMsg);
      setError(errorMsg);
      return {success: false, error: errorMsg};
    }
  }, []);

  /**
   * Enhanced test session management
   */
  const startTestSession = useCallback(async () => {
    console.log('==== Starting Test Session ===');
    console.log('Connection state:', {
      isConnected,
      connectedDevice,
      refState: connectionStateRef.current,
    });

    // Verify connection state
    if (!isConnected && !connectionStateRef.current.isConnected) {
      const msg = 'No device connected';
      setError(msg);
      return {success: false, error: msg};
    }

    try {
      setIsLoading(true);
      setError(null);

      const result = await SafeySpiroAPI.startTestSession();
      console.log('Test session result:', result);

      if (result.success) {
        setTestSessionStarted(true);

        // Initialize trial data structure
        setCurrentTrialData({
          flow: [],
          volume: [],
          time: [],
          metadata: {
            startTime: Date.now(),
            endTime: null,
            dataPoints: 0,
            maxFlow: 0,
            totalVolume: 0,
            averageFlow: 0,
            peakExpiratoryFlow: 0,
            peakInspiratoryFlow: 0,
          },
        });

        return {success: true, data: result};
      } else {
        throw new Error(result.error || 'Test session failed');
      }
    } catch (err) {
      const errorMsg = err.message || 'Test session start failed';
      console.error('Test session error:', errorMsg);
      setError(errorMsg);
      return {success: false, error: errorMsg};
    } finally {
      setIsLoading(false);
    }
  }, [isConnected]);

  /**
   * Enhanced trial management with data monitoring
   */
  const startTrial = useCallback(async () => {
    if (!isConnected && !connectionStateRef.current.isConnected) {
      const msg = 'No device connected';
      setError(msg);
      return {success: false, error: msg};
    }

    try {
      console.log('Starting trial...');
      setError(null);

      const result = await SafeySpiroAPI.startTrial();
      console.log('Start trial result:', result);

      if (result.success) {
        setIsTrialActive(true);
        setLastDataReceived(Date.now());

        // Reset performance metrics
        setPerformanceMetrics({
          effortScore: 0,
          consistencyScore: 0,
          qualityGrade: 'unknown',
          dataDropouts: 0,
          signalQuality: 'unknown',
        });

        // Start data monitoring
        startDataWatchdog();

        return {success: true, data: result};
      } else {
        throw new Error(result.error || 'Trial start failed');
      }
    } catch (err) {
      const errorMsg = err.message || 'Trial start failed';
      console.error('Trial start error:', errorMsg);
      setError(errorMsg);
      return {success: false, error: errorMsg};
    }
  }, [isConnected]);

  /**
   * Stop trial with cleanup
   */
  const stopTrial = useCallback(async () => {
    try {
      console.log('Stopping trial...');

      const result = await SafeySpiroAPI.stopTrial();

      setIsTrialActive(false);
      setTrialProgress(null);
      stopDataWatchdog();

      // Update trial metadata
      setCurrentTrialData(prev => ({
        ...prev,
        metadata: {
          ...prev.metadata,
          endTime: Date.now(),
        },
      }));

      return {success: true, data: result};
    } catch (err) {
      console.error('Stop trial error:', err);
      setError(err.message || 'Stop trial failed');
      return {success: false, error: err.message};
    }
  }, []);

  /**
   * Enhanced data watchdog with performance monitoring
   */
  const startDataWatchdog = useCallback(() => {
    stopDataWatchdog(); // Clear existing watchdog

    dataWatchdogRef.current = setInterval(() => {
      const timeSinceLastData = Date.now() - lastDataReceived;

      if (isTrialActive && timeSinceLastData > DATA_TIMEOUT) {
        console.warn(
          `No data received for ${timeSinceLastData}ms - potential connection issue`,
        );

        // Update performance metrics
        setPerformanceMetrics(prev => ({
          ...prev,
          dataDropouts: prev.dataDropouts + 1,
          signalQuality: 'poor',
        }));

        // Don't automatically stop trial, let device handle INF_17
      } else if (timeSinceLastData < 1000) {
        // Good data flow
        setPerformanceMetrics(prev => ({
          ...prev,
          signalQuality: 'excellent',
        }));
      }
    }, 2000); // Check every 2 seconds
  }, [isTrialActive, lastDataReceived]);

  /**
   * Stop data watchdog
   */
  const stopDataWatchdog = useCallback(() => {
    if (dataWatchdogRef.current) {
      clearInterval(dataWatchdogRef.current);
      dataWatchdogRef.current = null;
    }
  }, []);

  const disconnectDevice = useCallback(async () => {
    return await disconnect();
  }, [disconnect]);

  /**
   * Enhanced disconnect with state cleanup
   */
  const disconnect = useCallback(async () => {
    try {
      console.log('Disconnecting from device...');
      setAutoReconnect(false);

      // Clear timeouts
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
      if (scanTimeoutRef.current) {
        clearTimeout(scanTimeoutRef.current);
        scanTimeoutRef.current = null;
      }
      // Stop all services
      stopHeartbeat();
      stopDataWatchdog();

      const result = await SafeySpiroAPI.disconnect();

      // Reset all state
      setConnectedDevice(null);
      setIsConnected(false);
      setAvailableTestTypes([]);
      setTestSessionStarted(false);
      setIsTrialActive(false);
      setTrialProgress(null);
      setBatteryStatus(null);
      setSignalStrength(null);
      setConnectionRetries(0);
      clearTestResults();

      // Reset refs
      connectionStateRef.current = {isConnected: false, device: null};

      // Clear storage
      await AsyncStorage.removeItem(STORAGE_KEYS.CONNECTION_STATE);

      // Stop services
      // stopHeartbeat();
      // stopDataWatchdog();

      return {success: true, data: result};
    } catch (err) {
      console.error('Disconnect error:', err);
      setError(err.message || 'Disconnect failed');
      return {success: false, error: err.message};
    }
  }, []);

  /**
   * Enhanced heartbeat with device monitoring
   */
  const startHeartbeat = useCallback(() => {
    if (heartbeatIntervalRef.current) {
      clearInterval(heartbeatIntervalRef.current);
    }

    heartbeatIntervalRef.current = setInterval(async () => {
      if (isConnected && connectedDevice) {
        try {
          // Request battery status as heartbeat
          const batteryResult = await SafeySpiroAPI.getBatteryStatus?.();

          if (batteryResult?.batteryLevel !== undefined) {
            setBatteryStatus(batteryResult.batteryLevel);

            // Update signal strength if available
            if (batteryResult.signalStrength !== undefined) {
              setSignalStrength(batteryResult.signalStrength);
            }
          }
        } catch (error) {
          console.warn('Heartbeat failed - device might be disconnected');

          // If multiple heartbeat failures, trigger disconnection
          setPerformanceMetrics(prev => ({
            ...prev,
            signalQuality: 'poor',
          }));
        }
      }
    }, HEARTBEAT_INTERVAL);
  }, [isConnected, connectedDevice]);

  /**
   * Stop heartbeat
   */
  const stopHeartbeat = useCallback(() => {
    if (heartbeatIntervalRef.current) {
      clearInterval(heartbeatIntervalRef.current);
      heartbeatIntervalRef.current = null;
    }
  }, []);

  /**
   * Clear error state
   */

  /**
   * Restore initialization state from storage
   */
  const restoreInitializationState = useCallback(async () => {
    try {
      const savedProfile = await AsyncStorage.getItem(
        STORAGE_KEYS.USER_PROFILE,
      );
      const wasInitialized = await AsyncStorage.getItem(
        '@SafeySpiro:initialized',
      );

      if (savedProfile && wasInitialized === 'true') {
        console.log('Restoring SafeySpiro initialization state');
        const profile = JSON.parse(savedProfile);
        await initializeSpiro(profile);
      }
    } catch (err) {
      console.error('Error restoring initialization state:', err);
    }
  }, [initializeSpiro]);

  /**
   * Save test result to history
   */
  const saveTestResult = useCallback(
    async result => {
      try {
        const updatedHistory = [
          ...testHistory,
          {
            ...result,
            timestamp: Date.now(),
            deviceId: connectedDevice?.address,
            deviceName: connectedDevice?.name,
          },
        ];

        setTestHistory(updatedHistory);
        await AsyncStorage.setItem(
          STORAGE_KEYS.TEST_HISTORY,
          JSON.stringify(updatedHistory),
        );
      } catch (error) {
        console.warn('Error saving test result:', error);
      }
    },
    [testHistory, connectedDevice],
  );

  // Enhanced event handlers
  const handleDeviceFound = useCallback(device => {
    console.log('Device found:', device);

    setDiscoveredDevices(prev => {
      const exists = prev.some(d => d.address === device.address);
      if (!exists) {
        const enhancedDevice = {
          ...device,
          discoveredAt: Date.now(),
          signalQuality: getSignalQuality(device.rssi),
        };
        return [...prev, enhancedDevice];
      }

      // Update existing device info
      return prev.map(d =>
        d.address === device.address
          ? {...d, ...device, lastSeen: Date.now()}
          : d,
      );
    });
  }, []);

  // Enhanced event handlers with better connection tracking
  const handleDeviceConnected = useCallback(
    async data => {
      console.log('=== Enhanced Device Connected ===', data);
      setIsConnecting(false);
      setConnectingDevice(null);

      setIsConnected(true);
      setConnectionRetries(0);
      setError(null);
      setConnectionMessage('Device connected successfully!');

      const deviceInfo = {
        address: data.deviceAddress,
        name: data.deviceName || 'SafeySpirometer',
        connectedAt: data.connectedAt || Date.now(),
        retryCount: data.retryCount || 0,
      };

      setConnectedDevice(deviceInfo);
      connectionStateRef.current = {isConnected: true, device: deviceInfo};

      await saveDeviceToStorage(deviceInfo);

      // Stop scanning if active
      if (isScanning) {
        try {
          await SafeySpiroAPI.stopScan();
          setIsScanning(false);
        } catch (err) {
          console.warn('Error stopping scan after connection:', err);
        }
      }

      // Enable auto-reconnect and start heartbeat
      setAutoReconnect(true);
      startHeartbeat();

      setTimeout(() => setConnectionMessage(''), 3000);
      console.log('Enhanced connection established:', deviceInfo);
    },
    [isScanning, startHeartbeat, saveDeviceToStorage],
  );

  // Enhanced reconnection handling
  const handleReconnectionAttempt = useCallback(data => {
    setConnectionRetries(data.attemptNumber);
    setError(`Reconnecting... (${data.attemptNumber}/${data.maxAttempts})`);
  }, []);
  // NEW: Complete event handler implementations
  const handleTestResultsError = useCallback(data => {
    // console.error(' Test results error:', data);
    setError(data.error || 'Test results processing failed');
  }, []);

  const handleReconnectionFailed = useCallback(data => {
    console.log(' Reconnection failed:', data);
    setError('Reconnection failed after maximum attempts');
    setAutoReconnect(false);
  }, []);
  const handleConnectionFailed = useCallback(data => {
    console.log(' Connection failed:', data);
    setConnectionMessage('Connection failed');
    if (data.canRetry) {
      setConnectionMessage(
        `Connection failed - ${data.retryCount} retries left`,
      );
    }
  }, []);
  const handleDeviceDisconnected = useCallback(async () => {
    setIsConnecting(false);
    setConnectingDevice(null);

    setIsConnected(false);
    setConnectedDevice(null);
    setConnectionMessage('Device disconnected');

    setTestSessionStarted(false);
    setIsTrialActive(false);
    setTrialProgress(null);
    setAvailableTestTypes([]);
    setBatteryStatus(null);
    setSignalStrength(null);
    // Update ref
    connectionStateRef.current = {isConnected: false, device: null};

    setTimeout(() => {
      setConnectionMessage('');
    }, 2000);
    await AsyncStorage.setItem(
      STORAGE_KEYS.CONNECTION_STATE,
      JSON.stringify({
        connected: false,
        timestamp: Date.now(),
      }),
    );
    setTimeout(() => {
      setConnectionMessage('');
    }, 2000);
    stopHeartbeat();
    stopDataWatchdog();

    // Attempt auto-reconnect if enabled
    if (
      autoReconnect &&
      lastConnectedDevice &&
      connectionRetries < MAX_CONNECTION_RETRIES
    ) {
      console.log('Attempting auto-reconnect...');
      setTimeout(() => {
        connectToDevice(lastConnectedDevice.address);
      }, RECONNECT_DELAY);
    }
  }, [
    autoReconnect,
    lastConnectedDevice,
    connectionRetries,
    connectToDevice,
    stopHeartbeat,
    stopDataWatchdog,
  ]);

  const handleTestTypesAvailable = useCallback(data => {
    // console.log('Test types available:', data);
    setAvailableTestTypes(data.availableTypes || []);
  }, []);

  // NEW: Enhanced trial progress with real-time data
  const handleTrialProgress = useCallback(
    data => {
      console.log('Enhanced trial progress:', data.progress);
      // Update current trial data with real-time arrays
      setCurrentTrialData({
        flow: data.flow || [],
        volume: data.volume || [],
        time: data.time || [],
        progress: data.progress,
        trialNumber: data.trialNumber,
        isPostTrial: data.isPostTrial,
        timestamp: data.timestamp,
        metadata: {
          startTime: currentTrialData?.metadata?.startTime || data.timestamp,
          endTime: null,
          dataPoints: data.flow?.length || 0,
          maxFlow: data.flow ? Math.max(...data.flow.filter(f => f > 0)) : 0,
          totalVolume: data.volume?.length
            ? Math.max(...data.volume.map(v => Math.abs(v)))
            : 0,
          currentFlow: data.currentFlow || 0,
          currentVolume: data.currentVolume || 0,
          currentTime: data.currentTime || 0,
        },
      });

      // Update progress state with enhanced metrics
      setTrialProgress({
        progress: data.progress,
        dataPoints: data.flow?.length || 0,
        currentFlow: data.currentFlow || 0,
        currentVolume: data.currentVolume || 0,
        trialNumber: data.trialNumber,
        isPostTrial: data.isPostTrial,
        timestamp: data.timestamp,

        // Enhanced metrics
        maxFlow: data.flow ? Math.max(...data.flow.filter(f => f > 0)) : 0,
        totalVolume: data.volume?.length
          ? Math.max(...data.volume.map(v => Math.abs(v)))
          : 0,
        flowRate:
          data.flow?.length >= 2
            ? data.flow[data.flow.length - 1] - data.flow[data.flow.length - 2]
            : 0,
        volumeRate:
          data.volume?.length >= 2
            ? Math.abs(
                data.volume[data.volume.length - 1] -
                  data.volume[data.volume.length - 2],
              )
            : 0,
      });

      // Update last data received timestamp
      setLastDataReceived(data.timestamp);
    },
    [currentTrialData],
  );

  // NEW: Dynamic API methods
  const getDeviceStatus = useCallback(async () => {
    try {
      return await SafeySpiroAPI.getDeviceStatus();
    } catch (error) {
      console.error('Error getting device status:', error);
      return null;
    }
  }, []);

  const getTestSessionStatus = useCallback(async () => {
    try {
      return await SafeySpiroAPI.getTestSessionStatus();
    } catch (error) {
      console.error('Error getting test session status:', error);
      return null;
    }
  }, []);

  const handleTrialComplete = useCallback(
    async results => {
      console.log('🎯 === Trial Complete ===', results);

      if (results && Object.keys(results).length > 0) {
        // Enhance results with current trial data
        const enhancedResults = {
          ...results,
          trialData: currentTrialData,
          performanceMetrics,
          timestamp: Date.now(),
          deviceInfo: connectedDevice,
        };

        setTestResults(prev => [...prev, enhancedResults]);
        await saveTestResult(enhancedResults);

        console.log('Successfully saved test results:', enhancedResults);
      } else {
        console.warn(
          'Received empty or invalid results object from native module',
        );
      }

      setIsTrialActive(false);
      setTrialProgress(null);
      stopDataWatchdog();
    },
    [
      currentTrialData,
      performanceMetrics,
      connectedDevice,
      saveTestResult,
      stopDataWatchdog,
    ],
  );

  const handleBatteryStatus = useCallback(status => {
    setBatteryStatus(status.batteryLevel);

    // Update signal strength if available
    if (status.signalStrength !== undefined) {
      setSignalStrength(status.signalStrength);
    }

    // Warn on low battery
    if (status.batteryLevel <= 20 && status.batteryLevel > 0) {
      console.warn('Low battery detected:', status.batteryLevel + '%');
    }
  }, []);
  const clearTestResults = useCallback(() => {
    console.log('Clearing test results for new trial');
    setTestResults([]);
    setCurrentTrialData({
      flow: [],
      volume: [],
      time: [],
      metadata: {
        startTime: null,
        endTime: null,
        dataPoints: 0,
        maxFlow: 0,
        totalVolume: 0,
        averageFlow: 0,
        peakExpiratoryFlow: 0,
        peakInspiratoryFlow: 0,
      },
    });
  }, []);

  const handleScanningStatus = useCallback(status => {
    console.log('Scanning status changed:', status);
    setIsScanning(status.scanning);
  }, []);

  // Utility functions
  // ENHANCED: Error handling with debouncing and state management
  const handleError = useCallback(
    errorData => {
      console.error('=== Enhanced SafeySpiro Error ===', errorData);
      const errorCode = errorData.code;
      const currentTime = Date.now();

      // CRITICAL FIX: Debounce identical errors to prevent spam
      if (errorCode === lastErrorCode && currentTime - lastErrorTime < 3000) {
        console.log(`Debouncing duplicate ${errorCode} error`);
        return; // Skip duplicate errors within 3 seconds
      }

      // Clear any existing debounce timer
      if (errorDebounceRef.current) {
        clearTimeout(errorDebounceRef.current);
      }

      // Update error tracking
      setLastErrorCode(errorCode);
      setLastErrorTime(currentTime);

      const isRecoverable = errorData.isRecoverable || false;
      const maintainConnection = errorData.maintainConnection || false;

      setError(errorData.message);

      DeviceEventEmitter.emit('FVL_RESET');

      // ENHANCED: Use server-provided error categorization
      if (maintainConnection) {
        // Recoverable errors that should maintain connection
        console.log(
          `${errorCode} - Recoverable error, maintaining connection`,
        );

        if (errorCode === 'INF_13') {
          console.log(
            'Insufficient blow - device stays connected for immediate retry',
          );
          // CRITICAL: Stop trial but keep all connection states intact
          setIsTrialActive(false);
          stopDataWatchdog();

          // IMPORTANT: Don't clear test session - keep it active for retry
        } else if (errorCode === 'INF_17') {
          console.log('Insufficient data - device stays connected for retry');
          setIsTrialActive(false);
          stopDataWatchdog();
        }

        // Set debounce timer to allow new errors after delay
        errorDebounceRef.current = setTimeout(() => {
          setLastErrorCode(null);
          setLastErrorTime(0);
        }, 5000); // Allow new errors after 5 seconds
      } else {
        // Non-recoverable errors that may require disconnection
        console.log(
          `${errorCode} - Non-recoverable error, may affect connection`,
        );

        if (errorCode === 'INF_14' || errorCode === 'INF_15') {
          // Actual connection errors
          handleDeviceDisconnected();
        }

        // Reset error debouncing for non-recoverable errors
        setLastErrorCode(null);
        setLastErrorTime(0);
      }
    },
    [lastErrorCode, lastErrorTime, stopDataWatchdog, handleDeviceDisconnected],
  );

  // ENHANCED: Clear error with debounce reset
  const clearError = useCallback(() => {
    setError(null);

    // Clear debounce timer and reset tracking
    if (errorDebounceRef.current) {
      clearTimeout(errorDebounceRef.current);
      errorDebounceRef.current = null;
    }

    setLastErrorCode(null);
    setLastErrorTime(0);

    console.log('Error cleared with debounce reset');
  }, []);

  // Add cleanup in useEffect
  useEffect(() => {
    return () => {
      // Cleanup debounce timer on unmount
      if (errorDebounceRef.current) {
        clearTimeout(errorDebounceRef.current);
      }
    };
  }, []);

  const getSignalQuality = rssi => {
    if (rssi >= -50) return 'excellent';
    if (rssi >= -60) return 'good';
    if (rssi >= -70) return 'fair';
    return 'poor';
  };

  const calculateEffortScore = trialData => {
    if (!trialData.flow || trialData.flow.length === 0) return 0;

    const maxFlow = Math.max(...trialData.flow.map(Math.abs));
    const averageFlow =
      trialData.flow.reduce((sum, val) => sum + Math.abs(val), 0) /
      trialData.flow.length;
    const duration =
      trialData.time && trialData.time.length > 0
        ? Math.max(...trialData.time) - Math.min(...trialData.time)
        : 0;

    let score = 0;

    // Flow effort (40 points)
    if (maxFlow >= 8) score += 40;
    else if (maxFlow >= 6) score += 30;
    else if (maxFlow >= 4) score += 20;
    else if (maxFlow >= 2) score += 10;

    // Average flow (30 points)
    if (averageFlow >= 3) score += 30;
    else if (averageFlow >= 2) score += 20;
    else if (averageFlow >= 1) score += 10;

    // Duration (30 points)
    if (duration >= 6) score += 30;
    else if (duration >= 4) score += 20;
    else if (duration >= 2) score += 10;

    return Math.min(100, score);
  };

  const deleteDeviceAndDisconnect = useCallback(async () => {
    // await SafeySpiroAPI.setAutoReconnect(false);
    setAutoReconnect(false);
    await removeSavedDevice();
    setLastConnectedDevice(null);
    await disconnectDevice();
  }, [removeSavedDevice, disconnectDevice]);

  const calculateConsistencyScore = trialData => {
    if (!trialData.flow || trialData.flow.length < 10) return 0;

    // Calculate coefficient of variation for flow data
    const flows = trialData.flow.map(Math.abs);
    const mean = flows.reduce((sum, val) => sum + val, 0) / flows.length;
    const variance =
      flows.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) /
      flows.length;
    const cv = mean > 0 ? Math.sqrt(variance) / mean : 1;

    // Lower CV means higher consistency
    return Math.max(0, Math.min(100, (1 - cv) * 100));
  };

  const determineQualityGrade = (effortScore, consistencyScore) => {
    const combinedScore = (effortScore + consistencyScore) / 2;

    if (combinedScore >= 90) return 'excellent';
    if (combinedScore >= 75) return 'good';
    if (combinedScore >= 50) return 'fair';
    return 'poor';
  };

  // Set up event listeners
  useEffect(() => {
    const listeners = [
      // Existing device and scanning events
      SafeySpiroAPI.addEventListener(EVENTS.DEVICE_FOUND, handleDeviceFound),
      SafeySpiroAPI.addEventListener(
        EVENTS.DEVICE_CONNECTED,
        handleDeviceConnected,
      ),
      SafeySpiroAPI.addEventListener(
        EVENTS.DEVICE_DISCONNECTED,
        handleDeviceDisconnected,
      ),
      SafeySpiroAPI.addEventListener(
        EVENTS.TEST_TYPES_AVAILABLE,
        handleTestTypesAvailable,
      ),
      SafeySpiroAPI.addEventListener(
        EVENTS.TRIAL_PROGRESS,
        handleTrialProgress,
      ),
      SafeySpiroAPI.addEventListener(
        EVENTS.TRIAL_COMPLETE,
        handleTrialComplete,
      ),
      SafeySpiroAPI.addEventListener(
        EVENTS.BATTERY_STATUS,
        handleBatteryStatus,
      ),
      SafeySpiroAPI.addEventListener(
        EVENTS.SCANNING_STATUS,
        handleScanningStatus,
      ),
      SafeySpiroAPI.addEventListener(EVENTS.ERROR, handleError),

      // NEW: Additional trial management events
      SafeySpiroAPI.addEventListener(EVENTS.TRIAL_ENABLED, handleTrialEnabled),
      SafeySpiroAPI.addEventListener(
        EVENTS.INVALID_MANEUVER,
        handleInvalidManeuver,
      ),
      SafeySpiroAPI.addEventListener(
        EVENTS.TEST_COMPLETED,
        handleTestCompleted,
      ),
      SafeySpiroAPI.addEventListener(EVENTS.TEST_RESULT, handleTestResult),
      SafeySpiroAPI.addEventListener(
        EVENTS.TEST_RESULTS_COMPLETE,
        handleTestResultsComplete,
      ),
      SafeySpiroAPI.addEventListener(
        EVENTS.TEST_RESULTS_ERROR,
        handleTestResultsError,
      ),
      SafeySpiroAPI.addEventListener(
        EVENTS.RECONNECTION_ATTEMPT,
        handleReconnectionAttempt,
      ),
      SafeySpiroAPI.addEventListener(
        EVENTS.RECONNECTION_FAILED,
        handleReconnectionFailed,
      ),
      SafeySpiroAPI.addEventListener(
        EVENTS.CONNECTION_FAILED,
        handleConnectionFailed,
      ),
      SafeySpiroAPI.addEventListener(EVENTS.SCAN_TIMEOUT, handleScanTimeout),
      SafeySpiroAPI.addEventListener(
        EVENTS.LAST_CONNECTED_DEVICE_FOUND,
        handleLastConnectedDeviceFound,
      ),
    ];

    eventListenersRef.current = listeners;

    return () => {
      listeners.forEach(removeListener => removeListener());
    };
  }, [
    // Existing handlers
    handleDeviceFound,
    handleDeviceConnected,
    handleDeviceDisconnected,
    handleTestTypesAvailable,
    handleTrialProgress,
    handleTrialComplete,
    handleBatteryStatus,
    handleScanningStatus,
    handleError,

    // NEW: Additional handlers
    handleTrialEnabled,
    handleInvalidManeuver,
    handleTestCompleted,
    handleTestResult,
    handleTestResultsComplete,
    handleLastConnectedDeviceFound,
    handleTestResultsError,
    handleReconnectionAttempt,
    handleReconnectionFailed,
    handleConnectionFailed,
    handleScanTimeout,
  ]);

  // Handle app state changes
  useEffect(() => {
    const handleAppStateChange = nextAppState => {
      if (nextAppState === 'background') {
        console.log('📱 App going to background');
        stopHeartbeat();
        stopDataWatchdog();
      } else if (nextAppState === 'active') {
        console.log('📱 App becoming active');
        if (isConnected) {
          startHeartbeat();
        }
        if (isTrialActive) {
          startDataWatchdog();
        }
        restoreInitializationState();
      }
    };

    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange,
    );
    return () => subscription?.remove();
  }, [
    isConnected,
    isTrialActive,
    startHeartbeat,
    stopHeartbeat,
    startDataWatchdog,
    stopDataWatchdog,
    restoreInitializationState,
  ]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopHeartbeat();
      stopDataWatchdog();

      if (scanTimeoutRef.current) {
        clearTimeout(scanTimeoutRef.current);
      }

      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }

      if (isScanning) {
        SafeySpiroAPI.stopScan().catch(console.error);
      }
    };
  }, []);

  return {
    // State
    isInitialized,
    isScanning,
    isConnected,
    isLoading,
    error,
    discoveredDevices,
    cachedDevices,
    connectedDevice,
    lastConnectedDevice,
    batteryStatus,
    signalStrength,
    availableTestTypes,
    testSessionStarted,
    isTrialActive,
    trialProgress,
    testResults,
    testHistory,
    currentTrialData,
    performanceMetrics,
    deviceCapabilities,
    clearTestResults, // Add this new function

    lungManager,
    getLungManager: () => lungManagerRef.current,
    callbacksRegistered,

    // Actions
    initializeSpiro,
    startScan,
    stopScan,
    connectToDevice,
    disconnect,
    disconnectDevice, // SDK Step 10 compatible
    handleDisconnectAndExit: disconnect, // Alias for convenience
    disconnectDevice,

    setDesiredTestType,
    startTestSession,
    startTrial,
    stopTrial,
    clearError,

    // NEW: Trial Management Methods
    startPreTrials,
    startPostTrials,
    addTrial,
    generateReport,
    getTrialStatus,

    // NEW: Helper methods for callback registration support
    addDiscoveredDevice,
    setConnectionStatus,
    setAvailableTestTypes: setAvailableTestTypesCallback,

    // NEW: Device storage functions
    saveDeviceToStorage,
    getSavedDevice,
    removeSavedDevice,
    autoConnectToSavedDevice,

    stopHeartbeat,
    stopDataWatchdog,
    // Utilities
    getLastTestResult: () => testResults[testResults.length - 1] || null,
    getDeviceCount: () => discoveredDevices.length,
    isDeviceConnected: deviceAddress =>
      connectedDevice?.address === deviceAddress,
    getSignalQuality,
    setAutoReconnect,
    connectionRetries,
    restoreInitializationState,
    saveTestResult,

    // Enhanced connection methods
    getLastConnectedDevice,
    setAutoReconnectEnabled,
    deleteDeviceAndDisconnect,
    // Enhanced connection state
    connectionRetries,
    lastConnectedDevice,
    autoReconnect,
    // Event handlers for reconnection
    handleReconnectionAttempt,
    handleReconnectionFailed,
    // NEW: Add connecting state exports
    isConnecting,
    connectingDevice,
    connectionMessage,
    // NEW: Dynamic status methods
    getDeviceStatus,
    getTestSessionStatus,

    // Enhanced trial data
    currentTrialData,
    setConnectionMessage,
  };
};

export default useSafeySpiro;
