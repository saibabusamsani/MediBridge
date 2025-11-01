import { useNavigation } from '@react-navigation/native';
import React, { useState, useRef, useEffect } from 'react';
import { View, TouchableOpacity, Text, Image, StyleSheet, ActivityIndicator } from 'react-native';
import { Camera, useCameraDevice, useCameraDevices } from 'react-native-vision-camera';
import { appColor } from './assets/colors';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { isForMobile } from './assets/constants';
import RNFS from 'react-native-fs';
import ImageResizer from 'react-native-image-resizer';


const FaceDetection = () => {
  const navigation = useNavigation();
  const cameraRef = useRef();
  const [rotation, setRotation] = useState('180deg');
  const [cameraPermission, setCameraPermission] = useState(true);
  const [device, setDevice] = useState(null);

  const kioskDevices = useCameraDevices(); // Get all available devices
const mobileDevice = useCameraDevice('front');

const isProcessing=useRef(false);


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


  // Handle Image Capture
   const handleCaptureImage = async () => {
    // Ignore taps while we’re still working
    if (isProcessing.current) return;
    isProcessing.current = true;

    try {
      if (!cameraRef.current) return;

      const photo = await cameraRef.current.takePhoto({
        qualityPrioritization: 'quality',
          // Adjust based on needs
      });

        // Resize & Rotate the Image
      const rotatedImage = await ImageResizer.createResizedImage(
        photo.path,
        1080,
        1920,
        'JPEG',
        100,
        90,
      );

      const base64Image = await RNFS.readFile(rotatedImage.uri, 'base64');

      await AsyncStorage.multiSet([
        ['capturedImage', rotatedImage.uri],
        ['capturedImageBase64', base64Image],
      ]);

      console.log('Captured & Fixed Image:', rotatedImage.uri);

     
      navigation.goBack();
    } catch (err) {
      console.error('Error capturing image:', err);
    } finally {
      isProcessing.current = false;
    }
  };

 
  const handleCaptureImagePress = async () => {
    await handleCaptureImage();
  };
 
  const handleRotationChange = () => {
    setRotation(prevRotation => prevRotation === '180deg' ? '0deg' : '180deg');
  };
 
  // useEffect(() => {
  //   if (route && route.params && route.params.shouldUnmount) {
  //     // If 'shouldUnmount' is true, navigate back to the previous screen
  //     navigation.goBack();
  //   }
  // }, [route.params]);
 
  return (
    <View style={{ flex: 1 }}>
      
      { device  ? (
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
      <View
        style={{
          position: 'absolute',
          bottom: 20,
          alignSelf: 'center',
          flexDirection: 'row',
          justifyContent: 'space-around',
          width: '80%',
        }}
      >
        <TouchableOpacity
          style={{
            padding: 10,
            backgroundColor: appColor,
            borderRadius: 5,
            flexDirection: 'row',
            alignItems: 'center',
            marginRight: 10,
          }}
          onPress={handleCaptureImagePress}
        >
          <Image
            source={require('../src/assets/capture_camera.png')}
            style={{ width: 50, height: 50, marginRight: 5 }}
          />
        </TouchableOpacity>
        <TouchableOpacity
          style={{
            padding: 10,
            backgroundColor: 'green',
            borderRadius: 5,
            flexDirection: 'row',
            alignItems: 'center',
          }}
          onPress={handleRotationChange}
        >
          <Image
            source={require('../src/assets/rotate-camera.png')}
            style={{ width: 50, height: 50, marginRight: 5 }}
          />
          {/* <Text style={{ color: 'white' }}>Toggle Rotation</Text> */}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  toggleButton: {
    position: 'absolute',
    bottom: 20,
    alignSelf: 'center',
    backgroundColor: 'green',
    padding: 10,
    borderRadius: 5,
  },
  icon: {
    width: 50,
    height: 50,
  },
});
 
export default FaceDetection;
