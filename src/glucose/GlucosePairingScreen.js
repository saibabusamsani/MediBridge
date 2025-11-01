import React, { useEffect, useState } from 'react';
import { Alert, Image, NativeEventEmitter, NativeModules, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { appColor } from '../assets/colors';
import BleManager from 'react-native-ble-manager';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {t} from "i18next";
import { checkAllDevicesConnected } from '../utils/DeviceUtil';



const BleManagerModule = NativeModules.BleManager;
const bleManagerEmitter = new NativeEventEmitter(BleManagerModule);

const GlucosePairingScreen = ({route}) => {
  const [showInstructions, setShowInstructions] = useState(false);
  const [buttonClicked, setButtonClicked] = useState(false);
  const GLUCOSE_CHARACTERISTIC = '00002a18-0000-1000-8000-00805f9b34fb';
  const CONTEXT_CHARACTERISTIC = '00002a34-0000-1000-8000-00805f9b34fb';
  const RECORDS_CHARACTERISTIC = '00002a52-0000-1000-8000-00805f9b34fb';
  // Services
  const DEVICE_INFO_SERVICE = '0000180a-0000-1000-8000-00805f9b34fb';
  const MANUFACTURER_NAME_SERVICE = '00002a29-0000-1000-8000-00805f9b34fb';
  const GLUCOSE_SERVICE = '00001808-0000-1000-8000-00805f9b34fb';
  console.log('params',route);
  const deviceId=route.params.deviceId;
  const deviceName=route.params.deviceName;

  const navigation=useNavigation();

  useEffect(() => {
    const subscription = bleManagerEmitter.addListener('BleManagerPeripheralDidBond', async (params) => {
        await AsyncStorage.setItem('glucoseDeviceId', deviceId);
        await AsyncStorage.setItem('glucoseDeviceName', deviceName);

         const hasAllRequiredDevices = await checkAllDevicesConnected();

        Alert.alert(
            t('device_add'),
            t('device_added'),
            [
              { text: t('OK'), onPress: () =>


                  navigation.navigate(hasAllRequiredDevices?"Homepage2":'SettingsScreen')}
            ],
            { cancelable: false }
          );
        console.log('BleManagerPeripheralDidBond event received:', params);
      // Handle the event data as needed
    });

    return () => {
      subscription.remove();
    };
  }, []);
  const handleEnterPinCode = () => {
    setShowInstructions(true);
    setButtonClicked(true);
    handleConnectedPeripheral();

  };

  const handleConnectedPeripheral = async () => {

    await BleManager.startNotification(
      deviceId,
      GLUCOSE_SERVICE,
      RECORDS_CHARACTERISTIC,
    );
    await BleManager.startNotification(
      deviceId,
      GLUCOSE_SERVICE,
      GLUCOSE_CHARACTERISTIC,
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.imageContainer}>
      <Text style={styles.heading}>{t("meter_found")}</Text>

        <Image
          source={require('../assets/accuacheck_instant.png')}
          style={styles.image}
          resizeMode="contain"
        />
      </View>
      <View style={{height:'20%',marginTop:'5%'}} >
      <Text style={{fontSize:20,textAlign:'center',color:'black',fontWeight:'bold'}}>{t("glucose_pairing_instruction1")}</Text>
      {showInstructions && (
        <Text style={styles.instructions}>
          {t("glucose_pairing_instruction2")}
        </Text>
      )}
      </View>
      <View style={{height:'25%'}} >

      <TouchableOpacity
        onPress={handleEnterPinCode}
        style={[styles.button, buttonClicked && styles.buttonClicked]}
        disabled={buttonClicked}
      >
        <Text style={styles.buttonText}>{t("enter_pincode")}</Text>
      </TouchableOpacity>
      </View>

    </View>
  );
};
//sendEvent("BleManagerPeripheralDidBond", map);


const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  heading: {
    color: appColor,
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  imageContainer: {
    width: '100%',
    height: '30%',
    marginTop: '20%',
    marginBottom: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  instructions: {
    fontSize: 16,
    textAlign: 'center',
    color: 'black',
    fontWeight: 'bold',
    marginTop:'5%'
  },
  button: {
    padding: 10,
    width: '100%',
    backgroundColor: appColor,
    alignItems: 'center',
    marginBottom: 20,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  buttonClicked: {
    backgroundColor: 'grey',
    elevation: 0, // Remove elevation
  },
});

export default GlucosePairingScreen;
