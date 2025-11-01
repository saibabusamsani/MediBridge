import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, NativeEventEmitter, TouchableOpacity, Alert, Image, ActivityIndicator } from 'react-native';
import OmronSdkModule from './OmronNativeModuleSdk';
import { appColor } from './assets/colors';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {t} from "i18next";

const ScanDeviceScreen = ({ route }) => {
  const [availableDevices, setAvailableDevices] = useState(false);
  const eventEmitter = new NativeEventEmitter(OmronSdkModule);

  const navigation = useNavigation();

  // Accessing params passed through navigation
  const { modelName, image } = route.params;
  useEffect(() => {
    // Call the method with the callback function
    OmronSdkModule.startScanProcess(modelName);
  }, []);

  useEffect(() => {
    const subscription = eventEmitter.addListener('connectionStatus', (payload) => {
      console.log('payload:', payload);
      // setAvailableDevices(payload.isYourDeviceAvailable);
      const isYourDeviceAvailable = payload.isYourDeviceAvailable;
      const info = payload.info;
      const uuid = payload.deviceuuid;
      if (isYourDeviceAvailable) {
        // setDeviceUuid(uuid);
        OmronSdkModule.startPairing(uuid);

      } else {
        Alert.alert(
          t('device_not_available'),
          info,
          [
            {
              text: t('OK'),
              onPress: () => {
                console.log('OK Pressed');
                navigation.goBack(); // Navigate back to previous screen
              },
              style: t('cancel'),
            },
            {
              text: t('try_again'),
              onPress: () => {
                OmronSdkModule.startScanProcess(modelName);
              },
            },
          ],
          { cancelable: false }
        );
      }
    });

    return () => {
      subscription.remove();
    };
  }, [availableDevices, navigation]);
  useEffect(() => {
    const subscription = eventEmitter.addListener('pairingStatus', async (payload) => {
      console.log('payload:', payload);
      const isYourDevicePaired = payload.isYourDevicePaired;
      const info = payload.info;
      const uuid = payload.deviceuuid;
      const localName = payload.localName;
      if (isYourDevicePaired) {
        await  storeData(uuid, localName);

        navigation.replace('RegistrationCompleted');
      } else {
        Alert.alert(t("device_pairing"),
          info,
          [
            {
              text: t('OK'),
              onPress: () => {
                console.log('OK Pressed');
                navigation.goBack(); // Navigate back to previous screen
              },
              style: 'cancel',
            }
          ],
          { cancelable: false }
        );
      }
    });

    return () => {
      subscription.remove();
    };
  }, [navigation]);

  // Assuming this is within an async function
  async function storeData(uuid, localName) {
    try {
      await AsyncStorage.setItem('deviceUuid', uuid);
      await AsyncStorage.setItem('localName', localName);
      await AsyncStorage.setItem('deviceImage', image);
      await AsyncStorage.setItem('modelName', modelName);
      console.log('Data stored successfully.');
    } catch (error) {
      console.error('Error storing data:', error);
    }
  }


  return (
    <View style={styles.container}>
      <Text style={styles.headerText}>
        {t("search_device")}
      </Text>

          <Image source={require('../src/assets/bluetooth_icon.png')} style={styles.bluetoothIcon} />
          <ActivityIndicator size="large" color="#0000ff" style={styles.activityIndicator} />
          <TouchableOpacity style={styles.button} onPress={() => navigation.goBack()}>
            <Text style={styles.buttonText}>{t("cancel")}</Text>
          </TouchableOpacity>
    </View>
  );

};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 20,
    backgroundColor: 'white',
  },
  submitButton: {
    backgroundColor: appColor,
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 30,
    width: '50%',
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    overflow: 'hidden', // This is needed for Android to ensure the gradient doesn't overflow the button's border radius
    position: 'relative',
  },
  submitText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  button: {
    position: 'absolute',
    bottom: 60, // Adjust this value to change the distance from the bottom
    width: '100%',
    padding: 10,
    backgroundColor: appColor,
    alignItems: 'center',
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
  deviceImage: {
    width: 200,
    height: 200,
    marginTop: 100
  },
  bluetoothIcon: {
    width: '30%',
    height: 200,
    marginTop: 100,
  },
  activityIndicator: {
    width: '30%',
    height: 100,
    marginTop: 50,
  },
  headerText: {
    color: appColor,
    fontWeight: 'bold',
    fontSize: 20,
    marginTop: '40%',
  },
  buttonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
});

export default ScanDeviceScreen;
