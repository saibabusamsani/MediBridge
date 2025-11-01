package com.lwc.reach.safeylungmanager;

//import static androidx.core.os.PersistableBundleApi22ImplKt.putBoolean;

import android.Manifest;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.pdf.PdfDocument;
import android.os.HandlerThread;
import android.os.Looper; // CRITICAL: Add this import

import android.os.Build;
import android.os.Handler;
import android.util.Log;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.annotation.RequiresPermission;
import androidx.core.content.ContextCompat;
import com.facebook.react.bridge.*;
import com.facebook.react.modules.core.DeviceEventManagerModule;
import com.facebook.react.modules.core.PermissionAwareActivity;
import com.facebook.react.modules.core.PermissionListener;
import com.safey.safeysdk.callbacks.*;
import com.safey.safeysdk.classes.SafeyLungManager;
import com.safey.safeysdk.model.ParametersModel;
import com.safey.safeysdk.model.SafeySpirometerDevice;
import com.safey.safeysdk.model.SafeyPerson;
import com.safey.safeysdk.model.TestResultsModel;
import com.safey.safeysdk.model.TestSessionModel;
import com.safey.safeysdk.model.TrialResultModel;
import com.safey.safeysdk.utils.Constants;
import java.io.File;
import java.io.FileOutputStream;
import java.lang.reflect.Method;
import java.text.SimpleDateFormat;
import java.util.*;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;

public class SafeySpiroModule extends ReactContextBaseJavaModule implements
        SafeyScannerCallback,
        SafeyConnectionCallback,
        SafeyDeviceCallback,
        SafeyTrialCallback,
        SafeyTestTypeCallback,
        SafeyTestCallback,
        SafeyErrorCallback,
        PermissionListener {

    private static final String TAG = "SafeySpiroModule";
    private final ReactApplicationContext ctx;
    private SafeyLungManager safeyLungManager;
    private final List<SafeySpirometerDevice> discoveredDevices = new ArrayList<>();
    private final Map<String, SafeySpirometerDevice> savedDevices = new HashMap<>();
    private @Nullable SafeySpirometerDevice connectedDevice = null;
    private @Nullable TestResultsModel lastTestResult = null;
    private @Nullable Constants.TestType selectedTestType = null;
    private @Nullable Promise permissionPromise = null;
    private int currentTrialNumber = 1;
    private int maxTrials = 3;
    private boolean isPostTrialMode = false;
    private List<TestResultsModel> preTrialResults = new ArrayList<>();
    private List<TestResultsModel> postTrialResults = new ArrayList<>();
    private TestResultsModel bestTrialResult = null;


    private Promise currentPromise;

    // Enhanced state tracking
    private boolean isScanning = false;
    private boolean isConnected = false;
    private volatile boolean isReconnecting = false;
    private volatile boolean autoReconnectEnabled = true;

    // ENHANCED: Device persistence and retry logic
    private String lastConnectedDeviceAddress = null;
    private String lastConnectedDeviceName = null;
    private int connectionRetryCount = 0;
    private static final int MAX_CONNECTION_RETRIES = 3;
    private static final long RECONNECT_DELAY_MS = 2000;
    private Handler reconnectHandler;
    // ENHANCED: Connection timeout handling
    private Handler connectionTimeoutHandler;
    private static final long CONNECTION_TIMEOUT_MS = 35000; // 15 seconds

    // ENHANCED: Scan timeout handling
    private Handler scanTimeoutHandler;
    private static final long SCAN_TIMEOUT_MS = 15000; // 30 seconds


    private boolean testStarted = false;
    private boolean isInitialized = false;
    private boolean trialActive = false;
    private boolean testSessionActive = false;
    private long lastDataTimestamp = 0;

    // Thread-safe data storage
    private final Object dataLock = new Object();
    private volatile List<Double> lastFlowData = new ArrayList<>();
    private volatile List<Double> lastVolumeData = new ArrayList<>();
    private volatile List<Double> lastTimeData = new ArrayList<>();

    // Permission request codes
    private static final int PERMISSION_REQUEST_CODE = 1001;
    private long lastErrorTime = 0;
    private String lastErrorCode = null;
    private static final long ERROR_DEBOUNCE_INTERVAL = 3000; // 3 seconds


    // Required permissions based on Android version
    private static final String[] REQUIRED_PERMISSIONS_NEW = {
            Build.VERSION.SDK_INT >= Build.VERSION_CODES.S ?
                    Manifest.permission.BLUETOOTH_SCAN : Manifest.permission.BLUETOOTH,
            Build.VERSION.SDK_INT >= Build.VERSION_CODES.S ?
                    Manifest.permission.BLUETOOTH_CONNECT : Manifest.permission.BLUETOOTH_ADMIN
    };

    public SafeySpiroModule(ReactApplicationContext reactContext) {
        super(reactContext);
        this.ctx = reactContext;
        initializeHandlers();

    }

    // NEW: Initialize handlers on main thread
    private void initializeHandlers() {
        // Ensure handlers are created on the main thread
        try {
            if (Looper.getMainLooper() == Looper.myLooper()) {
                // Already on main thread - create directly
                createHandlersDirectly();
            } else {
                // Post to main thread and wait for completion
                final CountDownLatch latch = new CountDownLatch(1);
                final AtomicBoolean success = new AtomicBoolean(false);

                new Handler(Looper.getMainLooper()).post(() -> {
                    try {
                        createHandlersDirectly();
                        success.set(true);
                    } catch (Exception e) {
                        Log.e(TAG, "Failed to create handlers on main thread", e);
                    } finally {
                        latch.countDown();
                    }
                });

                // Wait for completion with timeout
                try {
                    if (!latch.await(5, TimeUnit.SECONDS)) {
                        Log.w(TAG, "Handler creation timeout, using fallback");
                        createFallbackHandlers();
                    } else if (!success.get()) {
                        createFallbackHandlers();
                    }
                } catch (InterruptedException e) {
                    Log.w(TAG, "Handler creation interrupted, using fallback");
                    createFallbackHandlers();
                }
            }
        } catch (Exception e) {
            Log.e(TAG, "Critical error in handler initialization", e);
            createFallbackHandlers();
        }
    }

    // ENHANCED: Direct handler creation with error handling
    private void createHandlersDirectly() {
        try {
            reconnectHandler = new Handler(Looper.getMainLooper());
            connectionTimeoutHandler = new Handler(Looper.getMainLooper());
            scanTimeoutHandler = new Handler(Looper.getMainLooper());
            Log.d(TAG, "✅ Handlers created successfully on main thread");
        } catch (Exception e) {
            Log.e(TAG, "Error creating handlers with main looper", e);
            throw e; // Re-throw to trigger fallback
        }
    }

    // ENHANCED: Fallback handler creation
    private void createFallbackHandlers() {
        try {
            // Create a background HandlerThread as last resort
            HandlerThread handlerThread = new HandlerThread("SafeySpiroHandlerThread");
            handlerThread.start();

            reconnectHandler = new Handler(handlerThread.getLooper());
            connectionTimeoutHandler = new Handler(handlerThread.getLooper());
            scanTimeoutHandler = new Handler(handlerThread.getLooper());

            Log.w(TAG, "⚠️ Using fallback HandlerThread for handlers");
        } catch (Exception e) {
            Log.e(TAG, "Even fallback handler creation failed", e);
            // Set handlers to null - will be handled safely in safePost method
            reconnectHandler = null;
            connectionTimeoutHandler = null;
            scanTimeoutHandler = null;
        }
    }
    // NEW: Create handlers with main thread looper
    private void createHandlers() {
        try {
            reconnectHandler = new Handler(Looper.getMainLooper());
            connectionTimeoutHandler = new Handler(Looper.getMainLooper());
            scanTimeoutHandler = new Handler(Looper.getMainLooper());
            Log.d(TAG, "Handlers initialized successfully on main thread");
        } catch (Exception e) {
            Log.e(TAG, "Error initializing handlers", e);
            // Fallback: create handlers without explicit looper (should work if called from main thread)
            try {
                reconnectHandler = new Handler();
                connectionTimeoutHandler = new Handler();
                scanTimeoutHandler = new Handler();
            } catch (Exception fallbackError) {
                Log.e(TAG, "Fallback handler creation also failed", fallbackError);
            }
        }
    }
    // ENHANCED: Thread-safe handler posting with multiple fallback strategies
    private void safePost(Handler handler, Runnable runnable, long delayMillis) {
        try {
            if (handler != null && handler.getLooper() != null) {
                // Primary: Use provided handler
                if (delayMillis > 0) {
                    handler.postDelayed(runnable, delayMillis);
                } else {
                    handler.post(runnable);
                }
                return;
            }
        } catch (Exception e) {
            Log.w(TAG, "Primary handler posting failed", e);
        }

        // Fallback 1: Try main thread handler
        try {
            Handler mainHandler = new Handler(Looper.getMainLooper());
            if (delayMillis > 0) {
                mainHandler.postDelayed(runnable, delayMillis);
            } else {
                mainHandler.post(runnable);
            }
            Log.w(TAG, "Used main thread handler fallback");
            return;
        } catch (Exception e) {
            Log.w(TAG, "Main thread handler fallback failed", e);
        }

        // Fallback 2: Execute immediately on current thread
        try {
            if (delayMillis > 0) {
                // Use Timer for delayed execution
                Timer timer = new Timer();
                timer.schedule(new TimerTask() {
                    @Override
                    public void run() {
                        try {
                            runnable.run();
                        } catch (Exception e) {
                            Log.e(TAG, "Timer execution failed", e);
                        }
                    }
                }, delayMillis);
            } else {
                runnable.run();
            }
            Log.w(TAG, "Used direct execution fallback");
        } catch (Exception e) {
            Log.e(TAG, "All handler posting strategies failed", e);
        }
    }

    // ENHANCED: Safe handler cleanup with null checks
    private void safeRemoveCallbacks(Handler handler) {
        try {
            if (handler != null && handler.getLooper() != null) {
                handler.removeCallbacksAndMessages(null);
            }
        } catch (Exception e) {
            Log.w(TAG, "Error removing handler callbacks: " + e.getMessage());
        }
    }

    // NEW: Check if handler is ready for use
    private boolean isHandlerReady(Handler handler) {
        try {
            return handler != null &&
                    handler.getLooper() != null &&
                    handler.getLooper().getThread() != null &&
                    handler.getLooper().getThread().isAlive();
        } catch (Exception e) {
            return false;
        }
    }


    @NonNull
    @Override
    public String getName() {
        return "SafeySpiro";
    }

    @Override
    public Map<String, Object> getConstants() {
        final Map<String, Object> constants = new HashMap<>();
        constants.put("EVENT_DEVICE_FOUND", "onDeviceFound");
        constants.put("EVENT_DEVICE_CONNECTED", "onDeviceConnected");
        constants.put("EVENT_DEVICE_DISCONNECTED", "onDeviceDisconnected");
        constants.put("EVENT_TEST_TYPES_AVAILABLE", "onTestTypesAvailable");
        constants.put("EVENT_TRIAL_PROGRESS", "onTrialProgress");
        constants.put("EVENT_TRIAL_COMPLETE", "onTrialComplete");
        constants.put("EVENT_ERROR", "onError");
        constants.put("EVENT_SCANNING_STATUS", "onScanningStatus");
        constants.put("EVENT_BATTERY_STATUS", "onBatteryStatus");
        constants.put("EVENT_TRIAL_ENABLED", "onTrialEnabled");
        constants.put("EVENT_LAST_CONNECTED_FOUND", "onLastConnectedDeviceFound");
        return constants;
    }

    // ---- Initialization ----
    @ReactMethod
    public void initialize(ReadableMap profile, Promise promise) {
        try {
            Log.d(TAG, "=== INITIALIZING SAFEYSPIRO ===");
            SafeyPerson person = createSafeyPerson(profile);
            Log.d(TAG, "Created SafeyPerson: " + person.getFirstName() + " " + person.getLastName());
            Log.d(TAG, "ethnisity and library: " + person.getLibrary() + " " + person.getEthnicity());

            // Correct initialization pattern
            safeyLungManager = SafeyLungManager.Companion.init(person, ctx);

            // Register all callbacks
            registerAllCallbacks();

            isInitialized = true;

            WritableMap result = Arguments.createMap();
            result.putBoolean("success", true);
            result.putString("message", "SafeySpiro initialized successfully");
            result.putString("patientName", person.getFirstName() + " " + person.getLastName());

            promise.resolve(result);
            Log.d(TAG, "SafeySpiro initialized successfully");

        } catch (Exception e) {
            Log.e(TAG, "Initialization error", e);
            promise.reject("INIT_ERROR", "Failed to initialize: " + e.getMessage());
        }
    }

    // ---- NEW: Set Desired Test Type Method ----
    @ReactMethod
    public void setDesiredTestType(int testTypeValue, Promise promise) {
        try {
            Log.d(TAG, "=== SET DESIRED TEST TYPE: " + testTypeValue + " ===");

            // Convert int value to TestType enum
            Constants.TestType newTestType = null;

            // Map the values correctly based on what the device reports
            switch (testTypeValue) {
                case 1:
                    newTestType = Constants.TestType.FVL;

                    break;
                case 2:  // Device reports FVL as value 3, not 2
                    newTestType = Constants.TestType.FEVC;
                    break;
                default:
                    newTestType = Constants.TestType.FEVC; // Default fallback
                    Log.w(TAG, "Unknown test type value: " + testTypeValue + ", defaulting to FEVC");
                    break;
            }

            this.selectedTestType = newTestType;

            Log.d(TAG, "setDesiredTestType - Selected type: " + selectedTestType.name() + " (value: " + testTypeValue + ")");

            WritableMap result = Arguments.createMap();
            result.putBoolean("success", true);
            result.putString("testType", selectedTestType.name());
            result.putInt("testTypeValue", testTypeValue);
            promise.resolve(result);

        } catch (Exception e) {
            Log.e(TAG, "Error setting desired test type", e);
            promise.reject("SET_TEST_TYPE_ERROR", e.getMessage());
        }
    }


    // ---- Device Management ----
    @ReactMethod
    public void startScan(Promise promise) {
        Log.d(TAG, "=== START SCAN REQUESTED ===");

        if (safeyLungManager == null) {
            Log.e(TAG, "Manager not initialized");
            promise.reject("NOT_INITIALIZED", "Manager not initialized");
            return;
        }

        if (isScanning) {
            Log.w(TAG, "Scan already in progress");
            WritableMap result = Arguments.createMap();
            result.putBoolean("success", true);
            result.putString("message", "Scan already in progress");
            promise.resolve(result);
            return;
        }
        // Check permissions
        List<String> missingPermissions = getMissingPermissions();
        if (!missingPermissions.isEmpty()) {
            promise.reject("PERMISSION_DENIED", "Missing permissions: " + String.join(", ", missingPermissions));
            return;
        }

        try {
            //clearBluetoothCache();
            setScanParameters();

            discoveredDevices.clear();
            isScanning = true;
            safeyLungManager.scanDevice();
            // Set automatic scan timeout
// FIXED: Set scan timeout with safe handler
            safePost(scanTimeoutHandler, () -> {
                if (isScanning) {
                    Log.d(TAG, "Scan timeout reached, stopping automatically");
                    try {
                        safeyLungManager.stopScan();
                        isScanning = false;
                        sendEvent("onScanningStatus", createStatusMap("scanning", false));
                        sendEvent("onScanTimeout", createStatusMap("timeout", true));
                    } catch (Exception e) {
                        Log.w(TAG, "Error auto-stopping scan", e);
                    }
                }
            }, SCAN_TIMEOUT_MS);
            sendEvent("onScanningStatus", createStatusMap("scanning", true));

            WritableMap result = Arguments.createMap();
            result.putBoolean("success", true);
            result.putString("message", "Enhanced scan started");
            // FIXED: Use putDouble instead of putLong
            result.putDouble("timeoutMs", (double) SCAN_TIMEOUT_MS);
            result.putBoolean("autoTimeout", true);
            promise.resolve(result);

            Log.d(TAG, "Device scan started successfully");

        } catch (Exception e) {
            Log.e(TAG, "Scan start error", e);
            isScanning = false;
            safeRemoveCallbacks(scanTimeoutHandler);
            promise.reject("SCAN_ERROR", "Failed to start scan: " + e.getMessage());
        }
    }

    // NEW: Clear Bluetooth cache to improve discovery
    private void clearBluetoothCache() {
        try {
            BluetoothAdapter bluetoothAdapter = BluetoothAdapter.getDefaultAdapter();
            if (bluetoothAdapter != null) {
                // Force refresh of cached devices
                Method refreshMethod = BluetoothAdapter.class.getMethod("refresh");
                if (refreshMethod != null) {
                    refreshMethod.invoke(bluetoothAdapter);
                    Log.d(TAG, "Bluetooth cache cleared");
                }
            }
        } catch (Exception e) {
            Log.w(TAG, "Could not clear Bluetooth cache", e);
        }
    }
    // NEW: Set optimized scan parameters
    private void setScanParameters() {
        try {
            // For platforms that support it, set high-performance scanning
            // This is platform-specific and may not work on all devices
            Log.d(TAG, "Setting optimized scan parameters");

        } catch (Exception e) {
            Log.w(TAG, "Could not set optimized scan parameters", e);
        }
    }

    @ReactMethod
    public void stopScan(Promise promise) {
        Log.d(TAG, "=== STOP SCAN REQUESTED ===");

        try {
            if (safeyLungManager != null && isScanning) {
                safeyLungManager.stopScan();
                isScanning = false;
                safeRemoveCallbacks(scanTimeoutHandler);
                Log.d(TAG, "Scan stopped");
            }

            sendEvent("onScanningStatus", createStatusMap("scanning", false));

            WritableMap result = Arguments.createMap();
            result.putBoolean("success", true);
            result.putString("message", "Scan stopped");
            result.putInt("devicesFound", discoveredDevices.size());
            promise.resolve(result);

        } catch (Exception e) {
            Log.e(TAG, "Stop scan error", e);
            promise.reject("STOP_SCAN_ERROR", "Failed to stop scan: " + e.getMessage());
        }
    }

    @ReactMethod
    public void connectToDevice(String deviceAddress, Promise promise) {
        Log.d(TAG, "=== CONNECT TO DEVICE: " + deviceAddress + " ===");

        if (safeyLungManager == null) {
            Log.e(TAG, "Manager not initialized");
            promise.reject("NOT_INITIALIZED", "Manager not initialized");
            return;
        }

        if (isConnected && connectedDevice != null &&
                connectedDevice.getBluetoothDevice().getAddress().equals(deviceAddress)) {
            Log.w(TAG, "Already connected to this device");
            WritableMap result = Arguments.createMap();
            result.putBoolean("success", true);
            result.putString("message", "Already connected");
            promise.resolve(result);
            return;
        }
        // Check if currently reconnecting to avoid multiple attempts
        if (isReconnecting) {
            Log.w(TAG, "Reconnection already in progress");
            promise.reject("RECONNECTING", "Reconnection already in progress");
            return;
        }

        try {
            SafeySpirometerDevice device = findDeviceByAddress(deviceAddress);
            if (device == null) {
                Log.e(TAG, "Device not found in discovered devices: " + deviceAddress);
                promise.reject("DEVICE_NOT_FOUND", "Device not found: " + deviceAddress);
                return;
            }
            Log.d(TAG, "Starting connection with timeout...");
            isReconnecting = true;

            // Store device info for persistence
            lastConnectedDeviceAddress = deviceAddress;
            lastConnectedDeviceName = device.getDeviceName();

            // Set connection timeout
            // FIXED: Set connection timeout with safe handler
            safePost(connectionTimeoutHandler, () -> {
                if (isReconnecting && !isConnected) {
                    Log.w(TAG, "Connection timeout reached");
                    isReconnecting = false;
                    handleConnectionFailure("Connection timeout", promise);
                }
            }, CONNECTION_TIMEOUT_MS);




            Log.d(TAG, "Attempting connection to device: " + device.getDeviceName());
            safeyLungManager.connectDevice(device);

            WritableMap result = Arguments.createMap();
            result.putBoolean("success", true);
            result.putString("message", "Connection initiated with timeout");
            result.putString("deviceAddress", deviceAddress);
            result.putString("deviceName", device.getDeviceName());
            // FIXED: Use putDouble instead of putLong
            result.putDouble("timeoutMs", (double) CONNECTION_TIMEOUT_MS);
            promise.resolve(result);
            Log.d(TAG, "Connection request sent for: " + deviceAddress);

        } catch (Exception e) {
            Log.e(TAG, "Connection error", e);
            isReconnecting = false;
            safeRemoveCallbacks(connectionTimeoutHandler);
            promise.reject("CONNECTION_ERROR", "Failed to connect: " + e.getMessage());
        }
    }

    @ReactMethod
    public void startTestSession(Promise promise) {
        Log.d(TAG, "=== START TEST SESSION ===");
        Log.d(TAG, "Connection state - isConnected: " + isConnected + ", connectedDevice: " +
                (connectedDevice != null ? connectedDevice.getDeviceName() : "null"));

        if (safeyLungManager == null) {
            Log.e(TAG, "Manager not initialized");
            promise.reject("NOT_INITIALIZED", "Manager not initialized");
            return;
        }

        // ENHANCED: Better connection state validation
        if (!isConnected) {
            Log.e(TAG, "Device not connected - isConnected: false");
            promise.reject("DEVICE_NOT_CONNECTED", "Device is not connected");
            return;
        }
        if (connectedDevice == null) {
            Log.e(TAG, "Connected device is null, attempting to find device");
            // Try to find the device in discovered devices
            if (lastConnectedDeviceAddress != null) {
                SafeySpirometerDevice device = findDeviceByAddress(lastConnectedDeviceAddress);
                if (device != null) {
                    connectedDevice = device;
                    Log.d(TAG, "Recovered connected device: " + device.getDeviceName());
                } else {
                    Log.e(TAG, "Could not recover connected device");
                    promise.reject("DEVICE_NOT_FOUND", "Connected device not found in discovered devices");
                    return;
                }
            } else {
                Log.e(TAG, "No device address available");
                promise.reject("DEVICE_NOT_CONNECTED", "No device address available");
                return;
            }
        }


        try {
            Log.d(TAG, "Starting test session...");
            safeyLungManager.startTestSession(null);
            testStarted = true;
            testSessionActive = true;

            WritableMap result = Arguments.createMap();
            result.putBoolean("success", true);
            result.putString("message", "Test session started");
            result.putString("deviceName", connectedDevice.getDeviceName());
            result.putString("deviceAddress", connectedDevice.getBluetoothDevice().getAddress());
            promise.resolve(result);

            Log.d(TAG, "Test session started successfully");

        } catch (Exception e) {
            Log.e(TAG, "Start test session error", e);
            promise.reject("TEST_SESSION_ERROR", "Failed to start test session: " + e.getMessage());
        }
    }

    @ReactMethod
    public void startTrial(Promise promise) {
        Log.d(TAG, "=== START TRIAL ===");
        Log.d(TAG, "Session state - testSessionActive: " + testSessionActive +
                ", isConnected: " + isConnected);

        if (safeyLungManager == null) {
            promise.reject("NOT_INITIALIZED", "Manager not initialized");
            return;
        }

        if (!isConnected || connectedDevice == null) {
            promise.reject("DEVICE_NOT_CONNECTED", "No device connected");
            return;
        }

        try {
            Log.d(TAG, "Calling safeyLungManager.startTrial()...");
            safeyLungManager.startTrial();
            trialActive = true;
            lastDataTimestamp = System.currentTimeMillis();

            WritableMap result = Arguments.createMap();
            result.putBoolean("success", true);
            result.putString("message", "Trial started");

            promise.resolve(result);
            Log.d(TAG, "Trial started successfully");

        } catch (Exception e) {
            Log.e(TAG, "Start trial error", e);
            promise.reject("TRIAL_ERROR", "Failed to start trial: " + e.getMessage());
        }
    }

    @ReactMethod
    public void startPreTrials(Promise promise) {
        try {
            Log.d(TAG, "=== STARTING PRE TRIALS ===");
            currentTrialNumber = 1;
            isPostTrialMode = false;
            preTrialResults.clear();

            safeyLungManager.startTestSession(null);
            testSessionActive = true;

            WritableMap result = Arguments.createMap();
            result.putBoolean("success", true);
            result.putString("message", "Pre trials session started");
            result.putInt("trialNumber", currentTrialNumber);
            result.putBoolean("isPostTrial", false);
            promise.resolve(result);

            Log.d(TAG, "Pre trials session started successfully");
        } catch (Exception e) {
            Log.e(TAG, "Start pre trials error", e);
            promise.reject("PRE_TRIALS_ERROR", "Failed to start pre trials: " + e.getMessage());
        }
    }

    @ReactMethod
    public void startPostTrials(Promise promise) {
        try {
            Log.d(TAG, "=== STARTING POST TRIALS ===");
            currentTrialNumber = 1;
            isPostTrialMode = true;
            postTrialResults.clear();

            // Find best trial from pre-trials for post-trial session
            TestResultsModel bestPreTrial = findBestTrial(preTrialResults);

            // Start post trial session with best pre-trial result
            safeyLungManager.startTestSession(bestPreTrial);
            testSessionActive = true;

            WritableMap result = Arguments.createMap();
            result.putBoolean("success", true);
            result.putString("message", "Post trials session started");
            result.putInt("trialNumber", currentTrialNumber);
            result.putBoolean("isPostTrial", true);
            promise.resolve(result);

            Log.d(TAG, "Post trials session started successfully");
        } catch (Exception e) {
            Log.e(TAG, "Start post trials error", e);
            promise.reject("POST_TRIALS_ERROR", "Failed to start post trials: " + e.getMessage());
        }
    }

    // Add method to add new trial
    @ReactMethod
    public void addTrial(Promise promise) {
        try {
            if (currentTrialNumber >= maxTrials) {
                promise.reject("MAX_TRIALS_REACHED", "Maximum number of trials reached");
                return;
            }

            currentTrialNumber++;

            WritableMap result = Arguments.createMap();
            result.putBoolean("success", true);
            result.putString("message", "New trial added");
            result.putInt("trialNumber", currentTrialNumber);
            result.putBoolean("canAddMore", currentTrialNumber < maxTrials);

            promise.resolve(result);
        } catch (Exception e) {
            promise.reject("ADD_TRIAL_ERROR", e.getMessage());
        }
    }

    @ReactMethod
    public void generateReport(ReadableMap testData, ReadableMap patientInfo, String notes, Promise promise) {
        try {
            Log.d(TAG, "=== GENERATING REPORT ===");
            // Combine pre and post trial results
            List<TestResultsModel> allResults = new ArrayList<>();
            allResults.addAll(preTrialResults);
            allResults.addAll(postTrialResults);

            // Find best overall result
            bestTrialResult = findBestTrial(allResults);

            WritableMap reportData = Arguments.createMap();
            reportData.putArray("preTrialResults", convertTrialListToArray(preTrialResults));
            reportData.putArray("postTrialResults", convertTrialListToArray(postTrialResults));
            reportData.putMap("bestResult", convertTestResultsToMap(bestTrialResult));
            reportData.putInt("totalTrials", allResults.size());
            reportData.putString("notes", notes);
            // FIXED: Use putDouble instead of putLong
            reportData.putDouble("generatedAt", (double) System.currentTimeMillis());

            WritableMap result = Arguments.createMap();
            result.putBoolean("success", true);
            result.putMap("reportData", reportData);
            promise.resolve(result);

        } catch (Exception e) {
            Log.e(TAG, "Generate report error", e);
            promise.reject("REPORT_ERROR", e.getMessage());
        }
    }
    @ReactMethod
    public void getTrialStatus(Promise promise) {
        try {
            WritableMap status = Arguments.createMap();
            status.putInt("currentTrialNumber", currentTrialNumber);
            status.putInt("maxTrials", maxTrials);
            status.putBoolean("isPostTrial", isPostTrialMode);
            status.putInt("preTrialsCount", preTrialResults.size());
            status.putInt("postTrialsCount", postTrialResults.size());
            status.putBoolean("canAddTrial", currentTrialNumber < maxTrials);

            promise.resolve(status);
        } catch (Exception e) {
            promise.reject("STATUS_ERROR", e.getMessage());
        }
    }
    private TestResultsModel findBestTrial(List<TestResultsModel> trials) {
        if (trials.isEmpty()) return null;

        TestResultsModel best = trials.get(0);
        for (TestResultsModel trial : trials) {
            // Compare based on FVC + FEV1 combined score
            if (getBestTrialScore(trial) > getBestTrialScore(best)) {
                best = trial;
            }
        }
        return best;
    }

    private double getBestTrialScore(TestResultsModel trial) {
        try {
            // Use reflection to get FVC and FEV1 values
            double fvc = getDoubleValue(trial, "getFvc", "fvc");
            double fev1 = getDoubleValue(trial, "getFev1", "fev1");
            return fvc + fev1; // Simple scoring - can be enhanced
        } catch (Exception e) {
            return 0.0;
        }
    }

    private double getDoubleValue(Object obj, String methodName, String fieldName) {
        try {
            Method method = obj.getClass().getMethod(methodName);
            Object value = method.invoke(obj);
            return value instanceof Number ? ((Number) value).doubleValue() : 0.0;
        } catch (Exception e) {
            return 0.0;
        }
    }

    private WritableArray convertTrialListToArray(List<TestResultsModel> trials) {
        WritableArray array = Arguments.createArray();
        for (TestResultsModel trial : trials) {
            array.pushMap(convertTestResultsToMap(trial));
        }
        return array;
    }



    @ReactMethod
    public void stopTrial(Promise promise) {
        Log.d(TAG, "=== STOP TRIAL ===");

        try {
            if (safeyLungManager != null) {
                safeyLungManager.stopTrialBle();
                trialActive = false;
            }

            WritableMap result = Arguments.createMap();
            result.putBoolean("success", true);
            result.putString("message", "Trial stopped");
            promise.resolve(result);

            Log.d(TAG, "Trial stopped");

        } catch (Exception e) {
            Log.e(TAG, "Stop trial error", e);
            promise.reject("STOP_TRIAL_ERROR", "Failed to stop trial: " + e.getMessage());
        }
    }

    @ReactMethod
    public void disconnect(Promise promise) {
        Log.d(TAG, "=== DISCONNECT ===");

        try {
            autoReconnectEnabled = false;

            safeRemoveCallbacks(reconnectHandler);
            safeRemoveCallbacks(connectionTimeoutHandler);
            safeRemoveCallbacks(scanTimeoutHandler);
            isReconnecting = false;
            connectionRetryCount = 0;

            if (safeyLungManager != null && isConnected) {
                safeyLungManager.disconnect();
            }

            // Reset all state
            connectedDevice = null;
            isConnected = false;
            testStarted = false;
            testSessionActive = false;
            trialActive = false;

            // lastConnectedDeviceAddress = null;
            // lastConnectedDeviceName = null;


            WritableMap result = Arguments.createMap();
            result.putBoolean("success", true);
            result.putString("message", "Device disconnected");
            promise.resolve(result);
            sendEvent("onDeviceDisconnected", createDeviceStatusMap());


            Log.d(TAG, "Device disconnected");

        } catch (Exception e) {
            Log.e(TAG, "Disconnect error", e);
            promise.reject("DISCONNECT_ERROR", "Failed to disconnect: " + e.getMessage());
        }
    }

    @ReactMethod
public void forgetDevice(Promise promise) {
  try {
    SharedPreferences prefs = ctx.getSharedPreferences("SafeySpiro", Context.MODE_PRIVATE);
    prefs.edit()
      .remove("lastDeviceAddress")
      .remove("lastDeviceName")
      .apply();
    lastConnectedDeviceAddress = null;
    lastConnectedDeviceName = null;
    WritableMap ok = Arguments.createMap();
    ok.putBoolean("success", true);
    promise.resolve(ok);
  } catch (Exception e) {
    promise.reject("FORGET_DEVICE_ERROR", e);
  }
}


    // ---- Enhanced SDK Callback Implementations ----
    @Override
    public void getBluetoothDevice(SafeySpirometerDevice device) {
        if (device != null && !deviceExists(device)) {
            discoveredDevices.add(device);

            WritableMap deviceMap = createDeviceMap(device);
            deviceMap.putBoolean("isNew", true);

            sendEvent("onDeviceFound", deviceMap);

            Log.d(TAG, "Device discovered: " + device.getDeviceName() +
                    " (" + device.getBluetoothDevice().getAddress() + ")");
        }
    }

    @Override
    public void getConnected(boolean connected) {
        Log.d(TAG, "=== CONNECTION STATE CHANGED: " + connected + " ===");

        // Update state immediately
        safeRemoveCallbacks(connectionTimeoutHandler);
        isReconnecting = false;
        isConnected = connected;

        if (connected) {
            Log.d(TAG, "Device connected successfully");
            connectionRetryCount = 0; // Reset retry count on success

            // CRITICAL FIX: Ensure connectedDevice is set from discoveredDevices
            if (lastConnectedDeviceAddress != null) {
                SafeySpirometerDevice device = findDeviceByAddress(lastConnectedDeviceAddress);
                if (device != null) {
                    connectedDevice = device;
                    Log.d(TAG, "Connected device set: " + connectedDevice.getDeviceName());
                } else {
                    Log.w(TAG, "Connected device not found in discovered devices");
                }
            }

            // Stop scanning when connected
            if (isScanning) {
                try {
                    safeyLungManager.stopScan();
                    isScanning = false;
                    safeRemoveCallbacks(scanTimeoutHandler);
                    sendEvent("onScanningStatus", createStatusMap("scanning", false));
                    Log.d(TAG, "Stopped scanning after connection");
                } catch (Exception e) {
                    Log.w(TAG, "Error stopping scan after connection", e);
                }
            }
            // Save connection info for persistence
            if (lastConnectedDeviceAddress != null) {
                saveConnectionInfo(lastConnectedDeviceAddress, lastConnectedDeviceName);
            }

            WritableMap statusMap = createDeviceStatusMap();
            statusMap.putBoolean("isConnected", true);
            statusMap.putString("deviceAddress", lastConnectedDeviceAddress);
            statusMap.putString("deviceName", lastConnectedDeviceName);
            // FIXED: Use putDouble for timestamps
            statusMap.putDouble("connectedAt", (double) System.currentTimeMillis());
            statusMap.putInt("retryCount", connectionRetryCount);
            statusMap.putDouble("timestamp", (double) System.currentTimeMillis());
            sendEvent("onDeviceConnected", statusMap);
        }

        else{
            Log.d(TAG, "Device disconnected - checking if reconnection needed");

            // Reset states
            connectedDevice = null;
            testStarted = false;
            testSessionActive = false;
            trialActive = false;

            WritableMap statusMap = createDeviceStatusMap();
            statusMap.putBoolean("isConnected", false);
            statusMap.putDouble("disconnectedAt", System.currentTimeMillis());
            statusMap.putString("lastDeviceAddress", lastConnectedDeviceAddress);
            sendEvent("onDeviceDisconnected", statusMap);

            // Attempt auto-reconnection if enabled and within retry limits
            if (autoReconnectEnabled && lastConnectedDeviceAddress != null &&
                    connectionRetryCount < MAX_CONNECTION_RETRIES) {

                connectionRetryCount++;
                Log.d(TAG, "Attempting auto-reconnection (attempt " + connectionRetryCount + "/" + MAX_CONNECTION_RETRIES + ")");

                reconnectHandler.postDelayed(() -> {
                    if (!isConnected && lastConnectedDeviceAddress != null) {
                        Log.d(TAG, "Executing auto-reconnect to: " + lastConnectedDeviceAddress);
                        attemptReconnection();
                    }
                }, RECONNECT_DELAY_MS * connectionRetryCount); // Exponential backoff
            } else if (connectionRetryCount >= MAX_CONNECTION_RETRIES) {
                Log.w(TAG, "Max reconnection attempts reached");
                sendEvent("onReconnectionFailed", createErrorMap("MAX_RETRIES",
                        "Maximum reconnection attempts reached"));
            }
        }

    }

    // NEW: Connection persistence methods
    private void saveConnectionInfo(String deviceAddress, String deviceName) {
        try {
            SharedPreferences prefs = ctx.getSharedPreferences("SafeySpiro", Context.MODE_PRIVATE);
            prefs.edit()
                    .putString("lastDeviceAddress", deviceAddress)
                    .putString("lastDeviceName", deviceName)
                    .putLong("lastConnectedAt", System.currentTimeMillis())
                    .putBoolean("autoReconnectEnabled", autoReconnectEnabled)
                    .apply();
            Log.d(TAG, "Connection info saved: " + deviceAddress);
        } catch (Exception e) {
            Log.w(TAG, "Failed to save connection info", e);
        }
    }
    @ReactMethod
    public void getLastConnectedDevice(Promise promise) {
        try {
            SharedPreferences prefs = ctx.getSharedPreferences("SafeySpiro", Context.MODE_PRIVATE);
            String address = prefs.getString("lastDeviceAddress", null);
            String name = prefs.getString("lastDeviceName", null);
            long connectedAt = prefs.getLong("lastConnectedAt", 0);

            if (address != null) {
                WritableMap result = Arguments.createMap();
                result.putBoolean("success", true);
                result.putString("deviceAddress", address);
                result.putString("deviceName", name);
                result.putDouble("lastConnectedAt", connectedAt);
                promise.resolve(result);
            } else {
                WritableMap result = Arguments.createMap();
                result.putBoolean("success", false);
                promise.resolve(result);            }
        } catch (Exception e) {
            promise.reject("GET_LAST_DEVICE_ERROR", e.getMessage());
        }
    }
    // NEW: Auto-reconnection method
    private void attemptReconnection() {
        if (lastConnectedDeviceAddress == null || isReconnecting || isConnected) {
            return;
        }

        Log.d(TAG, "Attempting reconnection to: " + lastConnectedDeviceAddress);

        // Find device in discovered devices
        SafeySpirometerDevice device = findDeviceByAddress(lastConnectedDeviceAddress);
        if (device != null) {
            try {
                isReconnecting = true;
                safeyLungManager.connectDevice(device);

                // Send reconnection attempt event
                WritableMap reconnectData = Arguments.createMap();
                reconnectData.putString("deviceAddress", lastConnectedDeviceAddress);
                reconnectData.putString("deviceName", lastConnectedDeviceName);
                reconnectData.putInt("attemptNumber", connectionRetryCount);
                reconnectData.putInt("maxAttempts", MAX_CONNECTION_RETRIES);
                sendEvent("onReconnectionAttempt", reconnectData);

            } catch (Exception e) {
                Log.e(TAG, "Reconnection attempt failed", e);
                isReconnecting = false;
            }
        } else {
            Log.w(TAG, "Device not found for reconnection, starting scan...");
            // If device not in discovered list, start scan
            try {
                if (!isScanning) {
                    startScanForReconnection();
                }
            } catch (Exception e) {
                Log.e(TAG, "Failed to start scan for reconnection", e);
            }
        }
    }

    private void startScanForReconnection() {
        try {
            discoveredDevices.clear();
            isScanning = true;
            safeyLungManager.scanDevice();

            // Set timeout for reconnection scan
            scanTimeoutHandler.postDelayed(() -> {
                if (isScanning && !isConnected) {
                    try {
                        safeyLungManager.stopScan();
                        isScanning = false;
                        Log.d(TAG, "Reconnection scan timeout");
                    } catch (Exception e) {
                        Log.w(TAG, "Error stopping reconnection scan", e);
                    }
                }
            }, 15000); // Shorter timeout for reconnection

        } catch (Exception e) {
            Log.e(TAG, "Failed to start reconnection scan", e);
            isScanning = false;
        }
    }

    // NEW: Connection failure handler
    private void handleConnectionFailure(String reason, Promise promise) {
        Log.w(TAG, "Connection failed: " + reason);

        WritableMap error = Arguments.createMap();
        error.putBoolean("success", false);
        error.putString("error", reason);
        error.putString("deviceAddress", lastConnectedDeviceAddress);
        error.putInt("retryCount", connectionRetryCount);
        error.putBoolean("canRetry", connectionRetryCount < MAX_CONNECTION_RETRIES);

        if (promise != null) {
            promise.resolve(error); // Don't reject, provide structured response
        }

        sendEvent("onConnectionFailed", error);
    }

    @ReactMethod
    public void setAutoReconnect(boolean enabled, Promise promise) {
        autoReconnectEnabled = enabled;

        // Save preference
        try {
            SharedPreferences prefs = ctx.getSharedPreferences("SafeySpiro", Context.MODE_PRIVATE);
            prefs.edit().putBoolean("autoReconnectEnabled", enabled).apply();
        } catch (Exception e) {
            Log.w(TAG, "Failed to save auto-reconnect preference", e);
        }

        WritableMap result = Arguments.createMap();
        result.putBoolean("success", true);
        result.putBoolean("autoReconnectEnabled", autoReconnectEnabled);
        promise.resolve(result);

        Log.d(TAG, "Auto-reconnect " + (enabled ? "enabled" : "disabled"));
    }



    @Override
    public void getTestType(SafeySpirometerDevice device, Constants.TestType[] availableTypes) {
        Log.d(TAG, "=== TEST TYPES AVAILABLE ===");

        // Set the connected device
        // CRITICAL FIX: Set the connected device here as well
        if (device != null) {
            connectedDevice = device;
            isConnected = true;
            Log.d(TAG, "Connected device confirmed in getTestType: " + device.getDeviceName());
        }

        WritableArray typesArray = Arguments.createArray();
        for (Constants.TestType type : availableTypes) {
            WritableMap typeMap = Arguments.createMap();
            typeMap.putString("name", type.name());
            typeMap.putString("displayName", formatTestTypeName(type.name()));
            typeMap.putInt("value", type.getValue());
            typesArray.pushMap(typeMap);
        }

        WritableMap data = Arguments.createMap();
        data.putString("deviceId", device.getBluetoothDevice().getAddress());
        data.putString("deviceName", device.getDeviceName());
        data.putArray("availableTypes", typesArray);
        data.putInt("deviceType", device.getDeviceType().getValue());
        sendEvent("onTestTypesAvailable", data);

        Log.d(TAG, "Test types available: " + availableTypes.length + " types, device confirmed connected");
    }

    @Override
    public Constants.TestType selectTestType() {
        Constants.TestType selected = selectedTestType != null ? selectedTestType : Constants.TestType.FEVC;
        Log.d(TAG, "Selected test type: " + selected.name() );
        return selected;
    }

    @Override
    public void onProgressChange(double progress, ArrayList<Double> flow,
                                 ArrayList<Double> volume, ArrayList<Double> time) {

        // Update data timestamp
        lastDataTimestamp = System.currentTimeMillis();

        // Log data reception for debugging
        if (flow.size() % 10 == 0) { // Log every 10th data point
            Log.d(TAG, "Progress data - Progress: " + progress +
                    ", Flow points: " + flow.size() +
                    ", Latest flow: " + (flow.isEmpty() ? "N/A" : flow.get(flow.size() - 1)));
        }

        WritableMap progressData = Arguments.createMap();
        progressData.putDouble("progress", progress);
        progressData.putDouble("timestamp", System.currentTimeMillis());
        progressData.putArray("flow", doubleListToWritableArray(flow));
        progressData.putArray("volume", doubleListToWritableArray(volume));
        progressData.putArray("time", doubleListToWritableArray(time));

        if (!flow.isEmpty()) {
            progressData.putDouble("currentFlow", flow.get(flow.size() - 1));
        }

        if (!volume.isEmpty()) {
            progressData.putDouble("currentVolume", volume.get(volume.size() - 1));
        }

        sendEvent("onTrialProgress", progressData);
    }

//    @Override
//    public void getTestResults(TestResultsModel testResult) {
//        try {
//
//                Log.d(TAG, "=== TEST RESULTS RECEIVED (Trial " + currentTrialNumber + ") ===");
//            if (isPostTrialMode) {
//                postTrialResults.add(testResult);
//                Log.d(TAG, "Post trial " + currentTrialNumber + " completed");
//            } else {
//                preTrialResults.add(testResult);
//                Log.d(TAG, "Pre trial " + currentTrialNumber + " completed");
//            }
//            trialActive = false;
//
//            WritableMap resultsMap = Arguments.createMap();
//
//            resultsMap.putDouble("completedAt", System.currentTimeMillis());
//            resultsMap.putString("deviceId", connectedDevice != null ?
//                    connectedDevice.getBluetoothDevice().getAddress() : null);
//            resultsMap.putString("testType", selectedTestType != null ?
//                    selectedTestType.name() : "FEVC");
//            resultsMap.putInt("trialNumber", currentTrialNumber);
//            resultsMap.putBoolean("isPostTrial", isPostTrialMode);
//            resultsMap.putBoolean("canAddTrial", currentTrialNumber < maxTrials);
//            resultsMap.putInt("totalPreTrials", preTrialResults.size());
//            resultsMap.putInt("totalPostTrials", postTrialResults.size());
//            resultsMap.putMap("testResult", convertTestResultsToMap(testResult));
//            sendEvent("onTrialComplete", resultsMap);
//            Log.d(TAG, "Trial " + currentTrialNumber + " results sent to React Native");
//
//            // Add flow/volume data from last measurement
    ////            synchronized (dataLock) {
    ////                if (!lastFlowData.isEmpty()) {
    ////                    resultsMap.putArray("flowData", doubleListToWritableArray(lastFlowData));
    ////                }
    ////                if (!lastVolumeData.isEmpty()) {
    ////                    resultsMap.putArray("volumeData", doubleListToWritableArray(lastVolumeData));
    ////                }
    ////                if (!lastTimeData.isEmpty()) {
    ////                    resultsMap.putArray("timeData", doubleListToWritableArray(lastTimeData));
    ////                }
    ////            }
    ////
    ////            sendEvent("onTrialComplete", resultsMap);
    ////            Log.d(TAG, "Test results processed and sent");
//
//        } catch (Exception e) {
//            Log.e(TAG, "Test results processing error", e);
//            sendEvent("onError", createErrorMap("RESULT_PROCESSING",
//                    "Failed to process test results: " + e.getMessage()));
//        }
//    }

    @Override
    public void enableTrial() {
        Log.d(TAG, "Trial enabled by device");

        WritableMap data = Arguments.createMap();
        data.putBoolean("enabled", true);
        data.putDouble("timestamp", System.currentTimeMillis());

        sendEvent("onTrialEnabled", data);
    }

    @Override
    public void getBatteryStatus(String batteryStatus) {
        WritableMap data = Arguments.createMap();
        data.putString("batteryLevel", batteryStatus);
        data.putDouble("timestamp", System.currentTimeMillis());

        sendEvent("onBatteryStatus", data);
        Log.d(TAG, "Battery status: " + batteryStatus);
    }

    @Override
    public void error(SafeyDeviceManagerInfoState safeyDeviceManagerInfoState, String message) {
        Log.e(TAG, "=== SDK ERROR: " + safeyDeviceManagerInfoState + " - " + message + " ===");

        String errorCode = safeyDeviceManagerInfoState.name();
        long currentTime = System.currentTimeMillis();
        if (errorCode.equals(lastErrorCode) && (currentTime - lastErrorTime) < 3000) {
            Log.w(TAG, "Debouncing duplicate " + errorCode + " error");
            return; // Skip duplicate errors within 3 seconds
        }
        lastErrorCode = errorCode;
        lastErrorTime = currentTime;


        if (errorCode.equals("INF_13")) {
            // CRITICAL FIX: Insufficient blow - recoverable breathing error
            Log.w(TAG, "INF_13 - Insufficient blow detected, stopping trial but KEEPING device connected");
            trialActive = false;
            // DO NOT reset connection state - device stays connected for retry
            // DO NOT reset testSessionActive - keep session active

        } else if (errorCode.equals("INF_17")) {
            // Insufficient data - also recoverable
            Log.w(TAG, "INF_17 - Insufficient breathing data, stopping trial but keeping device connected");
            trialActive = false;
            // Keep connection active for immediate retry

        } else if (errorCode.equals("INF_02")) {
            // Device scanning stopped - not an error, just info
            Log.i(TAG, "INF_02 - Device scanning stopped normally");
            isScanning = false;
            sendEvent("onScanningStatus", createStatusMap("scanning", false));

        } else if (errorCode.equals("INF_03")) {
            // Invalid trial - recoverable test error
            Log.w(TAG, "INF_03 - Invalid trial detected, trial can be retried");
            trialActive = false;

        } else if (errorCode.equals("INF_14") || errorCode.equals("INF_15")) {
            // Actual connection/communication errors
            Log.e(TAG, errorCode + " - Connection/communication error detected");
            isConnected = false;
            connectedDevice = null;
            testStarted = false;
            testSessionActive = false;
            trialActive = false;

            // Trigger reconnection if appropriate
            if (autoReconnectEnabled && lastConnectedDeviceAddress != null) {
                attemptReconnection();
            }

        } else if (Arrays.asList("INF_18", "INF_19", "INF_201", "INF_202", "INF_203").contains(errorCode)) {
            // Other recoverable test errors
            Log.w(TAG, errorCode + " - Recoverable test error, keeping device connected");
            trialActive = false;

        } else {
            // Unknown errors - handle conservatively
            Log.w(TAG, errorCode + " - Unknown error, maintaining connection state");
            trialActive = false;
        }

        // Send enhanced error data
        WritableMap errorData = createErrorMap(errorCode, message);
        errorData.putString("infoState", errorCode);
        errorData.putDouble("timestamp", (double) currentTime);
        errorData.putBoolean("isRecoverable", isRecoverableError(errorCode));
        errorData.putBoolean("maintainConnection", shouldMaintainConnection(errorCode));
        errorData.putBoolean("isDuplicate", false); // First occurrence after debounce
        sendEvent("onError", errorData);

        // Additional logging for breathing errors
        if (errorCode.equals("INF_17") || errorCode.equals("INF_13")) {
            Log.w(TAG, errorCode + " - Recoverable breathing error. Session remains active. " +
                    "Connection maintained: " + isConnected);
        }

    }
    // NEW: Helper methods for error categorization
    private boolean isRecoverableError(String errorCode) {
        return Arrays.asList("INF_13", "INF_17", "INF_03", "INF_18", "INF_19").contains(errorCode);
    }

    private boolean shouldMaintainConnection(String errorCode) {
        // These errors should NOT disconnect the device
        return Arrays.asList("INF_13", "INF_17", "INF_03", "INF_18", "INF_19",
                "INF_201", "INF_202", "INF_203").contains(errorCode);
    }




    // ---- Helper Methods ----
    private void registerAllCallbacks() {
        if (safeyLungManager != null) {
            safeyLungManager.registerScannerCallback(this);
            safeyLungManager.registerErrorCallback(this);
            safeyLungManager.registerDeviceCallback(this);
            safeyLungManager.registerConnectionCallback(this);
            safeyLungManager.registerTrialCallback(this);
            safeyLungManager.registerTestTypeCallback(this);
            safeyLungManager.registerTestCallback(this);
            Log.d(TAG, "All callbacks registered successfully");
        }
    }

    private SafeyPerson createSafeyPerson(ReadableMap profile) {
        // Extract values with defaults
        String firstName = profile.hasKey("firstName") && !profile.isNull("firstName")
                ? profile.getString("firstName") : "Patient";
        String lastName = profile.hasKey("lastName") && !profile.isNull("lastName")
                ? profile.getString("lastName") : "";

        // Gender enum
        Constants.Gender gender = Constants.Gender.Male;
        if (profile.hasKey("gender") && !profile.isNull("gender")) {
            try {
                String genderStr = profile.getString("gender");
                if (genderStr.equalsIgnoreCase("female")) {
                    gender = Constants.Gender.Female;
                } else {
                    gender = Constants.Gender.Male;
                }
            } catch (Exception ignored) { }
        }

        // Prediction library enum
        Constants.PredictionLibraries library = Constants.PredictionLibraries.Perez_Padilla_PLATINO;
        if (profile.hasKey("library") && !profile.isNull("library")) {
            try {
                library = Constants.PredictionLibraries.valueOf(
                        profile.getString("library").toUpperCase());
            } catch (IllegalArgumentException ignored) { }
        }

        // Ethnicity enum
        Constants.Ethnicity ethnicity = Constants.Ethnicity.Latin_American;
        if (profile.hasKey("ethnicity") && !profile.isNull("ethnicity")) {
            try {
                String ethnicityStr = profile.getString("ethnicity").replace(" ", "_");
                if (ethnicityStr.equals("African_American")) {
                    ethnicity = Constants.Ethnicity.Chilean;
                } else {
                    ethnicity = Constants.Ethnicity.valueOf(ethnicityStr);
                }
            } catch (IllegalArgumentException ignored) { }
        }

        // Date of birth
        java.util.Date dob;
        if (profile.hasKey("birthDate") && !profile.isNull("birthDate")) {
            dob = new java.util.Date((long) profile.getDouble("birthDate"));
        } else if (profile.hasKey("age") && !profile.isNull("age")) {
            long millis = (long) profile.getInt("age") * 365L * 24 * 60 * 60 * 1000;
            dob = new java.util.Date(System.currentTimeMillis() - millis);
        } else {
            dob = new java.util.Date();
        }

        // Height and weight
        int heightCm = profile.hasKey("height") && !profile.isNull("height")
                ? profile.getInt("height") : 170;
        double weightKg = profile.hasKey("weight") && !profile.isNull("weight")
                ? profile.getDouble("weight") : 70.0;

        return new SafeyPerson(
                firstName,
                lastName,
                gender,
                library,
                ethnicity,
                dob,
                heightCm,
                weightKg
        );
    }

    private List<String> getMissingPermissions() {
        List<String> missing = new ArrayList<>();
        for (String permission : REQUIRED_PERMISSIONS_NEW) {
            if (ContextCompat.checkSelfPermission(ctx, permission) != PackageManager.PERMISSION_GRANTED) {
                missing.add(permission);
            }
        }
        return missing;
    }

    private SafeySpirometerDevice findDeviceByAddress(String address) {
        for (SafeySpirometerDevice device : discoveredDevices) {
            if (address.equals(device.getBluetoothDevice().getAddress())) {
                return device;
            }
        }
        return savedDevices.get(address);
    }

    private boolean deviceExists(SafeySpirometerDevice newDevice) {
        for (SafeySpirometerDevice device : discoveredDevices) {
            if (newDevice.getBluetoothDevice().getAddress().equals(
                    device.getBluetoothDevice().getAddress())) {
                return true;
            }
        }
        return false;
    }

    private WritableMap createDeviceMap(SafeySpirometerDevice device) {
        WritableMap map = Arguments.createMap();
        map.putString("address", device.getBluetoothDevice().getAddress());
        map.putString("name", device.getDeviceName());
        map.putInt("rssi", -50); // Default since not available in device object
        map.putDouble("discoveredAt", System.currentTimeMillis());
        map.putBoolean("isSaved", savedDevices.containsKey(
                device.getBluetoothDevice().getAddress()));
        map.putInt("deviceType", device.getDeviceType().getValue());
        return map;
    }

    private WritableMap createDeviceStatusMap() {
        WritableMap map = Arguments.createMap();
        map.putBoolean("isConnected", isConnected);
        map.putBoolean("isScanning", isScanning);
        map.putBoolean("testStarted", testStarted);
        map.putBoolean("testSessionActive", testSessionActive);
        map.putBoolean("trialActive", trialActive);

        if (connectedDevice != null) {
            map.putString("deviceAddress", connectedDevice.getBluetoothDevice().getAddress());
            map.putString("deviceName", connectedDevice.getDeviceName());
            map.putInt("deviceType", connectedDevice.getDeviceType().getValue());
        } else {
            map.putNull("deviceAddress");
            map.putNull("deviceName");
        }

        return map;
    }

    // FIXED: Helper method to create status maps
    private WritableMap createStatusMap(String key, Object value) {
        WritableMap map = Arguments.createMap();
        if (value instanceof Boolean) {
            map.putBoolean(key, (Boolean) value);
        } else if (value instanceof String) {
            map.putString(key, (String) value);
        } else if (value instanceof Integer) {
            map.putInt(key, (Integer) value);
        } else if (value instanceof Long) {
            // FIXED: Convert Long to Double
            map.putDouble(key, ((Long) value).doubleValue());
        } else if (value instanceof Double) {
            map.putDouble(key, (Double) value);
        }

        // FIXED: Use putDouble for timestamp
        map.putDouble("timestamp", (double) System.currentTimeMillis());
        return map;
    }


    private WritableMap createErrorMap(String code, String message) {
        WritableMap map = Arguments.createMap();
        map.putString("code", code);
        map.putString("message", message);
        map.putDouble("timestamp", System.currentTimeMillis());
        return map;
    }

    private WritableArray doubleListToWritableArray(List<Double> data) {
        WritableArray array = Arguments.createArray();
        if (data != null) {
            // Create a copy of the list to prevent ConcurrentModificationException
            List<Double> dataCopy = new ArrayList<>(data);
            for (Double value : dataCopy) {
                array.pushDouble(value);
            }
        }
        return array;
    }
    private WritableMap convertTestResultsToMap(TestResultsModel result) {
        WritableMap map = Arguments.createMap();
        Map<String, Object> resultData = reflectToMap(result, 0);

        for (Map.Entry<String, Object> entry : resultData.entrySet()) {
            Object value = entry.getValue();
            String key = entry.getKey();

            if (value == null) {
                map.putNull(key);
            } else if (value instanceof Number) {
                map.putDouble(key, ((Number) value).doubleValue());
            } else if (value instanceof Boolean) {
                map.putBoolean(key, (Boolean) value);
            } else {
                map.putString(key, String.valueOf(value));
            }
        }
        return map;
    }

    private Map<String, Object> reflectToMap(Object obj, int depth) {
        Map<String, Object> result = new LinkedHashMap<>();
        if (obj == null || depth > 2) return result;

        try {
            for (Method method : obj.getClass().getMethods()) {
                if (method.getParameterTypes().length == 0 &&
                        (method.getName().startsWith("get") || method.getName().startsWith("is"))) {

                    String key = method.getName().replaceFirst("^(get|is)", "");
                    if (key.isEmpty()) continue;

                    key = key.substring(0, 1).toLowerCase() + key.substring(1);

                    try {
                        Object value = method.invoke(obj);
                        result.put(key, value);
                    } catch (Exception ignored) { }
                }
            }
        } catch (Exception e) {
            Log.w(TAG, "Reflection error", e);
        }

        return result;
    }

    private String formatTestTypeName(String testType) {
        switch (testType.toUpperCase()) {
            case "FEVC": return "Forced Expiratory Volume Capacity";
            case "FVL": return "Flow Volume Loop";
            case "SVC": return "Slow Vital Capacity";
            case "MVV": return "Maximum Voluntary Ventilation";
            default: return testType;
        }
    }

    // FIXED: Update all event sending methods
    private void sendEvent(String eventName, WritableMap data) {
        try {
            if (ctx != null && ctx.hasActiveCatalystInstance()) {
                // FIXED: Use putDouble for timestamps
                if (data != null && !data.hasKey("timestamp")) {
                    data.putDouble("timestamp", (double) System.currentTimeMillis());
                }
                ctx.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                        .emit(eventName, data);
            }
        } catch (Exception e) {
            Log.w(TAG, "Error sending event: " + eventName, e);
        }
    }

    // Permission methods implementation
    @ReactMethod
    public void requestPermissions(Promise promise) {
        this.permissionPromise = promise;
        List<String> missingPermissions = getMissingPermissions();

        if (missingPermissions.isEmpty()) {
            WritableMap result = Arguments.createMap();
            result.putBoolean("granted", true);
            result.putString("message", "All permissions already granted");
            promise.resolve(result);
            return;
        }

        PermissionAwareActivity activity = (PermissionAwareActivity) getCurrentActivity();
        if (activity == null) {
            promise.reject("PERMISSION_ERROR", "Activity not available");
            return;
        }

        activity.requestPermissions(
                missingPermissions.toArray(new String[0]),
                PERMISSION_REQUEST_CODE,
                this
        );
    }

    @ReactMethod
    public void checkPermissions(Promise promise) {
        List<String> missingPermissions = getMissingPermissions();
        WritableMap result = Arguments.createMap();
        result.putBoolean("granted", missingPermissions.isEmpty());

        WritableArray missing = Arguments.createArray();
        for (String permission : missingPermissions) {
            missing.pushString(permission);
        }

        result.putArray("missingPermissions", missing);
        promise.resolve(result);
    }

    @Override
    public boolean onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        if (requestCode == PERMISSION_REQUEST_CODE && permissionPromise != null) {
            boolean allGranted = true;
            List<String> deniedPermissions = new ArrayList<>();

            for (int i = 0; i < permissions.length; i++) {
                if (grantResults[i] != PackageManager.PERMISSION_GRANTED) {
                    allGranted = false;
                    deniedPermissions.add(permissions[i]);
                }
            }

            WritableMap result = Arguments.createMap();
            result.putBoolean("granted", allGranted);

            if (!allGranted) {
                WritableArray denied = Arguments.createArray();
                for (String permission : deniedPermissions) {
                    denied.pushString(permission);
                }
                result.putArray("deniedPermissions", denied);
                result.putString("message", "Some permissions were denied");
            } else {
                result.putString("message", "All permissions granted");
            }

            permissionPromise.resolve(result);
            permissionPromise = null;
            return true;
        }
        return false;
    }

    @Override
    public void enableTest() {

    }

    @Override
    public void lastConnectedDeviceFound(@NonNull BluetoothDevice bluetoothDevice) {
        Log.d(TAG, "=== LAST CONNECTED DEVICE FOUND ===");
        WritableMap deviceMap = Arguments.createMap();
        deviceMap.putString("address", bluetoothDevice.getAddress());

        // FIXED: Check for BLUETOOTH_CONNECT permission before calling getName()
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            // Android 12+ requires BLUETOOTH_CONNECT permission
            if (ContextCompat.checkSelfPermission(getReactApplicationContext(),
                    Manifest.permission.BLUETOOTH_CONNECT) == PackageManager.PERMISSION_GRANTED) {
                deviceMap.putString("name", bluetoothDevice.getName());
            } else {
                // Permission not granted, use address as fallback or generic name
                deviceMap.putString("name", "Bluetooth Device");
                Log.w(TAG, "BLUETOOTH_CONNECT permission not granted, cannot get device name");
            }
        } else {
            // For Android 11 and below, no permission check needed
            deviceMap.putString("name", bluetoothDevice.getName());
        }

        deviceMap.putDouble("timestamp", (double) System.currentTimeMillis());
        sendEvent("onLastConnectedDeviceFound", deviceMap);
    }


    @Override
    public void testCompleted() {
        Log.d(TAG, "=== TEST COMPLETED ===");
        WritableMap eventData = Arguments.createMap();
        eventData.putBoolean("completed", true);
        eventData.putDouble("timestamp", (double) System.currentTimeMillis());
        sendEvent("onTestCompleted", eventData);
    }


    @Override
    public void invalidManeuver(int trialNumber) {
        Log.d(TAG, "=== INVALID MANEUVER === Trial: " + trialNumber);
        WritableMap eventData = Arguments.createMap();
        eventData.putInt("trialNumber", trialNumber);
        eventData.putString("reason", "Invalid breathing maneuver detected");
        eventData.putBoolean("canRetry", true);
        eventData.putDouble("timestamp", (double) System.currentTimeMillis());
        sendEvent("onInvalidManeuver", eventData);
    }


    @Override
    public void getTestResult(@NonNull TestResultsModel testResultsModel, int trialCount) {
        Log.d(TAG, "=== GET TEST RESULT === Trial Count: " + trialCount);

        // Store the result for getTestResults callback
        this.lastTestResult = testResultsModel;

        WritableMap resultMap = Arguments.createMap();

        // Basic test info
        resultMap.putInt("trialCount", trialCount);
        resultMap.putDouble("timestamp", (double) System.currentTimeMillis());

        // Device info
        if (testResultsModel.getDeviceType() != null) {
            resultMap.putInt("deviceType", testResultsModel.getDeviceType().getValue());
        }

        // Pre-trial results
        if (testResultsModel.getPreTestSessionResults() != null) {
            WritableMap preResults = convertTestSessionToMap(testResultsModel.getPreTestSessionResults());
            resultMap.putMap("preTestResults", preResults);
        }

        // Post-trial results
        if (testResultsModel.getPostTestSessionResults() != null) {
            WritableMap postResults = convertTestSessionToMap(testResultsModel.getPostTestSessionResults());
            resultMap.putMap("postTestResults", postResults);
        }

        sendEvent("onTestResult", resultMap);
    }

    @Override
    public void getTestResults(@NonNull TestResultsModel testResultsModel) {
        Log.d(TAG, "=== GET TEST RESULTS COMPLETE ===");

        this.lastTestResult = testResultsModel;

        WritableMap resultMap = Arguments.createMap();

        try {
            // Convert complete test results
            resultMap.putDouble("completedAt", (double) System.currentTimeMillis());

            // Device type
            if (testResultsModel.getDeviceType() != null) {
                resultMap.putInt("deviceType", testResultsModel.getDeviceType().getValue());
                resultMap.putString("deviceTypeName", testResultsModel.getDeviceType().name());
            }

            // Pre-trial session results
            if (testResultsModel.getPreTestSessionResults() != null) {
                WritableMap preSession = convertTestSessionToMap(testResultsModel.getPreTestSessionResults());
                resultMap.putMap("preTestSessionResults", preSession);
            }

            // Post-trial session results
            if (testResultsModel.getPostTestSessionResults() != null) {
                WritableMap postSession = convertTestSessionToMap(testResultsModel.getPostTestSessionResults());
                resultMap.putMap("postTestSessionResults", postSession);
            }

            // Notes
            if (testResultsModel.getNotes() != null) {
                resultMap.putString("notes", testResultsModel.getNotes());
            }

            // Enhanced result processing
            resultMap.putMap("enhancedResults", processEnhancedResults(testResultsModel));

            Log.d(TAG, "Sending complete test results to React Native");
            sendEvent("onTestResultsComplete", resultMap);

        } catch (Exception e) {
            Log.e(TAG, "Error processing test results", e);
            WritableMap errorMap = Arguments.createMap();
            errorMap.putString("error", "Failed to process test results: " + e.getMessage());
            sendEvent("onTestResultsError", errorMap);
        }
    }

    // Helper method to convert TestSessionModel to WritableMap
    private WritableMap convertTestSessionToMap(TestSessionModel session) {
        WritableMap sessionMap = Arguments.createMap();

        if (session.getTestType() != null) {
            sessionMap.putInt("testType", session.getTestType().getValue());
            sessionMap.putString("testTypeName", session.getTestType().name());
        }

        // Best trial number
        if (session.getBestTrialNumber() != null) {
            sessionMap.putInt("bestTrialNumber", session.getBestTrialNumber());
        }

        // Session score
        if (session.getSessionScore() != null) {
            sessionMap.putString("sessionScore", session.getSessionScore());
        }

        // Variance data
        if (session.getFVCVariance() != null) {
            sessionMap.putString("fvcVariance", session.getFVCVariance());
        }

        if (session.getFEV1Variance() != null) {
            sessionMap.putString("fev1Variance", session.getFEV1Variance());
        }

        // Suggested diagnosis
        if (session.getSuggestedDiagnosis() != null) {
            sessionMap.putString("suggestedDiagnosis", session.getSuggestedDiagnosis());
        }

        // Test date
        if (session.getTestDate() != null) {
            sessionMap.putDouble("testDate", session.getTestDate().getTime());
        }

        // Trials list
        if (session.getTrialsList() != null && !session.getTrialsList().isEmpty()) {
            WritableArray trialsArray = Arguments.createArray();

            for (Map.Entry<Integer, TrialResultModel> entry : session.getTrialsList().entrySet()) {
                WritableMap trialMap = convertTrialToMap(entry.getValue(), entry.getKey());
                trialsArray.pushMap(trialMap);
            }

            sessionMap.putArray("trials", trialsArray);
            sessionMap.putInt("trialsCount", session.getTrialsList().size());
        }

        return sessionMap;
    }

    // Helper method to convert TrialResultModel to WritableMap
    private WritableMap convertTrialToMap(TrialResultModel trial, int trialNumber) {
        WritableMap trialMap = Arguments.createMap();
        trialMap.putInt("trialNumber", trialNumber);

        // Collect measured values first (so we don't overwrite them later)
        Map<String, Double> spirometryValues = new HashMap<>();
        spirometryValues.put("fvc", 0.0);
        spirometryValues.put("fev1", 0.0);
        spirometryValues.put("pef", 0.0);
        spirometryValues.put("fef25", 0.0);
        spirometryValues.put("fef50", 0.0);
        spirometryValues.put("fef75", 0.0);
        spirometryValues.put("fef2575", 0.0);
        spirometryValues.put("fivc", 0.0);
        spirometryValues.put("fiv1", 0.0);
        spirometryValues.put("pif", 0.0);
        spirometryValues.put("fet", 0.0);

        // Parameters array for RN
        WritableArray parametersArray = Arguments.createArray();

        if (trial.getParameters() != null && trial.getParameters().length > 0) {
            for (ParametersModel param : trial.getParameters()) {
                // Push full parameter object
                WritableMap paramMap = Arguments.createMap();
                paramMap.putString("name", param.getName());
                paramMap.putString("value", param.getValue());
                paramMap.putString("unit", param.getUnit());
                paramMap.putString("predicted", param.getPredicted());
                paramMap.putString("predictedPercentage", param.getPredictedPercentage());
                paramMap.putString("lln", param.getLln());
                paramMap.putString("zScore", param.getZScore());
                parametersArray.pushMap(paramMap);

                // Extract key metrics safely
                try {
                    double value = Double.parseDouble(param.getValue());
                    String name = (param.getName() == null ? "" : param.getName()).toUpperCase();

                    // Normalize common aliases
                    if (name.equals("FVC") || name.contains("FORCED") && name.contains("VITAL") && name.contains("CAPACITY")) {
                        spirometryValues.put("fvc", value);
                    } else if (name.equals("FEV1") || name.contains("FORCED") && name.contains("EXPIRATORY") && name.contains("VOLUME") && name.contains("1")) {
                        spirometryValues.put("fev1", value);
                    } else if (name.equals("PEF") || (name.contains("PEAK") && name.contains("EXPIRATORY"))) {
                        spirometryValues.put("pef", value);
                    } else if (name.contains("FEF25")) {
                        spirometryValues.put("fef25", value);
                    } else if (name.contains("FEF50")) {
                        spirometryValues.put("fef50", value);
                    } else if (name.contains("FEF75")) {
                        spirometryValues.put("fef75", value);
                    } else if (name.contains("FEF25-75") || name.contains("FEF2575") || name.contains("25-75")) {
                        spirometryValues.put("fef2575", value);
                    } else if (name.equals("FIVC") || (name.contains("FORCED") && name.contains("INSPIRATORY") && name.contains("VITAL"))) {
                        spirometryValues.put("fivc", value);
                    } else if (name.equals("FIV1") || (name.contains("FORCED") && name.contains("INSPIRATORY") && name.contains("VOLUME") && name.contains("1"))) {
                        spirometryValues.put("fiv1", value);
                    } else if (name.equals("PIF") || (name.contains("PEAK") && name.contains("INSPIRATORY"))) {
                        spirometryValues.put("pif", value);
                    } else if (name.equals("FET") || name.contains("FORCED") && name.contains("EXPIRATORY") && name.contains("TIME")) {
                        spirometryValues.put("fet", value);
                    }
                } catch (Exception e) {
                    Log.w(TAG, "Could not parse parameter value: " + param.getValue());
                }
            }
        }

        // Write measured values once (do NOT overwrite with zeros afterwards)
        for (Map.Entry<String, Double> entry : spirometryValues.entrySet()) {
            trialMap.putDouble(entry.getKey(), entry.getValue());
        }

        // Ratio if both available
        double fvc = spirometryValues.get("fvc");
        double fev1 = spirometryValues.get("fev1");
        if (fvc > 0 && fev1 > 0) {
            trialMap.putDouble("fev1FvcRatio", (fev1 / fvc) * 100.0);
        }

        // Attach arrays/diagnosis
        trialMap.putArray("parameters", parametersArray);
        trialMap.putArray("flowData", Arguments.createArray());
        trialMap.putArray("volumeData", Arguments.createArray());
        trialMap.putArray("timeData", Arguments.createArray());

        if (trial.getSuggestedDiagnosis() != null) {
            trialMap.putString("suggestedDiagnosis", trial.getSuggestedDiagnosis());
        }

        return trialMap;
    }


    // Helper method to process enhanced results
    private WritableMap processEnhancedResults(TestResultsModel results) {
        WritableMap enhanced = Arguments.createMap();

        // Calculate summary statistics
        TestSessionModel preSession = results.getPreTestSessionResults();
        TestSessionModel postSession = results.getPostTestSessionResults();

        if (preSession != null) {
            WritableMap preStats = calculateSessionStats(preSession);
            enhanced.putMap("preStats", preStats);
        }

        if (postSession != null) {
            WritableMap postStats = calculateSessionStats(postSession);
            enhanced.putMap("postStats", postStats);

            // Calculate improvement if both sessions exist
            if (preSession != null) {
                WritableMap improvement = calculateImprovement(preSession, postSession);
                enhanced.putMap("improvement", improvement);
            }
        }

        return enhanced;
    }

    // Helper method to calculate session statistics
    private WritableMap calculateSessionStats(TestSessionModel session) {
        WritableMap stats = Arguments.createMap();

        if (session.getTrialsList() != null && !session.getTrialsList().isEmpty()) {
            TrialResultModel bestTrial = session.getTrialsList().get(session.getBestTrialNumber());

            if (bestTrial != null && bestTrial.getParameters() != null) {
                for (ParametersModel param : bestTrial.getParameters()) {
                    try {
                        if ("FVC".equals(param.getName())) {
                            stats.putDouble("bestFVC", Double.parseDouble(param.getValue()));
                            stats.putString("fvcPercentage", param.getPredictedPercentage() + "%");
                        } else if ("FEV1".equals(param.getName())) {
                            stats.putDouble("bestFEV1", Double.parseDouble(param.getValue()));
                            stats.putString("fev1Percentage", param.getPredictedPercentage() + "%");
                        }
                    } catch (NumberFormatException e) {
                        Log.w(TAG, "Error parsing parameter value: " + param.getValue());
                    }
                }
            }

            stats.putInt("totalTrials", session.getTrialsList().size());
        }

        return stats;
    }

    // Helper method to calculate improvement between sessions
    private WritableMap calculateImprovement(TestSessionModel preSession, TestSessionModel postSession) {
        WritableMap improvement = Arguments.createMap();

        // This would contain logic to compare pre vs post results
        // Implementation depends on your specific requirements

        return improvement;
    }

    // Add method to get current trial status
    @ReactMethod
    public void getCurrentTrialStatus(Promise promise) {
        try {
            WritableMap status = Arguments.createMap();
            status.putBoolean("sessionActive", testSessionActive);
            status.putBoolean("trialActive", trialActive);
            status.putInt("currentTrialNumber", currentTrialNumber);
            status.putInt("maxTrials", maxTrials);
            status.putBoolean("isPostTrialMode", isPostTrialMode);
            status.putInt("preTrialsCount", preTrialResults.size());
            status.putInt("postTrialsCount", postTrialResults.size());

            promise.resolve(status);
        } catch (Exception e) {
            promise.reject("GET_TRIAL_STATUS_ERROR", e.getMessage());
        }
    }

    // Add method to start post trials

}