import React from 'react';
import {TouchableOpacity, Text, StyleSheet} from 'react-native';
import LinearGradient from 'react-native-linear-gradient'; // or 'expo-linear-gradient'
import {styles} from '../styles';

const PrimaryButton = ({label, onPress, disabled}) => (
  <TouchableOpacity
    onPress={onPress}
    disabled={disabled}
    style={[
      styles.primaryBtn,
      {backgroundColor: 'transparent'}, // Make background transparent to show gradient
      disabled && {backgroundColor: '#cbd5e1'} // Keep solid color for disabled state
    ]}
  >
    {!disabled && (
      <LinearGradient
        colors={['#3EABC3', '#2D899D']}
        start={{x: -0.1066, y: 0}}
        end={{x: 1.1479, y: 1}}
        angle={99.79}
        style={[
          StyleSheet.absoluteFill,
          {borderRadius: styles.primaryBtn.borderRadius || 16} // Use the borderRadius from styles
        ]}
      />
    )}
    <Text style={styles.primaryBtnText}>{label}</Text>
  </TouchableOpacity>
);

export default PrimaryButton;
