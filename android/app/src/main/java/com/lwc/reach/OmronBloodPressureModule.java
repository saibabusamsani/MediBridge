package com.lwc.reach;


import static android.content.Context.RECEIVER_NOT_EXPORTED;
import static com.facebook.react.bridge.UiThreadUtil.runOnUiThread;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.os.Build;

import androidx.annotation.NonNull;

import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.modules.core.DeviceEventManagerModule;
import com.lwc.reach.utility.Constants;
import com.lwc.reach.utility.sampleLog;
import com.omronhealthcare.OmronConnectivityLibrary.OmronLibrary.DeviceConfiguration.OmronPeripheralManagerConfig;
import com.omronhealthcare.OmronConnectivityLibrary.OmronLibrary.Interface.OmronPeripheralManagerConnectStateListener;
import com.omronhealthcare.OmronConnectivityLibrary.OmronLibrary.Interface.OmronPeripheralManagerDataTransferListener;
import com.omronhealthcare.OmronConnectivityLibrary.OmronLibrary.LibraryManager.OmronPeripheralManager;
import com.omronhealthcare.OmronConnectivityLibrary.OmronLibrary.LibraryManager.SharedManager;
import com.omronhealthcare.OmronConnectivityLibrary.OmronLibrary.Model.OmronErrorInfo;
import com.omronhealthcare.OmronConnectivityLibrary.OmronLibrary.Model.OmronPeripheral;
import com.omronhealthcare.OmronConnectivityLibrary.OmronLibrary.OmronUtility.OmronConstants;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class OmronBloodPressureModule extends ReactContextBaseJavaModule {

    private final ReactApplicationContext context;
    private final String TAG = "omron";
    private OmronPeripheral mSelectedPeripheral;
    private Map<String, String> device = null;

    OmronBloodPressureModule(ReactApplicationContext context) {
        super(context);
        this.context = context;
    }

    @NonNull
    @Override
    public String getName() {
        return "OmronBloodPressureModule";
    }


    @ReactMethod
    private void startDataGetting(String uuid, String localName) {
        mSelectedPeripheral = new OmronPeripheral(localName,uuid);
        SharedManager configManager = OmronPeripheralManager.sharedManager(context);
         device = configManager.getConfiguration().getDeviceConfigGroupIdAndGroupIncludedId(mSelectedPeripheral.getDeviceGroupIDKey(), mSelectedPeripheral.getDeviceGroupIncludedGroupIDKey());
        // Filter device to scan and connect (optional)
        if (mSelectedPeripheral != null && mSelectedPeripheral.getDeviceGroupIDKey() != null && mSelectedPeripheral.getDeviceGroupIncludedGroupIDKey() != null) {
            // Add item
            device.put(Constants.deviceInfoKeys.KEY_LOCAL_NAME, mSelectedPeripheral.getLocalName());
            device.put(Constants.deviceInfoKeys.KEY_UUID, mSelectedPeripheral.getUuid());
            device.put(Constants.deviceInfoKeys.KEY_SELECTED_USER, String.valueOf(1));
            device.put(Constants.deviceInfoKeys.KEY_SEQUENCE_NO, null);

        }
        transferUsersDataWithPeripheral(true);
    }

    private void transferUsersDataWithPeripheral(final boolean isHistoricDataRead) {
        startOmronPeripheralManager(isHistoricDataRead);
        // Set State Change Listener
        setStateChanges();
//        connectStatus = connectStatus_Scanning;
        OmronPeripheralManager.sharedManager(context).startDataTransferFromPeripheral(mSelectedPeripheral, 1, true, new OmronPeripheralManagerDataTransferListener() {
            @Override
            public void onDataTransferCompleted(OmronPeripheral peripheral, final OmronErrorInfo resultInfo) {
                if (resultInfo.isSuccess() && peripheral != null) {
                    mSelectedPeripheral = peripheral; // Saving for Transfer Function
                    OmronPeripheralManager.sharedManager(context).endDataTransferFromPeripheral(new OmronPeripheralManagerDataTransferListener() {
                        @Override
                        public void onDataTransferCompleted(final OmronPeripheral peripheral, final OmronErrorInfo resultInfo2) {
                            if (resultInfo2.isSuccess() && peripheral != null) {
                                ArrayList<HashMap<String, Object>> vitalDataList = null;
                                HashMap<String, Object> vitalData = (HashMap<String, Object>) peripheral.getVitalData();
                                if (vitalData != null) {
                                    vitalDataList = (ArrayList<HashMap<String, Object>>) vitalData.get(OmronConstants.OMRONVitalDataBloodPressureKey);
                                    if (vitalData.size() == 0) {
                                        WritableMap payload = Arguments.createMap();
                                        payload.putBoolean("isDataAvailable",false);
                                        payload.putString("systolicKey",null );
                                        payload.putString("diastolicKey", null);
                                        payload.putString("pulseKey",null);
                                        payload.putString("info", resultInfo.getMessageInfo() + "\nError : " + resultInfo.getDetailInfo());
                                        ReactContext reactContext = getReactApplicationContext();
                                        reactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                                                .emit("dataTransfer", payload);
                                    } else {
                                        assert vitalDataList != null;
                                        HashMap<String, Object> vitalDataItem = vitalDataList.get(vitalDataList.size() - 1);

                                        String SystolicKey= getValue(vitalDataItem, OmronConstants.OMRONVitalData.SystolicKey);
                                        String DiastolicKey= getValue(vitalDataItem, OmronConstants.OMRONVitalData.DiastolicKey);
                                        String PulseKey= getValue(vitalDataItem, OmronConstants.OMRONVitalData.PulseKey);
                                        WritableMap payload = Arguments.createMap();
                                        payload.putBoolean("isDataAvailable",true);
                                        payload.putString("systolicKey",SystolicKey );
                                        payload.putString("diastolicKey", DiastolicKey);
                                        payload.putString("pulseKey",PulseKey);
                                        payload.putString("info", resultInfo.getMessageInfo() + "\nError : " + resultInfo.getDetailInfo());

                                        ReactContext reactContext = getReactApplicationContext();
                                        reactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                                                .emit("dataTransfer", payload);
                                    }
                                }

                            }
                        }
                    });
                } else {
                    WritableMap payload = Arguments.createMap();
                    payload.putBoolean("isDataAvailable",false);
                    payload.putString("systolicKey",null );
                    payload.putString("diastolicKey", null);
                    payload.putString("pulseKey",null);
                    payload.putString("info", resultInfo.getMessageInfo() + "\nError : " + resultInfo.getDetailInfo());
                    ReactContext reactContext = getReactApplicationContext();
                    reactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                            .emit("dataTransfer", payload);
                }
            }

        });
    }

    /**
     * Configure library functionalities
     */
    private void startOmronPeripheralManager(boolean isHistoricDataRead) {

        OmronPeripheralManagerConfig peripheralConfig = OmronPeripheralManager.sharedManager(context).getConfiguration();
        sampleLog.d(TAG, "Library Identifier : " + peripheralConfig.getLibraryIdentifier());
        if (device != null && device.get(OmronConstants.OMRONBLEConfigDevice.GroupID) != null && device.get(OmronConstants.OMRONBLEConfigDevice.GroupIncludedGroupID) != null) {
            List<HashMap<String, String>> filterDevices = new ArrayList<>();
            filterDevices.add((HashMap<String, String>) device);
            peripheralConfig.deviceFilters = filterDevices;
        }
        ArrayList<HashMap> deviceSettings = new ArrayList<>();

        // Personal device settings (optional)
        deviceSettings = (ArrayList<HashMap>) getPersonalSettings(deviceSettings);

        // Scan settings (optional)
        deviceSettings = (ArrayList<HashMap>) getScanSettings(deviceSettings);

        peripheralConfig.deviceSettings = deviceSettings;
        // Set Scan timeout interval (optional)
        peripheralConfig.timeoutInterval = Constants.CONNECTION_TIMEOUT;
        // Set User Hash Id (mandatory)
        peripheralConfig.userHashId = "<email_address_of_user>"; // Set logged in user email
        // Disclaimer: Read definition before usage
        peripheralConfig.enableAllDataRead = isHistoricDataRead;
        // Set configuration for OmronPeripheralManager
        OmronPeripheralManager.sharedManager(context).setConfiguration(peripheralConfig);

        //Initialize the connection process.
        OmronPeripheralManager.sharedManager(context).startManager();

        // Notification Listener for BLE State Change
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            context.registerReceiver(mMessageReceiver,
                    new IntentFilter(OmronConstants.OMRONBLEBluetoothStateNotification), RECEIVER_NOT_EXPORTED);
        }

        //Track instances of BroadcastReceiver.
//        isReceiverRegistered = true;
    }

    private final BroadcastReceiver mMessageReceiver = new BroadcastReceiver() {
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
//                            connectStatus = connectStatus_Connecting;
                            status = "Connecting...";
                        } else if (state == OmronConstants.OMRONBLEConnectionState.CONNECTED) {
                            status = "Connected";
                        } else if (state == OmronConstants.OMRONBLEConnectionState.DISCONNECTING) {
//                            connectStatus = connectStatus_Idle;
                            status = "Disconnecting...";
                        } else if (state == OmronConstants.OMRONBLEConnectionState.DISCONNECTED) {
                            status = "Disconnected";
//                            enableDisableButton(true);
                        }
//                        setStatus(status);
                    }
                });
            }
        });
    }

    private List<HashMap> getScanSettings(List<HashMap> deviceSettings) {

        // Scan Settings
        HashMap<String, Object> ScanModeSettings = new HashMap<>();
        HashMap<String, HashMap> ScanSettings = new HashMap<>();
        ScanModeSettings.put(OmronConstants.OMRONDeviceScanSettings.ModeKey, OmronConstants.OMRONDeviceScanSettingsMode.MismatchSequence);
        ScanSettings.put(OmronConstants.OMRONDeviceScanSettingsKey, ScanModeSettings);

        deviceSettings.add(ScanSettings);

        return deviceSettings;
    }

    //individual setting
    private List<HashMap> getPersonalSettings(List<HashMap> deviceSettings) {
        HashMap<String, Object> bloodPressurePersonalSettings = new HashMap<>();
        HashMap<String, Object> settings = new HashMap<>();
        settings.put(OmronConstants.OMRONDevicePersonalSettings.BloodPressureKey, bloodPressurePersonalSettings);
        LocalDate dateOfBirth = null;

        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O) {
            dateOfBirth = LocalDate.parse("01/01/2000", DateTimeFormatter.ofPattern("dd/MM/yyyy"));
        }
        settings.put(OmronConstants.OMRONDevicePersonalSettings.UserDateOfBirthKey, dateOfBirth);
        HashMap<String, HashMap> _personalSettings = new HashMap<>();
        _personalSettings.put(OmronConstants.OMRONDevicePersonalSettingsKey, settings);

        // Personal settings for device
        deviceSettings.add(_personalSettings);
        return deviceSettings;
    }

    private String getValue(Map<String, Object> dataList, String key) {
        Object objectData = dataList.get(key);
        if (objectData instanceof String) {
            return (String) objectData;
        } else if (objectData instanceof Long) {
            // Convert Long to String
            return String.valueOf(objectData);
        }
        return null;
    }

}
