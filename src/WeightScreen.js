import React, { useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { appColor } from "./assets/colors";
import { Image } from "react-native-animatable";
import Tts from 'react-native-tts';
import { AnimatedCircularProgress } from 'react-native-circular-progress';
import { useTranslation } from "react-i18next";


const WeightScreen = ({ selectedLanguage, sendData, weight,previous,clearData }) => {

    const [weightKg, setWeightKg] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isOutPut, setIsOutPut] = useState(false);
    const [usbSerial, setUsbSerial] = useState(null);
    const [fill, setFill] = useState(50); // Initial fill value
    const [isSpeaking, setIsSpeaking] = useState(false);
    const { t, i18n } = useTranslation();
    const [touched, setTouched] = useState(false);
    const [disabled, setDisabled] = useState(false);

    useEffect(() => {
        i18n.changeLanguage(selectedLanguage);

    }, [selectedLanguage]);


    useEffect(() => {
        // Component did mount logic here

        return () => {

            Tts.stop();

        };
      }, []);

    useEffect(() => {
        // Update displayedHeight whenever height changes
        setWeightKg(weight);
        if(previous){
            if (weight != null) {
                setIsOutPut(true);
                setIsLoading(false);
            }
        }else{
            if (weight != null) {
                setFill(100);
                setTimeout(() => {
                    setIsOutPut(true);
                    setIsLoading(false);
                }, 2500);

            }
        }

    }, [weight]);
    useEffect(() => {

        const initTTS = async () => {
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

        if(!previous){
            initTTS();

        }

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



    const handleStart = () => {
        setDisabled(true);
        Tts.stop();
        setTouched(true);
        setTimeout(() => {
            setIsLoading(true);
            sendData('03');
            // setWeightKg('58');
            }, 1000);



        // setTimeout(() => {
        //     setIsOutPut(true);
        //     setIsLoading(false);
        // }, 5000);

    };

    const handleRemeasure = () => {
        setDisabled(false);
        setIsLoading(false);
        setIsOutPut(false);
        setTouched(false);
        clearData('weight');
        setFill(50);
    };
    const handleReplay = () => {
        console.log('replace:-', isSpeaking);

        if (!isSpeaking) { // Check if speech is not currently playing
            speakMessage(t('weight')); // Speak the message again
            console.log('replace1:-', isSpeaking);
        }
    }



    const StartWeight = () => {
        if (!isLoading && !isOutPut && !previous)  {
            return (
                <View style={styles.outerView}>
                    <View style={styles.imageView}>
                        <Image source={require('../src/assets/weight1.png')} style={{ width: '100%', height: '80%' }} />
                    </View>

                    <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'flex-end', marginLeft: -450, marginTop: -125 }} onPress={handleReplay}>
                        <Image source={require('../src/assets/play.png')} style={{ width: 80, height: 80, color: 'white' }} />
                    </TouchableOpacity>


                    {/* End of Replay button */}

                    <TouchableOpacity onPress={handleStart} disabled={disabled} style={{marginTop:100}}>
                        <Image
                            source={touched ? require('../src/assets/green_touch.png') : require('../src/assets/touch.png')}
                            style={{ width: 220, height: 220 }}
                        />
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
                                source={require('./assets/weight_icon.png')}
                                style={{ width: 60, height: 50, marginRight: 5 }}
                            />
                            <Text style={styles.temperatureText}>
                                {t("weight_title")}
                            </Text>

                        </View>
                        {/* <Text style={{fontSize:25,color:'white',fontWeight:'bold',marginBottom:8,alignSelf:'center'}}>In Progress</Text> */}

                        <AnimatedCircularProgress
                            size={150}
                            width={15}
                            fill={fill}
                            duration={3000}
                            tintColor={appColor}
                            backgroundColor="#3d5875">

                            {() => <Text style={{color:'black'}}>{t("reading")}</Text>}
                        </AnimatedCircularProgress>

                    </View>

                </View>
            );
        }
        return null;
    };

    const WeightOutput = () => {
        if (!isLoading && isOutPut) {
            return (

                <View style={styles.outerView}>
                    <View style={styles.outputCard}>
                        <Text style={{
                            color: 'black', fontSize: 30, marginBottom: 10, fontWeight: 'bold', marginTop: 20,
                        }}>{t("weight_reading")}</Text>
                        <View style={{
                            flexDirection: 'row', alignItems: 'center', justifyContent: 'center', alignContent: 'center',
                        }}>
                            <Image
                                source={require('./assets/weight_icon.png')}
                                style={{ width: 100, height: 80, marginRight: 10 }}
                            />
                            <View style={{ flexDirection: 'row' }}>
                                <Text style={[styles.textStyle, { fontSize: 40, color: 'black', marginTop: 20 }]}>
                                    {weightKg}
                                </Text>
                                <Text style={{ fontSize: 40, color: 'black', marginTop: 20, fontWeight: 'bold', marginLeft: 0 }}> Kg</Text>
                            </View>

                        </View>
                    </View>

                    <TouchableOpacity style={[styles.button,{marginTop:300}]} onPress={handleRemeasure} >
                        <Text style={{ color: 'white', fontSize: 20, fontWeight: 'bold' }}>{t("re_Measure")}</Text>
                    </TouchableOpacity>

                </View>

            );
        }
        return null;
    }

    return (
        <View style={styles.container}>
            {/* <ImageBackground source={require('../src/assets/weightBack.jpg')}
                style={styles.imageBackground} opacity={0.5} > */}
            {StartWeight()}
            {progressScreen()}
            {WeightOutput()}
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
        backgroundColor: 'rgba(0, 0, 0, 0.5)', // Example: 50% opacity for appColor
        width: '80%',
        height: '20%',
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 20,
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
        color: 'white',
        marginTop: 10,
        fontStyle: 'italic',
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
        padding: 8,
        width: '40%',
        backgroundColor: appColor,
        alignItems: 'center',
        marginTop: 40,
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
        height: '45%',

    },
    progressContainer: {
        justifyContent: 'center',
        flex: 1,
        width: '100%',
        height: '100%',
    },
    progressCard: {
        backgroundColor: 'white', // Example: 50% opacity for appColor
        width: '80%',
        height: '40%',
        borderRadius: 10,
        alignItems: 'center',
        alignSelf: 'center',
        justifyContent: 'center',
        padding: '6%'
    },
    noteCard: {
        backgroundColor: 'rgba(0, 0, 0, 0.7)', // Example: 60% opacity for appColor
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
        marginBottom:15,
    },
    temperatureText: {
        fontSize: 20,
        color: 'black',
        fontWeight: 'bold',
        textDecorationLine: 'underline'
    },
    noteText: {
        fontSize: 16,
        color: 'white'
    }

})
export default WeightScreen;




