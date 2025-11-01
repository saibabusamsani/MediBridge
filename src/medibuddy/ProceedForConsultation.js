import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, ImageBackground, Alert, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import Pdf from 'react-native-pdf';
import { appColor } from '../assets/colors';
import { clearKioskPaymentDetailsData, KioskPaymentDetails } from '../store/slices/PaymentSelectionSlice';
import {clearVitalsDetailsData, vitalsDetailsList} from "../store/slices/VitalsPrintSlice";
import { useTranslation } from "react-i18next";
import RNPrint from 'react-native-print';
import { sendEcgData } from '../ApiService';
import { clearUpdateVisitTypeData, updateVisitType } from '../store/slices/UpdateVistitTypeSlice';
import { usePrintersDiscovery, Printer, PrinterConstants } from "react-native-esc-pos-printer";
import { getVitalReport, getVitalReportText } from './getHtMLContent';


const ProceedForConsultation = ({ route }) => {
  const { start, isDiscovering, printers } = usePrintersDiscovery();

  const navigation = useNavigation();
  const { patientId, visitId } = route.params.response;
  console.log('pppppp',route.params);
  const isFirstConsult = route?.params?.isFirstConsult;
  const isCampMode = route?.params?.isCampMode;

  const consultationModuleEnabled = route?.params?.consultationModuleEnabled;

  const medibuddyPatientBarcode=route?.params?.medibuddyPatientBarcode??"";

  const dispatch = useDispatch();
  const [amount, setAmount] = useState();
  const [pdfUri, setPdfUri] = useState(null);
  const [ecgPdfUri, setEcgPdfUri] = useState(null);
  const [showPdf, setShowPdf] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const vitals = useSelector((state) => state.vitals.vitalsData);
  const kioskPaymentDetailsData = useSelector((state) => state.paymentSelection.kioskPaymentDetailsData);
  const { t, i18n } = useTranslation();
  const [pdfPrintPath, setPdfPrintPath] = useState(null);
  const [isPresPrintRunning, setPresPrintRunning] = useState(false);
    const [pdfECGPrintPath, setPdfECGPrintPath] = useState(null);
    const isLoadingApi = useSelector((state) => state.updateVisitType.isLoading);
    const isSuccess = useSelector((state) => state.updateVisitType.isSuccess);
    const isError = useSelector((state) => state.updateVisitType.isError);
    const response = useSelector((state) => state.updateVisitType.response);
  const  mediBuddyDependentId= useSelector(state => state.aiRegisteredPatient.aiRegisteredPatientData[0].mediBuddyDependentId);

    
    

  useEffect(() => {
    if (!consultationModuleEnabled) {
      setIsLoading(true);
      if (route && route.params && visitId) {
        dispatch(vitalsDetailsList(visitId));
      }
    }
    start();



    const fetchStorageData = async () => {
      try {

        const vitals = await AsyncStorage.getItem('vitalsAmount');
        const consultation = await AsyncStorage.getItem('consultationAmount');
        const vitalsParsed = JSON.parse(vitals);
        const consultationParsed = JSON.parse(consultation);
        const calculatedAmount = consultationParsed - vitalsParsed;
        setAmount(calculatedAmount);

        const ecgTaken = await AsyncStorage.getItem('ecgTaken');
        const ecgPath = await AsyncStorage.getItem('ecgpath');
        if (JSON.parse(ecgTaken) === true && ecgPath) {
          setEcgPdfUri(`file://${ecgPath}`);
          setPdfECGPrintPath(ecgPath);

        }
      } catch (error) {
        console.error('Failed to load data from AsyncStorage', error);
      }
    };

    fetchStorageData();
  }, []);

  useEffect(() => {
    fetchData();
    return () => {
      dispatch(clearKioskPaymentDetailsData());
     dispatch(clearVitalsDetailsData());
      dispatch(clearUpdateVisitTypeData());

    };
  }, [dispatch]);

  const fetchData = async () => {
    dispatch(KioskPaymentDetails());
  };


  useEffect(() => {
    generatePdf('en');

  }, [vitals]);

  useEffect(() => {
    if (isSuccess) {
      setIsLoading(false);
        if (isCampMode) {
            handleCampProceedPayment();
        } else {
            HandleProceedPayment();
        }
    }
}, [isSuccess]);


  const generatePdf = async (language) => {
    if (vitals) {
      const htmlContent = getVitalReport(vitals,language,ecgPdfUri,mediBuddyDependentId);

      const options = {
        html: htmlContent,
        fileName: 'Doctor_Consultation_Details',
        directory: 'Download',
      };

      try {
        const pdfFilePath = await RNHTMLtoPDF.convert(options);
        setPdfUri(`file://${pdfFilePath.filePath}`);
        setPdfPrintPath(pdfFilePath.filePath);

        setIsLoading(false);
        setShowPdf(true);
      } catch (error) {
        Alert.alert('Error', 'Failed to generate PDF');
        console.error('PDF generation error:', error);
      }
    }
  };

  const handleNo = async () => {
    if (route && route.params && visitId) {
      setIsLoading(true);
      await sendEcgData(visitId);
      dispatch(vitalsDetailsList(visitId));
    }
  };

  const print = async () => {
    if (printers.length === 0) {
      Alert.alert("No Printer Found", "Please discover a printer first.");
      return;
    }

    try {
      //setIsPrinting(true);

      // Select first available printer
      const printerInstance = new Printer({
        target: printers[0].target,  // IP address or Bluetooth MAC
        deviceName: printers[0].deviceName,
      });

      console.log("🖨️ Connecting to Printer:", printers[0],vitals);
      const receiptText = getVitalReportText(vitals,ecgPdfUri,mediBuddyDependentId,medibuddyPatientBarcode);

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
      console.error("❌ Printing Error:", error);
      Alert.alert("Error", "Printing failed. Check connection.");
    } finally {
     // setIsPrinting(false);
    }
  };
  const handleGoToHome = () => {
    navigation.navigate('HomePage2');
  };
  const handleProceedForConsultation=async ()=>{
    let visitType = isCampMode ? "CAMP_CONSULTATION" : "CONSULTATION";
    dispatch(updateVisitType({visitId,visitType}));
    setIsLoading(true);
       
  }
  const HandleProceedPayment = async () => {

    if(kioskPaymentDetailsData.paymentModeEnabled){
      console.log('payment module enable:-',kioskPaymentDetailsData.paymentModeEnabled)
      if (isFirstConsult ) {
        navigation.navigate('RazorPayQRGeneration', { patientId: patientId, price: amount, visitId: visitId ,isProceedForConsultation: true, paymentType: 'CONSULTATION' });
      } else {
        navigation.navigate('RazorPayQRGeneration', { patientId: patientId, price: amount,visitId: visitId, isProceedForConsultation: true, paymentType: 'RECONSULTATION' });
      }
    }else{
      navigation.replace('QueComponent', { patientId: patientId, visitId: visitId });

    }

  };
  const handleCampProceedPayment = async () => {

    if(kioskPaymentDetailsData.campModePaymentEnabled){
      console.log('payment module enable:-',kioskPaymentDetailsData.campModePaymentEnabled)
      if (isFirstConsult ) {
        navigation.navigate('RazorPayQRGeneration', { patientId: patientId, price: amount, visitId: visitId ,isProceedForConsultation: true, paymentType: 'CAMP_CONSULTATION' ,isCampMode});
      } 
    }else{
      navigation.replace('CampQueComponent', { patientId: patientId, visitId: visitId, isCampMode });

    }

  };

  const handlePrintVitals = async () => {
    try{
         console.log("filepath:-", pdfPrintPath);
         await RNPrint.print({ filePath: pdfPrintPath});
         setPresPrintRunning(true);
       }catch (error){
         console.error('Error during PDF creation or printing:', error); // Log any errors
         alert(`An error occurred: ${error.message}`); // Display an alert with the error message
         setPresPrintRunning(false);
       }
  };

  const handlePrintEcg = async () => {
   try{
         console.log("filepath:-", pdfECGPrintPath);
         await RNPrint.print({ filePath: pdfECGPrintPath});
        //  setECGPrintRunning(true);
   
       }catch (error){
         console.error('Error during PDF creation or printing:', error); // Log any errors
         alert(`An error occurred: ${error.message}`); // Display an alert with the error message
        //  setECGPrintRunning(false);
       }
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollViewContent}>
      <View style={styles.container}>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#0000ff" />
          </View>
        ) : showPdf ? (
          <View style={styles.pdfContainer}>
            <Text style={styles.sectionTitle}>Vitals</Text>
            <View style={styles.pdfSection}>
              <Pdf source={{uri: pdfUri, cache: true}} style={styles.pdf} />
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  gap: 10,
                }}>
                <TouchableOpacity style={styles.printButton} onPress={handlePrintVitals}>
                  <Text style={styles.buttonText}>Print Vitals</Text>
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
                    style={styles.printButton}
                    onPress={handlePrintEcg}>
                    <Text style={styles.buttonText}>Print ECG</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}

            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={styles.homeButton}
                onPress={handleGoToHome}>
                <Text style={styles.buttonText}>{t('home')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <ImageBackground
            source={require('../assets/labtest.jpg')}
            style={styles.backgroundImage}>
            <View style={styles.confirmContainer}>
              <Text style={styles.text}>{t('proceed_for_consultation')}</Text>

              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={styles.printButton}
                  onPress={handleProceedForConsultation}>
                  <Text style={styles.buttonText}>{t('proceed')}</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.printButton} onPress={handleNo}>
                  <Text style={styles.buttonText}>{t('no')}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ImageBackground>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollViewContent: {
    flexGrow: 1,
  },
  backgroundImage: {
    flex: 1,
    resizeMode: 'cover',
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    width: '100%',
    height: '100%',

  },
  pdfContainer: {
    flex: 1,
    width: '100%',
    marginTop: 20,
    alignItems:'center',
    justifyContent:'center'

  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  pdfSection: {
    flex: 1,
    width: '100%',
    height: 400, // Adjust height as needed
    marginBottom: 20, // Space between PDFs
    alignItems:'center',
    justifyContent:'center'
  },
  pdf: {
    flex: 1,
    width: '100%',
  },
  text: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 25,
    textAlign: 'center',
    padding: 10,
  },
  buttonContainer: {
    flexDirection: 'row',
  },
  printButton: {
    backgroundColor: appColor,
    width:'20%',
    padding: 5,
    borderRadius: 5,
    marginRight: 10,
    marginTop:20,
    alignItems:'center',
    justifyContent:'center'

  },
  homeButton: {
    backgroundColor: appColor,
    padding: 10,
    borderRadius: 5,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
  },
  confirmContainer: {
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
  },
});

export default ProceedForConsultation;
