import React, { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Image, StyleSheet, Text, View, Alert, Button, BackHandler } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { clearQRGenerateData, qrGenerationList } from "../store/slices/QRGenerationSlice";
import { clearPaymentStatusData, paymentStatusList } from "../store/slices/RazorpayPaymentStatusSlice";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import checkNetworkConnectivity from "../utils/NetworkUtils";
import {t} from "i18next";

const RazorPayQRGeneration = ({ route }) => {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const { qrGenerationData, isLoading, isError } = useSelector(state => state.qrGenerate);
  const qrId = useSelector(state => state.qrGenerate.qrGenerationData?.id);
  const { paymentStatusData } = useSelector(state => state.paymentStatus);
  const status = useSelector(state => state.paymentStatus.paymentStatusData?.status);
  const pollingInterval = useRef(null);
  const componentUnmounted = useRef(false);
  const [isConnected, setIsConnected] = useState(true);

  const [paymentStatus, setPaymentStatus] = useState(null);
  const patientId = route?.params?.patientId;
  const visitId = route?.params?.visitId;
  const paymentType = route?.params?.paymentType;
  const isFirstConsult = route?.params?.isFirstConsult;
  const amount = route?.params?.price;
  const appointmentId = route?.params?.appointmentId;
  const isCampMode = route?.params?.isCampMode;

  const [timeLeft, setTimeLeft] = useState(0); // Timer state
  const timerInterval = useRef(null); // Timer interval reference

   console.log("route",route.params);

  const isProceedForConsultation = route?.params?.isProceedForConsultation;

  useEffect(() => {

    const unsubscribe = navigation.addListener('focus', () => {
      resetStateAndFetchQR();
    });

    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    return () => {
      componentUnmounted.current = true;
      if (pollingInterval.current) {
        clearInterval(pollingInterval.current);

      }
      if (timerInterval.current) {
        clearInterval(timerInterval.current);
      }
    };
  }, []);

  const netInfo = async () => {
    const isConnected = await checkNetworkConnectivity();
    setIsConnected(isConnected)

  }

    useFocusEffect(
    useCallback(() => {
      const handleBackPress = () => {
        Alert.alert(
          "Confirmation",
          "Are you sure you want to go back?",
          [
            {
              text: "Cancel",
              style: "cancel",
            },
            {
              text: "Yes",
              onPress: () => navigation.goBack(),
            },
          ],
          { cancelable: false }
        );
        return true; // Prevent default back action
      };

      BackHandler.addEventListener("hardwareBackPress", handleBackPress);

      return () => BackHandler.removeEventListener("hardwareBackPress", handleBackPress);
    }, [navigation])
  );


  // const netInfo = async () => {
  //   const isConnected = await checkNetworkConnectivity();
  //   setIsConnected(isConnected)

  // }

  const resetStateAndFetchQR = () => {
    netInfo();
    dispatch(clearQRGenerateData());
    dispatch(clearPaymentStatusData());
    dispatch(qrGenerationList({ patientId: route.params.patientId, price: route.params.price }));
    if (paymentType === "SPECIAL_CONSULTATION") {
      startTimer(5 * 60); // Start a 5-minute timer
    }
    if (pollingInterval.current) {
      clearInterval(pollingInterval.current);
    }
  };

  const startTimer = (duration) => {
    setTimeLeft(duration);
    if (timerInterval.current) {
      clearInterval(timerInterval.current);
    }
    timerInterval.current = setInterval(() => {
      setTimeLeft((prevTime) => {
        if (prevTime <= 1) {
          clearInterval(timerInterval.current);
          handleTimerExpiry();
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);
  };

  const handleTimerExpiry = () => {
    Alert.alert("Session Expired", "Your payment session has expired. Please try again.", [
      {
        text: "OK",
        onPress: () => navigation.navigate("HomePage2"), // Navigate to the desired page
      },
    ]);
  };


  useEffect(() => {
    if (qrGenerationData && qrGenerationData.imageUrl) {
      pollPaymentStatus();
    }
  }, [qrGenerationData]);

  const pollPaymentStatus = () => {
    if (pollingInterval.current) {
      clearInterval(pollingInterval.current);
    }
    const interval = setInterval(() => {
      if (componentUnmounted.current) {
        clearInterval(interval);
        return;
      }
      try {
        dispatch(clearPaymentStatusData());  // Clear previous payment status
        dispatch(paymentStatusList({ qrId: qrId, patientId: route.params.patientId, paymentType: paymentType, visitId: visitId,appointmentId:appointmentId }));
      } catch (error) {
        dispatch(clearPaymentStatusData());
        console.error('Error fetching payment status:', error);
      }
    }, 5000); // Poll every 5 seconds

    pollingInterval.current = interval;
  };

  useEffect(() => {
    if (status === 'captured') {
      dispatch(clearPaymentStatusData());

      if (pollingInterval.current) {
        clearInterval(pollingInterval.current);
      }
      console.log("pppp",paymentType);
      if(paymentType ==="SPECIAL_CONSULTATION"){
        console.log("kkk",paymentType);

        navigation.replace('PaymentSuccess', { nextScreen: 'BookingModuleScreen', patientId, isFirstConsult: isFirstConsult });

      }else{
        if (isProceedForConsultation) {
          if(isCampMode){
            navigation.replace('PaymentSuccess', { nextScreen: 'CampQueComponent',  patientId: patientId, visitId: visitId, isCampMode  });

          }else{
            navigation.replace('PaymentSuccess', { nextScreen: 'QueComponent',  patientId: patientId, visitId: visitId  });

          }
  
        } else {
          navigation.replace('PaymentSuccess', { nextScreen: 'PreliminaryHealthQue', patientId, isFirstConsult: isFirstConsult, isCampMode});
  
        }
      }

    } else if (status === 'failed') {
      if (pollingInterval.current) {
        clearInterval(pollingInterval.current);
      }
      dispatch(clearPaymentStatusData());

      Alert.alert('Payment Status', `Payment ${status}`);
    }
  }, [status, navigation]);

  return (
    <View style={styles.container}>
      {isLoading ? (
        <ActivityIndicator size="large" color="#00ff00" />
      ) : isError && isConnected ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{t("qr_failed")}</Text>
          <Button title={t("try_again")} onPress={() => dispatch(qrGenerationList({ patientId: patientId, price: route.params.price }))} />
        </View>
      ) : !isConnected ? (
        <View style={styles.loadingContainer}>
      <Text style={{fontSize:23, textAlign:'center', color:'red'}}>Please check your Internet Connection</Text>
      <Button title={t('refresh')} onPress={resetStateAndFetchQR} style={{marginTop:30,borderRadius:5,padding:5}}/>
    </View>
  ) : qrGenerationData ? (
        <>
        {timeLeft > 0 && (
        <Text style={styles.timerText}>
          Time Left: {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, "0")}
        </Text>
      )}

          <Image
            source={{ uri: qrGenerationData.imageUrl }}
            style={styles.image}
            onLoadEnd={pollPaymentStatus}
          />
          <Text style={{ textAlign: 'center', justifyContent: 'center', alignItems: 'center', fontSize: 25, color: 'black', fontWeight: 'bold' }}>Amount : ₹ {amount}</Text>

          <View style={styles.imageView}>
            <View style={styles.imageInnerView}>
              <Image source={require('../assets/gpay_logo.png')} style={[styles.imageSize, { height: 60 }]} />
            </View>
            <View style={[styles.imageInnerView]}>
              <Image source={require('../assets/phonepay_logo.png')} style={styles.imageSize} />
            </View>
            <View style={styles.imageInnerView}>
              <Image source={require('../assets/paytm_logo.png')} style={[styles.imageSize, { height: 60 }]} />
            </View>
          </View>
          <Text style={styles.textStyle}>{qrGenerationData.description}</Text>

          <Text style={styles.note}>{t("payment_back_indication")} </Text>

        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white'
  },
  image: {
    width: 350,
    height: 350,
  },
  errorContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: 'red',
    marginBottom: 10,
    fontSize:25
  },
  imageView: {
    flexDirection: 'row',
    marginTop: 15,
    width: '100%',
    height: '9%',
    alignContent: 'center',
    justifyContent: 'center',
  },
  imageSize: {
    width: '100%',
    height: 50,
    alignContent: 'center',
    justifyContent: 'center',
    resizeMode: 'contain',

  },
  imageInnerView: {
    width: '30%',
    height: 50,
    marginLeft: 10
  },
  textStyle: {
    fontSize: 25,
    textAlign: 'center',
    color: 'black',
    marginTop: 20
  },
  note: {
    fontSize: 18,
    textAlign: 'center',
    color: 'black',
    marginTop: 40
  },
  timerText: {
    fontSize: 24,
    color: "red",
    fontWeight: "bold",
    marginBottom: 10,
  }

});

export default RazorPayQRGeneration;
