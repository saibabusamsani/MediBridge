import React, { useState, useEffect } from 'react';
import { View, Text, Button, FlatList, PermissionsAndroid, Platform, NativeEventEmitter, NativeModules, Alert, StyleSheet } from 'react-native';
import BleManager from 'react-native-ble-manager';
import { Buffer } from 'buffer';

const BleManagerModule = NativeModules.BleManager;
const bleManagerEmitter = new NativeEventEmitter(BleManagerModule);

const SERVICE_UUID = "fff0";  
const CHARACTERISTIC_UUID_NOTIFY = "0000fff4-0000-1000-8000-00805f9b34fb";  

export const WeightScaleBluetooth = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [devices, setDevices] = useState([]);
  const [connectedDevice, setConnectedDevice] = useState(null);
  const [weight, setWeight] = useState(null);  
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

    const handleStopScan = () => {
      setIsScanning(false);
    };

    const discoverPeripheralSubscription = bleManagerEmitter.addListener(
      'BleManagerDiscoverPeripheral',
      handleDiscoverPeripheral
    );
    const stopScanSubscription = bleManagerEmitter.addListener(
      'BleManagerStopScan',
      handleStopScan
    );

    return () => {
      discoverPeripheralSubscription.remove();
      stopScanSubscription.remove();
    };
  }, []);

  const startScan = () => {
    setDevices([]);  
    setIsScanning(true);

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

        BleManager.retrieveServices(device.id).then(() => {
          startNotification(device.id);
        });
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
          setWeight(null);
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

    let newWeight = buffer.readUInt8(4); 
    if (newWeight < 0 || newWeight > 200) newWeight = 0;
    let actWeight = newWeight * 2.62;
    setWeight(actWeight); 

    console.log(`Raw Data: ${data}, Weight: ${newWeight}`);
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
          <Text style={{ color: "black" }}>Weight: {weight !== null ? `${weight} kg` : 'N/A'}</Text>

          <Text style={{ color: "black" }}>Raw Data: {rawData ? rawData : 'No data received'}</Text>

          <Button title="Disconnect" onPress={disconnectDevice} />
        </View>
      )}
    </View>
  );
};

export default WeightScaleBluetooth;
