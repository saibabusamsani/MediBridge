import React, { useEffect, useState } from "react";
import AliveCorKitModule from "./AliveCoreECGNativeModule";
import { ActivityIndicator, Button, Image, StyleSheet, TouchableOpacity, View, DeviceEventEmitter, Text, Switch, Dimensions } from "react-native";
import { fetchJWTToken} from "../ApiService";
import { bundleId, imageServerUrl, partnerId, teamId } from "../assets/constants";
import { appColor } from "../assets/colors";
import { useTranslation } from "react-i18next";
import Tts from 'react-native-tts';
import Pdf from 'react-native-pdf';
import { t } from 'i18next';
import RNFS from 'react-native-fs';
import AsyncStorage from "@react-native-async-storage/async-storage";
import { h, s, w } from "../checkList/responsive";
import QRModal from "./QrModel";
import { useDispatch, useSelector } from "react-redux";
import {  getTwelveLeadEcgPdf } from "../store/slices/TwelveLeadEcgSlice";
import { downloadPdf } from "../utils/pdfManager";
import { setVital } from "../store/slices/VitalSlice";
import { EcgMode, EcgType } from "./enums/ecgEnums";
 
 
const AliveCorKardiaECG = ({ onBase64Data, patientId, isFirstConsult,ecgModel}) => {
 
    const [touched, setTouched] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [showPdf, setShowPdf] = useState(false);
    const [pdfPath, setPdfPath] = useState(null);
 
    // useEffect(() => {
    //     i18n.changeLanguage(selectedLanguage);
    // }, [selectedLanguage]);
 
 
    const dispatch = useDispatch();
    const [ecgType, setEcgType] = useState(EcgType.SIX_LEAD);
    const allowToggle = ecgModel === EcgMode.BOTH; // toggle only when both are allowed
    const [openQRModel, setOpenQrModel] = useState(false);
    const isTwelveCapable = ecgModel === EcgMode.TWELVE_LEAD || ecgModel === EcgMode.BOTH;

 
 
    const ecgImages = {
      [EcgType.SIX_LEAD]: require('../assets/ecg.jpg'),
      [EcgType.TWELVE_LEAD]: require('../assets/12ecg.png'),
    };
   
    const {is12EcgPdfNotificationTriggered,_12EcgPdfPath,isLoading:is12EcgPdfLoading,isSuccess,patientId:_12EcgPdfPatientId,isViewed}=useSelector(state=>state.twelveEcgPdf);
 
 
     // Sync UI with incoming model: lock to single mode unless "both"
    useEffect(() => {
      if (ecgModel === EcgMode.BOTH) setEcgType(EcgType.SIX_LEAD);
      else if (ecgModel === EcgMode.TWELVE_LEAD)
        setEcgType(EcgType.TWELVE_LEAD);
      else setEcgType(EcgType.SIX_LEAD);
    }, [ecgModel]);

    useEffect(() => {
        if (isTwelveCapable && patientId && !is12EcgPdfNotificationTriggered) {
            dispatch(getTwelveLeadEcgPdf({ patientId }));
        }
    }, [dispatch, patientId, ecgModel]);
 
 
    useEffect(() => {
        if (isTwelveCapable && (is12EcgPdfNotificationTriggered && patientId === _12EcgPdfPatientId)) {
            dispatch(getTwelveLeadEcgPdf({ patientId }));
        }
    }, [is12EcgPdfNotificationTriggered, dispatch,_12EcgPdfPatientId, ecgModel]);
 
 
    useEffect(() => {
        const fetchAndSetPdf = async () => {
            if (isSuccess) {
                try {
                    if ((!_12EcgPdfPath || _12EcgPdfPath.trim() === "") )  return; //STOP EXECUTION IF PATH IS EMPTY
 
                    if(_12EcgPdfPath && isViewed ) return "";
   
                    const localPath = await downloadPdf(_12EcgPdfPath);
 
                    if (localPath) {
                        setPdfPath(localPath);
                       dispatch(setVital({key:"ecgType",value:"12ECG"}));
                        setOpenQrModel(false);
                    } else {
                        console.warn('PDF download failed or file was empty.');
                    }
                } catch (err) {
                    console.error('PDF load process error:', err);
                }
               
            }
        };
 
        fetchAndSetPdf();
    }, [isSuccess, _12EcgPdfPath]);
 
 
 
 
    useEffect(() => {
 
        const initTTS = async () => {
            await AsyncStorage.setItem('isKardiaProcess', JSON.stringify(false));
           
           dispatch(setVital({ key: 'isKardiaProcess', value:JSON.stringify(false)}));
 
            try {
                await Tts.getInitStatus();
                // TTS engine is initialized, start speaking
                setIsSpeaking(true);
                speakMessage(t('ecg'));
            } catch (error) {
                console.error('Error occurred during TTS initialization:', error);
                setIsSpeaking(false);
            }
        };
 
        // initSerialPort();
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
            // ttsFinishListener.remove();
            // ttsCancelListener.remove();
            Tts.stop();
        };
    }, []);
 
    // Function to speak a message
    const speakMessage = (message) => {
        Tts.speak(message, { androidParams: { KEY_PARAM_PAN: -1, KEY_PARAM_VOLUME: 1, KEY_PARAM_STREAM: 'STREAM_MUSIC' } });
    };
 
    const handleReplay = () => {
        console.log('replace:-', isSpeaking);
 
        if (!isSpeaking) { // Check if speech is not currently playing
            speakMessage(t('ecg')); // Speak the message again
            console.log('replace1:-', isSpeaking);
        }
    }
 
 
    const initializeKardiaSDK = async () => {
 
        await AsyncStorage.setItem('isKardiaProcess', JSON.stringify(true));
        dispatch(setVital({ key: 'isKardiaProcess', value:JSON.stringify(true)}));
 
        try {
            setIsLoading(true);
            setTouched(true);
            Tts.stop();
            // Fetch JWT token from authentication server
            const data = await fetchJWTToken(partnerId, teamId, bundleId);
            const jwtToken = data.jwt;
            console.log('jwttoken:', jwtToken);
 
            const server = 'STAGING'; // e.g., 'PROD', 'STAGING', etc.
 
            const patientDataJson = await AsyncStorage.getItem('patientData');
            const patientData = patientDataJson ? JSON.parse(patientDataJson) : null;
 
            // const userReConsult = await AsyncStorage.getItem('userReConsultData');
            // const userReConsultData = userReConsult ? JSON.parse(userReConsult) : null;
 
            console.log('patientdata:-', patientData);
 
            // Initialize SDK with JWT token and other required parameters
            if (data !== null && patientData !== null) {
 
                    const result = await AliveCorKitModule.initialize(jwtToken, partnerId, bundleId,patientData);
                    if(result ==='Initialization Success'){
                        await AsyncStorage.setItem('isKardiaProcess', JSON.stringify(false));
                        dispatch(setVital({ key: 'isKardiaProcess', value:JSON.stringify(false)}));
                    }
 
                setIsLoading(false);
                setTouched(false);
                console.log(result);
            }
 
        } catch (error) {
            console.error('Error initializing Kardia SDK:', error);
        }
    };
 
    const convertPDFToBase64 = async (pdfUri) => {
        try {
            const base64Data = await RNFS.readFile(pdfUri, 'base64');
            return base64Data;
        } catch (error) {
            console.error('Error converting PDF to base64:', error);
            return null;
        }
    };
 
    useEffect(() => {
        const subscription = DeviceEventEmitter.addListener('pdfGenerated', async (event) => {
            setPdfPath(event.pdfPath);
            console.log('pdf:-', event.pdfPath);
            setShowPdf(true);
            await AsyncStorage.setItem('isKardiaProcess', JSON.stringify(false));
            dispatch(setVital({ key: 'isKardiaProcess', value:JSON.stringify(false)}));
            await AsyncStorage.setItem('ecgTaken', JSON.stringify(true));
            await AsyncStorage.setItem('ecgpath',event.pdfPath);
            const base64Data = await convertPDFToBase64(event.pdfPath);
            if (base64Data) {
                onBase64Data(base64Data);
            } else {
                console.error('Failed to convert PDF to base64');
            }
 
        });
 
        return () => subscription.remove();
    }, [onBase64Data]);
 
    const toggleSwitch = () => {
      if (!allowToggle) return; // locked in single-mode

      setEcgType(prev =>
        prev === EcgType.SIX_LEAD ? EcgType.TWELVE_LEAD : EcgType.SIX_LEAD,
      );
    };
 
  if (isTwelveCapable && isSuccess && pdfPath && !isViewed) {
  return (
    <View style={styles.container}>
      <Pdf
        key={pdfPath}
        source={{ uri: pdfPath }}
        onLoadComplete={(numberOfPages) => {
          console.log(`Number of pages: ${numberOfPages}`);
        }}
        onError={(error) => {
          console.log('PDF load error:', error);
        }}
        style={{
          flex: 1,
          width: Dimensions.get('window').width,
        }}
      />
    </View>
  );
}
 
if (isTwelveCapable &&  is12EcgPdfNotificationTriggered && (patientId === _12EcgPdfPatientId) && !isViewed)  {
        return(
             <View style={styles.container}>
               
                {
                    is12EcgPdfLoading? <ActivityIndicator size="large" color="#0000ff" />
                                        :
                                    pdfPath?
                                        <View style={{ flex: 1 }}>
                                            <Pdf
                                                key={pdfPath}
                                                source={{ uri: pdfPath }}
                                                onLoadComplete={(numberOfPages) => {
                                                    console.log(`Number of pages: ${numberOfPages}`);
                                                }}
                                                onError={(error) => {
                                                    console.log('PDF load error:', error);
                                                }}
                                                style={{
                                                    flex: 1,
                                                    width: Dimensions.get('window').width,
                                                }}
                                            />
 
                                        </View>
                                        :
                                        <Text>Please wait to upload</Text>
 
                }
             </View>
        )
  }
 
    return (
        <View style={styles.container}>
            {isLoading ? (
                <ActivityIndicator size="large" color="#0000ff" />
            ) : (
 
                <View style={{ width: '100%', height:'100%', alignItems:'center' ,justifyContent:'center'}}>
                    {showPdf && pdfPath ? (
 
                        <Pdf
                            source={{ uri: `file://${pdfPath}`, cache: true }}
                            onLoadComplete={(numberOfPages, filePath) => {
                                console.log(`Number of pages: ${numberOfPages}`);
                            }}
                            onPageChanged={(page, numberOfPages) => {
                                console.log(`Current page: ${page}`);
                            }}
                            onError={(error) => {
                                console.log(error);
                            }}
                            style={{ flex: 1, width:'100%', height:'100%' }}
                        // Optional props for better performance and appearance
                        //   enablePaging={true}
                        />
                    ) : (
                                <View style={{ justifyContent: "center", alignItems: "center", gap: "5%",  }}>
 
                                    {/* Header Row */}
                                    <View style={{ width: w(85), flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                                        <Text style={{
                                            fontWeight: "600",
                                            letterSpacing: 1,
                                            fontSize: s(3),
                                            color: "rgba(35, 147, 167, 1)"
                                        }}>
                                            {ecgType === EcgType.SIX_LEAD ? "6L ECG" : "12L ECG"}
                                        </Text>
                                   {allowToggle ? (
                                       <Switch
                                            trackColor={{ false: "white", true: "white" }}
                                            thumbColor={appColor}
                                            onValueChange={toggleSwitch}
                                            value={ecgType === EcgType.SIX_LEAD}
                                            style={{ transform: [{ scale: 1.5 }] }}
                                        />
                                    ) : null}
                                   
                                    </View>
 
                                    {/* ECG Image View */}
                                    <View style={styles.imageContainer}>
                                        <Image source={ecgImages[ecgType]} style={styles.image} />
                                        <TouchableOpacity onPress={handleReplay} style={styles.playIconBtn}>
                                            <Image source={require('../assets/play.png')} style={styles.playIcon} />
                                        </TouchableOpacity>
                                    </View>
 
                                   
                                    <View style={{ height: 230, justifyContent: 'center', alignItems: 'center' }}>
 
                                        {/* 6LEAD View */}
                                        <View style={{ display: ecgType === EcgType.SIX_LEAD ? "flex" : "none" }}>
                                            <TouchableOpacity onPress={initializeKardiaSDK}>
                                                <Image
                                                    source={touched ? require('../assets/green_touch.png') : require('../assets/touch.png')}
                                                    style={styles.touchBtn}
                                                />
                                            </TouchableOpacity>
                                        </View>
                                        <View style={{ display: ecgType === EcgType.TWELVE_LEAD ? "flex" : "none" }}>
                                            <TouchableOpacity onPress={()=>setOpenQrModel(true)}>
                                                <Image
                                                    source={touched ? require('../assets/green_touch.png') : require('../assets/touch.png')}
                                                    style={styles.touchBtn}
                                                />
                                            </TouchableOpacity>
                                        </View>
 
                                       
 
                                    </View>
 
                                </View>
 
                    )}
                </View>
 
            )}
 
            {
                openQRModel&&<QRModal open={openQRModel} onClose={setOpenQrModel} patientId={patientId}/>
            }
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
        height: '100%' // or 'contain' for different scaling
    },
    card: {
        backgroundColor: 'rgba(0, 0, 0, 0.5)', // Example: 50% opacity for appColor
        width: '80%',
        height: '25%',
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
        height: '100%'
    },
    textStyle: {
        fontSize: 20,
        fontWeight: "bold",
        color: 'white',
        marginTop: 10,
        fontStyle: 'italic',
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
        height: '45%',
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
    EcgText: {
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
    },
    pdf: {
        flex: 1,
        width: '100%',
        height: '100%',
    },
 
    // NEW STYLES
 
    image:{
        height:h(35),
        width:w(85)
    },
    imageContainer:{
        height:h(35),
        width:w(85)
    },
    playIcon:{
        height:h(7),
        width:h(7)
    },
    playIconBtn:{
        position:"absolute",
        bottom:0,
      left:"5%"
    },
    qrContainer:{
        height:w(70),
        width:w(70),
        alignItems:"center",
        gap:"5%",
        text:{
            color:"rgba(23, 100, 96, 1)",
            fontWeight:600,
            letterSpacing:1
        }
    },
    touchBtn:{
        height:w(30),
        width:w(30)
    }
   
   
})
 
export default AliveCorKardiaECG;
 
 
 
 