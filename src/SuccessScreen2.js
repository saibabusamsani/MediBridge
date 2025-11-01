import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Image, Animated, TouchableOpacity } from 'react-native';
import { appColor, darkgreen } from './assets/colors';

const SuccessScreen2 = ({ label1, label2, handleBackPress }) => {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    startAnimation();
  }, []);



  const startAnimation = () => {
    Animated.timing(animatedValue, {
      toValue: 1,
      duration: 1500,
      useNativeDriver: true,
    }).start();
  };

  const translateY = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [100, 0],
  });

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.imageContainer, { transform: [{ translateY }] }]}>
        <Image source={require("./assets/success.png")} style={styles.image} />
        <Text style={styles.bigText}>{label1}</Text>
        <Text style={styles.errorText}>{label2}</Text>
      </Animated.View>
   {/* Back Button */}
   <TouchableOpacity style={styles.backButton} onPress={handleBackPress}>
        <Text style={styles.backButtonText}>Go Back</Text>
      </TouchableOpacity>
      <View style={styles.separator}></View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
  },
backButton: {
  padding: 10,
  paddingEnd: 30,
  paddingStart: 30,
  backgroundColor: appColor,
  borderRadius: 5,
  alignSelf: "center",
  shadowColor: '#000', // Shadow color
  shadowOffset: { width: 0, height: 5 }, // Shadow offset to give depth
  shadowOpacity: 0.2, // Shadow opacity (lower for subtler effect)
  shadowRadius: 5, // Radius of the shadow blur
  elevation: 10, // Android shadow (provides depth)
},

  backButtonText: {
    color: 'white',
    fontSize: 30,
  },
  imageContainer: {
    marginBottom: 20,
    alignContent: 'center',
  },
  image: {
    width: 100,
    height: 100,
    resizeMode: 'contain',
    alignSelf: 'center',
  },
  errorText: {
    color: 'green',
    fontSize: 16,
    fontFamily: 'OpenSans-Regular',
    alignSelf: 'center',
    textAlign: 'center',
  },
  separator: {
    marginTop: 20,
    width: '100%',
    height: '50%',
    borderTopLeftRadius: 300,
    backgroundColor: appColor,
  },
  bigText: {
    color: appColor,
    fontSize: 30,
    fontWeight: 'bold',
    marginTop: 10,
    fontFamily: 'sans-serif',
    textAlign: 'center',
  },
});

export default SuccessScreen2;
