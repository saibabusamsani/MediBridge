import {NativeModules, NativeEventEmitter} from 'react-native';

const {SafeySpiro} = NativeModules;
if (!SafeySpiro) throw new Error('SafeySpiro native module not found');

const spiroEventEmitter = new NativeEventEmitter(SafeySpiro);

export const EVENTS = {
  DEVICE_FOUND: 'onDeviceFound',
  DEVICE_CONNECTED: 'onDeviceConnected',
  DEVICE_DISCONNECTED: 'onDeviceDisconnected',
  TEST_TYPES_AVAILABLE: 'onTestTypesAvailable',
  TRIAL_PROGRESS: 'onTrialProgress',
  TRIAL_COMPLETE: 'onTrialComplete',
  ERROR: 'onError',
  SCANNING_STATUS: 'onScanningStatus',
  BATTERY_STATUS: 'onBatteryStatus',
  TRIAL_ENABLED: 'onTrialEnabled',
  LAST_CONNECTED_DEVICE_FOUND: 'onLastConnectedDeviceFound',
  SESSION_STARTED: 'onSessionStarted',
  INVALID_MANEUVER: 'onInvalidManeuver',
  TEST_COMPLETED: 'onTestCompleted',
  // NEW: Complete event set for dynamic functionality
  TRIAL_ENABLED: 'onTrialEnabled',
  INVALID_MANEUVER: 'onInvalidManeuver',
  TEST_COMPLETED: 'onTestCompleted',
  TEST_RESULT: 'onTestResult',
  TEST_RESULTS_COMPLETE: 'onTestResultsComplete',
  TEST_RESULTS_ERROR: 'onTestResultsError',
  LAST_CONNECTED_DEVICE_FOUND: 'onLastConnectedDeviceFound',
  RECONNECTION_ATTEMPT: 'onReconnectionAttempt',
  RECONNECTION_FAILED: 'onReconnectionFailed',
  CONNECTION_FAILED: 'onConnectionFailed',
  SCAN_TIMEOUT: 'onScanTimeout',
};
export const ERROR_CODES = {
  INF_01: 'Device initialization failed',
  INF_02: 'Bluetooth not available',
  INF_03: 'Invalid trial, please retry',
  INF_13: 'Insufficient Blow',
  INF_17: 'ITimeout, try again',
  INF_101: 'Low battery warning',
  INF_102: 'Calibration required',
  INF_103: 'Sensor malfunction',
  INF_104: 'Temperature out of range',
  INF_105: 'Humidity out of range',
  INF_106: 'Pressure sensor error',
  INF_201: 'Data validation failed',
  INF_202: 'Quality check failed',
  INF_203: 'Session timeout',
};

class SafeySpiroAPI {
  constructor() {
    this.eventListeners = new Map();
    this.isInitialized = false;
    this.connectionState = {
      isConnected: false,
      device: null,
      lastConnectedTime: null,
    };
    this.testState = {
      sessionActive: false,
      trialActive: false,
      testType: null,
      dataReceived: 0,
    };
    // Initialize heartbeat monitoring
    this.heartbeatInterval = null;
    this.dataWatchdog = null;
  }

  async initialize(userProfile) {
    try {
      const result = await SafeySpiro.initialize(userProfile);
      if (result.success) {
        this.isInitialized = true;
        this.startHeartbeat();
      }
      return result;
    } catch (error) {
      throw new Error(`Initialization failed: ${error.message}`);
    }
  }
  async getDeviceStatus() {
    try {
      return await SafeySpiro.getDeviceStatus();
    } catch (error) {
      throw new Error(`Get device status failed: ${error.message}`);
    }
  }

  /**
   * Get current test session status
   * @returns {Promise} - Test session status
   */
  async getTestSessionStatus() {
    try {
      return await SafeySpiro.getTestSessionStatus();
    } catch (error) {
      throw new Error(`Get test session status failed: ${error.message}`);
    }
  }

  /**
   * Request required permissions for Bluetooth operations
   * @returns {Promise<Object>} - Permission result
   */
  async requestPermissions() {
    try {
      return await SafeySpiro.requestPermissions();
    } catch (error) {
      throw new Error(`Permission request failed: ${error.message}`);
    }
  }

  /**
   * Check current permission status
   * @returns {Promise<Object>} - Permission status
   */
  async checkPermissions() {
    try {
      return await SafeySpiro.checkPermissions();
    } catch (error) {
      throw new Error(`Permission check failed: ${error.message}`);
    }
  }

  /**
   * Start scanning for spirometry devices
   * @returns {Promise<Object>} - Scan result
   */
  async startScan() {
    if (!this.isInitialized) {
      throw new Error('SDK not initialized. Call initialize() first.');
    }

    try {
      const result = await SafeySpiro.startScan();
      return result;
    } catch (error) {
      throw new Error(`Scan failed: ${error.message}`);
    }
  }

  /**
   * Stop device scanning
   * @returns {Promise<Object>} - Stop scan result
   */
  async stopScan() {
    try {
      return await SafeySpiro.stopScan();
    } catch (error) {
      throw new Error(`Stop scan failed: ${error.message}`);
    }
  }

  /**
   * Connect to a specific device
   * @param {string} address - Device Bluetooth address
   * @returns {Promise<Object>} - Connection result
   */
  async connectToDevice(address) {
    if (!this.isInitialized) {
      throw new Error('SDK not initialized');
    }

    try {
      const result = await SafeySpiro.connectToDevice(address);
      if (result.success) {
        this.connectionState.isConnected = true;
        this.connectionState.device = {address};
        this.connectionState.lastConnectedTime = Date.now();
        this.connectionState.reconnectAttempts = 0;
      }
      return result;
    } catch (error) {
      throw new Error(`Connection failed: ${error.message}`);
    }
  }

  /**
   * Disconnect from current device
   * @returns {Promise<Object>} - Disconnect result
   */
  async disconnect() {
    try {
      console.log('🔌 Disconnecting from device...');
      const result = await SafeySpiro.disconnect();

      // Reset connection state
      this.connectionState = {
        isConnected: false,
        device: null,
        lastConnectedTime: null,
        reconnectAttempts: 0,
      };

      // Reset test state
      this.testState = {
        sessionActive: false,
        trialActive: false,
        testType: null,
        dataReceived: 0,
      };

      this.stopHeartbeat();
      this.stopDataWatchdog();

      console.log('✅ Disconnected successfully');
      return result;
    } catch (error) {
      console.error('❌ Disconnect error:', error);
      return {success: false, error: error.message};
    }
  }

  /**
   * Save device for future connections
   * @param {string} address - Device address
   * @param {string} name - Device name
   * @returns {Promise<Object>} - Save result
   */
  async saveDevice(address, name) {
    try {
      return await SafeySpiro.saveDevice(address, name);
    } catch (error) {
      throw new Error(`Save device failed: ${error.message}`);
    }
  }

  /**
   * Get list of saved devices
   * @returns {Promise<Array>} - Saved devices list
   */
  async getSavedDevices() {
    try {
      return await SafeySpiro.getSavedDevices();
    } catch (error) {
      throw new Error(`Get saved devices failed: ${error.message}`);
    }
  }

  /**
   * Set desired test type before starting session
   * @param {number} testType - Test type value (1=FEVC, 2=FVL)
   * @returns {Promise<Object>} - Set test type result
   */
  async setDesiredTestType(testType) {
    try {
      const result = await SafeySpiro.setDesiredTestType(testType);
      if (result.success) {
        this.testState.testType = testType;
      }
      return result;
    } catch (error) {
      throw new Error(`Set test type failed: ${error.message}`);
    }
  }

  /**
   * Start test session
   * @returns {Promise<Object>} - Session start result
   */
  async startTestSession() {
    if (!this.connectionState.isConnected) {
      throw new Error('No device connected');
    }

    try {
      const result = await SafeySpiro.startTestSession();
      if (result.success) {
        this.testState.sessionActive = true;
      }
      return result;
    } catch (error) {
      throw new Error(`Start test session failed: ${error.message}`);
    }
  }

  /**
   * Start individual trial
   * @returns {Promise<Object>} - Trial start result
   */
  async startTrial() {
    if (!this.testState.sessionActive) {
      throw new Error('No active test session');
    }

    try {
      const result = await SafeySpiro.startTrial();
      if (result.success) {
        this.testState.trialActive = true;
        this.testState.dataReceived = 0;
        this.startDataWatchdog();
      }
      return result;
    } catch (error) {
      throw new Error(`Start trial failed: ${error.message}`);
    }
  }

  /**
   * Stop current trial
   * @returns {Promise<Object>} - Stop trial result
   */
  async stopTrial() {
    try {
      const result = await SafeySpiro.stopTrial();
      if (result.success) {
        this.testState.trialActive = false;
        this.stopDataWatchdog();
      }
      return result;
    } catch (error) {
      throw new Error(`Stop trial failed: ${error.message}`);
    }
  }
  /**
   * Start pre trials session
   * @returns {Promise} - Pre trials start result
   */
  async startPreTrials() {
    try {
      const result = await SafeySpiro.startPreTrials();
      if (result.success) {
        this.testState.sessionActive = true;
        this.testState.trialNumber = result.trialNumber;
        this.testState.isPostTrial = false;
      }
      return result;
    } catch (error) {
      throw new Error(`Start pre trials failed: ${error.message}`);
    }
  }
  /**
   * Start post trials session
   * @returns {Promise} - Post trials start result
   */
  async startPostTrials() {
    try {
      const result = await SafeySpiro.startPostTrials();
      if (result.success) {
        this.testState.sessionActive = true;
        this.testState.trialNumber = result.trialNumber;
        this.testState.isPostTrial = true;
      }
      return result;
    } catch (error) {
      throw new Error(`Start post trials failed: ${error.message}`);
    }
  }
  /**
   * Add new trial
   * @returns {Promise} - Add trial result
   */
  async addTrial() {
    try {
      const result = await SafeySpiro.addTrial();
      if (result.success) {
        this.testState.trialNumber = result.trialNumber;
      }
      return result;
    } catch (error) {
      throw new Error(`Add trial failed: ${error.message}`);
    }
  }
  /**
   * Generate final report
   * @param {Object} testData - All test data
   * @param {Object} patientInfo - Patient information
   * @param {string} notes - Additional notes
   * @returns {Promise} - Report generation result
   */
  async generateReport(testData, patientInfo, notes = '') {
    try {
      return await SafeySpiro.generateReport(testData, patientInfo, notes);
    } catch (error) {
      throw new Error(`Report generation failed: ${error.message}`);
    }
  }
  /**
   * Get current trial status
   * @returns {Promise} - Trial status
   */
  async getTrialStatus() {
    try {
      return await SafeySpiro.getTrialStatus();
    } catch (error) {
      throw new Error(`Get trial status failed: ${error.message}`);
    }
  }

  /**
   * Generate PDF report
   * @param {Object} testResultData - Test results
   * @param {Object} patientInfo - Patient information
   * @param {string} notes - Additional notes
   * @returns {Promise<Object>} - PDF generation result
   */
  async generatePdf(testResultData, patientInfo, notes = '') {
    try {
      return await SafeySpiro.generatePdf(testResultData, patientInfo, notes);
    } catch (error) {
      throw new Error(`PDF generation failed: ${error.message}`);
    }
  }

  /**
   * Start heartbeat monitoring
   * @private
   */
  startHeartbeat() {
    this.stopHeartbeat(); // Clear existing

    this.heartbeatInterval = setInterval(() => {
      if (this.connectionState.isConnected) {
        // Check connection health
        this.checkConnectionHealth();
      }
    }, 30000); // Every 30 seconds
  }
  /**
   * Stop heartbeat monitoring
   * @private
   */
  stopHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  /**
   * Start data watchdog for trial monitoring
   * @private
   */
  startDataWatchdog() {
    this.stopDataWatchdog(); // Clear existing

    let lastDataTime = Date.now();

    this.dataWatchdog = setInterval(() => {
      if (this.testState.trialActive) {
        const timeSinceData = Date.now() - lastDataTime;
        if (timeSinceData > 100000) {
          // 10 seconds timeout
          console.warn('⚠️ Data timeout detected - no data for 10 seconds');
          // The native module will handle INF_17 error
        }
      }
    }, 7000); // Check every 2 seconds
  }

  /**
   * Stop data watchdog
   * @private
   */
  stopDataWatchdog() {
    if (this.dataWatchdog) {
      clearInterval(this.dataWatchdog);
      this.dataWatchdog = null;
    }
  }
  /**
   * Check connection health
   * @private
   */
  async checkConnectionHealth() {
    try {
      // This could be enhanced to ping the device
      if (SafeySpiro.getBatteryStatus) {
        await SafeySpiro.getBatteryStatus();
      }
    } catch (error) {
      console.warn('Connection health check failed:', error.message);
      // Could trigger reconnection logic here
    }
  }

  addEventListener(eventName, listener) {
    if (!Object.values(EVENTS).includes(eventName)) {
      throw new Error(`Invalid event name: ${eventName}`);
    }
    const subscription = spiroEventEmitter.addListener(eventName, listener);
    if (!this.eventListeners.has(eventName)) {
      this.eventListeners.set(eventName, []);
    }
    this.eventListeners.get(eventName).push(subscription);
    return () => {
      subscription.remove();
      const listeners = this.eventListeners.get(eventName);
      if (listeners) {
        const index = listeners.indexOf(subscription);
        if (index > -1) listeners.splice(index, 1);
      }
    };
  }

  removeAllListeners() {
    this.eventListeners.forEach(subscriptions =>
      subscriptions.forEach(subscription => subscriptions.remove()),
    );
    this.eventListeners.clear();
  }
  /**
   * Get current connection state
   * @returns {Object} - Connection state
   */
  getConnectionState() {
    return {...this.connectionState};
  }
  /**
   * Get current test state
   * @returns {Object} - Test state
   */
  getTestState() {
    return {...this.testState};
  }

  /**
   * Reset all state (for cleanup)
   */
  reset() {
    this.stopHeartbeat();
    this.stopDataWatchdog();
    this.removeAllListeners();

    this.isInitialized = false;
    this.connectionState = {
      isConnected: false,
      device: null,
      lastConnectedTime: null,
      reconnectAttempts: 0,
    };
    this.testState = {
      sessionActive: false,
      trialActive: false,
      testType: null,
      dataReceived: 0,
    };
  }
}

export default new SafeySpiroAPI();
