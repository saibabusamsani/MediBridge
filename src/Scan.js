import React, { useState, useEffect, Fragment } from 'react';
import { Text, Linking, View, StyleSheet, ActivityIndicator } from 'react-native';
import styles from './ScanStyles';
import { useNavigation } from '@react-navigation/native';
import { Camera, useCameraDevices, useCodeScanner } from 'react-native-vision-camera';
 
const Scan = ({route}) => {
    const [scan, setScan] = useState(true);
    const [scanResult, setScanResult] = useState(false);
    const [result, setResult] = useState(null);
    const context = route?.params?.context;             // 'Exam' | 'Patient' | undefined
    const preferExternal = route?.params?.preferExternal === true;
    const wantBack = route?.params?.isMobile === true || context === 'Exam';
    
 
    const navigation = useNavigation();

    const devices = useCameraDevices();
    // Pick device based on intent with sensible fallbacks.
    let device = null;
    if (preferExternal && devices?.external) device = devices.external; // PatientComponent prefers external
    if (!device && wantBack && devices?.back) device = devices.back; // ExaminationScreen wants back
    if (!device) {
      // generic fallback order
      device =
        devices?.external ||
        devices?.back ||
        devices?.front ||
        (devices && Object.values(devices)[0]);
    }
    const codeScanner = useCodeScanner({
      codeTypes: ["qr"],
      onCodeScanned: (codes) => {
        console.log(`onCodeScanned `, codes);
        console.log(`onCodeScanned value`, codes[0].value);
        // setResult(e);
        setScan(false);
        setScanResult(true);

        // Pass the scanned data to the parent component
        // Pass result (once)
     if (route?.params?.onScanSuccess) {
       try {
         route.params.onScanSuccess(codes[0].value);
       } catch {}
     }

     // Where to go after scan:
     if (context === 'Exam') {
       // We came from ExaminationScreen (inside EyeTestKiosk) → just pop Scan.
       navigation.goBack();
     } else if (context === 'Patient') {
       // We came from PatientComponent → prefer going back; if nothing to pop, navigate to PatientComponent.
       if (navigation.canGoBack()) navigation.goBack();
       else navigation.navigate('PatientComponent');
     } else {
       // Legacy fallback
       if (navigation.canGoBack()) navigation.goBack();
       else navigation.navigate('PatientComponent');
     }
      },
    });
 
    useEffect(() => {
        try {
            // Start the QR code scanner
            setScan(true);
        } catch (error) {
            console.error('Error starting QR code scanner:', error);
            // Handle the error as needed
        }
    }, []);
 
    const onSuccess = (e) => {
        const check = e.data.substring(0, 10);
        console.log('scanned data' + check);
 
        setResult(e);
        setScan(false);
        setScanResult(true);
 
        if (check === 'http') {
            Linking.openURL(e.data).catch(err => console.error('An error occurred', err));
        } else {
            setResult(e);
            setScan(false);
            setScanResult(true);
 
            // Pass the scanned data to the parent component
            route.params.onScanSuccess(e.data);
 
            // Navigate to 'PatientComponent'
            navigation.navigate('PatientComponent');
        }
    };
 
   
    return (
        <View style={styles.scrollViewStyle}>
            <Fragment>                
                {!scan && !scanResult &&
                    <View style={styles.cardView}>
                        <Text numberOfLines={8} style={styles.descText}>Please move your camera {"\n"} over the QR Code</Text>
                    </View>
                }
                {scan &&
                <View style={{flex:1}}>
                        <Text numberOfLines={8} style={styles.descText}>Please move your camera {"\n"} over the QR Code</Text>

                   <View style={styles.cameraContainer}>

                    {devices && device  ? (
                        <Camera
                        codeScanner={codeScanner}
                        style={StyleSheet.absoluteFill}
                        device={device}
                        isActive={true}
                      />

                    ): (
                        <View style={styles.loadingContainer}>
                          <ActivityIndicator size="large" color="blue" />
                          <Text>Initializing camera...</Text>
                        </View>
                      )}
                    
                    
  </View>
                        </View>
                }
            </Fragment>
        </View>
    );
};
 
export default Scan;