import React, { useState } from 'react';
import { View, Text, Button, ActivityIndicator } from 'react-native';
import OmronBloodPressureModule from './OmronBloodPressureModule';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BpDeviceScreen = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [bpData, setBpData] = useState(null);

  const fetchDataFromDevice = async () => {
    const deviceUuid = await AsyncStorage.getItem('deviceUuid');
    const localName = await AsyncStorage.getItem('localName');
    // Logic to fetch data from the BP device
    // setIsLoading(true);


    OmronBloodPressureModule.startDataGetting(deviceUuid,localName);

    // Simulated asynchronous fetch
    // setTimeout(() => {
    //   const simulatedBpData = {
    //     systolic: 120,
    //     diastolic: 80,
    //     pulseRate: 75
    //   };
    //   setBpData(simulatedBpData);
      // setIsLoading(false);
    // }, 2000); // Simulating 2 seconds delay
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 20, marginBottom: 20 }}>Blood Pressure Device Screen</Text>
      
      <Button
        title={isLoading ? "Fetching Data..." : "Fetch Data from BP Device"}
        onPress={fetchDataFromDevice}
        disabled={isLoading}
      />

      {isLoading && <ActivityIndicator size="large" color="#0000ff" style={{ marginTop: 20 }} />}

      {bpData && (
        <View style={{ marginTop: 20 }}>
          <Text>Systolic: {bpData.systolic}</Text>
          <Text>Diastolic: {bpData.diastolic}</Text>
          <Text>Pulse Rate: {bpData.pulseRate}</Text>
        </View>
      )}
    </View>
  );
};

export default BpDeviceScreen;
