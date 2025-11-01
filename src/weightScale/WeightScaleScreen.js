import React, {useEffect, useState} from 'react';
import {
    ActivityIndicator,
  Alert,
  Animated,
  NativeEventEmitter,
  NativeModules,
  PermissionsAndroid,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {appColor} from '../assets/colors';
import {Image} from 'react-native-animatable';
import Tts from 'react-native-tts';
import {useTranslation} from 'react-i18next';
import {Buffer} from 'buffer';

import BleManager from 'react-native-ble-manager';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {CountdownCircleTimer} from 'react-native-countdown-circle-timer';
import requestBluetooth from '../utils/BluetoothUtils';
import useZoomAnimation from '../utils/UseZoomAnimation';
import LoadingScreen from '../Loading';
import { useDispatch } from 'react-redux';
import { setVital } from '../store/slices/VitalSlice';
const BleManagerModule = NativeModules.BleManager;
const bleManagerEmitter = new NativeEventEmitter(BleManagerModule);


const WeightScaleScreen = ({selectedLanguage, previous, clearData}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isOutPut, setIsOutPut] = useState(false);
  const [fill, setFill] = useState(50); // Initial fill value
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPrevious, setIsPrevious] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [duration, setDuration] = useState(0);
  const [prevWeight, setPrevWeight] = useState(null);
  
  const [stableCount, setStableCount] = useState(0);

   
  const UUID_SERVICE_DATA = 'fff0';
  const CHARACTERISTIC_UUID_SEND = '0000fff4-0000-1000-8000-00805f9b34fb';
  const {t, i18n} = useTranslation();
  const [weight, setWeight] = useState(null);
  const[deviceConnecting,setDeviceConnecting]=useState(false);
  const[weightDeviceId,setWeightDeviceId]=useState();
  const [notificationSubscription, setNotificationSubscription] = useState(null);
  const scaleAnim = useZoomAnimation();
  const [touched, setTouched] = useState(false);

  const dispatch=useDispatch();

  useEffect(() => {
    i18n.changeLanguage(selectedLanguage);
  }, [selectedLanguage]);

  useEffect(() => {
    const fetchWeightData = async () => {
      if (previous) {
        try {
          const weightValue = await AsyncStorage.getItem('weightValue');
          setWeight(weightValue);
          if (weightValue != null) {
            setIsOutPut(true);
            setIsLoading(false);
          } else {
            setIsPrevious(false);
          }
        } catch (error) {
          console.error('Error fetching blood pressure data:', error);
          // Handle error as needed
        }
      }
    };

    fetchWeightData();
    // This function is called whenever 'previous' changes
  }, [previous]);

  useEffect(() => {
    const initTTS = async () => {
      await AsyncStorage.setItem('isWeightProcess', JSON.stringify(false));
      const bluetoothPermission = await requestBluetooth();

      try {
        await Tts.getInitStatus();
        // TTS engine is initialized, start speaking
        setIsSpeaking(true);
        speakMessage(t('weight'));
      } catch (error) {
        console.error('Error occurred during TTS initialization:', error);
        setIsSpeaking(false);
      }
    };

    initTTS();

    const ttsStartListener = Tts.addEventListener('tts-start', () => {
      setIsSpeaking(true);
    });

    const ttsFinishListener = Tts.addEventListener('tts-finish', () =>
      setIsSpeaking(false),
    );

    const ttsCancelListener = Tts.addEventListener('tts-cancel', () =>
      setIsSpeaking(false),
    );

    return () => {
      ttsStartListener.remove();
      ttsFinishListener.remove();
      ttsCancelListener.remove();
      Tts.stop();
    };
  }, []);

  // Function to speak a message
  const speakMessage =(message) => {
    Tts.speak(message, {
      androidParams: {
        KEY_PARAM_PAN: -1,
        KEY_PARAM_VOLUME: 1,
        KEY_PARAM_STREAM: 'STREAM_MUSIC',
      },
    });
  };
  const handleReplay = () => {
    console.log('replace:-', isSpeaking);

    if (!isSpeaking) { // Check if speech is not currently playing
        speakMessage(t('weight')); // Speak the message again
        console.log('replace1:-', isSpeaking);
    }
}

  useEffect(() => {
    requestPermissions();

    BleManager.start({showAlert: false});

    const subscriptions = [];

    subscriptions
      .push
      // bleManagerEmitter.addListener(
      //     'BleManagerDidUpdateValueForCharacteristic',
      //     handleUpdateValueForCharacteristic,
      // ),
      ();

    return () => {
      subscriptions.forEach(subscription => subscription.remove());
    };
    // TODO Fix this
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const requestPermissions = async () => {
    if (Platform.OS === 'android') {
      if (Platform.Version >= 23) {
        await requestPermission(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        );
      }

      if (Platform.Version >= 31) {
        await requestPermission(PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN);
        await requestPermission(
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_ADVERTISE,
        );
        await requestPermission(
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
        );
      }
    }
  };
  const requestPermission = async permission => {
    const checkResult = await PermissionsAndroid.check(permission);

    if (!checkResult) {
      const requestResult = await PermissionsAndroid.request(permission);

      if (requestResult) {
        console.log('User accept');
      } else {
        console.log('User refuse');
      }
    }
  };

  const connectToDevice = (deviceId, retryCount = 3) => {
    console.log('Attempting to connect to', deviceId);

    BleManager.connect(deviceId)
      .then(() => {
        setDeviceConnecting(false);
        console.log('Connected to', deviceId);
        setTimeout(() => {
          BleManager.retrieveServices(deviceId).then(() => {
            setDuration(10);
            startNotification(deviceId);
          });
        }, 1000);
      })
      .catch(error => {
        console.error('Connection error:', error);

        console.log(`Retrying... Attempts left: ${retryCount - 1}`);
        setTimeout(() => connectToDevice(deviceId, retryCount - 1), 3000); // Retry after 3 seconds
        // } else {
        //     console.log('Connection failed after multiple attempts');
        //     // Optionally, show a message to the user or handle as needed
        // }
      });



  };

  const startNotification = deviceId => {
    BleManager.startNotification(
      deviceId,
      UUID_SERVICE_DATA,
      CHARACTERISTIC_UUID_SEND,
    )
      .then(() => {
        console.log('Notification started');

        // Handle the notification in an async way
        const notificationSubscription = bleManagerEmitter.addListener(
          'BleManagerDidUpdateValueForCharacteristic',
          ({value, peripheral}) => {
           // console.log('pulse coming');

            if (peripheral === deviceId) {
              setImmediate (() => handleData(value)); // Run handleData asynchronously
            }
          },
        );
        setNotificationSubscription(notificationSubscription);

        return () => {
          notificationSubscription.remove();
        };
      })
      .catch(error => {
        console.error('Notification error:', error);
      });
  };

  const handleData = (data) => {

    const buffer = Buffer.from(data);
    console.log("weight data",buffer);
    requestAnimationFrame(async () => {
      const weightRaw = (buffer[4] << 8) | buffer[3];
      const weightKg = (weightRaw / 100).toFixed(2);
      console.log(`Raw Weight (grams): ${weightRaw}`);
      console.log(`Calculated Weight (kg): ${weightKg}`);

      setWeight(weightKg);
      setPrevWeight(weightKg);
      if (prevWeight === weightKg) {
        setStableCount((prev) => prev + 1);
        console.log("stable Count is :", stableCount);

    } else {
        setStableCount(0); // Reset if weight changes
    }

   

    // If stable count reaches 3, finalize weight reading and stop BLE
    if (stableCount >= 3) {
      console.log("Weight stabilized. Stopping BLE notifications...");

        await finalizeWeightReading(weightKg);
    }
      
    });
  };

  const finalizeWeightReading = async (finalWeight) => {
    console.log("Finalized Weight:", finalWeight, "kg");
    
    // setIsOutPut(true);
    // setIsLoading(false);

    await AsyncStorage.setItem('weightValue', finalWeight.toString());

     dispatch(setVital({ key: 'weightValue', value:finalWeight.toString()}));
    

    if (weightDeviceId) {
        try {
            await BleManager.stopNotification(weightDeviceId, UUID_SERVICE_DATA, CHARACTERISTIC_UUID_SEND);
            console.log("BLE notifications stopped");
        } catch (error) {
            console.error("Error stopping BLE notifications:", error);
        }
    }

    if (notificationSubscription) {
        notificationSubscription.remove();
        setNotificationSubscription(null);
    }
    setIsOutPut(true);
    setIsLoading(false);
};
  const stopBleNotifications = async (deviceId) => {
    if (!weightDeviceId) {
      console.log("No device connected, skipping stop notification.");
      return;
  }
    try {
        console.log("Weight deviceId",weightDeviceId);
      // Stop notifications from the BLE device
      await BleManager.stopNotification(weightDeviceId, UUID_SERVICE_DATA, CHARACTERISTIC_UUID_SEND);
      await AsyncStorage.setItem('weightValue', weight.toString());

      console.log("BLE notifications stopped");
    } catch (error) {
      console.error("Error stopping BLE notifications:", error);
    }
    // Remove the notification listener
    if (notificationSubscription) {
      notificationSubscription.remove();
      setNotificationSubscription(null);
    }
  };

  const handleOutput = async () => {
    setTouched(true);

    await AsyncStorage.setItem('isWeightProcess', JSON.stringify(true));
    const weightDeviceId = await AsyncStorage.getItem('weightScaleDeviceId');
    setWeightDeviceId(weightDeviceId);
    Tts.stop();

    console.log('weightScale', weightDeviceId);
     setTimeout(() => {
      connectToDevice(weightDeviceId);
     }, 1);
    setDeviceConnecting(true);
    setIsLoading(true);
    
    //setNiddle(false);
    //setBlood(false);
  };

  const handleStop = () => {
    stopBleNotifications(weightDeviceId);
    setIsLoading(false);
    setIsOutPut(true);
  };

 

  const handleRemeasure = async () => {
    setFill(50);
    setWeight(0);
    setDisabled(false);
    await AsyncStorage.setItem('isWeightProcess', JSON.stringify(false));
    setIsLoading(false);
    setIsOutPut(false);
    setTouched(false);
    clearData('weight');
  };

  const StartWeight = () => {
    if (!isLoading && !isOutPut && !isPrevious) {
      return (
        <View style={styles.outerView}>
          <View style={styles.imageView}>
            <Image
                source={require('../assets/weight1.png')}
              // source={require('../assets/weight1.png')}
              style={{width: '100%', height: '80%'}}/>
          </View>
           <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'flex-end', marginLeft: -450, marginTop: -125 }} onPress={handleReplay}>
                                  <Image source={require('../assets/play.png')} style={{ width: 80, height: 80, color: 'white' }} />
                              </TouchableOpacity>
          
            
          {/* <TouchableOpacity onPress={handleOutput} style={styles.button}>
            <View>
              <Text style={{color: 'white', fontSize: 20, fontWeight: 'bold'}}>
                {t('next')}
              </Text>
            </View>
          </TouchableOpacity> */}

          <View style={styles.instructionContainer}>
                      <Text
                        style={{
                          width: '100%',
                          color: 'black',
                          textAlign: 'justify',
                          fontSize: 18,
                          marginTop: 10,
                        }}>
                        {t('weight_instructions1')}
                      </Text>
                      <Text
                        style={{
                          width: '100%',
                          color: 'black',
                          textAlign: 'justify',
                          fontSize: 18,
                          marginTop: 10,
                        }}>
                        {t('weight_instructions2')}
                      </Text>
                      {/* <Text style={{
                                      width: '100%', color: 'black', textAlign: 'justify', fontSize: 18,marginTop:10}}>
                                      { t("glucose_instructions3")}
                                  </Text> */}
                    </View>
          
           <TouchableOpacity onPress={handleOutput} disabled={disabled} style={{marginTop:100}}>
                                  <Image
                                      source={touched ? require('../assets/green_touch.png') : require('../assets/touch.png')}
                                      style={{ width: 220, height: 220 }}
                                  />
                              </TouchableOpacity>
        </View>
      );
    }
    return null;
  };

  const progressScreen = () => {
    if (deviceConnecting) {
        return (
          <LoadingScreen/>
          //   <View style={styles.loaderContainer}>
          //   <ActivityIndicator size="large" color={appColor} style={styles.loader} />
          //   <Text style={styles.connectingText}>Connecting device...</Text>
          // </View>       
           );
      }
    if (isLoading && !isOutPut) {
      return (
        <SafeAreaView style={styles.container}>
          {/* <View style={{marginVertical: 20, height: '50%'}}> */}
            <View style={styles.header}>
              <Text style={styles.headerText}> {t("weight_title")}</Text>
            </View>
            <View style={styles.innerContainer}>
            <CountdownCircleTimer
                        isPlaying
                        duration={10} // Set timer to 10 seconds
                        colors={["#004777", "#F7B801", "#A30000", "#A30000"]}
                        colorsTime={[10, 6, 3, 0]}
                        size={100}
                        strokeWidth={8}
                        onComplete={() => {
                            if (weight === 0 || weight == null) {
                                Alert.alert(
                                    "Measurement Error",
                                    "Your weight measurement was not taken properly. Please remeasure.",
                                    [{ text: "Re-measure", onPress: () => handleRemeasure() }]
                                );
                            } else {
                                finalizeWeightReading(weight); // Stop BLE and show result
                            }
                            return [false]; // Stop timer
                        }}
                    >
                        {({ remainingTime }) => (
                            <Text style={styles.timerText}>{remainingTime}</Text>
                        )}
                    </CountdownCircleTimer>
                    {/* <TouchableOpacity onPress={handleStop} style={styles.stopButton}>
                        <Text style={styles.stopButtonText}>STOP</Text>
                    </TouchableOpacity> */}
                </View>
            <View style={styles.circleContainer2}>
  {/* Rotating Background Image */}

   <Animated.View style={[{ transform: [{ scale: scaleAnim }] }]}>
   <Image
    source={require('../assets/spo2_circle.png')} // Path to your rotating image
    style={
      styles.circleImage} // Image styling
      
  />
          </Animated.View>
  {/* Animated Circle Progress (Overlay with timer) */}
  <View style={styles.circleProgress}>
    <Text style={styles.timerText1}>{weight !== null && weight!==0 ? weight : '--'}Kg</Text>
  </View>
</View>
        </SafeAreaView>
      );
    }
    return null;
  };

  const WeightOutput = () => {
    if (!isLoading && isOutPut) {
      return (
        <View style={styles.outerView}>
          <View style={styles.outputCard}>
            <Text
              style={{
                color: 'black',
                fontSize: 30,
                marginBottom: 10,
                marginTop: 20,
                fontWeight: 'bold',
              }}>
              {t("weight_reading")}
            </Text>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                marginTop:40
              }}>
              <Image
                source={require('../assets/weight_icon.png')}
                style={{width: 100, height: 80, marginRight: 10}}
              />

              <View style={{flexDirection: 'row', marginStart: 15}}>
                <Text
                  style={[
                    styles.textStyle,
                    {fontSize: 40, color: 'black',},
                  ]}>
                  {weight } Kg
                </Text>
                
              </View>
            </View>
          </View>

          <View style={{flexDirection: 'row', marginTop: 200}}>
          <TouchableOpacity 
  onPress={handleRemeasure} 
  style={[styles.button, { width: '80%', alignItems: 'center', justifyContent: 'center' }]}
>
  <Text style={{ color: 'white', fontSize: 20, fontWeight: 'bold' }}>
    {t('re_Measure')}
  </Text>
</TouchableOpacity>

          </View>
        </View>
      );
    }
    return null;
  };

  return (
    <View style={styles.container}>
      {StartWeight()}

      {progressScreen()}
      {WeightOutput()}
      {/* </ImageBackground> */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageBackground: {
    flex: 1,
    width: '100%',
    height: '100%', // or 'contain' for different scaling
  },
  card: {
    backgroundColor: 'white', // Example: 50% opacity for appColor
    width: '80%',
    height: '20%',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 3,
  },
  outputCard: {
    backgroundColor: 'white', // Example: 50% opacity for black
    width: '80%',
    height: '25%', // Adjust the height according to your requirement
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 3,
  },
  outerView: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    width: '100%',
    height: '40%',
  },
  textStyle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'black',
    marginTop: 10,
    alignItems: 'center',
  },
  hospitalImage: {
    width: '40%',
    height: '40%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    width: '30%',
    height: '50%',
    borderRadius: 100,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
  },
  button: {
    padding: 6,
    width: '70%',
    backgroundColor: appColor,
    alignItems: 'center',
    marginTop: 100,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 3,
  },
  imageView: {
    width: '80%',
    height: '45%',
    borderColor: 'black',
  },
  progressContainer: {
    justifyContent: 'center',
    flex: 1,
    width: '100%',
    height: '100%',
  },
  progressCard: {
    backgroundColor: 'white', // Example: 50% opacity for appColor
    width: '70%',
    height: '30%',
    borderRadius: 10,
    alignItems: 'center',
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 3,
  },
  noteCard: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)', // Example: 60% opacity for appColor
    width: '80%',
    height: '10%',
    marginTop: '10%',
    borderRadius: 10,
    alignItems: 'center',
    alignSelf: 'center',
    padding: '6%',
  },
  row: {
    flexDirection: 'row',
  },
  temperatureText: {
    fontSize: 20,
    color: 'black',
    fontWeight: 'bold',
    textDecorationLine: 'underline',
    textAlign: 'center',
  },
  noteText: {
    fontSize: 16,
    color: 'white',
  },
  inputTitleContainer: {
    flexDirection: 'row',
    height: 50,
    marginBottom: '3%',
    marginTop: '3%',
  },
  formTitleIcon: {
    width: '10%',
    height: '100%',
    marginRight: '5%',
  },

  input: {
    borderWidth: 1,
    borderColor: 'black',
    width: '60%',
    borderRadius: 5,
    borderBottomRightRadius: 0,
    borderTopRightRadius: 0,
    padding: 10,
    color: 'black',
  },

  inputTitle: {
    fontSize: 18,
    color: appColor,
    marginTop: '1%',
  },
  inputContainer: {
    flexDirection: 'row',
    marginBottom: '1%',
  },

  unitsText: {
    borderWidth: 1,
    borderLeftWidth: 0,
    borderRadius: 5,
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
    borderColor: 'black',
    backgroundColor: appColor,
    color: 'white',
    fontSize: 18,
    textAlignVertical: 'center',
    textAlign: 'center',
    fontWeight: 'bold',
    width: '25%',
  },
  step: {
    marginStart: 10,
    fontSize: 18,
    color: 'black',
  },
  instructionContainer: {
    width: '70%',
    height: '15%',
    borderRadius: 10,
    alignContent: 'center',
    justifyContent: 'center',
  },
  header: {
    marginTop: 20,
  },
  headerText: {
    fontSize: 24,
    color: 'black',
    fontWeight: 'bold',
  },
  mainCircleContainer: {
    marginTop: 30,
    alignItems: 'center',
  },
  subCirclesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
    width: '90%',
  },
  subCircle: {
    alignItems: 'center',
  },
  circleContent: {
    alignItems: 'center',
  },
  label: {
    color: 'black',
    fontSize: 16,
  },
  value: {
    color: 'black',
    fontSize: 24,
    fontWeight: 'bold',
  },
  unit: {
    color: 'black',
    fontSize: 16,
  },
  innerContainer: {
    marginTop: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerText: {
    color: 'black',
    fontSize: 30, // Adjust the font size as needed
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  connectingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#333', // Adjust color if needed
  },
  circleContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  weightValue: {
    position: 'absolute',
    fontSize: 50,
    fontWeight: 'bold',
    color: 'white', // Set to white or any contrasting color
  },
  label: {
    fontSize: 20,
    marginTop: 10,
  },
  circleImage: {
    width: 500,
    height: 500,
    borderRadius: 100,
  
  },
  circleProgress: {
    width: 300,
    height: 300,
    borderRadius: 150,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute', // Position the timer over the image
  },
  timerText1: {
    fontSize: 70,
    color: '#fff',
  },
  circleContainer2: {
    width: 500,
    height: 500,
    borderRadius: 100,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
    flexDirection: 'row',
    position: 'relative', // To overlay the timer on top of the image
  },
  stopButton: {
    marginTop: 20,
    backgroundColor: '#D9534F',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    width: '50%',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 3,
},
stopButtonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
},

});
export default WeightScaleScreen;
