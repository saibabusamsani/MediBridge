import React, { useEffect, useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, NativeModules, NativeEventEmitter, Platform, PermissionsAndroid, FlatList, Alert, ActivityIndicator } from 'react-native';
import { appColor } from '../assets/colors';
import BleManager from 'react-native-ble-manager';
// import BleManager from 'react-native-ble-manager/BleManager';
const BleManagerModule = NativeModules.BleManager;
const bleManagerEmitter = new NativeEventEmitter(BleManagerModule);
import BluetoothStateManager from 'react-native-bluetooth-state-manager';
import GlucoseReadingRx from './GlucoseReadingRx';
import { bytesToString } from 'convert-string';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import {t} from "i18next";




const GlucoseScanningDeviceScreen = () => {
  // Services
  const DEVICE_INFO_SERVICE = '0000180a-0000-1000-8000-00805f9b34fb';
  const MANUFACTURER_NAME_SERVICE = '00002a29-0000-1000-8000-00805f9b34fb';
  const GLUCOSE_SERVICE = '00001808-0000-1000-8000-00805f9b34fb';

  // Characteristics
  const GLUCOSE_CHARACTERISTIC = '00002a18-0000-1000-8000-00805f9b34fb';
  const CONTEXT_CHARACTERISTIC = '00002a34-0000-1000-8000-00805f9b34fb';
  const RECORDS_CHARACTERISTIC = '00002a52-0000-1000-8000-00805f9b34fb';
  const [isScanning, setIsScanning] = useState(false);
  const [peripherals, setPeripherals] = useState(new Map());
  const [list, setList] = useState([]);
  const [pairedDevices, setPairedDevices] = useState([]);
  const [connectedPeripheralId, setConnectedPeripheralId] = useState('');
  const [pairedDevicesRetrieved, setPairedDevicesRetrieved] = useState(false);
  const [deviceName, setDeviceName] = useState('');

  const [isLoading, setIsLoading] = useState(true);
  const [loadingMessage, setLoadingMessage] = useState(t("glucose_device_searching"));
  const navigation=useNavigation();
  const startScan = () => {
    if (!isScanning) {
      BleManager.scan([], 0, false)
        .then(results => {
          setIsScanning(true);
        })
        .catch(err => {
          console.error(err);
        });
    }
  };
  const handleStopScan = () => {
    setIsScanning(false);
  };

  useEffect(() => {
    requestPermissions();

    BleManager.start({ showAlert: false });
    startScan();
    const subscriptions = [];

    subscriptions.push(
      bleManagerEmitter.addListener('BleManagerStopScan', handleStopScan),
    );

    subscriptions.push(
      bleManagerEmitter.addListener(
        'BleManagerDisconnectPeripheral',
        handleDisconnectedPeripheral,
      ),
    );

    // subscriptions.push(
    //   bleManagerEmitter.addListener(
    //     'BleManagerDidUpdateValueForCharacteristic',
    //     handleUpdateValueForCharacteristic,
    //   ),
    // );

    subscriptions.push(
      bleManagerEmitter.addListener(
        'BleManagerDiscoverPeripheral',
        handleDiscoverPeripheral,
      ),
    );

    return () => {
      subscriptions.forEach(subscription => subscription.remove());
    };
    // TODO Fix this
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDiscoverPeripheral = async peripheral => {
    // const paired = pairedDevicesRetrieved
    //   ? pairedDevices
    //   : await getPairedDevices();

    // if (!peripheral.name || paired.indexOf(peripheral.id) === -1) {
    //   return;
    // }
    setIsLoading(false);
    console.log('scan devices', peripheral.id);
    peripherals.set(peripheral.id, peripheral);
    setList(Array.from(peripherals.values()));
  };
  const connectPeripheral = peripheral => {
    disconnectConnected();
    setIsLoading(true);
    setLoadingMessage(t("device_support?"))
    if (peripheral) {
      if (peripheral.connected) {
        BleManager.disconnect(peripheral.id);
      } else {
        BleManager.connect(peripheral.id)
          .then(() => {
            // BleManager.retrieveServices(peripheral.id)
            // .then(info => {
            //   console.log('Device services:', info);
            //   // You may need to explore services and characteristics to find the one containing the serial number
            // })
            // .catch(err => {
            //   console.error('Service retrieval error:', err);
            // });
            // setConnectedPeripheralId(peripheral.id);
            // setDeviceName(peripheral.name);

            console.log('per',peripheral);
            setConnectedPeripheral(peripheral.id);

            setTimeout(() => {
              getManufacturerName(peripheral.id,peripheral.name);
            }, 5000);

          })
          .catch(error => {
            console.log('Connection error', error);
          });
      }
    }
  };

  const setConnectedPeripheral = peripheralId => {
    let p = peripherals.get(peripheralId);
    if (p) {
      p.connected = true;
      peripherals.set(peripheralId, p);
      setList(Array.from(peripherals.values()));
    }
  };

  // Inside the getManufacturerName function
  const getManufacturerName =(deviceId,deviceName) => {
    BleManager.read(deviceId, DEVICE_INFO_SERVICE, MANUFACTURER_NAME_SERVICE)
      .then(data => {
        const manufacturerName = bytesToString(data);

        switch (manufacturerName) {
          case 'Roche':
            setIsLoading(false);

            Alert.alert(
              t('device_detected') + manufacturerName,
              '',
              [
                {
                  text: 'OK',
                  onPress: async () => {
                    navigation.navigate('GlucosePairingScreen', { deviceId: deviceId, deviceName: deviceName });
                    // Call handleConnectedPeripheral after dismissing the alert
                    // handleConnectedPeripheral(deviceId);
                  },
                },
              ]
            );
            break;
          default:
            Alert.alert('Not supported Device detected: ' + manufacturerName);
        }
      })
      .catch(error => {
        console.log(JSON.stringify(error));
      });
  };

  // const handleConnectedPeripheral = async (deviceId) => {

  //   await BleManager.startNotification(
  //     deviceId,
  //     GLUCOSE_SERVICE,
  //     RECORDS_CHARACTERISTIC,
  //   );
  //   await BleManager.startNotification(
  //     deviceId,
  //     GLUCOSE_SERVICE,
  //     GLUCOSE_CHARACTERISTIC,
  //   );
  // };

  const disconnectConnected = () => {
    BleManager.getConnectedPeripherals([]).then(results => {
      if (results.length === 0) {
        return;
      }

      for (var i = 0; i < results.length; i++) {
        const peripheral = results[i];
        disconnect(peripheral.id).then(() => {
          unsetConnectedPeripheral(peripheral.id);
        });
      }
    });
  };

  const handleDisconnectedPeripheral = data => {
    unsetConnectedPeripheral(data.peripheral);
  };
  const unsetConnectedPeripheral = peripheralId => {
    let p = peripherals.get(peripheralId);
    if (p) {
      setConnectedPeripheralId('');
      p.connected = false;
      peripherals.set(peripheralId, p);
      setList(Array.from(peripherals.values()));
    }
  };
  const disconnect = async peripheralId => {
    await BleManager.disconnect(peripheralId);
    unsetConnectedPeripheral(peripheralId);
  };


  const requestPermission = async (permission) => {
    const checkResult = await PermissionsAndroid.check(permission);

    if (!checkResult) {
      const requestResult = await PermissionsAndroid.request(permission);

      if (requestResult) {
        console.log('User accept');
      } else {
        console.log('User refuse');
      }
    }
  }

  const requestPermissions = async () => {
    if (Platform.OS === 'android') {

      if (Platform.Version >= 23) {
        await requestPermission(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION);
      }

      if (Platform.Version >= 31) {
        await requestPermission(PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN);
        await requestPermission(PermissionsAndroid.PERMISSIONS.BLUETOOTH_ADVERTISE);
        await requestPermission(PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT);
      }
    }
  }




  const showInfo = () => {
    const steps = [
      t("glucose_connect_instruction1"),
      t("glucose_connect_instruction2"),
      // '3. Then click on pair button and pair device first.',
      // '4. After pairing device click on register',
    ];
    return steps.map((step, index) => (
      <Text key={index} style={styles.step}>
        {step}
      </Text>

    ));
  };
  const renderDeviceItem = ({ item }) => (
    <TouchableOpacity style={styles.deviceItem} onPress={() => connectPeripheral(item)}>
      <View style={styles.devicesContainer}>
        <Image source={require('../assets/glucometer_icon.png')} style={{ width: 50, height: 50, marginStart: 10,marginEnd:5 }} />
        <View>
        <Text style={styles.deviceName}>{item.name || 'Unknown'}</Text>
      <Text style={styles.deviceId}>Accua-Check Instant</Text>
        </View>
      </View>

    </TouchableOpacity>
  );



  return (
    <View style={styles.container}>
      <View style={styles.imageContainer}>
      <Text style={styles.heading}>{t("glucose_connect")}</Text>

        <Image
          source={require('../assets/accuacheck_instant.png')}
          style={styles.image}
          resizeMode="contain"
        />
      </View>
      <View style={{height:'20%',alignSelf:'center'}}>

      {showInfo()}
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={appColor} />
          <Text style={styles.loadingText}>{loadingMessage}</Text>
        </View>
      ) : (
        <View style={{height:'30%'}}>

        <Text style={{ fontSize: 18, textAlign: 'center',fontWeight:'bold',color:'black',marginBottom:'3%'}}>Select your glucose device</Text>
        <FlatList
            data={list}
            renderItem={renderDeviceItem}
            keyExtractor={item => item.id} />
        </View>

      )}
    </View>

  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  heading: {
    color: appColor,
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: '5%',
    textAlign: 'center'
  },
  imageContainer: {
    width: '100%',
    height: '25%',
    marginBottom: '5%',
    marginTop: '20%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '80%',
  },
  step: {
    marginBottom: 10,
    marginStart: 10,
    fontSize: 17,
    color: 'black',
    textAlign:'justify'
  },
  pairButton: {
    padding: 10,
    width: '100%',
    backgroundColor: appColor,
    alignItems: 'center',
    marginTop: 20,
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
  pairButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  deviceItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    borderTopColor:'#ccc',
    borderTopWidth:1
  },
  deviceName: {
    fontSize: 16,
    fontWeight: 'bold',
    color:appColor
  },
  deviceId: {
    fontSize: 14,
    color: '#666',
  },
  emptyList: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
    color: '#666',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 18,
    color: appColor,
  },

  devicesContainer: {
    flexDirection: 'row',

  },
});

export default GlucoseScanningDeviceScreen;
