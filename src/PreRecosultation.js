import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ImageBackground, Alert, Animated, TouchableWithoutFeedback} from 'react-native';
import { isForMobile } from './assets/constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTranslation } from 'react-i18next';
import LinearGradient from 'react-native-linear-gradient';

const PreReconsultation = ( ) => {
    const navigation =useNavigation();
  const { t, i18n } = useTranslation();
 
    useEffect(() => {
      const fetchData = async () => {
          try {
              const bloodPressure = await AsyncStorage.getItem('modelName');
              const glucoseDeviceId = await AsyncStorage.getItem('glucoseDeviceId');
              const spO2DeviceId = await AsyncStorage.getItem('spO2DeviceId');
              const weightScaleDeviceId = await AsyncStorage.getItem('weightScaleDeviceId');
              const temperatureDeviceId = await AsyncStorage.getItem('temperatureDeviceId');
  
              
             console.log('devices',bloodPressure,glucoseDeviceId);
              if (!bloodPressure || !glucoseDeviceId || !spO2DeviceId || !weightScaleDeviceId  || !temperatureDeviceId) {
                  Alert.alert(
                      t('missing_devices'),
                      t('device_add_alert'),
                      [
                          {
                              text: t('OK'),
                              onPress: () => navigation.goBack(),
                          },
                      ],
                      { cancelable: false }
                  );
              }
          } catch (error) {
              console.error('Error fetching data:', error);
          }
      };
       if(!isForMobile){
         fetchData();
  
       }
    }, [navigation]);
  const handleAIRegisteredPress = () => {
    // Logic to navigate to AI Registered module
    console.log("VitalPatientComponent Pressed");
    navigation.navigate("VitalPatientComponent");
  };

  const handleNewRegistrationPress = () => {
    navigation.navigate("PatientComponent");

    // Logic to navigate to New Registration module
    console.log("Re-Consultation  Pressed");
  };

  const createGlowAnimation = () => {
      const scale = useRef(new Animated.Value(1)).current;
      const glowOpacity = useRef(new Animated.Value(0)).current;
   
      const handlePress = (callback) => {
        Animated.sequence([
          Animated.parallel([
            Animated.timing(scale, {
              toValue: 1.1,
              duration: 200,
              useNativeDriver: true,
            }),
            Animated.timing(glowOpacity, {
              toValue: 1,
              duration: 200,
              useNativeDriver: true,
            }),
          ]),
          Animated.parallel([
            Animated.timing(scale, {
              toValue: 1,
              duration: 200,
              useNativeDriver: true,
            }),
            Animated.timing(glowOpacity, {
              toValue: 0,
              duration: 500,
              useNativeDriver: true,
            }),
          ]),
        ]).start(() => {
          if (callback) callback();
        });
      };
      return {
          scale,
          glowOpacity,
          handlePress,
        };
      };

      const connectButton = createGlowAnimation();
      const  followUpButton  = createGlowAnimation();

      const renderButton = (text, animation, callback) => (
            <TouchableWithoutFeedback onPress={() => animation.handlePress(callback)}>
              <Animated.View
                style={[
                  styles.buttonContainer,
                  {
                    transform: [{ scale: animation.scale }],
                  },
                ]}
              >
                {/* Circular Glow */}
                <Animated.View
                  style={[
                    styles.circularGlow,
                    {
                      opacity: animation.glowOpacity,
                    },
                  ]}
                />
                {/* Button */}
                <LinearGradient
                  colors={["#449BB9", "#1F4653"]}
                  start={{ x: 0.5, y: 0 }}
                  end={{ x: 0.5, y: 1 }}
                  style={styles.button}
                >
                  <Text style={styles.buttonText}>{text}</Text>
                </LinearGradient>
              </Animated.View>
            </TouchableWithoutFeedback>
          );
       
   

  return (
    <ImageBackground
      source={require('../src/assets/homeBack.jpg')}
      style={styles.container}
    >

      <View style={styles.buttonContainer}>
       

        
         { renderButton("Connect", connectButton, () =>
            navigation.navigate("VitalPatientComponent")

         ) }
         { renderButton("Follow - UP", followUpButton, () =>
            navigation.navigate("PatientComponent")

         )}


       
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  
  circularGlow: {
    position: "absolute",
    width: 400,
    height: 400,
    borderRadius: 200,
    backgroundColor: "rgba(34, 239, 187, 0.4)",
    zIndex: -1,
  },
  // buttonContainer: {
  //   alignItems: 'center',
  //   justifyContent: 'center',
  // },
  buttonContainer: {
    marginBottom: 35,
    alignItems: "center",
    justifyContent: "center",
    borderColor: "rgba(5, 126, 207, 0.4)",
    width: "48%",
  },
  button: {
    width: 350, // Adjust size as needed
    height: 350,
    borderRadius: 175,
    borderWidth: 10,
    borderColor: "white",
    //borderColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    width: 350,
    height: 350,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative', // Important to position text over the image
  },
  icon: {
    width: 350,
    height: 350,
  },
  buttonText: {
    color: "#fff",
    fontSize: 40,
    fontWeight: "bold",
  },
  circleContainer2: {
    width: 400,
    height: 400,
    borderRadius: 100,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
    flexDirection: 'row',
    position: 'relative', // To overlay the timer on top of the image
  },
  circleImage: {
    width: 400,
    height: 400,
    borderRadius: 100,
    position: 'absolute', // Position the image in the background
    top: 0,
    left: 0,
  },
  circleProgress: {
    width: 250,
    height: 250,
    borderRadius: 120,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute', // Position the timer over the image
  },
  timerText: {
    fontSize: 45,
    color: '#fff',
  },
});

export default PreReconsultation;
