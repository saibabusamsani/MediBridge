package com.lwc.reach;

import static android.content.Context.RECEIVER_NOT_EXPORTED;
import static com.facebook.react.bridge.UiThreadUtil.runOnUiThread;

import android.Manifest;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.os.Build;
import android.util.Log;

import androidx.annotation.NonNull;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;

import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.Callback;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.WritableArray;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.modules.core.DeviceEventManagerModule;
import com.lwc.reach.utility.Constants;
import com.lwc.reach.utility.sampleLog;
import com.omronhealthcare.OmronConnectivityLibrary.OmronLibrary.DeviceConfiguration.OmronPeripheralManagerConfig;
import com.omronhealthcare.OmronConnectivityLibrary.OmronLibrary.Interface.OmronPeripheralManagerConnectStateListener;
import com.omronhealthcare.OmronConnectivityLibrary.OmronLibrary.LibraryManager.OmronPeripheralManager;
import com.omronhealthcare.OmronConnectivityLibrary.OmronLibrary.LibraryManager.SharedManager;
import com.omronhealthcare.OmronConnectivityLibrary.OmronLibrary.Model.OmronErrorInfo;
import com.omronhealthcare.OmronConnectivityLibrary.OmronLibrary.Model.OmronPeripheral;
import com.omronhealthcare.OmronConnectivityLibrary.OmronLibrary.OmronUtility.OmronConstants;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class OmronSdkModule extends ReactContextBaseJavaModule {
    private static List<Map<String, String>> fullDeviceList;
    private static List<Map<String, String>> soundDeviceList;
    private final ReactApplicationContext context;
    private boolean isConnect = false;
    private boolean isScan = false;
    private List<OmronPeripheral> mPeripheralList;
    private HashMap<String, String> SelectedDeviceInfo;
    private OmronPeripheral mSelectedPeripheral;

    private final String TAG = "omron";
    private final BroadcastReceiver mMessageScanReceiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {

            // Get extra data included in the Intent
            int status = intent.getIntExtra(OmronConstants.OMRONBLEBluetoothStateKey, 0);

            if (status == OmronConstants.OMRONBLEBluetoothState.OMRONBLEBluetoothStateUnknown) {

                sampleLog.d(TAG, "Bluetooth is in unknown state");

            } else if (status == OmronConstants.OMRONBLEBluetoothState.OMRONBLEBluetoothStateOff) {

                sampleLog.d(TAG, "Bluetooth is currently powered off");

            } else if (status == OmronConstants.OMRONBLEBluetoothState.OMRONBLEBluetoothStateOn) {

                sampleLog.d(TAG, "Bluetooth is currently powered on");
            }
        }
    };

    OmronSdkModule(ReactApplicationContext context) {
        super(context);
        this.context = context;
    }

    @NonNull
    @Override
    public String getName() {
        return "OmronSdkModule";
    }

    @ReactMethod
    public void createCalendarEvent(String name, String location, Callback callback) {

        Log.d("CalendarModule", "Create event called with name: " + name
                + " and location: " + location);
        callback.invoke("Event created successfully"); // Invoke the callback with a success messa
    }

    @ReactMethod
    private void setApiKey(String apiKey) {
        OmronPeripheralManager.sharedManager(getReactApplicationContext()).setAPIKey(apiKey, null);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            context.registerReceiver(mMessageReceiver,
                    new IntentFilter(OmronConstants.OMRONBLEConfigurationFileAvailabilityStatusNotification), RECEIVER_NOT_EXPORTED);
        }
    }

    @ReactMethod
    private void getDeviceList(){
        if(Build.VERSION.SDK_INT < 31){
            if (ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED
                    || ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_COARSE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
                ActivityCompat.requestPermissions(context.getCurrentActivity(),
                        new String[]{
                                Manifest.permission.ACCESS_COARSE_LOCATION
                                , Manifest.permission.ACCESS_FINE_LOCATION
                        },
                        100);
            }
        } else {
            if (ContextCompat.checkSelfPermission(context, Manifest.permission.BLUETOOTH_SCAN) != PackageManager.PERMISSION_GRANTED
                    || ContextCompat.checkSelfPermission(context, Manifest.permission.BLUETOOTH_CONNECT) != PackageManager.PERMISSION_GRANTED) {
                ActivityCompat.requestPermissions(context.getCurrentActivity(),
                        new String[]{
                                Manifest.permission.BLUETOOTH_SCAN
                                , Manifest.permission.BLUETOOTH_CONNECT
                        },
                        100);
            }
        }
        if (fullDeviceList != null && !fullDeviceList.isEmpty()) {
            ReactContext reactContext = getReactApplicationContext();
            // Convert fullDeviceList to a suitable format
            WritableArray deviceArray = Arguments.createArray();
            for (Map<String, String> device : fullDeviceList) {
                WritableMap deviceMap = Arguments.createMap();
                for (Map.Entry<String, String> entry : device.entrySet()) {
                    deviceMap.putString(entry.getKey(), entry.getValue());
                }
                deviceArray.pushMap(deviceMap);
            }
            // Emit the array as a React Native event
            WritableMap payload = Arguments.createMap();
            payload.putArray("deviceListData", deviceArray);
            reactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                    .emit("deviceList", payload);
            Log.d(TAG, "devices loaded");

        }

    }

    private final BroadcastReceiver mMessageReceiver = new BroadcastReceiver() {

        @Override
        public void onReceive(Context context, Intent intent) {

            if (mMessageReceiver != null) {
                context.unregisterReceiver(mMessageReceiver);
            }
            // Get extra data included in the Intent
            final int status = intent.getIntExtra(OmronConstants.OMRONConfigurationStatusKey, 0);

            if (status == OmronConstants.OMRONConfigurationStatus.OMRONConfigurationFileSuccess) {
                Log.d(TAG, "Config File Extract Success");
                loadDeviceList();

            } else if (status == OmronConstants.OMRONConfigurationStatus.OMRONConfigurationFileError) {
                Log.d(TAG, "Config File Extract Failure");
            } else if (status == OmronConstants.OMRONConfigurationStatus.OMRONConfigurationFileUpdateError) {
                Log.d(TAG, "Config File Update Failure");
            }
        }
    };

    private boolean loadDeviceList() {
        fullDeviceList = new ArrayList<>();
        soundDeviceList = new ArrayList<>();
        SharedManager configManager = OmronPeripheralManager.sharedManager(context);
        Map<String, Object> retrieveManagerConfiguration = configManager.retrieveManagerConfiguration();
        if (retrieveManagerConfiguration != null) {
            fullDeviceList = (List<Map<String, String>>) retrieveManagerConfiguration.get(OmronConstants.OMRONBLEConfigDeviceKey);
            if (fullDeviceList != null && !fullDeviceList.isEmpty()) {
                return true;
            }
        }
        return false;
    }



    @ReactMethod
    private void startScanProcess(String modelName) {
        startOmronPeripheralManager(false, true);
        // Set State Change Listener
        setStateChanges();
        startScan(modelName);
    }

    private void startOmronPeripheralManager(boolean isHistoricDataRead, boolean isPairing) {

        OmronPeripheralManagerConfig peripheralConfig = OmronPeripheralManager.sharedManager(context).getConfiguration();
        Log.d(TAG, "Library Identifier : " + peripheralConfig.getLibraryIdentifier());

        // Filter device to scan and connect (optional)
        List<HashMap<String, String>> filterDevices = new ArrayList<>();
        for (Map<String, String> _device : fullDeviceList) {
            if (_device != null && _device.get(OmronConstants.OMRONBLEConfigDevice.GroupID) != null && _device.get(OmronConstants.OMRONBLEConfigDevice.GroupIncludedGroupID) != null) {
                // Add item
                filterDevices.add((HashMap<String, String>) _device);
            }
        }
        peripheralConfig.deviceFilters = filterDevices;
        // Set Scan timeout interval (optional)
        peripheralConfig.timeoutInterval = Constants.CONNECTION_TIMEOUT;
        // Set User Hash Id (mandatory)
        peripheralConfig.userHashId = "yuggu65@gmail.com"; // Set logged in user email

        ArrayList<HashMap> deviceSettings = new ArrayList<>();
        // Scan settings
        deviceSettings = (ArrayList<HashMap>) getScanSettings(deviceSettings);

        peripheralConfig.deviceSettings = deviceSettings;

        // Set configuration for OmronPeripheralManager
        OmronPeripheralManager.sharedManager(context).setConfiguration(peripheralConfig);

        //Initialize the connection process.
        OmronPeripheralManager.sharedManager(context).startManager();

        // Notification Listener for BLE State Change
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            context.registerReceiver(mMessageScanReceiver,
                    new IntentFilter(OmronConstants.OMRONBLEBluetoothStateNotification), RECEIVER_NOT_EXPORTED);
        }
    }

    private List<HashMap> getScanSettings(List<HashMap> deviceSettings) {

        // Scan Settings
        HashMap<String, Object> ScanModeSettings = new HashMap<>();
        HashMap<String, HashMap> ScanSettings = new HashMap<>();
        ScanModeSettings.put(OmronConstants.OMRONDeviceScanSettings.ModeKey, OmronConstants.OMRONDeviceScanSettingsMode.Pairing);
        ScanSettings.put(OmronConstants.OMRONDeviceScanSettingsKey, ScanModeSettings);

        deviceSettings.add(ScanSettings);

        return deviceSettings;
    }

    private void setStateChanges() {
        // Listen to Device state changes using OmronPeripheralManager
        OmronPeripheralManager.sharedManager(context).onConnectStateChange(new OmronPeripheralManagerConnectStateListener() {

            @Override
            public void onConnectStateChange(final int state) {

                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {

                        String status = "-";

                        if (state == OmronConstants.OMRONBLEConnectionState.CONNECTING) {
                            isConnect = true;
                            status = "Connecting...";
                        } else if (state == OmronConstants.OMRONBLEConnectionState.CONNECTED) {
                            status = "Connected";
                        } else if (state == OmronConstants.OMRONBLEConnectionState.DISCONNECTING) {
                            isConnect = false;
                            status = "Disconnecting...";
                        } else if (state == OmronConstants.OMRONBLEConnectionState.DISCONNECTED) {
                            status = "Disconnected";
                        }
                        sampleLog.d(TAG, status);
                    }
                });
            }
        });
    }

    private void startScan(String modelName) {
        // Start Scanning for Devices using OmronPeripheralManager
        isScan = true;
        mPeripheralList = new ArrayList<>();
        OmronPeripheralManager.sharedManager(context).startScanPeripherals(
                (peripheralList, resultInfo) ->
                        runOnUiThread(() -> {
                            if (resultInfo.isSuccess()) {
                                for (OmronPeripheral peripheral : peripheralList) {
                                    String name = peripheral.getModelName();
                                    String localName = peripheral.getLocalName();

                                    if (!name.isEmpty()&& modelName.equals(name)) {
                                        String uuid = peripheral.getUuid();
                                        boolean isAddItem = true;
                                        for (OmronPeripheral existingPeripheral : mPeripheralList) {
                                            if (existingPeripheral.getUuid().equals(uuid)) {
                                                isAddItem = false;
                                                break;
                                            }
                                        }
                                        if (isAddItem) {
                                            mPeripheralList.add(peripheral);
                                            WritableMap payload = Arguments.createMap();
                                            payload.putBoolean("isYourDeviceAvailable",true );
                                            payload.putString("info", null);
                                            payload.putString("deviceuuid",uuid);

                                            ReactContext reactContext = getReactApplicationContext();
                                            reactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                                                    .emit("connectionStatus", payload);
                                            OmronPeripheralManager.sharedManager(context).stopScanPeripherals();
                                        }
                                    }
                                }
                            } else {
                                isScan = false;
                                WritableMap payload = Arguments.createMap();
                                payload.putBoolean("isYourDeviceAvailable",false );
                                payload.putString("info", resultInfo.getMessageInfo() + "\nError : " + resultInfo.getDetailInfo());
                                payload.putString("deviceuuid",null);

                                ReactContext reactContext = getReactApplicationContext();
                                reactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                                        .emit("connectionStatus", payload);
                            }
                        }));
    }

    @ReactMethod
    private void startPairing(String uuid) {
        for (OmronPeripheral existingPeripheral : mPeripheralList) {
            if (existingPeripheral.getUuid().equals(uuid)) {
                mSelectedPeripheral = existingPeripheral;
                break;
            }
        }
        SharedManager configManager = OmronPeripheralManager.sharedManager(context);

        SelectedDeviceInfo = (HashMap<String, String>) configManager.getConfiguration().getDeviceConfigGroupIdAndGroupIncludedId(mSelectedPeripheral.getDeviceGroupIDKey(), mSelectedPeripheral.getDeviceGroupIncludedGroupIDKey());
        connectStart();

    }

    private void connectStart() {
        OmronPeripheralManagerConfig peripheralConfig = OmronPeripheralManager.sharedManager(context).getConfiguration();
        ArrayList<HashMap> deviceSettings = (ArrayList<HashMap>) peripheralConfig.deviceSettings;
        // Blood pressure settings (optional)
        deviceSettings = (ArrayList<HashMap>) getBloodPressureSettings(deviceSettings);

//        // Blood pressure settings (optional)
//        deviceSettings = (ArrayList<HashMap>) getBCMSettings(deviceSettings);
//
//        // Activity device settings (optional)
//        deviceSettings = (ArrayList<HashMap>) getActivitySettings(deviceSettings);

        peripheralConfig.deviceSettings = deviceSettings;
        OmronPeripheralManager.sharedManager(context).setConfiguration(peripheralConfig);
        connectPeripheral();
    }

    /**
     * Method to connect to the deviceIntent
     */
    private void connectPeripheral() {
        List<Integer> selectUsers = mSelectedPeripheral.getSelectedUsers();
        int users = Integer.parseInt(SelectedDeviceInfo.get(OmronConstants.OMRONBLEConfigDevice.Users));
        if (selectUsers.isEmpty() && users > 1) {
            mSelectedPeripheral.setSelectedUsers(Collections.singletonList(1));
            connectPeripheralNext();

        } else {
            connectPeripheralNext();
        }
    }

    private void connectPeripheralNext() {
        runOnUiThread(() -> {
            // Pair to Device using OmronPeripheralManager
            OmronPeripheralManager.sharedManager(context).connectPeripheral(mSelectedPeripheral,
                    (peripheral, resultInfo) -> connectionUpdateWithPeripheral(peripheral, resultInfo)
            );
        }
        );
    }

    private void connectionUpdateWithPeripheral(final OmronPeripheral peripheral, final OmronErrorInfo resultInfo) {
        runOnUiThread(() -> {
            if (resultInfo.isSuccess() && peripheral != null) {
                WritableMap payload = Arguments.createMap();

                payload.putBoolean("isYourDevicePaired",true );
                payload.putString("info", null);
                payload.putString("deviceuuid", peripheral.getUuid());
                payload.putString("localName", peripheral.getLocalName());
                ReactContext reactContext = getReactApplicationContext();
                reactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                        .emit("pairingStatus", payload);
                Log.d(TAG, "Omron device paired successfully!");
            } else {
                WritableMap payload = Arguments.createMap();
                payload.putBoolean("isYourDevicePaired",false );
                payload.putString("info", resultInfo.getMessageInfo() + "\nError : " + resultInfo.getDetailInfo());
                payload.putString("deviceuuid", null);
                payload.putString("localName", null);
                ReactContext reactContext = getReactApplicationContext();
                reactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                        .emit("pairingStatus", payload);
            }
        });
    }

    private List<HashMap> getBloodPressureSettings(List<HashMap> deviceSettings) {

        // Blood Pressure
        if (Integer.parseInt(SelectedDeviceInfo.get(OmronConstants.OMRONBLEConfigDevice.Category)) == OmronConstants.OMRONBLEDeviceCategory.BLOODPRESSURE) {
            HashMap<String, Object> bloodPressurePersonalSettings = new HashMap<>();
            bloodPressurePersonalSettings.put(OmronConstants.OMRONDevicePersonalSettings.BloodPressureTruReadEnableKey, OmronConstants.OMRONDevicePersonalSettingsBloodPressureTruReadStatus.Off);
            bloodPressurePersonalSettings.put(OmronConstants.OMRONDevicePersonalSettings.BloodPressureTruReadIntervalKey, OmronConstants.OMRONDevicePersonalSettingsBloodPressureTruReadInterval.Interval60);
            HashMap<String, Object> settings = new HashMap<>();
            settings.put(OmronConstants.OMRONDevicePersonalSettings.BloodPressureKey, bloodPressurePersonalSettings);
//            settings.put(OmronConstants.OMRONDevicePersonalSettings.UserDateOfBirthKey, "01/01/2000");
            LocalDate dateOfBirth = null;
            if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O) {
                dateOfBirth = LocalDate.parse("01/01/2000", DateTimeFormatter.ofPattern("dd/MM/yyyy"));
            }
            settings.put(OmronConstants.OMRONDevicePersonalSettings.UserDateOfBirthKey, dateOfBirth);
            HashMap<String, HashMap> _personalSettings = new HashMap<>();
            _personalSettings.put(OmronConstants.OMRONDevicePersonalSettingsKey, settings);

            // Personal settings for device
            deviceSettings.add(_personalSettings);
        }

        return deviceSettings;
    }




}