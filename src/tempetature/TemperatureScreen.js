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
  Modal,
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


const TemperatureScreen = ({selectedLanguage, previous, clearData}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isOutPut, setIsOutPut] = useState(false);
  const [temperature, setTemperature] = useState(null);
  const [temperatureDeviceId, setTemperatureDeviceId] = useState(null);
  const [notificationSubscription, setNotificationSubscription] = useState(null);
  const [deviceConnecting, setDeviceConnecting] = useState(false);
  const [touched, setTouched] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const scaleAnim = useZoomAnimation();
  const [lastFinalizedTemp, setLastFinalizedTemp] = useState(null);
  const [isWaitingForNewTemp, setIsWaitingForNewTemp] = useState(false);
  const [showRemeasureAlert, setShowRemeasureAlert] = useState(false);
  const [isPrevious, setIsPrevious] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('');
  const [isStart, setIsStart] = useState(false);
  const [isConnected, setIsConnected] = useState(false);

  const dispatch=useDispatch();
  const UUID_SERVICE_DATA = 'fff0';
  const CHARACTERISTIC_UUID_SEND = 'fff1';



  const {t, i18n} = useTranslation();
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    i18n.changeLanguage(selectedLanguage);
  }, [selectedLanguage]);

  useEffect(() => {
    const fetchTemperatureData = async () => {
      if (previous) {
        try {
          const tempValue = await AsyncStorage.getItem('temperatureValue');
           if (tempValue != null) {
            const tempC = parseFloat(tempValue); // Convert string to number
            const tempF = ((tempC * 9) / 5 + 32).toFixed(1); // Convert to °F
            setTemperature(tempF);
             setIsOutPut(true);
             setIsLoading(false);
             setDisabled(true);
            }else {
              setIsPrevious(false);
            }
        } catch (error) {
          console.error('Error fetching temperature data:', error);
        }
      }
    };
    fetchTemperatureData();
  }, [previous]);
  // useEffect(() => {
  //   const cleanOldConnections = async () => {
  //     const connectedDevices = await BleManager.getConnectedPeripherals([]);
  //     connectedDevices.forEach(device => {
  //       if (device.name === 'RM_FH' || device.id === temperatureDeviceId) {
  //         BleManager.disconnect(device.id).catch(err => console.log('Already disconnected'));
  //       }
  //     });
  //   };
  
  //   cleanOldConnections();
  // }, []);

  useEffect(() => {
    const initTTS = async () => {
      await AsyncStorage.setItem('isTempProcess', JSON.stringify(false));
      await requestBluetooth();
      try {
        await Tts.getInitStatus();
        setIsSpeaking(true);
        speakMessage(t('temperature'));
      } catch (error) {
        console.error('TTS Init Error:', error);
        setIsSpeaking(false);
      }
    };
    initTTS();

    const ttsStart = Tts.addEventListener('tts-start', () => setIsSpeaking(true));
    const ttsFinish = Tts.addEventListener('tts-finish', () => setIsSpeaking(false));
    const ttsCancel = Tts.addEventListener('tts-cancel', () => setIsSpeaking(false));

    return () => {
      ttsStart.remove();
      ttsFinish.remove();
      ttsCancel.remove();
      Tts.stop();
    };
  }, []);

  const speakMessage = (msg) => {
    Tts.speak(msg, {
      androidParams: {
        KEY_PARAM_PAN: -1,
        KEY_PARAM_VOLUME: 1,
        KEY_PARAM_STREAM: 'STREAM_MUSIC',
      },
    });
  };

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
    // useEffect(() => {
    //   const disconnectListener = bleManagerEmitter.addListener(
    //     'BleManagerDisconnectPeripheral',
    //     async ({ peripheral }) => {
    //       console.log(`📴 Device disconnected: ${peripheral}`);
          
    //       if (peripheral === temperatureDeviceId) {
    //         setIsConnected(false);
    //         setConnectionStatus('Device disconnected');
    
    //         // Try reconnecting immediately
    //         try {
    //           //setDeviceConnecting(true);
    //           console.log('🔄 Attempting to reconnect to device...');
    
    //           await BleManager.connect(temperatureDeviceId);
    //           await BleManager.retrieveServices(temperatureDeviceId);
    //           startNotification(temperatureDeviceId);
    
    //           console.log('✅ Successfully reconnected');
    //           setIsConnected(true);
    //           setConnectionStatus('Device reconnected');
    //         } catch (err) {
    //           console.warn('Reconnection failed:', err.message);
    //           setConnectionStatus('Reconnection failed. Please re-measure.');
    //         } finally {
    //           //setDeviceConnecting(false);
    //         }
    //       }
    //     }
    //   );
    
    //   return () => {
    //     disconnectListener.remove();
    //   };
    // }, [temperatureDeviceId]);
    
    const handleYes = async () => {
      Tts.stop();
      setConnectionStatus('Connecting to thermometer...');
      const deviceId = await AsyncStorage.getItem('temperatureDeviceId');
      console.log('🔍 Retrieved deviceId:', deviceId);
    
      setTemperatureDeviceId(deviceId);
      setDeviceConnecting(true); // Optional loading screen
      connectToDevice(deviceId, 3); // Start connection with 3 retries
    };
    

    
  const handleNo = () => {

    setShowRemeasureAlert(true)
  };
  const waitForPeripheral = (targetId, timeout = 6000, setConnectionStatus) => {
    return new Promise(resolve => {
      let resolved = false;
  
      setConnectionStatus('Scanning for thermometer device...');
  
      const listener = bleManagerEmitter.addListener(
        'BleManagerDiscoverPeripheral',
        (peripheral) => {
          console.log('Discovered peripheral:', peripheral.id);
          if (peripheral.id === targetId || peripheral.name === 'RM_FH') {
            console.log('🛰️ Found matching device:', peripheral.id);
            setConnectionStatus('✅ Device found. Attempting to connect...');
            resolved = true;
            listener.remove();
            resolve(peripheral);
          }
        }
      );
  
      setTimeout(() => {
        if (!resolved) {
          setConnectionStatus('❌ Thermometer not found. Please ensure it is turned on.');
          listener.remove();
          Alert.alert(
            'Device Not Found',
            'Please ensure your thermometer is turned ON and try again.',
            [{text: 'OK'}]
          );
          resolve(null);
        }
      }, timeout);
    });
  };
  


  const connectToDevice = async (deviceId, retryCount = 3) => {

    try {
      setConnectionStatus('Checking existing connections...');
       // ✅ Step 1: Check if device is already connected
    const connectedPeripherals = await BleManager.getConnectedPeripherals([]);
    const alreadyConnected = connectedPeripherals.find(p => p.id === deviceId);

    if (alreadyConnected) {
      console.log('✅ Device already connected:', deviceId);
      setConnectionStatus('Device already connected');
      setIsConnected(true);
      setIsStart(true);
      setDeviceConnecting(false);
      setIsLoading(false);
      setTemperatureDeviceId(deviceId);

      return;
    }

      setConnectionStatus('Scanning for thermometer...');
      await BleManager.scan([], 5, true); // scan for 5 seconds
  
      const foundDevice = await waitForPeripheral(deviceId, 10000, setConnectionStatus); // wait max 6 sec
  
      if (!foundDevice) {
        setConnectionStatus('Thermometer not found. Please turn it on.');
        setDeviceConnecting(false);
        return;
      }
    setConnectionStatus('Device found. Trying to pair...');

    BleManager.connect(deviceId)
      .then(() => {
        console.log('Connected to', deviceId);
        setConnectionStatus('Device paired successfully');
        setIsConnected(true);
        setIsStart(true);
        setDeviceConnecting(false);
        setIsLoading(false);
        setTemperatureDeviceId(deviceId);


      // setTimeout(() => {
      //   BleManager.retrieveServices(deviceId).then(() => {
      //     //setDuration(10);

      //     startNotification(deviceId);
      //   });
      // }, 1000);
    })
      .catch(error => {
        if (retryCount > 0) {
          setConnectionStatus(`Pairing failed. Retrying... (${4 - retryCount}/3)`);

          setTimeout(() => connectToDevice(deviceId, retryCount - 1), 3000);
        } else {
          Alert.alert(
            'Connection Failed',
            'Failed to connect to the thermometer. Please ensure it is ON and try again.',
            [
              {
                text: 'OK',
                onPress: () => {
                  // Reset UI state to show buttons
                  setDeviceConnecting(false); // Hide loader
                  setIsStart(false); // Show Yes/No again
                },
              },
            ]
          );
          setConnectionStatus('Failed to pair after multiple attempts');
        
         
        }
      });
  }catch (err) {
    console.error('Scan/connect error:', err);
    setConnectionStatus('Unexpected error occurred');
    setDeviceConnecting(false);
  }
};

  const startNotification = (deviceId) => {
    if (notificationSubscription) {
      notificationSubscription.remove();
      setNotificationSubscription(null);
    }
    BleManager.startNotification(deviceId, UUID_SERVICE_DATA, CHARACTERISTIC_UUID_SEND)
      .then(() => {
        console.log('Notification started');
        setDeviceConnecting(false);


        const subscription = bleManagerEmitter.addListener(
          'BleManagerDidUpdateValueForCharacteristic',
          ({value, peripheral}) => {
            if (peripheral === deviceId) {
              console.log(' handle data called Temperature data:', value);
              setImmediate(() => handleData(value)); // Run handleData asynchronously
              console.log("data received");

            }
          },
        );
        setNotificationSubscription(subscription);
        return () => {
          subscription.remove();
        };
      })
      .catch(error => console.error('Notification error:', error));
  };

  const handleData =  (data) => {

   
    const buffer = Buffer.from(data);
    const intPart = buffer.readUInt8(5);
    const decimalPart = buffer.readUInt8(6);
    const tempC = (intPart + decimalPart / 100);
    const tempF = ((tempC * 9) / 5 + 32).toFixed(1); // Convert to Fahrenheit

    console.log('Temperature data:', tempC);
    console.log('Temperature data:', tempF);

    if (isWaitingForNewTemp && tempF === lastFinalizedTemp) {
      console.log("⚠️ Duplicate temperature during remeasure, waiting for new reading...");
      return;
    }

    setTemperature(tempF);

     setLastFinalizedTemp(tempF);
      console.log("handle data called");
      
     finalizeTemperature(tempC);
  };

  const finalizeTemperature = async (finalTemp) => {
    await AsyncStorage.setItem('temperatureValue', finalTemp.toString());

    dispatch(setVital({ key: 'temperatureValue', value:finalTemp.toString() }));
    

  
    if (temperatureDeviceId) {
      try {
        console.log("Temperature deviceId:", temperatureDeviceId);
  
        // Try stopping notification — may fail if device already disconnected
        try {
          await BleManager.stopNotification(
            temperatureDeviceId,
            UUID_SERVICE_DATA,
            CHARACTERISTIC_UUID_SEND
          );
          console.log("BLE notifications stopped");
        } catch (err) {
          console.warn("stopNotification failed (maybe already disconnected):", err.message);
        }
  
       
    setLastFinalizedTemp(finalTemp);
    setIsWaitingForNewTemp(false);
  
    setIsOutPut(true);
    setIsLoading(false);
    setDisabled(true);
  
      } catch (err) {
        console.error('Unexpected BLE cleanup error:', err);
      }
    }
  
    // Clean up subscription
    if (notificationSubscription) {
      notificationSubscription.remove();
      setNotificationSubscription(null);
    }
  
    setIsOutPut(true);
    setIsLoading(false);
  };
  

  const handleStart = async () => {

     if (!isConnected) {

    Alert.alert(
      'Not Connected',
      'Please ensure thermometer is connected first.',
      [{text: 'OK',
        onPress: () => {
          setIsStart(false); // ✅ Reset on alert dismiss
        },
      }]
    );
    return;
  }

  setIsLoading(true);
  setConnectionStatus('Preparing output...');
  setTimeout(async () => {
    try {
      await BleManager.retrieveServices(temperatureDeviceId);
      startNotification(temperatureDeviceId);
    } catch (error) {
      console.error('Failed to retrieve services:', error);
      showDeviceNotFound();
    }
  }, 500); // quick pause to stabilize
};

  const handleStop = () => {
    stopBleNotifications(temperatureDeviceId);
    setIsLoading(false);
    setIsOutPut(true);
  };

  const handleReplay = () => {
    if (!isSpeaking) speakMessage(t('temperature'));
  };

  const handleRemeasure = async () => {
    setIsStart(false);
    setDisabled(false);
    setIsLoading(false);
    setIsOutPut(false);
    setIsConnected(false); // ✅ Set connection flag
    setTouched(false);
    setTemperature(null);
    setLastFinalizedTemp(null); // Reset lastFinalizedTemp
    setIsWaitingForNewTemp(true); // now wait for a new temperature

    if (notificationSubscription) {
      console.log('🔄 Removing old notification listener');

      notificationSubscription.remove();
      setNotificationSubscription(null);

    }
    try {
      await BleManager.stopNotification(temperatureDeviceId, UUID_SERVICE_DATA, CHARACTERISTIC_UUID_SEND);
    } catch (err) {
      console.log("stopNotification failed:", err.message);
    }
  
    // try {
    //   await BleManager.disconnect(temperatureDeviceId);
    //   console.log("Device disconnected");
    // } catch (err) {
    //   console.log("Disconnect failed (already disconnected?)", err.message);
    // }


    await AsyncStorage.setItem('isTempProcess', JSON.stringify(false));
    clearData('temperature');

  };

  return (
    <View style={styles.container}>
      {!isLoading && !isOutPut && !isPrevious && (
        <View style={styles.outerView}>
          <View style={styles.imageView}>
            <Image source={require('../assets/foreheadTemp.png')} style={{width: '580', height: '330', borderRadius:20}} />
          </View>
          <TouchableOpacity onPress={handleReplay} style={{flexDirection: 'row', alignItems: 'flex-end', marginLeft: -450, marginTop: -125 }}>
            <Image source={require('../assets/play.png')} style={{width: 80, height: 80}} />
          </TouchableOpacity>
          <View style={styles.instructionContainer}>
            <Text style={styles.instructionText}>{t('temperature_instructions1')}</Text>
            <Text style={styles.instructionText}>{t('temperature_instructions2')}</Text>
          </View>
          {!isStart && (
            <View style={styles.card}>
              {deviceConnecting ? (
               <View style={{ alignItems: 'center' }}>
               <ActivityIndicator size="large" color={appColor} />
               <Text style={[styles.textStyle, { marginTop: 20 }]}>
                 {connectionStatus || t("connecting")}
               </Text>
             </View>
           ) : (
                <>
                  <Text style={styles.textStyle}>{t("temp_information1")}</Text>
                  <TouchableOpacity style={styles.buttoncheck} onPress={handleYes}>
                    <Text style={styles.buttonText}>{t("yes")}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.buttoncheck} onPress={handleNo}>
                    <Text style={styles.buttonText}>{t("no")}</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          )}

          {isStart && isConnected && (
            <TouchableOpacity onPress={handleStart} style={{ marginTop: 100 }}>
              <Image
                source={touched ? require('../assets/green_touch.png') : require('../assets/touch.png')}
                style={{ width: 220, height: 220 }}
              />
            </TouchableOpacity>
          )}
        </View>
      )}

      {isLoading &&  !deviceConnecting && !isOutPut && (
        <SafeAreaView style={styles.container}>
          <Text style={styles.headerText}>{t('temperature_title')}</Text>
         
          <View style={styles.circleContainer2}>
            <Animated.View style={{transform: [{scale: scaleAnim}]}}>
              <Image source={require('../assets/spo2_circle.png')} style={styles.circleImage} />
            </Animated.View>
            <View style={styles.circleProgress}>
              <Text style={styles.timerText1}>{temperature ?? '--'} °F</Text>
            </View>
          </View>
        </SafeAreaView>
      )}

{showRemeasureAlert && (
  <Modal
    animationType="fade"
    transparent={true}
    visible={showRemeasureAlert}
    onRequestClose={() => setShowRemeasureAlert(false)}
  >
    <View style={styles.modalBackground}>
      <View style={styles.alertBox}>
      <TouchableOpacity
            style={[ { position:'absolute',right:30, marginTop:20}]}
            onPress={() => setShowRemeasureAlert(false)}
          >
      <Image
          source={require('../assets/red-cross.png')} 
          style={{width: 40, height: 40,  }}
        />
                  </TouchableOpacity>

        <Image
          source={require('../assets/tempRemeasure.png')} 
          style={{width: 600, height: 350, marginVertical: 40}}
        />
        <Text style={{fontSize: 18,fontWeight:'bold', color: 'black', marginBottom: 20, textAlign: 'center'}}>
          Make sure your thermometer is turned on state?
        </Text>
        <View style={{flexDirection: 'row', justifyContent: 'center', width: '100%', marginTop:10, marginVertical:20,}}>
          <TouchableOpacity
            style={styles.modalButton}
            onPress={() => {
              setShowRemeasureAlert(false);
              handleRemeasure();
            }}
          >
            <Text style={styles.modalButtonText}>OK</Text>
          </TouchableOpacity>
          
        </View>
      </View>
    </View>
  </Modal>
)}


      {!isLoading && isOutPut && (
        <View style={styles.outerView}>
          
          <View style={styles.outputCard}>
            <Text style={{
                color: 'black',
                fontSize: 30,
                marginBottom: 10,
                marginTop: 20,
                fontWeight: 'bold',
              }}>{t('temperature_reading')}</Text>
            <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                marginTop:40
              }}>
              <Image source={require('../assets/temperature_icon.png')} 
              style={{width: 100, height: 80, marginRight: 10}} />
               <View style={{flexDirection: 'row', marginStart: 15}}>
              <Text style={[
                    styles.textStyle,
                    {fontSize: 40, color: 'black',},
                  ]}>{temperature} °F</Text>
               </View>
            </View>
          </View>
           <View style={{flexDirection: 'row', marginTop: 200}}>
          <TouchableOpacity
            onPress={() => {   
                setShowRemeasureAlert(true)
            }}
            style={styles.button}
          >
            <Text style={styles.buttonText}>{t('re_Measure')}</Text>
          </TouchableOpacity>
           </View>

        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  outerView: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    width: '100%',
    height: '40%',
  },
  imageView: {width: '80%', height: '45%'},
  instructionContainer: {width: '70%', marginTop: 10},
  instructionText: {
    fontSize: 18, 
    color: 'black', 
    marginVertical: 5,
    lineHeight: 26,
    textAlign: 'justify',
  },
  headerText: {fontSize: 24, color: 'black', fontWeight: 'bold', marginBottom: 20},
  timerText: {fontSize: 30, color: 'black'},
  timerText1: {fontSize: 60, color: '#fff'},
  circleImage: {width: 500, height: 500, borderRadius: 100},
  circleProgress: {
    width: 300,
    height: 300,
    borderRadius: 150,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
  },
  circleContainer2: {
    width: 500,
    height: 500,
    borderRadius: 100,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  outputCard: {
    backgroundColor: 'white', // Example: 50% opacity for black
    width: '80%',
    height: '25%', // Adjust the height according to your requirement
    borderRadius: 10,
    paddingHorizontal: 40,
    justifyContent: 'center',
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
  outputTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'black',
    marginBottom: 20,
  },
  readingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  resultText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#00796B',
  },
  button: {
    backgroundColor: appColor,
    padding: 15,
    width: '70%',
    borderRadius: 10,
    alignItems: 'center',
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
  buttonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  textStyle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'black',
    marginTop: 10,
    alignItems: 'center',
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  alertBox: {
    width: '90%',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
  },
  modalButton: {
    backgroundColor: appColor,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 30,
    borderWidth:1,
    borderColor: 'rgba(200, 209, 218, 0.5)',
    marginHorizontal: 10,
  },
  modalButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 25,
  },
  connectionStatusOverlay: {
    position: 'absolute',
    top: 60,
    alignSelf: 'center',
    padding: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 10,
    zIndex: 999,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  
  connectionStatusText: {
    fontSize: 20,
    color: 'black',
    textAlign: 'center',
    fontWeight: 'bold',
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
  
});

export default TemperatureScreen;

