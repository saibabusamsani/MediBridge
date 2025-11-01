import React, { useState } from 'react';
import { View, TextInput, Button, StyleSheet, Text, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';

const BaseUrlScreen = () => {
  const [socketPort, setSocketPort] = useState('');
  const [backendPort, setBackendPort] = useState('');
  const navigation = useNavigation(); // Get navigation object

  const saveBaseUrl = async () => {
    try {
      // Saving socket port and backend port separately in AsyncStorage
      await AsyncStorage.setItem('socketPort', socketPort);
      await AsyncStorage.setItem('backendPort', backendPort);
      Alert.alert('Ports saved successfully!', '', [
        { text: 'OK', onPress: () => navigation.goBack() } // Navigate back to previous screen
      ]);
        }
         catch (error) {

      Alert.alert('Failed to save ports');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Socket Ip:</Text>
        <TextInput
          placeholder="Enter Socket Ip (e.g., 192.168.0.85:8200)"
          placeholderTextColor={'black'}
          value={socketPort}
          onChangeText={setSocketPort}
          style={styles.input}
        />
      </View>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Backend Ip:</Text>
        <TextInput
          placeholder="Enter Backend Ip (e.g., 192.168.0.85:8000)"
          placeholderTextColor={'black'}
          value={backendPort}
          onChangeText={setBackendPort}
          style={styles.input}
        />
      </View>
      <Button title="Save Ports" onPress={saveBaseUrl} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    margin:20,
    flex: 1,
    justifyContent: 'center',
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    marginBottom: 5,
    fontSize: 16,
    color:'black'
  },
  input: {
    borderWidth: 1,
    padding: 10,
    width: '100%',
    color: 'black',
  },
});

export default BaseUrlScreen;
