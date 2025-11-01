import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Button,
  FlatList,
  PermissionsAndroid,
  Platform,
  NativeEventEmitter,
  NativeModules,
  Alert,
} from 'react-native';
import BleManager from 'react-native-ble-manager';
import { Buffer } from 'buffer';
import Waveform from './Waveform';  // Import the waveform component

const BleManagerModule = NativeModules.BleManager;
const bleManagerEmitter = new NativeEventEmitter(BleManagerModule);

const SpO2Bluetooth = () => {
  const UUID_SERVICE_DATA = "49535343-fe7d-4ae5-8fa9-9fafd205e455";
  const CHARACTERISTIC_UUID_SEND = "49535343-1e4d-4bd9-ba61-23c647249616";

  const [devices, setDevices] = useState([]);
  const [connectedDevice, setConnectedDevice] = useState(null);
  const [spo2, setSpO2] = useState(null);
  const [pr, setPR] = useState(null);
  const [pi, setPI] = useState(null);
  const [wave, setWave] = useState(0);  // New state for waveform amplitude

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
      console.log('Scan stopped');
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
    setDevices([]); // Clear the device list before starting a new scan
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
          setSpO2(null);
          setPR(null);
          setPI(null);
          setWave(0); // Reset wave value
        })
        .catch((error) => {
          console.error('Disconnection error:', error);
        });
    }
  };

  const startNotification = (deviceId) => {
    BleManager.startNotification(deviceId, UUID_SERVICE_DATA, CHARACTERISTIC_UUID_SEND)
      .then(() => {
        console.log('Notification started');
        const notificationSubscription = bleManagerEmitter.addListener(
          'BleManagerDidUpdateValueForCharacteristic',
          ({ value, peripheral }) => {
            if (peripheral === deviceId) {
              handleData(value);
            }
          }
        );

        return () => {
          notificationSubscription.remove();
        };
      })
      .catch((error) => {
        console.error('Notification error:', error);
      });
  };

  const handleData = (data) => {
    const buffer = Buffer.from(data);
    let newSpo2 = buffer.readUInt8(4);
    let newPr = buffer.readUInt8(6);
    let newPi = buffer.readUInt8(10) / 10.0;
    let newWave = buffer.readUInt8(12);  // Assuming wave data is at byte index 12

    if (newSpo2 < 35 || newSpo2 > 100) newSpo2 = 0;
    if (newPr < 25 || newPr > 250) newPr = 0;
    if (newSpo2 === 0 || newPr === 0) newPi = 0;

    setSpO2(newSpo2);
    setPR(newPr);
    setPI(newPi);
    setWave(newWave); // Update wave value

    console.log(`SPO2: ${newSpo2}, PR: ${newPr}, PI: ${newPi}, Wave: ${newWave}`);
  };

  return (
    <View style={{ padding: 20 }}>
      <Button title="Start Scan" onPress={startScan} />

      <FlatList
        data={devices}
        keyExtractor={(item) => `${item.id}-${item.name || 'Unnamed'}`}  // Ensure unique keys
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
          <Text style={{ color: "black" }}>SPO2: {spo2 !== null ? spo2 : 'N/A'}</Text>
          <Text style={{ color: "black" }}>Pulse Rate: {pr !== null ? pr : 'N/A'}</Text>
          <Text style={{ color: "black" }}>Perfusion Index: {pi !== null ? pi : 'N/A'}</Text>
          <Button title="Disconnect" onPress={disconnectDevice} />

          {/* Waveform display */}
          <View style={{ marginVertical: 20 }}>
            <Waveform amplitude={wave} />
          </View>
        </View>
      )}
    </View>
  );
};

export default SpO2Bluetooth;
