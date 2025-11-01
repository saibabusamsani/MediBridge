import React, { useEffect, useState } from "react";
import { NativeEventEmitter, NativeModules, PermissionsAndroid, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { appColor } from "./assets/colors";
import { Image } from "react-native-animatable";
import Tts from 'react-native-tts';
import { AnimatedCircularProgress } from 'react-native-circular-progress';
import { useTranslation } from "react-i18next";
import BleManager from 'react-native-ble-manager';
import { getFirstRecord } from './glucose/RecordsCmdTx';
import AsyncStorage from '@react-native-async-storage/async-storage';
import GlucoseReadingRx from "./glucose/GlucoseReadingRx";
import requestBluetooth from "./utils/BluetoothUtils";
import { setVital } from "./store/slices/VitalSlice";
import { useDispatch } from "react-redux";
const BleManagerModule = NativeModules.BleManager;
const bleManagerEmitter = new NativeEventEmitter(BleManagerModule);
const Glucose = ({ selectedLanguage,previous,clearData }) => {


    const [isLoading, setIsLoading] = useState(false);
    const [isOutPut, setIsOutPut] = useState(false);
    const [fill, setFill] = useState(50); // Initial fill value
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [niddle, setNiddle] = useState(false);
    const [blood, setBlood] = useState(false);
    const [bloodSugarValue, setBloodSugarValue] = useState('');
    const [isPrevious, setIsPrevious] = useState(false);
    const [disabled, setDisabled] = useState(false);

    const dispatch=useDispatch();

    let results = '';

    // Services
    const DEVICE_INFO_SERVICE = '0000180a-0000-1000-8000-00805f9b34fb';
    const MANUFACTURER_NAME_SERVICE = '00002a29-0000-1000-8000-00805f9b34fb';
    const GLUCOSE_SERVICE = '00001808-0000-1000-8000-00805f9b34fb';

    // Characteristics
    const GLUCOSE_CHARACTERISTIC = '00002a18-0000-1000-8000-00805f9b34fb';
    const CONTEXT_CHARACTERISTIC = '00002a34-0000-1000-8000-00805f9b34fb';
    const RECORDS_CHARACTERISTIC = '00002a52-0000-1000-8000-00805f9b34fb';

    const { t, i18n } = useTranslation();

    useEffect(() => {
        i18n.changeLanguage(selectedLanguage);
    }, [selectedLanguage]);



    useEffect(() => {
        const fetchBloodSugarData = async () => {
            if (previous) {
                try {
                    const bloodSugarValue = await AsyncStorage.getItem('bloodSugarValue');
                    // setHeartRate(heartRate);
                    setBloodSugarValue(bloodSugarValue);
                    if (bloodSugarValue != null) {
                        setIsOutPut(true);
                        setIsLoading(false);
                    } else{
                        setIsPrevious(false);
                    }
                } catch (error) {
                    console.error('Error fetching blood pressure data:', error);
                    // Handle error as needed
                }
            }
        };

        fetchBloodSugarData();
        // This function is called whenever 'previous' changes
    }, [previous]);

    useEffect(() => {

        const initTTS = async () => {
            await AsyncStorage.setItem('isGlucoseProcess', JSON.stringify(false));
            const bluetoothPermission= await requestBluetooth();

            try {
                await Tts.getInitStatus();
                // TTS engine is initialized, start speaking
                setIsSpeaking(true);
                speakMessage(t('glucose_insert'));
            } catch (error) {
                console.error('Error occurred during TTS initialization:', error);
                setIsSpeaking(false);
            }
        };

        initTTS();

        const ttsStartListener = Tts.addEventListener(
            'tts-start',
            () => {
                setIsSpeaking(true)

            }
        );

        const ttsFinishListener = Tts.addEventListener(
            'tts-finish',
            () => setIsSpeaking(false)
        );

        const ttsCancelListener = Tts.addEventListener(
            'tts-cancel',
            () => setIsSpeaking(false)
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
        Tts.speak(message, { androidParams: { KEY_PARAM_PAN: -1, KEY_PARAM_VOLUME: 1, KEY_PARAM_STREAM: 'STREAM_MUSIC' } });
    };
    const handleUpdateValueForCharacteristic = async data => {
        if (data.characteristic === GLUCOSE_CHARACTERISTIC) {
            const result = new GlucoseReadingRx(data.value);

            results = result.toString() + '\n';
            console.log('sugar', results);
            setBloodSugarValue(results);
            setFill(100);
            setTimeout(() => {
                setIsOutPut(true);
                setIsLoading(false);
            }, 5000);
            await AsyncStorage.setItem('isGlucoseProcess', JSON.stringify(false));

            await AsyncStorage.setItem('bloodSugarValue', results);

             dispatch(setVital({ key: 'bloodSugarValue', value:results }));
            
        }
    };
    useEffect(() => {
        requestPermissions();

        BleManager.start({ showAlert: false });

        const subscriptions = [];

        subscriptions.push(
            bleManagerEmitter.addListener(
                'BleManagerDidUpdateValueForCharacteristic',
                handleUpdateValueForCharacteristic,
            ),
        );

        return () => {
            subscriptions.forEach(subscription => subscription.remove());
        };
        // TODO Fix this
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const requestPermissions = async () => {
        if (Platform.OS === 'android') {

            if (Platform.Version >= 23) {
                await requestPermission(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION);
            }

            if (Platform.Version >= 31) {
                await requestPermission(PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN);
                await requestPermission(PermissionsAndroid.PERMISSIONS.BLUETOOTH_ADVERTISE);
                await requestPermission(PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT);
            }
        }
    }
    const requestPermission = async (permission) => {
        const checkResult = await PermissionsAndroid.check(permission);

        if (!checkResult) {
            const requestResult = await PermissionsAndroid.request(permission);

            if (requestResult) {
                console.log('User accept');
            } else {
                console.log('User refuse');
            }
        }
    }

    const handleStart = () => {
        setFill(50);
        setIsLoading(false);
        setNiddle(true);
        setBlood(false);
        speakMessage(t('glucose_niddle'));
    };

    const handleBloodNext = () => {
        setIsLoading(false);
        setNiddle(false);
        setBlood(true);
        speakMessage(t('glucose_blood'));
    };

    //  const handleOutput = async () => {
    //     await AsyncStorage.setItem('isGlucoseProcess', JSON.stringify(true));
    //     setIsLoading(true);
    //     setNiddle(false);
    //     setBlood(false);
    //     Tts.stop();
    //  }
    const handleOutput = async () => {
        await AsyncStorage.setItem('isGlucoseProcess', JSON.stringify(true));
        setIsLoading(true);
        setNiddle(false);
        setBlood(false);
        setFill(50);
        Tts.stop();
        // Immediately connect to the device
  const glucoseDeviceId = await AsyncStorage.getItem('glucoseDeviceId');
  console.log('Connecting to glucose device:', glucoseDeviceId);

  if (!glucoseDeviceId) {
    console.log('No saved glucose device ID!');
    return;
  }
  let attempt = 0;
  const maxAttempts = 3;

  const tryConnect = async () => {
    attempt++;
    console.log(`Attempt ${attempt} to connect...`);

  

  try {
    await BleManager.connect(glucoseDeviceId);
    console.log('Connected, retrieving services...');
    await new Promise((resolve) => setTimeout(resolve, 1000));

    await BleManager.retrieveServices(glucoseDeviceId);

    await BleManager.startNotification(
      glucoseDeviceId,
      GLUCOSE_SERVICE,
      RECORDS_CHARACTERISTIC
    );
    await BleManager.startNotification(
      glucoseDeviceId,
      GLUCOSE_SERVICE,
      GLUCOSE_CHARACTERISTIC
    );

    console.log('Notifications started. Sending getFirstRecord...');
    await BleManager.write(
      glucoseDeviceId,
      GLUCOSE_SERVICE,
      RECORDS_CHARACTERISTIC,
      getFirstRecord()
    );
  } catch (error) {
    console.error('BLE Connection error:', error);
     if (attempt < maxAttempts) {
        console.log(`Reconnecting attempt ${attempt + 1} in 3 seconds...`);
        setFill(50 + attempt * 10); // update circular progress to show retry
        await new Promise((resolve) => setTimeout(resolve, 3000));
        await tryConnect();
      } else {
        console.log('Failed after max attempts.');
        setIsLoading(false);
      }
    }
  };
  await tryConnect();
};

    const handleReplay = () => {
        console.log('replace:-', isSpeaking);

        if (!isSpeaking) { // Check if speech is not currently playing
            speakMessage(t('glucose_insert')); // Speak the message again
            console.log('replace1:-', isSpeaking);
        }
    }
    const handleNiddleReplay = () => {
        console.log('replace:-', isSpeaking);

        if (!isSpeaking) { // Check if speech is not currently playing
            speakMessage(t('glucose_niddle')); // Speak the message again
            console.log('replace1:-', isSpeaking);
        }
    };

    const handleBloodReplay = () => {
        console.log('replace:-', isSpeaking);

        if (!isSpeaking) { // Check if speech is not currently playing
            speakMessage(t('glucose_blood')); // Speak the message again
            console.log('replace1:-', isSpeaking);
        }
    }
    const endProcess = async () => fetchDataFromDevice();

    const fetchDataFromDevice = async () => {
        setDisabled(true);
        setFill(70);
        const glucoseDeviceId = await AsyncStorage.getItem('glucoseDeviceId');
        console.log('glucoseDeviceId', glucoseDeviceId);
        BleManager.connect(glucoseDeviceId)
            .then(() => {
                setTimeout(() => {
                    read(glucoseDeviceId);
                }, 3000);
            })
            .catch(error => {
                console.log('Reconnection attempt failed', error);
                // You may want to implement a delay here before attempting to reconnect again
            });

    };


    const read = (connectedPeripheralId) => {
        console.log('connectedPeripheralId:', connectedPeripheralId);

        BleManager.retrieveServices(connectedPeripheralId).then(
            async peripheralData => {
                await BleManager.startNotification(
                    connectedPeripheralId,
                    GLUCOSE_SERVICE,
                    RECORDS_CHARACTERISTIC,
                );
                await BleManager.startNotification(
                    connectedPeripheralId,
                    GLUCOSE_SERVICE,
                    GLUCOSE_CHARACTERISTIC,
                );
                // await BleManager.startNotification(
                //   connectedPeripheralId,
                //   GLUCOSE_SERVICE,
                //   CONTEXT_CHARACTERISTIC,
                // );

                BleManager.write(
                    connectedPeripheralId,
                    GLUCOSE_SERVICE,
                    RECORDS_CHARACTERISTIC,
                    getFirstRecord(),
                )
                    .then(data => {
                        // Success code
                    })
                    .catch(error => {
                        // Failure code
                        console.log(error);
                    });
            },
        );
    };


    const handleRemeasure = async () => {
        setFill(50);
        setDisabled(false);
        await AsyncStorage.setItem('isGlucoseProcess', JSON.stringify(false));
        setIsLoading(false);
        setIsOutPut(false);
        clearData('glucose');
    };

    const StartGlucose = () => {
        if (!isLoading && !isOutPut && !isPrevious) {
            return (
                <View style={styles.outerView}>
                    <View style={styles.imageView}>
                        <Image source={require('../src/assets/glucose.png')} style={{ width: '100%', height: '80%' }} />
                    </View>
                    <View
                        style={styles.instructionContainer}>
                        <Text style={{
                            width: '100%', color: 'black', textAlign: 'justify', fontSize: 18,marginTop:10}}>
                            { t("glucose_instructions1")}
                        </Text>
                        <Text style={{
                            width: '100%', color: 'black', textAlign: 'justify', fontSize: 18,marginTop:10}}>
                            { t("glucose_instructions2")}
                        </Text>
                        <Text style={{
                            width: '100%', color: 'black', textAlign: 'justify', fontSize: 18,marginTop:10}}>
                            { t("glucose_instructions3")}
                        </Text>
                    </View>




                    <TouchableOpacity onPress={handleOutput} style={styles.button}>
                        <View>
                            <Text style={{ color: 'white', fontSize: 20, fontWeight: 'bold' }}>{t('next')}</Text>
                        </View>
                    </TouchableOpacity>

                </View>
            );
        }
        return null;
    }




    const progressScreen = () => {
        if (isLoading && !isOutPut) {
            return (
                <View style={styles.progressContainer}>
                    <View style={styles.progressCard}>
                        <View style={[styles.row, { marginTop: '5%' }]}>
                            <Image
                                source={require('./assets/glucose_icon.png')}
                                style={{ width: 40, height: 40, marginRight: 5 }}
                            />
                            <Text style={styles.temperatureText}>
                                {t("glucose_title")}
                            </Text>


                        </View>

                        <AnimatedCircularProgress
                            size={150}
                            width={15}
                            fill={fill}
                            duration={5000}
                            tintColor={appColor}
                            backgroundColor="#3d5875">

                            {() => <Text style={{ color: 'black' }}>{t("reading")}</Text>}
                        </AnimatedCircularProgress>


                    </View>
                    <View style={{ marginStart: '15%' }}>
                        <Text style={{ fontSize: 18, color: 'black', marginTop: '13%' }}>
                            { t("glucose_instructions4")}
                        </Text>
                        {/* <Text style={{ fontSize: 18, color: 'black', marginTop: '2%' }}>
                            2. Click <Text style={{ fontWeight: 'bold' }}>process finished</Text> with in 5 Sec once Reading is Displayed on Meter
                        </Text> */}
                    </View>

                    <View style={{ flexDirection: 'row', alignSelf: 'center' }}>
                        
                            <TouchableOpacity style={[styles.button, { width: '35%' }]} onPress={handleRemeasure} >
                                <Text style={styles.buttonText}>{ t("re_Measure")}
                                </Text>
                            </TouchableOpacity>
                       
                        {/* <TouchableOpacity style= {[styles.button, { marginStart: 10, width: '35%' },disabled && { backgroundColor: 'grey' } ]} onPress={endProcess} disabled={disabled}>
                            <Text style={styles.buttonText}>{ t("process_finished")}</Text>
                        </TouchableOpacity> */}
                    </View>


                </View>
            );
        }
        return null;
    };

    const GlucoseOutput = () => {
        if (!isLoading && isOutPut) {
            return (

                <View style={styles.outerView}>
                    <View style={styles.outputCard}>

                        <Text style={{ color: 'black', fontSize: 30, marginBottom: 10, marginTop: 20, fontWeight: 'bold' }}>Glucose Reading</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', }}>
                            <Image
                                source={require('./assets/glucose_icon.png')}
                                style={{ width: 50, height: 50 }}
                            />

                            <View style={{ flexDirection: 'row', marginStart: 15 }}>
                                <Text style={[styles.textStyle, { fontSize: 40, color: 'black', marginTop: 40, }]}>
                                    {bloodSugarValue}
                                </Text>
                                <Text style={{ fontSize: 20, color: 'black', marginTop: 70, fontWeight: 'bold', marginStart: 5 }}>mg/dL</Text>
                            </View>

                        </View>
                    </View>


                    <View style={{ flexDirection: 'row', marginTop: 200 }}>
                        {/* <View style={[styles.button, {
                            width: '80%',
                        }]}> */}
                            <TouchableOpacity style={[styles.button, {
                            width: '80%',
                        }]} onPress={handleRemeasure}>
                                <Text style={{ color: 'white', fontSize: 20, fontWeight: 'bold' }}>{ t("re_Measure")}</Text>
                            </TouchableOpacity>
                        {/* </View> */}

                    </View>

                </View>
            );
        }
        return null;
    }

    return (
        <View style={styles.container}>
            {/* <ImageBackground source={require('../src/assets/heightBack.jpg')}
                style={styles.imageBackground} opacity={0.5} > */}
            {StartGlucose()}
            {/* {NiddleGlucose()}
            {BloodGlucose()} */}
            {progressScreen()}
            {GlucoseOutput()}
            {/* </ImageBackground> */}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center'
    },
    imageBackground: {
        flex: 1,
        width: '100%',
        height: '100%' // or 'contain' for different scaling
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
        height: '40%'
    },
    textStyle: {
        fontSize: 20,
        fontWeight: "bold",
        color: 'black',
        marginTop: 10,
        alignItems: 'center'
    },
    hospitalImage: {
        width: '40%',
        height: '40%',
        alignItems: 'center',
        justifyContent: 'center'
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
        width: '70%',
        height: '40%',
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
        padding: '6%'
    },
    row: {
        flexDirection: 'row',
    },
    temperatureText: {
        fontSize: 20,
        color: 'black',
        fontWeight: 'bold',
        textDecorationLine: 'underline',
        textAlign: 'center'
    },
    noteText: {
        fontSize: 16,
        color: 'white'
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
        marginRight: '5%'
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
        marginTop: '1%'
    },
    inputContainer: {
        flexDirection: 'row',
        marginBottom: '1%'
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
        justifyContent: "center"
    }

})
export default Glucose;




