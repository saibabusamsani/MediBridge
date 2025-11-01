import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { appColor } from './assets/colors';

const CustomMarker = ({ tokenNumber, patientId }) => {
  return (
    <View style={styles.markerContainer}>
      <View style={styles.circle}>
        <Text style={styles.tokenNumber}>{tokenNumber}</Text>
      </View>
     
      <Text style={styles.patientId}>{patientId}</Text>
     
    </View>
  );
};

const styles = StyleSheet.create({
  markerContainer: {
    alignItems: 'center',
  },
  circle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'red', // You can use your desired color
    alignItems: 'center',
    justifyContent: 'center',
  },
  tokenNumber: {
    color: 'white',
    fontWeight: 'bold',
  },
  patientId: {
    marginTop: 4,
    fontSize: 15,
    color:'black',
    backgroundColor:'lightgray',
    paddingHorizontal:10,
    paddingVertical:8,
    borderRadius:8
    
  },
  
});

export default CustomMarker;
