import { useEffect } from 'react';
import { PermissionsAndroid, Alert, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SplashScreen from 'react-native-splash-screen';
import requestBluetooth from './utils/BluetoothUtils';
import { useDispatch } from 'react-redux';
import { setMedibuddyEnabled } from './store/slices/PermissionSlice';

const requestPermissions = async () => {
  try {
    const permissions = [
      PermissionsAndroid.PERMISSIONS.CAMERA,
      PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
    ];
    if (Platform.OS === 'android' && Platform.Version > 31) {
      permissions.push(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
      permissions.push(PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN);
      permissions.push(PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT);
    }

    const grantedPermissions = await PermissionsAndroid.requestMultiple(permissions);

    const allPermissionsGranted = permissions.every(permission => grantedPermissions[permission] === PermissionsAndroid.RESULTS.GRANTED);

    return allPermissionsGranted;
  } catch (err) {
    console.warn(err);
    return false;
  }
};


const Splash = ({ navigation }) => {

  const dispatch=useDispatch();
  
  useEffect(() => {
    const initializeApp = async () => {
      const permissionsGranted = await requestPermissions();
      console.log('permission',permissionsGranted);
      
      const bluetoothEnabled = await requestBluetooth();
      console.log('bluetooth enabled',bluetoothEnabled);

      if (!permissionsGranted || !bluetoothEnabled) {
        Alert.alert(
          'Permissions Required',
          'This app requires camera, mic,notification and bluetooth to function properly. Please enable these permissions in your settings.',
          [{ text: 'OK', onPress: () => initializeApp() }],
        );
        return;
      }

      const checkFirstTimeLaunch = async () => {
        try {
          const isFirstTimeLaunch = await AsyncStorage.getItem('isFirstTimeLaunch');

          if (isFirstTimeLaunch === null) {
          // if(isForMobile)
          // {
          //   navigation.replace('Login');

          // }else{
          //   navigation.replace('KioskSetupScreen');

          // }

             navigation.replace('KioskSetupScreen');


          // First time launch
          } else {
            // Not the first time launch
            checkLoginStatus();
          }
        } catch (error) {
          console.error('Error checking first time launch:', error);
          SplashScreen.hide();
        }
      };

      const checkLoginStatus = async () => {
        try {
          const isLoggedIn = await AsyncStorage.getItem('isLoggedIn');

          if (isLoggedIn === '1') {

             const loginInfo = await AsyncStorage.getItem('loginInfo');

              dispatch(setMedibuddyEnabled(JSON.parse(loginInfo).modules.includes("Medibuddy_Client")));
            // User is logged in
            navigation.replace('HomePage2');
          } else {
            // User is not logged in
            navigation.replace('Login');
          }
        } catch (error) {
          console.error('Error checking login status:', error);
        } finally {
          SplashScreen.hide();
        }
      };

      checkFirstTimeLaunch();
    };

    initializeApp();
  }, [navigation]);

  return null;
};

export default Splash;
