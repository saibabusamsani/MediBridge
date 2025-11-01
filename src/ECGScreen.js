import React, {  } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { appColor } from "./assets/colors";
import { Image } from "react-native-animatable";
import Pdf from 'react-native-pdf';

const ECGScreen = ({ selectedLanguage, onBase64Data }) => {

//     const [startEcg, setStartEcg] = useState(true);
//     const [ecg, setEcg] = useState('130/80');
//     const [heartRate, setHeartRate] = useState();

//     const [isLoading, setIsLoading] = useState(false);
//     const [isOutPut, setIsOutPut] = useState(false);
//     const [usbSerial, setUsbSerial] = useState(null);
//     const [fill, setFill] = useState(50); // Initial fill value
//     const [isSpeaking, setIsSpeaking] = useState(false);
//     const [isStart, setIsStart] = useState(false);
//     const [startTime, setStartTime] = useState(null);
//     const [endTime, setEndTime] = useState(null);
//     const { t, i18n } = useTranslation();
//     const dispatch = useDispatch();
//     const [touched, setTouched] = useState(false);
//     const [selectedPDFUri, setSelectedPDFUri] = useState(null);
//     const [pdfSelected, setPdfSelected] = useState(false);


//     // const isLoading = useSelector((state) => state.kioskSetup.isLoading);
//     // const bloodPressureResponse = useSelector((state) => state.bloodPressure.bloodPressureData);

//     // const isSuccess = useSelector((state) => state.bloodPressure.isSuccess);
//     // const isError = useSelector((state) => state.bloodPressure.isError);
//     useEffect(() => {
//         i18n.changeLanguage(selectedLanguage);
//     }, [selectedLanguage]);



   
//     useEffect(() => {

//         const initTTS = async () => {
//             try {
//                 await Tts.getInitStatus();
//                 // TTS engine is initialized, start speaking
//                 setIsSpeaking(true);
//                 speakMessage(t('ecg'));
//             } catch (error) {
//                 console.error('Error occurred during TTS initialization:', error);
//                 setIsSpeaking(false);
//             }
//         };

//         // initSerialPort();
//         initTTS();

//         const ttsStartListener = Tts.addEventListener(
//             'tts-start',
//             () => {
//                 setIsSpeaking(true)

//             }
//         );

//         const ttsFinishListener = Tts.addEventListener(
//             'tts-finish',
//             () => setIsSpeaking(false)
//         );

//         const ttsCancelListener = Tts.addEventListener(
//             'tts-cancel',
//             () => setIsSpeaking(false)
//         );


//         return () => {
//             ttsStartListener.remove();
//             // ttsFinishListener.remove();
//             // ttsCancelListener.remove();
//             Tts.stop();
//         };
//     }, []);

//     // Function to speak a message
//     const speakMessage = (message) => {
//         Tts.speak(message, { androidParams: { KEY_PARAM_PAN: -1, KEY_PARAM_VOLUME: 1, KEY_PARAM_STREAM: 'STREAM_MUSIC' } });
//     };



//     const handleStart = () => {
//         setTouched(true);
//         setTimeout(() => {
//             setIsLoading(true);
//         }, 1000);

       
//         // sendData('01');
//         // const response=
//         // Set fill to 100 after 5 seconds
//         // setFill(100);

//         // setTimeout(() => {
//         //     setIsOutPut(true);
//         //     setIsLoading(false);
//         // }, 5000);
//     };
//     const endProcess = async () => {
//         const currentTime = new Date();
//         const currentMilliseconds = currentTime.getMilliseconds();
//         const endEppochTime = currentTime.getTime() - currentMilliseconds + 1000;
//         console.log(endEppochTime);
//         setEndTime(endEppochTime);
//         setFill(100);
//         setTimeout(() => {
//             setIsOutPut(true);
//             setIsLoading(false);
//         }, 5000);
//         // Perform any cleanup or additional tasks here...
//         // getBloddPressureData(startTime, endTime);
//         console.log('TIME', startTime, endTime);
//         const params = { startTime, endTime: endEppochTime }; // Creating params object
       
// // setFill(100);

// //         setTimeout(() => {
// //             setIsOutPut(true);
// //             setIsLoading(false);
// //         }, 5000);
//        // dispatch(bloodPressures(params));
//        // updateVitalSignsData('bloodPressure', '120');

//     };
//     const handleYes = () => {
//         setIsStart(true);
//     };


//     const handleReplay = () => {
//         console.log('replace:-', isSpeaking);

//         if (!isSpeaking) { // Check if speech is not currently playing
//             speakMessage(t('ecg')); // Speak the message again
//             console.log('replace1:-', isSpeaking);
//         }
//     }
//     const handleRemeasure = () => {
//         setIsLoading(false);
//         setIsOutPut(false);

//     };

//     const convertPDFToBase64 = async (pdfUri) => {
//         try {
//             const base64Data = await RNFS.readFile(pdfUri, 'base64');
//             return base64Data;
//         } catch (error) {
//             console.error('Error converting PDF to base64:', error);
//             return null;
//         }
//     };

//     const openDocumentPicker = async () => {
//         try {
//           const res = await DocumentPicker.pick({
//             type: [DocumentPicker.types.pdf],
//             copyTo: 'documentDirectory',
//           });
//           console.log('Selected files:', res);
//           if (Array.isArray(res) && res.length > 0) {
//             // Take the first selected file
//             setSelectedPDFUri(res[0].fileCopyUri);
//             setPdfSelected(true);
//             setIsOutPut(true);
//             const base64Data = await convertPDFToBase64(res[0].fileCopyUri);
//             console.log('base64Data', base64Data);
//             if (base64Data) {
//                 // Send base64 data to server
//                 onBase64Data(base64Data);
//             } else {
//                 console.log('Failed to convert PDF to base64');
//             }
//            const hasPermission = await checkStoragePermission();
//             if (hasPermission) {
//               const fileUri = await contentUriToFileUri(res[0].name);
//              // const fileExists = await RNFS.exists(fileUri);

//               const base64Data = await convertPDFToBase64(res[0].fileCopyUri);

//               if (base64Data) {
//                   // Send base64 data to server
//                   onBase64Data(base64Data);
            
//               } else {
//                   console.log('Failed to convert PDF to base64');
//               }
//             //   if (fileExists) {
//             //     await RNFS.unlink(fileUri);
//             //     console.log('File deleted successfully:', fileUri);
//             //   } else {
//             //     console.log('Failed to delete file:', res[0].uri);
//             //   }
//             } else {
//               console.log('Storage permission denied');
//             }
//            } 
//         else {
//             console.log('No files selected');
//           }
//         } catch (err) {
//           if (DocumentPicker.isCancel(err)) {
//             // User cancelled the picker
//             console.log('Document picker cancelled');
//           } else {
//             // Error handling
//             console.error('Error selecting PDF:', err);
//           }
//         }
//       };
    
//       const checkStoragePermission = async () => {
//         try {
//           const granted = await PermissionsAndroid.request(
//             PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
//             {
//               title: 'Storage Permission',
//               message: 'App needs access to your storage to delete files.',
//               buttonNeutral: 'Ask Me Later',
//               buttonNegative: 'Cancel',
//               buttonPositive: 'OK',
//             },
//           );
//           return granted === PermissionsAndroid.RESULTS.GRANTED;
//         } catch (err) {
//           console.warn(err);
//           return false;
//         }
//       };
//       const contentUriToFileUri = async (contentUri) => {
//         if (Platform.OS === 'android' ) {
//           try {
//             // Use RNFS to copy the file from content URI to the app's document directory
//             //const fileName = contentUri.split('/').pop(); // Extract file name from content URI
//             const destinationPath = `${RNFS.DownloadDirectoryPath}/${contentUri}`;
            
//            // await RNFS.copyFile(contentUri, destinationPath);
//             //return `file://${destinationPath}`;
//             return destinationPath;
//           } catch (error) {
//             console.error('Error resolving content URI:', error);
//             return null;
//           }
//         } else {
//           // URI is already in file format, return it as is
//           return contentUri;
//         }
//       };

    const StartEcg = () => {
        if (!isLoading && !isOutPut && !pdfSelected) {
            return (
                <View style={styles.outerView}>
                    <View style={styles.imageView}>
                        <Image source={require('../src/assets/ecg.jpg')} style={{ width: '100%', height: '80%' }} />
                    </View>
                    {/* Replay button */}
                   
                    <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'flex-end', marginLeft: -450, marginTop: -125 }} onPress={handleReplay}>
                        <Image source={require('../src/assets/play.png')} style={{ width: 80, height: 80, color: 'white' }} />
                    </TouchableOpacity>

                   
                    <TouchableOpacity onPress={openDocumentPicker} style={{ marginTop: 100 }}>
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

    // const progressScreen = () => {
    //     if (isLoading && !isOutPut) {
    //         return (
    //             <View style={styles.progressContainer}>
    //                 <View style={styles.progressCard}>
    //                     <View style={[styles.row, { marginTop: '5%' }]}>
    //                         <Image
    //                             source={require('./assets/ecg_icon.png')}
    //                             style={{ width: 40, height: 40, marginRight: 5 }}
    //                         />
    //                         <Text style={styles.EcgText}>
    //                             ECG
    //                         </Text>

    //                     </View>
    //                     {/* <Text style={{fontSize:25,color:'white',fontWeight:'bold',marginBottom:8,alignSelf:'center'}}>In Progress</Text> */}

    //                     <AnimatedCircularProgress
    //                         size={150}
    //                         width={15}
    //                         fill={fill}
    //                         duration={5000}
    //                         tintColor={appColor}
    //                         backgroundColor="#3d5875"
    //                     >

    //                         {() => <Text style={{color:'black'}}>Reading...</Text>}
    //                     </AnimatedCircularProgress>
    //                     <View style={{ flexDirection: 'row', marginTop: 10 }}>
    //                         <View style={styles.button}>
    //                             <TouchableOpacity >
    //                                 <Text style={styles.buttonText}>Re-Measure</Text>
    //                             </TouchableOpacity>
    //                         </View>
    //                             <TouchableOpacity style={[styles.button, { marginStart: 10 }]} onPress={endProcess}>
    //                                 <Text style={styles.buttonText}>Process Finished</Text>
    //                             </TouchableOpacity>
    //                     </View>
    //                 </View>
                   
    //             </View>
    //         );
    //     }
    //     return null;
    // };

    const EcgOutput = () => {
        if (!isLoading && isOutPut && pdfSelected) {
            return (
                <View style={{ flex: 1, width:'100%', height:'100%'}}>
                {selectedPDFUri ? (
                  <View style={{ flex: 1, width: '100%' }}>
                    <Text style={{fontWeight:'bold',color:appColor,fontSize:22}}> ECG Reach Report:</Text>
                    {/* <Text>{selectedPDFUri}</Text> */}
                    <Pdf source={{ uri: selectedPDFUri, cache: true }} style={{ flex: 1, width: '100%' }} />
                  </View>
                ) : (
                  <View>
                    <Text>No PDF selected</Text>
                    <Button title="Open Document Picker" onPress={openDocumentPicker} />
                  </View>
                )}
              </View>
            );
        }
        return;
    }

    return (
        <View style={styles.container}>
            {/* <ImageBackground source={require('../src/assets/blood_pressure_icon1.png')}
                style={styles.imageBackground} opacity={0.5} > */}
            {StartEcg()}
            {/* {progressScreen()} */}
            {EcgOutput()}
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
    }
})
export default ECGScreen;
