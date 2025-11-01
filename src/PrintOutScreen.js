import React, {useEffect} from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ActivityIndicator,
  BackHandler,
  ScrollView,
} from 'react-native';
import {appColor} from './assets/colors';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {useDispatch, useSelector} from 'react-redux';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import Pdf from 'react-native-pdf';
import {useState} from 'react';

import {
  clearPrescriptionDetailsData,
  prescriptionDetailsList,
} from './store/slices/PrescriptionSlice';
import {getHTMLContent, getHTMLPrescription, getThermalPrescriptionText, vitalKeysFromModules} from './getHTMLContent';
import AsyncStorage from '@react-native-async-storage/async-storage';
import checkNetworkConnectivity from './utils/NetworkUtils';
import RNPrint from 'react-native-print';
import LoadingScreen from './Loading';
import { usePrintersDiscovery, Printer, PrinterConstants } from "react-native-esc-pos-printer";
import { loincTestsList } from './store/slices/LoincTestsSlice';
import { resetCache } from '../metro.config';
import RNFS from 'react-native-fs';

const PrintOutScreen = ({route}) => {
    const { start, isDiscovering, printers } = usePrintersDiscovery();
  
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const [pdfUri, setPdfUri] = useState(null);
  const [pdfPrintPath, setPdfPrintPath] = useState(null);
  const [pdfECGPrintPath, setPdfECGPrintPath] = useState(null);
  const [pdfSpiroPrintPath, setPdfSpiroPrintPath] = useState(null);
  const [pdfEyePrintPath, setPdfEyePrintPath] = useState(null);
  const [isPresPrintRunning, setPresPrintRunning] = useState(false);
  const [isECGPrintRunning, setECGPrintRunning] = useState(false);
  const [isEyePrintRunning, setEyePrintRunning] = useState(false);
  const [isSpiroPrintRunning, setSpiroPrintRunning] = useState(false);


  const [ecgPdfUri, setEcgPdfUri] = useState(null);
  const [spirometryPdfUri, setSpirometryPdfUri] = useState(null);
  const [eyePdfUri, setEyePdfUri] = useState(null);
  

  const [showPdf, setShowPdf] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  console.log('params', route);
  const [loincTestDetails, setLoincTestDetails] = useState([]);

  const prescription = useSelector(
    state => state.prescription.prescriptionData,
  );
  // const isLoading = useSelector((state) => state.prescription.isLoading);
  const isSuccess = useSelector(state => state.prescription.isSuccess);
  const isError = useSelector(state => state.prescription.isError);
  const isFirstConsult = false;
  let htmlContent = '';

  useEffect(() => {
    const fetchStorageData = async () => {
      try {
        const ecgTaken = await AsyncStorage.getItem('ecgTaken');
        const ecgPath = await AsyncStorage.getItem('ecgpath');
        console.log('ecgtaken', ecgTaken);
        if (JSON.parse(ecgTaken) === true && ecgPath) {
          setEcgPdfUri(`file://${ecgPath}`);
           setPdfECGPrintPath(ecgPath);
          console.log("ecp path:-",ecgPath)
        }
        const eyePath = await AsyncStorage.getItem('eyeReportPdfPath');
        if (eyePath) {
          const normalizedEyePath = eyePath.startsWith('file://')
            ? eyePath
            : `file://${eyePath}`;
          setEyePdfUri(normalizedEyePath);
          setPdfEyePrintPath(normalizedEyePath.replace('file://', ''));
        }

        // If your spirometer step stored a concrete path in AsyncStorage, read it first.
        // (Add this save when generating the spirometry PDF, e.g. 'spirometryReportPdfPath')
        let spiroPath = await AsyncStorage.getItem('spirometryReportPdfPath');
        console.log("spiroPath", spiroPath)
        if (!spiroPath) {
          // Fallback: infer latest file by pattern from Downloads (Android) or Documents (iOS)
          // File name pattern used in SensorVitals helper:
          //   SpirometryReport_${patientFName}_${patientId}_${YYYY-MM-DD}.pdf
          // We'll look for any "SpirometryReport_*_{patientId}_*.pdf" and pick the most recent.
          const rawPatientData = await AsyncStorage.getItem('patientData');
          const p = rawPatientData ? JSON.parse(rawPatientData) : {};
          const idForPattern = p?.patientId || patientId;

          const dir =
            Platform.OS === 'ios'
              ? RNFS.DocumentDirectoryPath
              : RNFS.DownloadDirectoryPath;
          const files = await RNFS.readDir(dir);
          const candidates = files
            .filter(
              f => f.isFile() && /SpirometryReport_.*\.pdf$/i.test(f.name),
            )
            .filter(f =>
              idForPattern ? f.name.includes(`_${idForPattern}_`) : true,
            )
            .sort(
              (a, b) =>
                (b.mtime?.getTime?.() || 0) - (a.mtime?.getTime?.() || 0),
            );
          if (candidates.length > 0) {
            spiroPath = candidates[0].path;
          }
        }

        if (spiroPath) {
          const normalizedSpiro = spiroPath.startsWith('file://')
            ? spiroPath
            : `file://${spiroPath}`;
          setSpirometryPdfUri(normalizedSpiro);
          setPdfSpiroPrintPath(normalizedSpiro.replace('file://', ''));
        }
      } catch (error) {
        console.error('Failed to load data from AsyncStorage', error);
      }
    };
    start();

    

    fetchStorageData();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        navigation.navigate('HomePage2'); // Navigates to Home
        return true; // Prevent default behavior
      };
  
      // Add event listener
      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        onBackPress
      );
  
      return () => {
        backHandler.remove(); // Remove listener when component unmounts
       dispatch(clearPrescriptionDetailsData()); // Ensure Redux state clears
      };
    }, [dispatch, navigation])
  );

  const handleGoToHome = () => {
    Alert.alert(
      'Doctor Rating',
      'Do you want to give a rating to the doctor?',
      [
        {
          text: 'No',
          onPress: () => {
            navigation.navigate('HomePage2');
          },
        },
        {
          text: 'Yes',
          onPress: () => {
            navigation.replace('DoctorFeedBackScreen', route.params.docId);
          }, // Handle going to DoctorFeedBackScreen
        },
      ],
      {cancelable: true},
    );
  };

  const handlePrintOut = async () => {
    // const response = await getPrescriptionData(route.params.visitId);
    dispatch({type: 'START_LOADING'});
    if (route && route.params && route.params.visitId) {
      const isConnected = await checkNetworkConnectivity();
      if (!isConnected) {
        Alert.alert('No Internet', 'Please check your Internet connection.');
        return;
      }
      setIsLoading(true);
      // dispatch(clearPrescriptionDetailsData());
      await dispatch(prescriptionDetailsList(route.params.visitId));

      try {
        // Wait for the PDF to be generated before proceeding
        setShowPdf(true); // Show the PDF

      } catch (error) {
        Alert.alert('Error', 'Failed to generate the prescription PDF.');
        console.error('PDF generation error:', error);
      }


    }
  };



  const generatePdf = async (language) => {

    // handlePrintOut();
    console.log('print', prescription);
    console.log('medication:-', prescription.prescription.medicineDTOs);
    let loincTestDetailsList = [];

    // if (prescription) {

    //   const htmlContent = getHTMLPrescription(prescription,language);


    //   const options = {
    //     html: htmlContent,
    //     fileName: 'Doctor_Consultation_Details',
    //     directory: 'Download',
    //   };

    //   try {
    //     const pdfFilePath = await RNHTMLtoPDF.convert(options);
    //     setPdfUri(`file://${pdfFilePath.filePath}`);
    //     setPdfPrintPath(pdfFilePath.filePath);
    //     setIsLoading(false);
    //     setShowPdf(true);
    //   } catch (error) {
    //     Alert.alert('Error', 'Failed to generate PDF');
    //     console.error('PDF generation error:', error);
    //     setIsLoading(false);

    //   }
    // }
     if (prescription) {
    try {
            const raw = await AsyncStorage.getItem('loginInfo');
      const modules = raw ? (JSON.parse(raw)?.modules || []) : [];
      const enabledVitalKeys = vitalKeysFromModules(modules);
      // console.log("enabledVitalKeys:", enabledVitalKeys);
     if (prescription.prescription.loincTests?.length > 0) {
  const response = await dispatch(loincTestsList(prescription.prescription.loincTests)).unwrap();
  loincTestDetailsList = response || [];  
  //setLoincTestDetails(response.data);
  console.log("Loinc Test Details Response:", loincTestDetailsList);
}

      // Now pass both prescription + loincTestDetails
      const htmlContent = getHTMLPrescription(prescription, language, loincTestDetailsList, enabledVitalKeys);

      const options = {
        html: htmlContent,
        fileName: 'Doctor_Consultation_Details',
        directory: 'Download',
      };

      const pdfFilePath = await RNHTMLtoPDF.convert(options);
      setPdfUri(`file://${pdfFilePath.filePath}`);
      setPdfPrintPath(pdfFilePath.filePath);
      setIsLoading(false);
      setShowPdf(true);
    } catch (error) {
      Alert.alert('Error', 'Failed to generate PDF');
      console.error('PDF generation error:', error);
      setIsLoading(false);
    }
  }


  };
  const print = async () => {
    await start();
    await new Promise(resolve => setTimeout(resolve, 2000));

    if (printers.length === 0) {
      Alert.alert("No Printer Found", "Please discover a printer first.");
      return;
    }
    let loincTestDetailsList = [];
    if (prescription?.prescription?.loincTests?.length > 0) {
      const response = await dispatch(loincTestsList(prescription.prescription.loincTests)).unwrap();
      loincTestDetailsList = response || [];
    }


    


      const printerInstance = new Printer({
        target: printers[0].target,  // IP address or Bluetooth MAC
        deviceName: printers[0].deviceName,
      });

      console.log("🖨️ Connecting to Printer:", printers[0]);
      const raw = await AsyncStorage.getItem('loginInfo');
      const modules = raw ? (JSON.parse(raw)?.modules || []) : [];
      const enabledVitalKeys = vitalKeysFromModules(modules);
      const receiptText = getThermalPrescriptionText(prescription,ecgPdfUri, loincTestDetailsList, enabledVitalKeys);
try{
      await printerInstance.addQueueTask(async () => {
        // Try to connect
        await Printer.tryToConnectUntil(
          printerInstance,
          (status) => status.online.statusCode === PrinterConstants.TRUE
        );

        // 🖨️ Print Formatted Data
        await printerInstance.addText(receiptText, {
          alignment: "left",
          font: "A",
          emphasized: true,
        });

        await printerInstance.addFeedLine(2);
        await printerInstance.addCut();
        await printerInstance.sendData();
        await printerInstance.disconnect();

        return "Success";
      });

      Alert.alert("Success", "Prescription printed!");
    } catch (error) {
      console.error("Printing Error:", error);
      Alert.alert("Error", "Printing failed. Check connection.");
    } finally {
     // setIsPrinting(false);
    }
  };

  useEffect(() => {
    generatePdf('en');

    return () => {

    };
  }, [prescription]);



  const updateLanguageAndFetchPDF = async (language) => {
    setShowPdf(false);
    setIsLoading(true);
    generatePdf(language)
    // await fetchAndGeneratePdf(language);
  };


  // Function to handle language selection
  const handleLanguageSelection =  () => {
    Alert.alert('Select Language', 'Choose a language for your prescription', [
      {
        text: 'English',
        onPress: async () => {
         await updateLanguageAndFetchPDF('en');
        },
      },
      {
        text: 'Hindi',
        onPress: async() => {
          await  updateLanguageAndFetchPDF('hi');
        },
      },
      {
        text: 'Telugu',
        onPress: async() => {
          await updateLanguageAndFetchPDF('te');
        },
      },
      {
        text: 'Cancel',
        style: 'cancel',
      },
    ]);
  };



  const handlePrint = async () =>{
    try{
      console.log("filepath:-", pdfPrintPath);
      await RNPrint.print({ filePath: pdfPrintPath});
      setPresPrintRunning(true);
    }catch (error){
      console.error('Error during PDF creation or printing:', error); // Log any errors
      alert(`An error occurred: ${error.message}`); // Display an alert with the error message
      setPresPrintRunning(false);
    }
  }

  const handleECGPrint = async () =>{
    try{
      console.log("filepath:-", pdfECGPrintPath);
      await RNPrint.print({ filePath: pdfECGPrintPath});
      setECGPrintRunning(true);

    }catch (error){
      console.error('Error during PDF creation or printing:', error); // Log any errors
      alert(`An error occurred: ${error.message}`); // Display an alert with the error message
      setECGPrintRunning(false);
    }
  }
  const handlePrintSpirometry = async () => {
     try {
       await RNPrint.print({ filePath: pdfSpiroPrintPath });
       setSpiroPrintRunning(true);
     } catch (error) {
       alert(`An error occurred: ${error.message}`);
       setSpiroPrintRunning(false);

     }
   };
  
   const handlePrintEye = async () => {
     try {
       await RNPrint.print({ filePath: pdfEyePrintPath });
       setEyePrintRunning(true);
     } catch (error) {
       alert(`An error occurred: ${error.message}`);
       setEyePrintRunning(false);
     }
   };

  return (
    <ScrollView contentContainerStyle={styles.scrollViewContent}>
      <View style={styles.container}>
        {isLoading ? (
          <LoadingScreen />
        ) : showPdf ? (
          <View style={styles.pdfContainer}>
            {/*select the language in which you want the prescription.*/}
            <TouchableOpacity
              style={{alignItems: 'flex-end', marginTop: 20, marginRight: 20}}
              onPress={handleLanguageSelection}>
              <Image
                style={{height: 50, width: 50}}
                source={require('./assets/language.png')}
              />
            </TouchableOpacity>

            <Text style={styles.sectionTitle}>Prescription</Text>
            <View style={styles.pdfSection}>
              <Pdf
                key={pdfUri} // Add key prop to force re-render
                source={{uri: pdfUri, cache: true}}
                style={styles.pdf}
              />
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  gap: 10,
                }}>
                <TouchableOpacity
                  style={[
                    styles.printButton,
                    isPresPrintRunning && {opacity: 0.5},
                  ]}
                  onPress={handlePrint}
                  disabled={isPresPrintRunning} // Disable button when printing is in progress
                >
                  <Text style={styles.buttonText}>Print Prescription</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.printButton} onPress={print}>
                  <Text style={styles.buttonText}>Thermal Print</Text>
                </TouchableOpacity>
              </View>
            </View>

            {ecgPdfUri && (
              <>
                <Text style={styles.sectionTitle}>ECG Report</Text>
                <View style={styles.pdfSection}>
                  <Pdf
                    source={{uri: ecgPdfUri, cache: true}}
                    style={styles.pdf}
                  />

                  <TouchableOpacity
                    style={[
                      styles.printButton,
                      isECGPrintRunning && {opacity: 0.5},
                    ]}
                    onPress={handleECGPrint}
                    disabled={isECGPrintRunning} // Disable button when printing is in progress
                  >
                    <Text style={styles.buttonText}>Print ECG</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
            {spirometryPdfUri && (
              <>
                <Text style={styles.sectionTitle}>Spirometry Report</Text>
                <View style={styles.pdfSection}>
                  <Pdf
                    source={{uri: spirometryPdfUri, cache: true}}
                    style={styles.pdf}
                  />
                  <TouchableOpacity
                    style={[
                      styles.printButton,
                      isSpiroPrintRunning && {opacity: 0.5},
                    ]}
                    onPress={handlePrintSpirometry}
                    disabled={isSpiroPrintRunning}>
                    <Text style={styles.buttonText}>Print Spirometry</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}

            {eyePdfUri && (
              <>
                <Text style={styles.sectionTitle}>Eye Test Report</Text>
                <View style={styles.pdfSection}>
                  <Pdf
                    source={{uri: eyePdfUri, cache: true}}
                    style={styles.pdf}
                  />
                  <TouchableOpacity
                    style={[
                      styles.printButton,
                      isEyePrintRunning && {opacity: 0.5},
                    ]}
                    onPress={handlePrintSpirometry}
                    disabled={isEyePrintRunning}>
                    {' '}
                    <Text style={styles.buttonText}>Print Eye Test</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={styles.homeButton}
                onPress={handleGoToHome}>
                <Text style={styles.buttonText}>Home</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.contentContainer}>
            <Image
              style={styles.image}
              source={require('./assets/doctor-visit.png')}
            />
            <Text style={styles.text}>
              YOUR DOCTOR {'\n'}
              CONSULTATION IS DONE
            </Text>
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={styles.takePresButton}
                onPress={handlePrintOut}>
                <Text style={styles.buttonText}>Take Prescription</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.homeButton}
                onPress={() => handleGoToHome()}>
                <Text style={styles.buttonText}>Home</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollViewContent: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pdfView: {
    flex: 1,
  },
  contentContainer: {
    width: '60%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },

  homeButton: {
    backgroundColor: appColor,
    padding: 10,
    borderRadius: 5,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    textAlign:'center'
  },
  pdfContainer: {
    flex: 1,
    width: '100%',
    marginTop: 20,
    // alignItems: 'center',
    // justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 30,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign:'center',
    color:"black"
  },
  pdfSection: {
    flex: 1,
    width: '100%',
    height: 400, // Adjust height as needed
    marginBottom: 20, // Space between PDFs
    alignItems: 'center',
    justifyContent: 'center',
  },
  pdf: {
    flex: 1,
    width: '100%',
  },
  text: {
    color: 'black',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 25,
    textAlign: 'center',
    padding: 10,
  },
  buttonContainer: {
    flexDirection: 'row',
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  printButton: {
    backgroundColor: appColor,
    width: '30%',
    padding: 5,
    borderRadius: 5,
    marginRight: 10,
    marginTop: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  takePresButton: {
    backgroundColor: appColor,
    padding: 10,
    borderRadius: 5,
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default PrintOutScreen;
