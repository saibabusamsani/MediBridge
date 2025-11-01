import React, { useEffect, useState } from "react";
import { ImageBackground, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { appColor } from "./assets/colors";
import { Image } from "react-native-animatable";
import Tts from 'react-native-tts'; // Import react-native-tts
import { useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import HeightScreen from "./HeightScreen";
import AsyncStorage from "@react-native-async-storage/async-storage";
 
 
const BasicHealthCheckup = ({selectedLanguage,  route}) => {
 
  const { t, i18n } = useTranslation();
 
  // const { isFirstConsult = false, patientId = null, combinedData = null,appointmentId=null , isCampMode} = route?.params || {};
    const { isFirstConsult = false, patientId = null, combinedData = null,appointmentId=null , isCampMode,medibuddyOrderId=null,medibuddyPatientBarcode=null} = route?.params || {};
  const [isSpeaking, setIsSpeaking] = useState(false);
 
 
  useEffect(() => {
    i18n.changeLanguage(selectedLanguage);
  }, [selectedLanguage]);
 
 
  const navigation = useNavigation();
 
  useEffect( () => {
      
        const initTTS = async () => {
            try {
                await Tts.getInitStatus();
                // TTS engine is initialized, start speaking
                setIsSpeaking(true);
                speakMessage(t('basic-health-checkup'));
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
 
 
  const handleStartCheckup = async () => {
    await AsyncStorage.setItem('ecgTaken', JSON.stringify(false));
    await AsyncStorage.removeItem('spO2Value');
    await AsyncStorage.removeItem('weightValue');
    await AsyncStorage.removeItem('heartRate');
    await AsyncStorage.removeItem('temperatureValue');

    if(medibuddyOrderId)
    {
      navigation.replace('SensorVitals_MB', {
        isFirstConsult: isFirstConsult,
        patientId: patientId,
        combinedData: combinedData,
        appointmentId: appointmentId,
        isCampMode: isCampMode,
        medibuddyOrderId,
        medibuddyPatientBarcode
    });

    return "";
    }
 
    navigation.replace('SensorVitals', {
      isFirstConsult: isFirstConsult,
      patientId: patientId,
      combinedData: combinedData,
      appointmentId:appointmentId,
      isCampMode:isCampMode ,
      medibuddyOrderId,
      medibuddyPatientBarcode,
      hasPackage:route.params?.hasPackage??false
    });
  }
 
  return (
    <View style={styles.container}>
      <ImageBackground source={require('../src/assets/checkup.jpg')}
        style={styles.imageBackground} opacity={0.5} >
 
        <View style={styles.outerView}>
 
          <View >
            <View style={styles.circle}>
              <Image
                source={require('../src/assets/hospital.png')}
                style={styles.hospitalImage}
              />
            </View>
            <Text style={styles.textStyle}>{t('basic-health')}</Text>
 
          </View>
 
          <TouchableOpacity onPress={handleStartCheckup} style={styles.button}>
            <View >
              <Text style={{ color: 'white', fontSize: 20, fontWeight:'bold' }}>{t('start')}</Text>
            </View>
          </TouchableOpacity>
        </View>
 
 
      </ImageBackground>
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
    backgroundColor: appColor, // Example: 50% opacity for appColor
    width: '60%',
    height: '20%',
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
 
  },
  outerView: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    width: '100%',
    height: '40%'
  },
  textStyle: {
    fontSize: 30,
    fontWeight: "bold",
    color: 'black',
    textAlign: 'center',
    
  },
  hospitalImage: {
    width: '40%',
    height: '50%',
    alignItems: 'center',
    justifyContent: 'center'
  },
  circle: {
    // width: '30%',
    // height: '50%',
    // borderRadius: 100,
    // backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
  },
  button: {
    padding: 10,
    width: '60%',
    backgroundColor: appColor,
    alignItems: 'center',
    marginTop: 20,
    borderRadius: 10
 
  }
})
 
export default BasicHealthCheckup;
 