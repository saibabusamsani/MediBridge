import React, { useState, useRef, useEffect } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, Alert } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import Tts from 'react-native-tts';
import { useNavigation } from '@react-navigation/native';
import { Camera, useCameraDevice, useCameraDevices } from 'react-native-vision-camera';
import { clearPatientFaceData, detectedPatientList } from './store/slices/PatientFaceDetectionSlice';
import { NativeModules } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { isForMobile } from './assets/constants';


const { FaceDetection } = NativeModules;

const FaceDetectionCamera = ({route}) => {
  const cameraRef = useRef(null);
  const usbSerialRef = useRef(null);

  const [isPrompting, setIsPrompting] = useState(false);
  const [shouldCapture, setShouldCapture] = useState(true);
  const [usbSerial, setUsbSerial] = useState(null);
  const [statusMessage, setStatusMessage] = useState('Looking for a face...');

  const kioskDevices = useCameraDevices(); // Get all available devices
const mobileDevice = useCameraDevice('front');


  const [isFrontCamera, setIsFrontCamera] = useState(false);
 // const device = isFrontCamera ? devices.front : devices[1];

  const navigation = useNavigation();
  const dispatch = useDispatch();
  const patientsFaceList = useSelector((state) => state.patientFaceList.patientsFaceData);
  const isLoading = useSelector((state) => state.patientFaceList.isLoading);
  const [device, setDevice] = useState(null);

    // Determine the camera device to use based on `isForMobile`
    useEffect(() => {
      if (!isForMobile) {
        // External camera
        const externalDevice = Object.values(kioskDevices).find(
          (device) => device.position === 'external'
        );
        setDevice(externalDevice);
      } else {
        // Mobile front camera
        setDevice(mobileDevice);
      }
    }, [kioskDevices, mobileDevice, isForMobile]);
    
  // useEffect(() => {
  //   Tts.addEventListener('tts-finish', handleTtsFinish);

  //   if (patientsFaceList?.response) {
  //     dispatch(clearPatientFaceData());
  //     route.params.onCapture(patientsFaceList.response.userMetaData);
  //     navigation.navigate('PatientComponent');
  //   }

  //   return () => {
  //     // Tts.removeEventListener('tts-finish', handleTtsFinish);
  //     dispatch(clearPatientFaceData());
  //   };
  // }, [patientsFaceList]);

  useEffect(() => {
    if (device) {
      setTimeout(captureImageForDetection, 2000);
    }
  }, [device]);


  useEffect(() => {
    Tts.addEventListener('tts-finish', handleTtsFinish);

    const storeUserMetaData = async () => {
      if (patientsFaceList?.response) {
        try {
          // Store userMetaData in AsyncStorage
          await AsyncStorage.setItem(
            'userMetaData',
            JSON.stringify(patientsFaceList.response)
          );
  
          // Clear the patient face data
          dispatch(clearPatientFaceData());
  
          // Trigger callback and navigate
           route.params.onCapture(patientsFaceList.response);
          navigation.navigate(route.params.targetScreen);
        } catch (error) {
          console.error('Error storing userMetaData:', error);
        }
      }
    };
  
    storeUserMetaData();
  
    return () => {
      dispatch(clearPatientFaceData());
    };
  }, [patientsFaceList]);


  const handleTtsFinish = () => {
    setIsPrompting(false);
    if (shouldCapture) {
      setTimeout(captureImageForDetection, 1000);
    }
  };
  const captureImageForDetection = async () => {
    if (cameraRef.current && !isPrompting) {
      try {
        // Capture the photo
        const photo = await cameraRef.current.takePhoto({
          qualityPrioritization: 'balanced', // Options: 'speed', 'quality', or 'balanced'
        });
  
        // Process the captured photo
        const fileUri = `file://${photo.path}`; // Prepend 'file://' to the path
        processImage(fileUri);
      } catch (error) {
        console.error('Error capturing image:', error);
      }
    }
  };
  

  const processImage = async (imageUri) => {
    try {
      const correctUri = imageUri.replace('file://', '');
      const faceCount = await FaceDetection.detectFaces(correctUri);
      console.log("face count",faceCount);
      if (faceCount === 1) {
        setStatusMessage('Your face is Capturing.');
        Tts.speak('Your face is Capturing.');
        setShouldCapture(false);
        captureImageForRecognition();
      } else if (faceCount === 0) {
        setStatusMessage('No face detected. Please adjust your position.');

        Tts.speak('No face detected. Please adjust your position.');
      } else {
        setStatusMessage('Multiple faces detected. Please ensure only one person is in front of the camera.');

        Tts.speak('Multiple faces detected. Please ensure only one person is in front of the camera.');
      }

      setIsPrompting(true);
    } catch (error) {
      console.error('Error processing image:', error);
      Alert.alert('Face Detection Error', 'Unable to detect faces. Please try again.');
    }
  };

  const captureImageForRecognition = async () => {
    if (cameraRef.current) {
      try {
        const photo = await cameraRef.current.takePhoto({ qualityPrioritization: 'quality' });
  
        // Use the photo.path to build the URI
        const fileUri = `file://${photo.path}`;
        const fileName = photo.path.split('/').pop(); // Extract file name from path
  
        const formData = new FormData();

        formData.append('file', {
          uri: fileUri,
          type: 'image/jpeg',
          name: fileName,
        });
  

        // Dispatch the action with the form data
        dispatch(detectedPatientList(formData));
      } catch (error) {
        console.error('Failed to capture image:', error);
      }
    }
  };
  

  return (
    <View style={styles.container}>
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#fff" />
          <Text style={styles.loadingText}>Fetching your details...</Text>
        </View>
      ) : device ? (
        <Camera
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          device={device}
          isActive={true}
          photo={true}
        />
      ) : (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="blue" />
          <Text>Initializing camera...</Text>
        </View>
      )}
      <Text style={styles.statusText}>{statusMessage}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  loadingText: {
    color: '#fff',
    marginTop: 10,
    fontWeight: 'bold',
  },
  statusText: {
    position: 'absolute',
    bottom: 20,
    alignSelf: 'center',
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default FaceDetectionCamera;
