import React, { useEffect, useState } from 'react';
import { View, Text, Image, DeviceEventEmitter, FlatList, TouchableOpacity } from 'react-native';
import OmronSdkModule from './OmronNativeModuleSdk';
import { useNavigation } from '@react-navigation/native';
import requestBluetooth from './utils/BluetoothUtils';
import {t} from "i18next";

const OmronSupportedDeviceList = () => {
  // Define state to hold the devices
  const [devices, setDevices] = useState([]);
  const navigation=useNavigation();
  useEffect(() => {
    const checkPermissionsAndFetchDevices = async () => {
      try {
        const permissionsGranted = await requestBluetooth();
        console.log('Permission:', permissionsGranted);

        if (permissionsGranted) {
          OmronSdkModule.getDeviceList();
        } else {
          console.log('Bluetooth permissions not granted');
        }
      } catch (error) {
        console.error('Error requesting Bluetooth permissions', error);
      }
    };

    checkPermissionsAndFetchDevices();
  }, []);

  // Listen for deviceList events and update devices state
  useEffect(() => {
    const listener = DeviceEventEmitter.addListener('deviceList', (data) => {
      console.log('Data received from native module:', data);
      const filteredDevices = data.deviceListData.filter(device => device.modelName.startsWith('HEM'));
      setDevices(filteredDevices);
    });

    // Cleanup the listener when component unmounts
    return () => listener.remove();
  }, []);
  const handleItemClick = (modelName,image) => {
    // Do something with the uuid, like sending it somewhere
    if(modelName === "HEM-7361T")
    {
    navigation.replace('Pairing7361T', { modelName: modelName, image: image });


    }else if(modelName === "HEM-7600T")
    {
      navigation.navigate('Pairing7600T', { modelName: modelName, image: image });

    }
   // navigation.navigate('ScanDeviceScreen', { modelName: modelName, image: image });
    // OmronSdkModule.startPairing(uuid);
    // console.log('Clicked UUID:', uuid);
};
  // Render each device item
const renderItem = ({ item, index }) => (
  <TouchableOpacity onPress={() => handleItemClick(item.modelName,item.image)}>
  <View>
    <View style={{ flexDirection: 'row', alignItems: 'center', padding: 10 }}>
      <Image source={{ uri: item.image }} style={{ width: 100, height: 100, marginRight: 10 }} />
      <View>
        <Text style={{ color: 'black', fontWeight: 'bold',marginStart:20 }}>{item.modelName}</Text>
      </View>
    </View>
    {/* Add horizontal line except for the last item */}
    {index < devices.length - 1 && <View style={{ borderBottomWidth: 1, borderBottomColor: 'lightgray' }} />}
  </View>
  </TouchableOpacity>

);


  // Header component
const renderHeader = () => (
  <View style={{alignItems:'center',marginTop:'5%' }}>
    <Text style={{ fontSize: 18, fontWeight: 'bold',color:'black' }}>{t("select_device")}</Text>
  </View>
);


  return (
    <View style={{padding:30,marginTop:30}}>
      <FlatList
        data={devices}
        ListHeaderComponent={renderHeader} // Add the header
        renderItem={renderItem}
        keyExtractor={item => item.id.toString()} // Assuming `id` is a unique identifier
      />
      </View>

  );
};

export default OmronSupportedDeviceList;
