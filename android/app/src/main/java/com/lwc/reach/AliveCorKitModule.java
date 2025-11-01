package com.lwc.reach;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.util.Log;

import androidx.annotation.NonNull;
import androidx.localbroadcastmanager.content.LocalBroadcastManager;
import androidx.preference.PreferenceManager;

import com.alivecor.api.AliveCorDevice;
import com.alivecor.api.AliveCorKitLite;
import com.alivecor.api.AliveCorServer;
import com.alivecor.api.InitListener;
import com.alivecor.api.LeadConfiguration;
import com.alivecor.api.RecordingConfiguration;
import com.alivecor.ecg.record.RecordEkgConstants;
import com.alivecor.ecg.record.RecordingHelpUrls;
import com.alivecor.universal_monitor.Filter;
import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.ReadableMap;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.modules.core.DeviceEventManagerModule;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;

import timber.log.Timber;

public class AliveCorKitModule extends ReactContextBaseJavaModule {

    private final ReactApplicationContext context;
    private boolean mAliveCorKitLiteInitialized = false;

    public AliveCorKitModule(ReactApplicationContext context) {
        super(context);
        this.context = context;
        registerReceiver();
    }

    @NonNull
    @Override
    public String getName() {
        return "AliveCorKitModule";
    }

    @ReactMethod
    public void initialize(String jwt, String partnerId, String bundleId, ReadableMap patientDataMap, Promise promise) {
        try {

            // Convert ReadableMap to JsonObject
            JsonObject patientData = new JsonParser().parse(patientDataMap.toString()).getAsJsonObject();
            Log.d("Patient",patientData.toString());
            AliveCorKitLite.initialize(context, jwt, new InitListener() {
                        @Override
                        public void onInitComplete() {
                            Timber.i("AliveCorKit init success");
                            promise.resolve("Initialization Success");
                            mAliveCorKitLiteInitialized = true;
                            startCustomRecording(patientData);
                        }

                        @Override
                        public void onInitError(Throwable t) {
                            Timber.e(t, "AliveCorKit init error");
                            promise.reject("Initialization Error", t);
                        }
                    },
                    AliveCorServer.STAGING_US, "reach",
                    bundleId,
                    partnerId,
                    true);
        } catch (IllegalArgumentException e) {
            Timber.e(e, "Invalid server value");
            promise.reject("Invalid server value", e);
        }
    }

    private void registerReceiver() {
        IntentFilter filter = new IntentFilter("CustomEvent");
        LocalBroadcastManager.getInstance(context).registerReceiver(new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                String eventName = intent.getStringExtra("eventName");
                String eventData = intent.getStringExtra("eventData");
                sendPdfGeneratedEvent(eventData);
//                sendEventToJS(eventName, eventData);
            }
        }, filter);
    }
    public void startCustomRecording(JsonObject patientData) {
        final AliveCorDevice device = AliveCorDevice.KARDIA_MOBILE;
        final LeadConfiguration leadsConfig = LeadConfiguration.SINGLE;
        final int recordingMaxDurationSec = 30;
        final Filter filterType = Filter.ENHANCED;

        // Use the current activity context instead of the application context
        Context context = getCurrentActivity();
        if (context == null) {
            Timber.e("Activity context is null, cannot start recording.");
            return;
        }

        Boolean vLockLeads = PreferenceManager.getDefaultSharedPreferences(context).getBoolean("KEY_LOCK_LEADS", false);

        Intent intent = new Intent(context, CustomFlowActivity.class);
        intent.putExtra(RecordEkgConstants.EXTRA_DEVICE, device);
        intent.putExtra(RecordEkgConstants.EXTRA_LEADS_CONFIG, leadsConfig.name());
        intent.putExtra(RecordEkgConstants.EXTRA_MAX_DURATION, recordingMaxDurationSec);
        intent.putExtra(RecordEkgConstants.EXTRA_FILTER_TYPE, filterType);
        intent.putExtra(RecordEkgConstants.EXTRA_REC_FREQUENCY, RecordingConfiguration.MAINS_FREQUENCY_50Hz);
        intent.putExtra(RecordEkgConstants.EXTRA_HELP_URLS, createHelpUrls());
        intent.putExtra(RecordEkgConstants.EXTRA_ENABLE_LEADS_BUTTONS, !vLockLeads);

        if (patientData != null) {
            intent.putExtra("EXTRA_PATIENT_DATA", patientData.toString());
        }
        context.startActivity(intent);
    }

    private RecordingHelpUrls createHelpUrls() {
        return new RecordingHelpUrls(
                "https://www.logitech.com",
                "https://www.marriott.com",
                "https://microcenter.com",
                "https://nfc.com",
                "https://google.com",
                "https://google.com",
                "https://bluetooth.com",
                "https://www.google.com",
                "https://www.apple.com");
    }

    private void sendPdfGeneratedEvent(String pdfPath) {
        if (context != null && context.hasActiveCatalystInstance()) {
            WritableMap params = Arguments.createMap();
            params.putString("pdfPath", pdfPath);
            context.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class).emit("pdfGenerated", params);
        }
    }

}