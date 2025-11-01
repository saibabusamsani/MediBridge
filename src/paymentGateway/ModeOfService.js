import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image, Alert, Button } from "react-native";
import { useTranslation } from 'react-i18next';
import { appColor } from '../assets/colors';
import FastImage from 'react-native-fast-image';
import { useDispatch, useSelector } from 'react-redux';
import { KioskPaymentDetails, clearKioskPaymentDetailsData } from '../store/slices/PaymentSelectionSlice';
import { useNavigation } from '@react-navigation/native';
import FailureScreen from '../FailureScreen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import checkNetworkConnectivity from "../utils/NetworkUtils";
import LinearGradient from 'react-native-linear-gradient';

 
const ModeOfService = ({ route }) => {
  const kioskPaymentDetailsData = useSelector((state) => state.paymentSelection.kioskPaymentDetailsData);
  const isLoading = useSelector((state) => state.paymentSelection.isLoading);
  const isError = useSelector((state) => state.paymentSelection.isError);
  const isSuccess = useSelector((state) => state.paymentSelection.isSuccess);
  const patientId = route?.params?.patientId;
  const isFirstConsult = route?.params?.isFirstConsult;
  const visitId = route?.params?.visitId;
  const isOnlyConsultation = route?.params?.isOnlyConsultation;
  const hasPackage = route?.params?.hasPackage;
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const { t } = useTranslation();
  const [isConnected, setIsConnected] = useState(true);
  const [error, setError] = useState(false);
  const isCampMode = route?.params?.isCampMode ?? false;
 
  useEffect(() => {
    fetchData();
    return () => {
      dispatch(clearKioskPaymentDetailsData());
    };
  }, [dispatch]);
 
  const fetchData = async () => {
 
    const isConnected = await checkNetworkConnectivity();
    setIsConnected(isConnected);
    dispatch(KioskPaymentDetails());
  };
 
  const handleCampVitalClick = async (price) => {
    await AsyncStorage.setItem("Vitals", JSON.stringify(true));
    await AsyncStorage.setItem("vitalsCampAmount", JSON.stringify(price));
    await AsyncStorage.setItem("consultationModuleEnabled", JSON.stringify(kioskPaymentDetailsData.consultationModuleEnabled));
   
    // await AsyncStorage.setItem("isProceedForConsultation",JSON.stringify(false));
    if (isFirstConsult) {
        await AsyncStorage.setItem("consultationAmount", JSON.stringify(kioskPaymentDetailsData.consultationPrice));
    } else {
      await AsyncStorage.setItem("consultationAmount", JSON.stringify(kioskPaymentDetailsData.reConsultationPrice));
    }
    if (kioskPaymentDetailsData.campModePaymentEnabled && !hasPackage) {
      navigation.navigate('RazorPayQRGeneration', { patientId, price, isProceedForConsultation: false, paymentType: 'CAMP_VITAL', isFirstConsult: isFirstConsult , isCampMode});
 
    } else {
      navigation.navigate('PreliminaryHealthQue', { isFirstConsult, patientId, isCampMode });
 
    }
  };
 
  const handleVitalClick = async (price) => {
    await AsyncStorage.setItem("Vitals", JSON.stringify(true));
    await AsyncStorage.setItem("vitalsAmount", JSON.stringify(price));
    await AsyncStorage.setItem("consultationModuleEnabled", JSON.stringify(kioskPaymentDetailsData.consultationModuleEnabled));
   
    // await AsyncStorage.setItem("isProceedForConsultation",JSON.stringify(false));
    if (isOnlyConsultation) {
      await AsyncStorage.setItem("consultationAmount", JSON.stringify(kioskPaymentDetailsData.consultationWithoutVitals));
    } else if (isFirstConsult) {
        await AsyncStorage.setItem("consultationAmount", JSON.stringify(kioskPaymentDetailsData.consultationPrice));
    } else {
      await AsyncStorage.setItem("consultationAmount", JSON.stringify(kioskPaymentDetailsData.reConsultationPrice));
    }
    if (kioskPaymentDetailsData.paymentModeEnabled && !hasPackage) {
      navigation.navigate('RazorPayQRGeneration', { patientId, price, isProceedForConsultation: false, paymentType: 'VITALS', isFirstConsult: isFirstConsult });
 
    } else {
      navigation.navigate('PreliminaryHealthQue', { isFirstConsult, patientId, hasPackage });
 
    }
  };
  const handleCampConsultationClick = async (price) => {
    await AsyncStorage.setItem("Vitals", JSON.stringify(false));
    // await AsyncStorage.setItem("consultationModuleEnabled", JSON.stringify(kioskPaymentDetailsData.consultationModuleEnabled));
   
     await AsyncStorage.setItem("consultationModuleEnabled", JSON.stringify(kioskPaymentDetailsData.consultationModuleEnabled));
    if (kioskPaymentDetailsData.campModePaymentEnabled && !hasPackage) {
      navigation.navigate('RazorPayQRGeneration', { patientId, price, isProceedForConsultation: false, paymentType: 'CAMP_CONSULTATION', isFirstConsult: isFirstConsult, isCampMode });
    } else {
      navigation.navigate('PreliminaryHealthQue', { isFirstConsult, patientId , isCampMode, hasPackage});
 
    }
  };

  const handleConsultationWithoutVitalsClick = async (price) => {
    console.log('consultationWithoutVitalsClick', price, visitId);
    await AsyncStorage.setItem("Vitals", JSON.stringify(false));
    //  await AsyncStorage.setItem("isProceedForConsultation",JSON.stringify(false));
    await AsyncStorage.setItem("consultationModuleEnabled", JSON.stringify(kioskPaymentDetailsData.consultationModuleEnabled));
    if (kioskPaymentDetailsData.paymentModeEnabled && !hasPackage) {
      navigation.navigate('RazorPayQRGeneration', { patientId, price, isProceedForConsultation: true, paymentType: 'CONSULTATION_WITHOUT_VITALS', isFirstConsult: isFirstConsult, visitId });
    } else {
      navigation.navigate('QueComponent', { isFirstConsult, patientId, visitId, hasPackage });
 
    }
  };
  const handleCampConsultationWithoutVitalsClick = async (price) => {
    console.log('CampConsultationWithoutVitalsClick', price, visitId);
    await AsyncStorage.setItem("Vitals", JSON.stringify(false));
    //  await AsyncStorage.setItem("isProceedForConsultation",JSON.stringify(false));
    await AsyncStorage.setItem("consultationModuleEnabled", JSON.stringify(kioskPaymentDetailsData.consultationModuleEnabled));
    if (kioskPaymentDetailsData.paymentModeEnabled && !hasPackage) {
      navigation.navigate('RazorPayQRGeneration', { patientId, price, isProceedForConsultation: true, paymentType: 'CAMP_CONSULTATION_WITHOUT_VITALS', isFirstConsult: isFirstConsult, visitId, isCampMode });
    } else {
      navigation.navigate('CampQueComponent', { isFirstConsult, patientId, visitId, isCampMode, hasPackage });
 
    }
  };
 
  const handleConsultationClick = async (price) => {
    await AsyncStorage.setItem("Vitals", JSON.stringify(false));
    //  await AsyncStorage.setItem("isProceedForConsultation",JSON.stringify(false));
    await AsyncStorage.setItem("consultationModuleEnabled", JSON.stringify(kioskPaymentDetailsData.consultationModuleEnabled));
    if (kioskPaymentDetailsData.paymentModeEnabled && !hasPackage) {
      navigation.navigate('RazorPayQRGeneration', { patientId, price, isProceedForConsultation: false, paymentType: 'CONSULTATION', isFirstConsult: isFirstConsult });
    } else {
      navigation.navigate('PreliminaryHealthQue', { isFirstConsult, patientId, hasPackage });
 
    }
  };
 
  const handleReConsultationClick = async (price) => {
    await AsyncStorage.setItem("Vitals", JSON.stringify(false));
    //  await AsyncStorage.setItem("isProceedForConsultation",JSON.stringify(false));
    await AsyncStorage.setItem("consultationModuleEnabled", JSON.stringify(kioskPaymentDetailsData.consultationModuleEnabled));
 
     if (kioskPaymentDetailsData.paymentModeEnabled && !hasPackage) {

      navigation.navigate('RazorPayQRGeneration', { patientId, price, isProceedForConsultation: false, paymentType: 'RECONSULTATION' });
     }
       else {
      navigation.navigate('PreliminaryHealthQue', { isFirstConsult, patientId, hasPackage });
 
    }
 
 
  };
 
  return (
    <View style={styles.container}>
      {!isConnected && (
        <View style={styles.loadingContainer}>
          <Text style={{fontSize:23, textAlign:'center', color:'red'}}>{t("check_internet")}</Text>
          <Button title={'Refresh'} onPress={fetchData} style={{marginTop:20,borderRadius:5,padding:5}}/>
        </View>
      )}
      {isLoading && (
        <View style={styles.loadingContainer}>
          <Text>{t('Loading...')}</Text>
        </View>
      )}
      {isError && isConnected &&<FailureScreen />}

      {isSuccess && (
        isOnlyConsultation ? (
          //consultation without vitals
        <View style={styles.servicesContainer}>
          <TouchableOpacity
            style={styles.serviceBoxVital}
            onPress={() => isCampMode ? handleCampConsultationWithoutVitalsClick(kioskPaymentDetailsData.campConsultationWithoutVitalsPrice) : handleConsultationWithoutVitalsClick(kioskPaymentDetailsData.consultationWithoutVitals)}
          >
              <LinearGradient
                colors={["#449BB9", "#1F4653"]}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={styles.consultationGradient} // custom gradient style
              >
                <Image
                  source={require('../assets/consult.png')}
                  style={{ height: 50, width: 50, alignSelf: 'center', marginTop: 20 }}
                />
                <Text style={styles.serviceHeader}>{t("consultation")}</Text>
                <View style={styles.serviceItemContainerVital}>
                  <Image source={require('../assets/right.png')} style={styles.arrowIcon} />
                  <Text style={styles.serviceItem}>{t("doctor_consultation")}</Text>
                </View>
                {kioskPaymentDetailsData.paymentModeEnabled && !hasPackage && (
                  <Text style={styles.bottomText}>
                    Amount : ₹{kioskPaymentDetailsData.consultationWithoutVitals}
                  </Text>
                )}
              </LinearGradient>
          </TouchableOpacity>
        </View>
            ) : (        // kioskPaymentDetailsData.paymentModeEnabled ? (
        <>
         // vitals + consultation
          {(!kioskPaymentDetailsData.vitalModuleEnabled && !kioskPaymentDetailsData.consultationModuleEnabled) ? (
            <View style={styles.errorContainer}>
              <Text style={{ color: 'black', fontSize: 20, fontWeight: 'bold' }}>
                {t("disabled_module")}
              </Text>
              <Text style={{ color: 'black', fontSize: 16 }}>
                {t("enable_module")}
              </Text>
            </View>
          ) : (
 
            <View style={styles.servicesContainer}>
 
 
              {kioskPaymentDetailsData.vitalModuleEnabled && (
                <TouchableOpacity
  style={[styles.serviceBox, styles.vitals]}
  onPress={() => isCampMode ? handleCampVitalClick(kioskPaymentDetailsData.campVitalsPrice) : handleVitalClick(kioskPaymentDetailsData.bodyVitalsPrice)}>
                  <Image
                    source={require('../assets/heart-beat.png')}
                    style={{ height: 50, width: 50, alignSelf: 'center', marginTop: 30 }}
                  />
                  <Text style={styles.serviceHeader}>{t("vitals")}</Text>
 
                  <View style={styles.serviceItemContainer}>
                    <Image source={require('../assets/right.png')} style={styles.arrowIcon} />
                    <Text style={styles.serviceItem}>{t("Height")}</Text>
                  </View>
                  <View style={styles.serviceItemContainer}>
                    <Image source={require('../assets/right.png')} style={styles.arrowIcon} />
                    <Text style={styles.serviceItem}>{t("Weight")}</Text>
                  </View>
                  <View style={styles.serviceItemContainer}>
                    <Image source={require('../assets/right.png')} style={styles.arrowIcon} />
                    <Text style={styles.serviceItem}>{t("temperature_title")}</Text>
                  </View>
                  <View style={styles.serviceItemContainer}>
                    <Image source={require('../assets/right.png')} style={styles.arrowIcon} />
                    <Text style={styles.serviceItem}>{t("blood_glucose")}</Text>
                  </View>
                  <View style={styles.serviceItemContainer}>
                    <Image source={require('../assets/right.png')} style={styles.arrowIcon} />
                    <Text style={styles.serviceItem}>{t("blood_pressure")}</Text>
                  </View>
                  <View style={styles.serviceItemContainer}>
                      <Image source={require('../assets/right.png')} style={styles.arrowIcon} />
                      <Text style={styles.serviceItem}>{t("spo2_title")}</Text>
                    </View>
                  <View style={styles.serviceItemContainer}>
                    <Image source={require('../assets/right.png')} style={styles.arrowIcon} />
                    <Text style={styles.serviceItem}>{t("ecg_title")}</Text>
                  </View>
                  {isCampMode ?
                  (
                    kioskPaymentDetailsData.campModePaymentEnabled && !hasPackage && (
                      <Text style={styles.bottomText}>Amount : ₹{kioskPaymentDetailsData.campVitalsPrice} </Text>
                    )
                  ) :(

                  
                  kioskPaymentDetailsData.paymentModeEnabled && !hasPackage && (
                    <Text style={styles.bottomText}>
                      Amount : ₹{kioskPaymentDetailsData.bodyVitalsPrice}
                    </Text>
                  ))}
 
                </TouchableOpacity>
 
              )}
 
              {kioskPaymentDetailsData.consultationModuleEnabled && (
                isFirstConsult ? (
 
                  <TouchableOpacity style={[styles.serviceBox, styles.consultation]} onPress={() => isCampMode? handleCampConsultationClick(kioskPaymentDetailsData.campConsultationPrice):handleConsultationClick(kioskPaymentDetailsData.consultationPrice)}>
                    <Image
                      source={require('../assets/consult.png')}
                      style={{ height: 50, width: 50, alignSelf: 'center', marginTop: 30 }}
                    />
                    <Text style={styles.serviceHeader}>{t("consultation")}</Text>
 
                    <View style={styles.serviceItemContainer}>
                      <Image source={require('../assets/right.png')} style={styles.arrowIcon} />
                      <Text style={styles.serviceItem}>{t("Height")}</Text>
                    </View>
                    <View style={styles.serviceItemContainer}>
                      <Image source={require('../assets/right.png')} style={styles.arrowIcon} />
                      <Text style={styles.serviceItem}>{t("Weight")}</Text>
                    </View>
                    <View style={styles.serviceItemContainer}>
                      <Image source={require('../assets/right.png')} style={styles.arrowIcon} />
                      <Text style={styles.serviceItem}>{t("temperature_title")}</Text>
                    </View>
                    <View style={styles.serviceItemContainer}>
                      <Image source={require('../assets/right.png')} style={styles.arrowIcon} />
                      <Text style={styles.serviceItem}>{t("blood_glucose")}</Text>
                    </View>
                    <View style={styles.serviceItemContainer}>
                      <Image source={require('../assets/right.png')} style={styles.arrowIcon} />
                      <Text style={styles.serviceItem}>{t("blood_pressure")}</Text>
                    </View>
                    <View style={styles.serviceItemContainer}>
                      <Image source={require('../assets/right.png')} style={styles.arrowIcon} />
                      <Text style={styles.serviceItem}>{t("spo2_title")}</Text>
                    </View>
                    <View style={styles.serviceItemContainer}>
                      <Image source={require('../assets/right.png')} style={styles.arrowIcon} />
                      <Text style={styles.serviceItem}>{t("ecg_title")}</Text>
                    </View>

                    <View style={styles.serviceItemContainer}>
                      <Image source={require('../assets/right.png')} style={styles.arrowIcon} />
                      <Text style={styles.serviceItem}>{t("doctor_consultation")}</Text>
                    </View>
                    {/* <View style={styles.serviceItemContainer}>
                  <Image source={require('../assets/right.png')} style={styles.arrowIcon} />
                  <Text style={styles.serviceItem}>Path</Text>
                </View> */}
                    {/* <Text style={{ textAlign: 'center', justifyContent: 'center', alignItems: 'center', fontSize: 25, color: 'black', fontWeight: 'bold' }}>Amount : ₹ {amount}</Text> */}
                    {isCampMode ? (
  kioskPaymentDetailsData.campModePaymentEnabled && !hasPackage && (
    <Text style={styles.bottomText}>Amount : ₹{kioskPaymentDetailsData.campConsultationPrice} </Text>
  )
) : (
  kioskPaymentDetailsData.paymentModeEnabled && !hasPackage && (
    <Text style={styles.bottomText}>Amount : ₹{kioskPaymentDetailsData.consultationPrice} </Text>
  )
)}
 
 
 
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity style={[styles.serviceBox, styles.consultation]} onPress={() => handleReConsultationClick(kioskPaymentDetailsData.reConsultationPrice)}>
                    <Image
                      source={require('../assets/consult.png')}
                      style={{ height: 50, width: 50, alignSelf: 'center', marginTop: 30 }} />
                    <Text style={styles.serviceHeader}>{t("reconsultation")}</Text>
 
                    <View style={styles.serviceItemContainer}>
                      <Image source={require('../assets/right.png')} style={styles.arrowIcon} />
                      <Text style={styles.serviceItem}>{t("Height")}</Text>
                    </View>
                    <View style={styles.serviceItemContainer}>
                      <Image source={require('../assets/right.png')} style={styles.arrowIcon} />
                      <Text style={styles.serviceItem}>{t("Weight")}</Text>
                    </View>
                    <View style={styles.serviceItemContainer}>
                      <Image source={require('../assets/right.png')} style={styles.arrowIcon} />
                      <Text style={styles.serviceItem}>{t("temperature_title")}</Text>
                    </View>
                    <View style={styles.serviceItemContainer}>
                      <Image source={require('../assets/right.png')} style={styles.arrowIcon} />
                      <Text style={styles.serviceItem}>{t("blood_glucose")}</Text>
                    </View>
                    <View style={styles.serviceItemContainer}>
                      <Image source={require('../assets/right.png')} style={styles.arrowIcon} />
                      <Text style={styles.serviceItem}>{t("blood_pressure")}</Text>
                    </View>
                    <View style={styles.serviceItemContainer}>
                      <Image source={require('../assets/right.png')} style={styles.arrowIcon} />
                      <Text style={styles.serviceItem}>{t("ecg_title")}</Text>
                    </View>
                    <View style={styles.serviceItemContainer}>
                      <Image source={require('../assets/right.png')} style={styles.arrowIcon} />
                      <Text style={styles.serviceItem}>{t("doctor_consultation")}</Text>
                    </View>
                    {/* <View style={styles.serviceItemContainer}>
                  <Image source={require('../assets/right.png')} style={styles.arrowIcon} />
                  <Text style={styles.serviceItem}>Path</Text>
                </View> */}
                    {/* <Text style={{ textAlign: 'center', justifyContent: 'center', alignItems: 'center', fontSize: 25, color: 'black', fontWeight: 'bold' }}>Amount : ₹ {amount}</Text> */}
 
  {
  kioskPaymentDetailsData.paymentModeEnabled && !hasPackage && (
    <Text style={styles.bottomText}>Amount : ₹{kioskPaymentDetailsData.reConsultationPrice} </Text>
  
)}
                    {/* {
                    
                      <Text style={styles.bottomText}>Amount : ₹ {`${kioskPaymentDetailsData.reConsultationPrice}`}</Text>

                    }   */}
 
 
                  </TouchableOpacity>
 
                )
 
 
              )}
            </View>
            // )
            // : (
            //   <View style={styles.errorContainer}>
            //     <Text style={{color:'black',fontSize:20,fontWeight:'bold'}}>Payment module is not enabled</Text>
            //     <Text style={{color:'black',fontSize:20,fontWeight:'bold'}}>please enable it to continue further process.</Text>
 
            //   </View>
            // )
          )}
          
 
        </>
            )
      )}
    </View>
  );
}
 
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
  },
  title: {
    fontSize: 24,
    marginBottom: 20,
    color: appColor,
  },
  mode: {
    flexDirection: 'row',
    width: '90%',
    height: '10%',
    padding: 10,
    margin: 10,
    backgroundColor: '#fff',
    borderRadius: 5,
    elevation: 3,
    alignItems: 'center',
  },
  modeText: {
    fontSize: 20,
    marginStart: 10,
    color: appColor,
    fontWeight: 'bold',
    flex: 1,
  },
  price: {
    fontSize: 20,
    marginStart: 10,
    color: 'black',
  },
  image: {
    width: 50,
    height: 50,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
 
  servicesContainer: {
    flexDirection: 'row',
    height: '100%',
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center'
  },
  serviceBox: {
    margin: 10,
    padding: 10,
    height: '40%',
    width: '30%',
    borderRadius: 100,
 
 
    // Adding shadow properties for 3D effect
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 }, // Offset of the shadow
    shadowOpacity: 0.25, // Shadow opacity
    elevation: 6, // Elevation for Android
    shadowRadius: 3.84,
 
 
 
  },
  serviceBoxVital: {
    margin: 10,
    padding: 10,
    height: '300',
    width: 300,
    borderRadius: 150,
    backgroundColor: '#adedec',
    borderColor:'#adedec',
 
 
    // Adding shadow properties for 3D effect
    shadowColor: '#000',
    shadowOffset: { width: 20, height: 20 }, // Offset of the shadow
    shadowOpacity: 0.35, // Shadow opacity
    elevation: 6, // Elevation for Android
    shadowRadius: 20.84,
 
 
 
  },
  serviceItemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  serviceItemContainerVital: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 5,
    marginLeft:10,
    marginTop:10,
  },
  vitals: {
    backgroundColor: '#FF5D2E'
  },
  consultation: {
    backgroundColor: '#02AAB3',
  },
  serviceHeader: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 10,
    textAlign: 'center'
  },
  serviceItem: {
    fontSize: 16,
    color: '#ffffff',
    marginVertical: 2,
  },
  arrowIcon: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
  },
  bottomText: {
    position: 'absolute',
    bottom: 40, // Adjust this value as per your layout
    fontSize: 20,
    color: 'white',
    fontWeight: 'bold',
    alignSelf: 'center', // Center horizontally
  },
  consultationGradient: {
    flex: 1,
    borderRadius: 200,
    padding: 10,
    justifyContent: 'center',
  },
 
});
 
export default ModeOfService;