import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, ImageBackground } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { useState } from 'react';
import labTest from '../assets/labtest.jpg';

const ProcessPayment = ({ route }) => {
  const navigation = useNavigation();
  // const patientId = route.params.patientId;
  // const visitId = route.params.visitId;
  const amount = 100;
  // const visitId = 'e8c29bdd-a674-43be-acbb-cd613c414240';
//   const dispatch = useDispatch();
//   const isLoading = useSelector((state) => state.pathLabTest.isLoading);
//   const isSuccess = useSelector((state) => state.pathLabTest.isSuccess);
//   const isError = useSelector((state) => state.pathLabTest.isError);

  const handleNo = () => {
    // Navigate to the "Home" screen
    navigation.replace('HomePage2');
  };


  const handleYes = async () => {
    navigation.replace('PaymentOptions');
   // navigation.replace('QRGeneration');

  };

//   if (isSuccess) {
//     if (pathLabTestData != null) {
//       console.log('labsss', pathLabTestData);
//       navigation.replace('LabTestOrder', { pathLabTestData });
//       dispatch(clearPathLabTestData());
//     }
//   }

  return (

    <View style={styles.container}>
      {/* {isLoading ? (
        <ActivityIndicator /> // Render loader when loading
      ) : (
        <ImageBackground
          source={require('../assets/labtest.jpg')}
          style={styles.backgroundImage}
        >
          <View style={styles.confirmContainer}>
            <Text style={styles.text}>
              Do you want to proceed the Payment?

            </Text>

            <View style={styles.buttonContainer}>

              <TouchableOpacity
                style={styles.printButton}
                onPress={handleYes}
              >
                <Text style={styles.buttonText}>Yes</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.printButton}
                onPress={() => handleNo()}
              >
                <Text style={styles.buttonText}> N0 </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ImageBackground>

      )} */}
      <ImageBackground
          source={require('../assets/labtest.jpg')}
          style={styles.backgroundImage}
        >
          <View style={styles.confirmContainer}>
            <Text style={styles.text}>
              Do you want to proceed the Payment?

            </Text>

            <View style={styles.buttonContainer}>

              <TouchableOpacity
                style={styles.printButton}
                onPress={handleYes}
              >
                <Text style={styles.buttonText}>Yes</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.printButton}
                onPress={() => handleNo()}
              >
                <Text style={styles.buttonText}> N0 </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ImageBackground>

    </View>


  );

}

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    resizeMode: 'cover',
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  image: {
    width: '60%',
    height: '40%',
    resizeMode: 'contain',
    marginTop: '10%',

  },
  text: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 25,
    textAlign: 'center',
    padding: 10,
  },
  buttonContainer: {
    flexDirection: 'row',
  },
  printButton: {
    backgroundColor: 'white',
    padding: 10,
    borderRadius: 20,
    marginRight: 10,
    width: '30%',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },

  buttonText: {
    color: 'black',
    fontSize: 16,
    textAlign: 'center',
    fontWeight: 'bold'
  },
  confirmContainer: {
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',

  },
});

export default ProcessPayment;