import React, { useState, useEffect } from 'react';
import { View, Text, Button, FlatList, PermissionsAndroid, Platform, NativeEventEmitter, NativeModules, Alert, StyleSheet } from 'react-native';
import BleManager from 'react-native-ble-manager';
import { Buffer } from 'buffer';

const BleManagerModule = NativeModules.BleManager;
const bleManagerEmitter = new NativeEventEmitter(BleManagerModule);

const SERVICE_UUID = "fff0";  // Your weight scale's service UUID
const CHARACTERISTIC_UUID_NOTIFY = "fff1";  // Characteristic UUID to read weight data

export const TemperatureBluetooth = () => {
  const [devices, setDevices] = useState([]);
  const [connectedDevice, setConnectedDevice] = useState(null);
  const [temperature, setTemperature] = useState(null);  
  const [rawData, setRawData] = useState(null);  

  useEffect(() => {
    BleManager.start({ showAlert: false });

    if (Platform.OS === 'android') {
      PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION)
        .then((result) => {
          if (result !== PermissionsAndroid.RESULTS.GRANTED) {
            Alert.alert('Permission denied', 'Location permission is required for Bluetooth scanning.');
          }
        });
    }

    const handleDiscoverPeripheral = (device) => {
      setDevices((prevDevices) => {
        const deviceExists = prevDevices.some((d) => d.id === device.id);
        if (!deviceExists) {
          return [...prevDevices, device];
        }
        return prevDevices;
      });
    };

    const discoverSub = bleManagerEmitter.addListener('BleManagerDiscoverPeripheral', handleDiscoverPeripheral);
    const stopScanSub = bleManagerEmitter.addListener('BleManagerStopScan', () => console.log('Scan stopped'));

    return () => {
      discoverSub.remove();
      stopScanSub.remove();
    };
  }, []);

  const startScan = () => {
    setDevices([]);  
    //setIsScanning(true);

    BleManager.scan([], 5, true)
      .then(() => {
        console.log('Scanning...');
      })
      .catch((error) => {
        console.error('Scan error:', error);
      });
  };

  const connectToDevice = (device) => {
    BleManager.connect(device.id)
      .then(() => {
        console.log('Connected to', device.id);
        setConnectedDevice(device);
        setDevices([device]);

        return BleManager.retrieveServices(device.id);
      })
      .then(() => {
        startNotification(device.id);
      })
      .catch((error) => {
        console.error('Connection error:', error);
        Alert.alert('Connection Error', 'Failed to connect to the device.');
      });
  };

  const disconnectDevice = () => {
    if (connectedDevice) {
      BleManager.disconnect(connectedDevice.id)
        .then(() => {
          console.log('Disconnected from', connectedDevice.id);
          setConnectedDevice(null);
          setDevices([]);
          setTemperature(null);
          setRawData(null);  
        })
        .catch((error) => {
          console.error('Disconnection error:', error);
        });
    }
  };

  const startNotification = (deviceId) => {
    BleManager.startNotification(deviceId, SERVICE_UUID, CHARACTERISTIC_UUID_NOTIFY)
      .then(() => {
        console.log('Notification started');
        const notificationSubscription = bleManagerEmitter.addListener(
          'BleManagerDidUpdateValueForCharacteristic',
          ({ value, peripheral, characteristic }) => {
            console.log("peri& characteristic", peripheral, deviceId, CHARACTERISTIC_UUID_NOTIFY, characteristic)
            if (peripheral === deviceId && characteristic === CHARACTERISTIC_UUID_NOTIFY) {
              handleData(value);
            }
          }
        );
      })
      .catch((error) => {
        console.error('Notification error:', error);
      });
  };

  const handleData = (data) => {
    const buffer = Buffer.from(data);
    setRawData(data);  
    const intPart = buffer.readUInt8(5);
    const decimalPart = buffer.readUInt8(6);
    const tempC = intPart + decimalPart / 100;
    const rounded = tempC.toFixed(1);
    setTemperature(rounded);
    setRawData(buffer.toString('hex'));
    console.log(`🌡️ Temperature: ${rounded} °C`);

   // console.log(`Raw Data: ${data}, Weight: ${newWeight}`);
  };

  return (
    <View style={{ padding: 20 }}>
      <Button title="Start Scan" onPress={startScan} />
      <FlatList
        data={devices}
        keyExtractor={(item) => `${item.id}-${item.name || 'Unnamed'}`}  
        renderItem={({ item }) => (
          <View style={{ marginVertical: 10 }}>
            <Text style={{ color: "black" }}>{item.name || 'Unnamed Device'} - {item.id}</Text>
            <Button title="Connect" onPress={() => connectToDevice(item)} />
          </View>
        )}
      />

      {connectedDevice && (
        <View style={{ marginTop: 20 }}>
          <Text style={{ color: "black" }}>Connected to {connectedDevice.name || 'Unnamed Device'}</Text>
          <Text style={{ color: "black" }}>Temperature: {temperature !== null ? `${temperature} °C` : 'Waiting...'}</Text>

          <Text style={{ color: "black" }}>Raw Data: {rawData ? rawData : 'No data received'}</Text>

          <Button title="Disconnect" onPress={disconnectDevice} />
        </View>
      )}
    </View>
  );
};

export default WeightScaleBluetooth;
