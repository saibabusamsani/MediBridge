import React, { useEffect, useState } from 'react';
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
import { appColor } from './assets/colors';
import { Image } from 'react-native-animatable';
import Tts from 'react-native-tts';
import { useTranslation } from 'react-i18next';
import { Buffer } from 'buffer';

import BleManager from 'react-native-ble-manager';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CountdownCircleTimer } from 'react-native-countdown-circle-timer';
import requestBluetooth from './utils/BluetoothUtils';
import useZoomAnimation from './utils/UseZoomAnimation';
import LoadingScreen from './Loading';
import { setVital } from './store/slices/VitalSlice';
import { useDispatch } from 'react-redux';
// import GlucoseReadingRx from "./glucose/GlucoseReadingRx";
const BleManagerModule = NativeModules.BleManager;
const bleManagerEmitter = new NativeEventEmitter(BleManagerModule);


const SpO2Screen = ({ selectedLanguage, previous, clearData }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isOutPut, setIsOutPut] = useState(false);
  const [fill, setFill] = useState(50); // Initial fill value
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPrevious, setIsPrevious] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [duration, setDuration] = useState(0);


  const UUID_SERVICE_DATA = '49535343-fe7d-4ae5-8fa9-9fafd205e455';
  const CHARACTERISTIC_UUID_SEND = '49535343-1e4d-4bd9-ba61-23c647249616';
  const { t, i18n } = useTranslation();
  const [spo2, setSpO2] = useState(null);
  const [pi, setPI] = useState(null);
  const [wave, setWave] = useState(0);
  const [deviceConnecting, setDeviceConnecting] = useState(false);
  const [spO2DeviceId, setSpO2DeviceId] = useState();
  const [notificationSubscription, setNotificationSubscription] = useState(null);
  const scaleAnim = useZoomAnimation();
  const [connectionStatus, setConnectionStatus] = useState('');
  const [isStart, setIsStart] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [showRemeasureAlert, setShowRemeasureAlert] = useState(false);
  const [touched, setTouched] = useState(false);
  const [startCountdown, setStartCountdown] = useState(false);

  const dispatch=useDispatch();




  useEffect(() => {
    i18n.changeLanguage(selectedLanguage);
  }, [selectedLanguage]);

  useEffect(() => {
    const fetchSpO2Data = async () => {
      if (previous) {
        try {
          const spO2Value = await AsyncStorage.getItem('spO2Value');
          setSpO2(spO2Value);
          if (spO2Value != null) {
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

    fetchSpO2Data();
    // This function is called whenever 'previous' changes
  }, [previous]);

  useEffect(() => {
    const initTTS = async () => {
      await AsyncStorage.setItem('isSpO2Process', JSON.stringify(false));
       dispatch(setVital({ key: 'isSpO2Process', value:JSON.stringify(false)}));
      const bluetoothPermission = await requestBluetooth();

      try {
        await Tts.getInitStatus();
        // TTS engine is initialized, start speaking
        setIsSpeaking(true);
        speakMessage(t('spo2_voice'));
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
  const speakMessage = (message) => {
    Tts.speak(message, {
      androidParams: {
        KEY_PARAM_PAN: -1,
        KEY_PARAM_VOLUME: 1,
        KEY_PARAM_STREAM: 'STREAM_MUSIC',
      },
    });
  };

  useEffect(() => {
    requestPermissions();

    BleManager.start({ showAlert: false });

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

  useEffect(() => {
    const disconnectListener = bleManagerEmitter.addListener(
      'BleManagerDisconnectPeripheral',
      async ({ peripheral }) => {
        console.log(`📴 Device disconnected: ${peripheral}`);

        if (peripheral === spO2DeviceId) {
          setIsConnected(false);
          setConnectionStatus('Device disconnected');

          // Try reconnecting immediately
          try {
            //setDeviceConnecting(true);
            console.log('🔄 Attempting to reconnect to device...');

            await BleManager.connect(spO2DeviceId);
            await BleManager.retrieveServices(spO2DeviceId);
            startNotification(spO2DeviceId);

            console.log('✅ Successfully reconnected');
            setIsConnected(true);
            setConnectionStatus('Device reconnected');
          } catch (err) {
            console.warn('Reconnection failed:', err.message);
            setConnectionStatus('Reconnection failed. Please re-measure.');
          } finally {
            //setDeviceConnecting(false);
          }
        }
      }
    );

    return () => {
      disconnectListener.remove();
    };
  }, [spO2DeviceId]);


  const handleYes = async () => {
    setIsStart(true);
    Tts.stop();
    setConnectionStatus('Connecting to Spo2...');
    const deviceId = await AsyncStorage.getItem('spO2DeviceId');
    console.log('🔍 Retrieved deviceId:', deviceId); // Add this
    setSpO2DeviceId(deviceId);

    try {
      await BleManager.connect(deviceId);
      console.log('Connected in handleYes');
      setConnectionStatus('Device paired successfully');
      setIsConnected(true); // ✅ Set connection flag
      setDeviceConnecting(false);
      setIsLoading(false);
    } catch (error) {
      console.warn('Connection failed in handleYes:', error);
      setDeviceConnecting(false);
      setIsLoading(false);
      setTouched(false);
      setIsConnected(false); // just to be safe
      // Alert.alert(
      //   'Connection Failed',
      //   'Make sure your thermometer is turned on and nearby.',
      //   [{text: 'OK'}]
      // );
    }
  };
  const handleNo = () => {
          Alert.alert(
            t("info"),
            "please turn on Spo2 Device",
            [
              {
                text: "OK",
              }
            ]
          );
        };

  const connectToDevice = (deviceId, retryCount = 3) => {
    console.log('Attempting to connect to', deviceId);

    BleManager.connect(deviceId)
      .then(() => {
        setDeviceConnecting(false);
        console.log('Connected to', deviceId);
        setTimeout(() => {
          BleManager.retrieveServices(deviceId).then(() => {
            startNotification(deviceId);
          });
        }, 3000);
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
           console.log('pulse coming',duration);

            if (peripheral === deviceId) {
              setImmediate(() => handleData(value)); // Run handleData asynchronously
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
  
    requestAnimationFrame(() => {
      let newSpo2 = buffer.readUInt8(4);
      
      if (newSpo2 < 35 || newSpo2 > 100) newSpo2 = 0;
      // if (newSpo2 === 0) newPi = 0;
      if (newSpo2 > 0 && !startCountdown) {
        setStartCountdown(true);
        setDuration(10); // Optional: dynamically control duration
      }
  
      setSpO2(newSpo2);
      // setPI(newPi);
      // setWave(newWave);
      console.log(`SPO2: ${newSpo2}`);
    });
  };
  const stopBleNotifications = async (deviceId) => {
    try {
        console.log("spo2 deviceId",deviceId);
      // Stop notifications from the BLE device
      await BleManager.stopNotification(deviceId, UUID_SERVICE_DATA, CHARACTERISTIC_UUID_SEND);
      await AsyncStorage.setItem('spO2Value', spo2.toString());
      dispatch(setVital({ key: 'spO2Value',value: spo2.toString()}));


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
    if (!isConnected) {
      Alert.alert('Not Connected', 'Please ensure SpO2 device is connected.', [
        {
          text: 'OK',
          onPress: () => setIsStart(false),
        },
      ]);
      return;
    }
    setIsLoading(true);
    setConnectionStatus('Preparing output...');
    setTimeout(async () => {
      try {
        await BleManager.retrieveServices(spO2DeviceId);
        startNotification(spO2DeviceId);
      } catch (error) {
        console.error('Failed to retrieve services:', error);
        showDeviceNotFound();
      }
    }, 500); // quick pause to stabilize
  };

  const handleRemeasure = async () => {
    setFill(50);
    setIsStart(false);
    setStartCountdown(false);
    setDuration(0);
    setSpO2(0);
    setDisabled(false);
    await AsyncStorage.setItem('isSpO2Process', JSON.stringify(false));
    dispatch(setVital({ key: 'isSpO2Process', value:JSON.stringify(false)}));
    setIsLoading(false);
    setIsOutPut(false);
    setIsConnected(false); // ✅ Set connection flag
    setTouched(false);


    clearData('spo2');

  };

  const StartSpO2 = () => {
    if (!isLoading && !isOutPut && !isPrevious) {
      return (
        <View style={styles.outerView}>
          <View style={styles.imageView}>
            <Image
              source={require('../src/assets/spo2_instruction.png')}
              style={{ width: '100%', height: '80%' }}
            />
          </View>
          <View style={styles.instructionContainer}>
            <Text
              style={{
                width: '100%',
                color: 'black',
                textAlign: 'justify',
                fontSize: 18,
                marginTop: 10,
              }}>
              {t('spo2_instructions1')}
            </Text>
            <Text
              style={{
                width: '100%',
                color: 'black',
                textAlign: 'justify',
                fontSize: 18,
                marginTop: 10,
              }}>
              {t('spo2_instructions2')}
            </Text>
            {/* <Text style={{
                            width: '100%', color: 'black', textAlign: 'justify', fontSize: 18,marginTop:10}}>
                            { t("glucose_instructions3")}
                        </Text> */}
          </View>
          {!isStart && (
            <View style={styles.card}>
              <Text style={styles.textStyle}>{t("temp_information1")}</Text>
              <TouchableOpacity style={styles.buttoncheck} onPress={handleYes}>
                <Text style={styles.buttonText}>{t("yes")}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.buttoncheck} onPress={handleNo}>
                <Text style={styles.buttonText}>{t("no")}</Text>
              </TouchableOpacity>
            </View>
          )}

          {isStart && (
            <TouchableOpacity onPress={handleOutput} style={styles.button}>
              <View>
                <Text style={{ color: 'white', fontSize: 20, fontWeight: 'bold' }}>
                  {t('next')}
                </Text>
              </View>
            </TouchableOpacity>
          )}
        </View>
      );
    }
    return null;
  };

  const progressScreen = () => {
    if (deviceConnecting) {
      return (
        <LoadingScreen />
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
            <Text style={styles.headerText}>SPO2</Text>
          </View>
          <View style={styles.innerContainer}>
            <CountdownCircleTimer
              isPlaying
              duration={duration} // 30-second countdown
              // colors={[appColor]}
              colors={["#004777", "#F7B801", "#A30000", "#A30000"]}
              colorsTime={[10, 6, 3, 0]}
              size={100}
              strokeWidth={8}
              onComplete={() => {
                if (spo2 == 0 || spo2 == null) {
                  Alert.alert(
                    'Measurement Error',
                    'Your SpO2 measurement is not taken properly. Please remeasure again.',
                    [
                      {
                        text: 'Re-measure',
                        onPress: () => handleRemeasure(), // Call the function to remeasure
                      },
                    ],
                  );
                } else {
                  
                  setIsOutPut(true); // Enable glucose output screen after countdown ends
                  setIsLoading(false);
                  stopBleNotifications(spO2DeviceId);
                }

                return [false]; // Stop the timer after completion
              }}
            >
              {({ remainingTime }) => (
                <Text style={styles.timerText}>{remainingTime}</Text>
              )}
            </CountdownCircleTimer>
          </View>
          <View style={styles.circleContainer2}>
            {/* Rotating Background Image */}

            <Animated.View style={[{ transform: [{ scale: scaleAnim }] }]}>
              <Image
                source={require('./assets/spo2_circle.png')} // Path to your rotating image
                style={
                  styles.circleImage} // Image styling

              />
            </Animated.View>
            {/* Animated Circle Progress (Overlay with timer) */}
            <View style={styles.circleProgress}>
              <Text style={styles.timerText1}>{spo2 !== null && spo2 !== 0 ? spo2 : '--'}%</Text>
            </View>
          </View>

          {/* <Animatable.View
        style={styles.circleContainer}
        animation="rotate"
        iterationCount="infinite"
        duration={6000} // Slow rotation duration
      >
        <Image
          source={require('./assets/spo2_circle.png')} // Path to your image
          style={styles.circleImage}
        />
        
        <Text style={styles.spo2Value}>{spo2 !== null ? spo2 : '--'}%</Text>
      </Animatable.View> */}
          {/* <View style={styles.subCirclesContainer}>
              <View style={styles.mainCircleContainer}>
                <AnimatedCircularProgress
                  size={200}
                  width={8}
                  fill={spo2 !== null ? spo2 : 50}
                  tintColor="#FF8800"
                  backgroundColor="#555">
                  {() => (
                    <View style={styles.circleContent}>
                      <Text style={styles.label}>SpO2</Text>
                      <Text style={styles.value}>
                        {spo2 !== null ? spo2 : '--'}
                      </Text>
                      <Text style={styles.unit}>%</Text>
                    </View>
                  )}
                </AnimatedCircularProgress>
              </View>

              <View style={styles.mainCircleContainer}>
                <AnimatedCircularProgress
                  size={200}
                  width={8}
                  fill={
                    pi !== null
                      ? (pi / 20) * 100
                      : Math.floor(Math.random() * 100)
                  }
                  tintColor="#00A2FF"
                  backgroundColor="#555">
                  {() => (
                    <View style={styles.circleContent}>
                      <Text style={styles.label}>PI</Text>
                      <Text style={styles.value}>
                        {pi !== null ? pi : '--'}
                      </Text>
                      <Text style={styles.unit}>%</Text>
                    </View>
                  )}
                </AnimatedCircularProgress>
              </View>
            </View>
          </View>

          <View style={{marginVertical: 20, height: '30%'}}>
            {/* <Waveform amplitude={wave} /> */}
          {/* </View>  */}

        </SafeAreaView>
      );
    }
    return null;
  };

  const SpO2Output = () => {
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
              SpO2 Reading
            </Text>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: 40
              }}>
              <Image
                source={require('./assets/spo2_icon.png')}
                style={{ width: 50, height: 50 }}
              />

              <View style={{ flexDirection: 'row', marginStart: 15 }}>
                <Text
                  style={[
                    styles.textStyle,
                    { fontSize: 40, color: 'black', },
                  ]}>
                  {spo2} %
                </Text>

              </View>
            </View>
          </View>

          <View style={{ flexDirection: 'row', marginTop: 200 }}>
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
      {/* <ImageBackground source={require('../src/assets/heightBack.jpg')}
                style={styles.imageBackground} opacity={0.5} > */}
      {StartSpO2()}

      {progressScreen()}
      {SpO2Output()}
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
    paddingHorizontal: 120,
    // paddingVertical: 40,
    height: '30%',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 50,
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

  spo2Value: {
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
  buttoncheck: {
    padding: 15,
    width: '60%',
    paddingHorizontal: 67,
    backgroundColor: appColor,
    alignItems: 'center',
    marginTop: 30,
    borderRadius: 10,
   // marginBottom:20,

    shadowColor: '#000',
    shadowOffset: {
        width: 0,
        height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 4,
},
  
});
export default SpO2Screen;
