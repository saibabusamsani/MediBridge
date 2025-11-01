import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import FastImage from 'react-native-fast-image';
import { appColor } from './assets/colors';

const LoadingScreen = ({  text }) => {

  return (
    <View style={styles.container}>
      <FastImage
        source={require('./assets/loading.gif')}  // Path to your Lottie JSON file
        autoPlay
        loop
        style={styles.animation}
      />
      {text && <Text style={styles.text}>{text}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    // backgroundColor: appColor, // Optional background
  },
  animation: {
    width: 200,
    height: 200,
  },
  text: {
    marginTop: 20,
    color: 'white',
    fontSize: 16,
  },
});

export default LoadingScreen;
