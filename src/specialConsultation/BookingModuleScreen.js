import { useNavigation } from '@react-navigation/native';
import React, { useEffect } from 'react';
import { View, StyleSheet, ImageBackground, Alert } from 'react-native';
import { isForMobile } from '../assets/constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTranslation } from 'react-i18next';
import { useGlowAnimation, GlowButton } from '../utils/GlowButton';

const BookingModuleScreen = ( ) => {
  const navigation =useNavigation();
  const { t, i18n } = useTranslation();
 
    useEffect(() => {
      const fetchData = async () => {
          try {
              const bloodPressure = await AsyncStorage.getItem('modelName');
              const glucoseDeviceId = await AsyncStorage.getItem('glucoseDeviceId');
              const spO2DeviceId = await AsyncStorage.getItem('spO2DeviceId');
              const weightScaleDeviceId = await AsyncStorage.getItem('weightScaleDeviceId');
              const temperatureDeviceId = await AsyncStorage.getItem('temperatureDeviceId');
  
              
             console.log('devices',bloodPressure,glucoseDeviceId);
              if (!bloodPressure || !glucoseDeviceId || !spO2DeviceId ||!weightScaleDeviceId || !temperatureDeviceId) {
                  Alert.alert(
                      t('missing_devices'),
                      t('device_add_alert'),
                      [
                          {
                              text: t('OK'),
                              onPress: () => navigation.goBack(),
                          },
                      ],
                      { cancelable: false }
                  );
              }
          } catch (error) {
              console.error('Error fetching data:', error);
          }
      };
  console.log("IS FOR",isForMobile);
      if(!isForMobile){
     fetchData();
      }
    }, [navigation]);
        const bookingButton = useGlowAnimation();
        const consultationButton = useGlowAnimation();
  return (
    <ImageBackground
      source={require('../assets/homeBack.jpg')}
      style={styles.container}
    >
      <View style={styles.buttonContainer}>
        <GlowButton 
           text="Book Slot"
           animation={bookingButton}
           callback={()=> navigation.navigate("BookingScreen")}
        />
        <GlowButton
            text="Special Consultation"
            animation={consultationButton}
            callback={() => navigation.navigate("BookingPatientsSlotsList")}
        />
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  buttonContainer: {
    marginBottom: 35,
    alignItems: "center",
    justifyContent: "center",
    borderColor: "rgba(5, 126, 207, 0.4)",
    width: "48%",
  },

 
});

export default BookingModuleScreen;
