import React, { useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { appColor } from "./assets/colors";
import { Image } from "react-native-animatable";
import { AnimatedCircularProgress } from 'react-native-circular-progress';
import { useTranslation } from "react-i18next";
import Tts from 'react-native-tts';

const HeightScreen = ({ selectedLanguage, sendData, height,previous,clearData}) => {


    const [heightCm, setHeightCm] = useState('');

    const [isLoading, setIsLoading] = useState(false);
    const [isOutPut, setIsOutPut] = useState(false);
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
            setIsLoading(false);
            setIsOutPut(false);
            Tts.stop();
          // Perform any necessary cleanup here
          // e.g., clearInterval, remove event listeners, cancel network requests
        };
      }, []);


    useEffect(() => {
        setHeightCm(height);

        if(previous){
            if (height != null) {
                setIsOutPut(true);
                setIsLoading(false);
            }
        }else{
            if (height != null) {
                setFill(100);
                setTimeout(() => {
                    setIsOutPut(true);
                    setIsLoading(false);
                }, 2500);


            }
        }
        // Update displayedHeight whenever height changes



    }, [height]);

    useEffect( () => {

        const initTTS = async () => {
            try {
                await Tts.getInitStatus();
                // TTS engine is initialized, start speaking
                setIsSpeaking(true);
                speakMessage(t('height'));
            } catch (error) {
                console.error('Error occurred during TTS initialization:', error);
                setIsSpeaking(false);
            }
        };
        // initSerialPort();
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
            // usbSerialRef.current.remove();
            // usbSerialRef.current.close();

        };
    }, []);

    // Function to speak a message
    const speakMessage = (message) => {
        Tts.speak(message, { androidParams: { KEY_PARAM_PAN: -1, KEY_PARAM_VOLUME: 1, KEY_PARAM_STREAM: 'STREAM_MUSIC' } });
    };

    const convertCmToFeetInches = (cm) => {
    if (!cm) return { feet: 0, inches: 0 };

    const totalInches = parseFloat(cm) * 0.393701;
    const feet = Math.floor(totalInches / 12);
    const inches = Math.round(totalInches % 12);
    return { feet, inches };
};


    const handleStart = () => {
        setDisabled(true);
        Tts.stop(); // Stop the TTS engine
        setTouched(true);
        setTimeout(() => {
            setIsLoading(true);
            sendData('02');

            // setHeightCm('183');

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
        clearData('height');
        setFill(50);
        //    sendData('02');

    };
    const handleReplay = () => {
        console.log('replace:-', isSpeaking);

        if (!isSpeaking) { // Check if speech is not currently playing
            speakMessage(t('height')); // Speak the message again
            console.log('replace1:-', isSpeaking);
        }
    }


    // Function to convert hexadecimal string to ASCII

    const StartHeight = () => {
        if (!isLoading && !isOutPut && !previous) {
            return (
                <View style={styles.outerView}>
                    <View style={styles.imageView}>
                        <Image source={require('../src/assets/height1.jpg')} style={{ width: '100%', height: '80%' }} />
                    </View>


                   <TouchableOpacity onPress={handleReplay} style={{flexDirection: 'row', alignItems: 'flex-end', marginLeft: -450, marginTop: -125 }}>
                               <Image source={require('../src/assets/play.png')} style={{width: 80, height: 80}} />
                             </TouchableOpacity>
                             <View style={styles.instructionContainer}>
                               <Text style={styles.instructionText}>{t('height_instructions1')}</Text>
                             </View>
                    


                    <TouchableOpacity onPress={handleStart} disabled={disabled} style={{marginTop: 100}}>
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

                        <View style={[styles.row]}>
                            <Image
                                source={require('./assets/height_icon.png')}
                                style={{ width: 60, height: 60, marginRight: 5 }}
                            />
                            <Text style={styles.temperatureText}>
                                {t("height_title")}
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

                            {() => <Text style={{ color: 'black' }}>{t("reading")}</Text>}
                        </AnimatedCircularProgress>

                    </View>

                </View>
            );
        }
        return null;
    };


    const HeightOutput = () => {
        if (!isLoading && isOutPut) {
            const { feet, inches } = convertCmToFeetInches(heightCm)
            return (

                <View style={styles.outerView}>
                    <View style={[styles.outputCard1]}>
                        <Text style={{
                            color: 'black', fontSize: 30, marginBottom: 10, fontWeight: 'bold', marginTop: 20,
                        }}>{t("height_reading")}</Text>

                        <View style={{
                            flexDirection: 'row', alignItems: 'center', justifyContent: 'center', alignContent: 'center'
                        }}>
                            <Image
                                source={require('./assets/height_icon.png')}
                                style={{ width: 90, height: 90, marginRight: 10 }}
                            />
                            <View style={{ flexDirection: 'row' }}>
                                <View style={{ flexDirection: 'row', alignItems: 'flex-end', marginTop: 40 }}>
                                    <Text style={{ fontSize: 40, fontWeight: 'bold', color: 'black' }}>
                                        {feet}'
                                        <Text style={{ fontSize: 40, fontWeight: 'bold', color: 'black' }}> {inches}" </Text>
                                    </Text>
                                     <Text style={{ fontSize: 30, color: 'black', fontWeight: '600', marginLeft: 1 }}>Feets
                                    </Text>
                                    <Text style={{ fontSize: 18, color: 'gray', fontWeight: '600', marginLeft: 10 }}>
                                        ({heightCm.trim()} cm)
                                    </Text>
                                </View>

                            </View>
                        </View>
                    </View>

                    <TouchableOpacity style={[styles.button, { marginTop: 300 }]} onPress={handleRemeasure}>
                        <Text style={{ color: 'white', fontSize: 20, fontWeight: 'bold' }}>{t("re_Measure")}</Text>
                    </TouchableOpacity>
                </View>

            );
        }
        return null;
    }

    return (
        <View style={styles.container}>
            {/* <ImageBackground source={require('../src/assets/heightBack.jpg')}
                style={styles.imageBackground} opacity={0.5} > */}
            {StartHeight()}
            {progressScreen()}
            {HeightOutput()}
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
        marginTop: 40,
    },
    outputCard: {
        backgroundColor: 'rgba(0, 0, 0, 0.5)', // Example: 50% opacity for appColor
        width: '80%',
        height: '20%',
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 20,
        flexDirection: 'row'
    },
    outputCard1: {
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
        height: '100%'
    },
    textStyle: {
        fontSize: 20,
        fontWeight: "bold",
        color: 'white',
        // fontStyle: 'italic',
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
        width: '60%',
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
        marginBottom: 20,

    },

    temperatureText: {
        fontSize: 25,
        color: 'black',
        fontWeight: 'bold',
    },
    noteText: {
        fontSize: 16,
        color: 'white'
    },
    instructionContainer: {width: '70%', marginTop: 10},
    instructionText: {fontSize: 18, color: 'black', marginVertical: 5, textAlign: 'justify'},



})
export default HeightScreen;



