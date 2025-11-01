import BluetoothStateManager from 'react-native-bluetooth-state-manager';



const requestBluetooth = async () => {
    if (Platform.OS === 'android') {
      const bluetoothEnabled = await BluetoothStateManager.getState() === 'PoweredOn';
      if (!bluetoothEnabled) {
        return new Promise((resolve) => {
          BluetoothStateManager.requestToEnable().then(() => {
            resolve(true);
          }).catch(() => {
            resolve(false);
          });
        });
      }
    }
    return true;
  };

  export default requestBluetooth;