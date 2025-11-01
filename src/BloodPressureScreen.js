import React, { useEffect, useState } from "react";
import { Alert, NativeEventEmitter, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { appColor } from "./assets/colors";
import { Image } from "react-native-animatable";
import Tts from 'react-native-tts';
import { AnimatedCircularProgress } from 'react-native-circular-progress';
import { useTranslation } from "react-i18next";
import AsyncStorage from "@react-native-async-storage/async-storage";
import OmronBloodPressureModule from "./OmronBloodPressureModule";
import OmronSdkModule from "./OmronNativeModuleSdk";
import requestBluetooth from "./utils/BluetoothUtils";
import { setVital } from "./store/slices/VitalSlice";
import { useDispatch } from "react-redux";

const BloodPressureScreen = ({ selectedLanguage,previous,clearData }) => {

    const [bloodPressure, setBloodPressure] = useState('');
    const [heartRate, setHeartRate] = useState();
    const [isLoading, setIsLoading] = useState(false);
    const [isOutPut, setIsOutPut] = useState(false);
    const [fill, setFill] = useState(50); // Initial fill value
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isStart, setIsStart] = useState(false);
    const { t, i18n } = useTranslation();
    const [touched, setTouched] = useState(false);
    const [disabled, setDisabled] = useState(false);

    const dispatch=useDispatch();

    const eventEmitter = new NativeEventEmitter(OmronSdkModule);


    useEffect(() => {

        i18n.changeLanguage(selectedLanguage);
        if(!previous){
            initTTS();

        }
    }, [selectedLanguage]);


    useEffect(() => {
        const fetchBloodPressureData = async () => {
            if (previous) {
                try {
                    const bloodPressureData = await AsyncStorage.getItem('bloodPressure');
                    const heartRate = await AsyncStorage.getItem('heartRate');
                    setHeartRate(heartRate);
                    setBloodPressure(bloodPressureData);
                    if (bloodPressureData != null) {
                        setIsOutPut(true);
                        setIsLoading(false);
                    }
                } catch (error) {
                    console.error('Error fetching blood pressure data:', error);
                    // Handle error as needed
                }
            }
        };

        fetchBloodPressureData();
        // This function is called whenever 'previous' changes
    }, [previous]);
    useEffect(() => {
        const ttsStartListener = Tts.addEventListener('tts-start', () => setIsSpeaking(true));
        const ttsFinishListener = Tts.addEventListener('tts-finish', () => setIsSpeaking(false));
        const ttsCancelListener = Tts.addEventListener('tts-cancel', () => setIsSpeaking(false));

        return () => {
            ttsStartListener.remove();
            ttsFinishListener.remove();
            ttsCancelListener.remove();
            Tts.stop();
        };
    }, []);

    const initTTS = async () => {
        const bluetoothPermission= await requestBluetooth();
        try {
            await Tts.getInitStatus();
            setIsSpeaking(true);
            speakMessage(t('bp'));
        } catch (error) {
            console.error('Error occurred during TTS initialization:', error);
            setIsSpeaking(false);
        }
    };

    const speakMessage = (message) => {
        Tts.speak(message, { androidParams: { KEY_PARAM_PAN: -1, KEY_PARAM_VOLUME: 1, KEY_PARAM_STREAM: 'STREAM_MUSIC' } });
    };

    const handleStart = () => {
        setTouched(true);
        Tts.stop();
        setTimeout(() => setIsLoading(true), 1000);
    };

    const endProcess = async () => fetchDataFromDevice();

    const handleYes = () => setIsStart(true);
    const handleNo = () => {
        Alert.alert(
          t("info"),
          t("bp_alert"),
          [
            {
              text: "OK",
            }
          ]
        );
      };
    const handleReplay = () => {
        if (!isSpeaking) {
            speakMessage(t('bp'));
        }
    };

    const handleRemeasure = () => {
        setDisabled(false);
        setFill(50);
        setIsLoading(false);
        setIsOutPut(false);
        setTouched(false);
        clearData('bp');
    };

    const fetchDataFromDevice = async () => {
       setDisabled(true);
        setFill(70);
        const deviceUuid = await AsyncStorage.getItem('deviceUuid');
        const localName = await AsyncStorage.getItem('localName');
        console.log('started fetch',deviceUuid,localName);
        OmronBloodPressureModule.startDataGetting(deviceUuid, localName);
    };

    useEffect(() => {
        const subscription = eventEmitter.addListener('dataTransfer', async (payload) => {
            const { isDataAvailable, info, systolicKey, diastolicKey, pulseKey } = payload;
            if (isDataAvailable) {
                setFill(100);
                setTimeout(() => {
                    setIsOutPut(true);
                    setIsLoading(false);
                }, 5000);
                setHeartRate(pulseKey);
                setBloodPressure(`${systolicKey}/${diastolicKey}`);
                AsyncStorage.setItem('bloodPressure', `${systolicKey}/${diastolicKey}`);
                AsyncStorage.setItem('heartRate', pulseKey);

                 dispatch(setVital({ key: 'bloodPressure', value:`${systolicKey}/${diastolicKey}` }));
                    

            } else {
                Alert.alert('Device transferring', info, [{ text: 'OK', onPress: () => console.log('OK Pressed'), style: 'cancel' }], { cancelable: false });
            }
        });
        return () => {
            subscription.remove();
        };
    }, []);









//screens

    const StartBloodPressure = () => {
        if (!isLoading && !isOutPut && !previous) {
            return (
                <View style={styles.outerView}>
                    <View style={styles.imageView}>
                        <Image source={require('../src/assets/bp2.png')} style={{ width: '100%', height: '90%' }} />
                    </View>


                    <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'flex-end', marginLeft: -450, marginTop: -90 }} onPress={handleReplay}>
                        <Image source={require('../src/assets/play.png')} style={{ width: 80, height: 80, color: 'white' }} />
                    </TouchableOpacity>

                        {!isStart && (
                    <View style={styles.card}>
                    <Text style={styles.textStyle}>{t("bp_information1")}</Text>
                                <TouchableOpacity style={styles.button} onPress={handleYes}>
                                    <Text style={styles.buttonText}>{t("yes")}</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={[styles.button]} onPress={handleNo}>
                                    <Text style={styles.buttonText}>{t("no")}</Text>
                                </TouchableOpacity>
                                </View>
                        )}
                        {isStart && (
                             <TouchableOpacity onPress={handleStart} style={{ marginTop: 100 }}>
                             <Image
                                 source={touched ? require('../src/assets/green_touch.png') : require('../src/assets/touch.png')}
                                 style={{ width: 220, height: 220 }}
                             />
                         </TouchableOpacity>
                        )}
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
                                source={require('./assets/bp_icon.png')}
                                style={{ width: 40, height: 40, marginRight: 5 }}
                            />
                            <Text style={styles.BloodPressureText}>
                                {t("blood_pressure")}
                            </Text>

                        </View>
                        {/* <Text style={{fontSize:25,color:'white',fontWeight:'bold',marginBottom:8,alignSelf:'center'}}>In Progress</Text> */}

                        <AnimatedCircularProgress
                            size={150}
                            width={15}
                            fill={fill}
                            duration={5000}
                            tintColor={appColor}
                            backgroundColor="#3d5875"
                        >

                            {() => <Text style={{color:'black'}}>{t("reading")}</Text>}
                        </AnimatedCircularProgress>
                        </View>

                <View style={{marginStart: '15%'}}>
                  <Text
                    style={{fontSize: 18, color: 'black', marginTop: '13%'}}>
                    {t('bp_information2')}
                  </Text>
                  <Text style={{fontSize: 18, color: 'black', marginTop: '2%'}}>
                    2. {t('click')}{' '}
                    <Text style={{fontWeight: 'bold'}}>{t('process_finished')}</Text>{' '}
                      {t('value_on_bp')}
                  </Text>
                </View>

                    <View style={{ flexDirection: 'row', alignSelf: 'center' }}>
                        <TouchableOpacity style={[styles.button, { width: '35%' }]} onPress={handleRemeasure}>

                                <Text style={styles.buttonText}>{t("re_Measure")}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.button, { marginStart: 10, width: '35%' },disabled && { backgroundColor: 'grey' } // Optional: Change button background when disabled
                        ]} onPress={endProcess} disabled={disabled}>
                            <Text style={styles.buttonText}>{t("process_finished")}</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            );
        }
        return null;
    };

    const BloodPressureOutput = () => {
        if (!isLoading && isOutPut) {
            return (
                <View style={styles.outerView}>
                    <View style={styles.outputCard}>
                        <Text style={{
                            color: 'black', fontSize: 30, marginBottom: 10, fontWeight: 'bold', marginTop: 20,
                        }}>{t("blood_pressure")}</Text>
                        <View style={{
                            flexDirection: 'row', alignItems: 'center', justifyContent: 'center', alignContent: 'center',
                        }}>
                            <Image
                                source={require('./assets/bp_icon.png')}
                                style={{ width: 50, height: 50, marginRight: 5 }}
                            />
                            <View style={{ flexDirection: 'row' }}>
                                <Text style={[styles.textStyle, { fontSize: 40, color: 'black', }]}>
                                    {bloodPressure}
                                </Text>
                                <Text style={{ fontSize: 20, color: 'black', marginTop: 40, fontWeight: 'bold', marginLeft: -2 }}>mmHg</Text>
                            </View>

                        </View>
                    </View>

                    <View style={styles.outputCard}>
                        <Text style={{
                            color: 'black', fontSize: 30, marginBottom: 10, fontWeight: 'bold', marginTop: 20,
                        }}>Pulse</Text>
                        <View style={{
                            flexDirection: 'row', alignItems: 'center', justifyContent: 'center', alignContent: 'center',
                        }}>
                            <Image
                                source={require('./assets/oximeter.png')}
                                style={{ width: 50, height: 50, marginRight: 5 }}
                            />
                            <View style={{ flexDirection: 'row' }}>
                                <Text style={[styles.textStyle, { fontSize: 40, color: 'black', }]}>
                                    {heartRate}
                                </Text>
                                <Text style={{ fontSize: 20, color: 'black', marginTop: 40, fontWeight: 'bold', marginLeft: -2 }}>bpm</Text>
                            </View>

                        </View>
                    </View>
                    <TouchableOpacity style={[styles.button,{marginTop:200}]} onPress={handleRemeasure} >
                        <Text style={{ color: 'white', fontSize: 20, fontWeight: 'bold' }}>{t("re_Measure")}</Text>
                    </TouchableOpacity>
                </View>
            );
        }
        return;
    }

    return (
        <View style={styles.container}>
            {/* <ImageBackground source={require('../src/assets/blood_pressure_icon1.png')}
                style={styles.imageBackground} opacity={0.5} > */}
            {StartBloodPressure()}
            {progressScreen()}
            {BloodPressureOutput()}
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
        height: '25%',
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
        marginTop:'10%'
    },
    outerView: {
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
        width: '100%',
        height: '100%'
    },
    textStyle: {
        fontSize: 20,
        fontWeight: "bold",
        color: 'black',
        marginTop: 10,
        alignItems: 'center',
        padding: 7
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
        padding: 8,
        width: '40%',
        backgroundColor: appColor,
        alignItems: 'center',
        marginTop: 30,
        borderRadius: 10,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 4,
    },
    imageView: {
        width: '80%',
        height: '40%',
        borderColor: 'black',
        overflow: 'hidden',
    },
    progressContainer: {
        justifyContent: 'center',
        flex: 1,
        width: '100%',
        height: '100%',
    },
    progressCard: {
        backgroundColor: 'white', // Example: 60% opacity for appColor
        width: '80%',
        height: '40%',
        borderRadius: 10,
        alignItems: 'center',
        alignSelf: 'center',
        justifyContent: 'center',
        padding: '6%',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 4,
    },
    noteCard: {
        backgroundColor: 'rgba(0, 0, 0, 0.7)', // Example: 70% opacity for appColor
        width: '80%',
        height: '10%',
        marginTop: '10%',
        borderRadius: 10,
        alignItems: 'center',
        alignSelf: 'center',
        justifyContent: 'center',
        padding: '6%'
    },
    row: {
        flexDirection: 'row',
    },
    BloodPressureText: {
        fontSize: 20,
        color: 'black',
        fontWeight: 'bold',
        textDecorationLine: 'underline'
    },
    noteText: {
        fontSize: 16,
        color: 'white'
    },
    buttonText: {
        color: 'white',
        fontSize: 16,
    }
})
export default BloodPressureScreen;
