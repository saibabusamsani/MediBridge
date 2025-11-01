import React, { useEffect, useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, NativeModules, NativeEventEmitter, Platform, PermissionsAndroid, FlatList, Alert, ActivityIndicator } from 'react-native';
import { appColor } from '../assets/colors';
import BleManager from 'react-native-ble-manager';
const BleManagerModule = NativeModules.BleManager;
const bleManagerEmitter = new NativeEventEmitter(BleManagerModule);
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { t } from "i18next";
import { checkAllDevicesConnected } from '../utils/DeviceUtil';

const WeightScaleScanningDeviceScreen = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [peripherals, setPeripherals] = useState(new Map());
  const [list, setList] = useState([]);
  const [connectedPeripheralId, setConnectedPeripheralId] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [loadingMessage, setLoadingMessage] = useState(t("glucose_device_searching"));
  const navigation = useNavigation();

  const startScan = () => {
    console.log("scanning",isScanning);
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
    const subscriptions = [
      bleManagerEmitter.addListener('BleManagerStopScan', handleStopScan),
      bleManagerEmitter.addListener('BleManagerDisconnectPeripheral', handleDisconnectedPeripheral),
      bleManagerEmitter.addListener('BleManagerDiscoverPeripheral', handleDiscoverPeripheral),
    ];

    return () => {
      subscriptions.forEach(subscription => subscription.remove());
    };
  }, []);

  const handleDiscoverPeripheral = peripheral => {
    setIsLoading(false);
    peripherals.set(peripheral.id, peripheral);
    setList(Array.from(peripherals.values()));
  };

  const connectPeripheral = peripheral => {
    setLoadingMessage("connecting device");
    console.log('weight scale device',peripheral);
    setIsLoading(true);

    disconnectConnected();
    if (peripheral) {
      if (peripheral.connected) {
        BleManager.disconnect(peripheral.id);
      } else {
        BleManager.connect(peripheral.id)
          .then(async () => {
            await AsyncStorage.setItem('weightScaleDeviceId', peripheral.id);
            await AsyncStorage.setItem('weightScaleDeviceName', peripheral.name);
            setIsLoading(false);

            showConnectedAlert(); // Show the popup when connected
          })
          .catch(error => {
            console.log('Connection error', error);
          });
      }
    }
  };

  const showConnectedAlert = async() => {
        const hasAllRequiredDevices = await checkAllDevicesConnected();
    setLoadingMessage("");

    Alert.alert(
      "Device Connected",
      "Your device is successfully connected.",
      [
        {
          text: "OK",
           onPress: () => navigation.navigate(hasAllRequiredDevices?"HomePage2":"SettingsScreen")
        }
      ]
    );
  };

  const disconnectConnected = () => {
    BleManager.getConnectedPeripherals([]).then(results => {
      results.forEach(peripheral => disconnect(peripheral.id));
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

  const requestPermissions = async () => {
    if (Platform.OS === 'android') {
      if (Platform.Version >= 23) {
        await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION);
      }
      if (Platform.Version >= 31) {
        await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN);
        await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.BLUETOOTH_ADVERTISE);
        await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT);
      }
    }
  };

  const renderDeviceItem = ({ item }) => {
    
    if (item.name !== "HeartRate Scale") return null;
    return (

    <TouchableOpacity style={styles.deviceItem} onPress={() => connectPeripheral(item)}>
      <View style={styles.devicesContainer}>
        <Image source={require('../assets/weightScale.png')} style={{ width: 50, height: 50, marginStart: 10, marginEnd: 5 }} />
        <View>
          <Text style={styles.deviceName}>{item.name || 'Unknown'}</Text>
          <Text style={styles.deviceId}>Weight Scale Device</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};


  return (
    <View style={styles.container}>
      <View style={styles.imageContainer}>
        {/* <Text style={styles.heading}>{t("spo2_connect")}</Text> */}
        <Text style={styles.heading}>{"Let's connect your Weight Scale Device"}</Text>
        <Image source={require('../assets/weightScale.png')} style={styles.image} resizeMode="contain" />
      </View>
      <View style={{ height: '10%' }}>
      {/* <Text><Text style={{fontWeight:"bold",fontSize:18}}>{t("note")}</Text> {t("spo2_note")}</Text> */}
       <Text><Text style={{fontWeight:"bold",fontSize:18}}>{t("note")}</Text> {"Please turn on the Weight Scale Device to connect"}</Text>
        {/* Display steps or instructions */}
      </View>
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={appColor} />
          <Text style={styles.loadingText}>{loadingMessage}</Text>
        </View>
      ) : (
        <View style={{ height: '30%' }}>
          {/* <Text style={{ fontSize: 18, textAlign: 'center', fontWeight: 'bold', color: 'black', marginBottom: '3%' }}>{t("select_spo2_device")}</Text> */}
            <Text style={{ fontSize: 18, textAlign: 'center', fontWeight: 'bold', color: 'black', marginBottom: '3%' }}>{"Select Weight Scale Device"}</Text>
          <FlatList
            data={list}
            renderItem={renderDeviceItem}
            keyExtractor={item => item.id}
          />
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

export default WeightScaleScanningDeviceScreen;
