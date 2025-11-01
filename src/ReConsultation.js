import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Scan from './Scan';


const ReConsultation = () => {

  return(
   
      <Scan/>
   
  );

 
}
const styles = StyleSheet.create({
  // ... Your existing styles
  scanIcon: {
    borderRadius: 10,
    borderWidth: 0.5,
    width: '20%',
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: 'black',
  },
  scanButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ReConsultation;
