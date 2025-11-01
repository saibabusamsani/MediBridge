

package com.lwc.reach; // replace your-app-name with your app’s name
import com.facebook.react.ReactPackage;
import com.facebook.react.bridge.NativeModule;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.uimanager.ViewManager;
import com.lwc.reach.safeylungmanager.SafeySpiroModule;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
public class MyAppPackage implements ReactPackage {
    @Override
    public List<ViewManager> createViewManagers(ReactApplicationContext reactContext) {
        return Collections.emptyList();

    }
    @Override
    public List<NativeModule> createNativeModules(

            ReactApplicationContext reactContext) {

        List<NativeModule> modules = new ArrayList<>();
        modules.add(new OmronSdkModule(reactContext));
        modules.add(new OmronBloodPressureModule(reactContext));
        modules.add(new AliveCorKitModule (reactContext));
        modules.add(new KioskModeModule (reactContext));
        modules.add(new FaceDetectionModule(reactContext));
        modules.add(new SafeySpiroModule(reactContext));


        return modules;

    }

}
 