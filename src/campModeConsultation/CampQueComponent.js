// This screen we are using for the video call connectivity starting point.
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Image,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  BackHandler,
  ToastAndroid,
  ImageBackground,
  Animated,
  ScrollView,
} from "react-native";
import { useDispatch, useSelector } from 'react-redux';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import * as Animatable from 'react-native-animatable';
import { campQueApi, getWaitingPatientRelease } from '../ApiService';
import { clearFirebaseData, isOnCampDoctorCallScreen, campWaitingPatientNotify } from '../store/slices/FireBaseUpdateSlice';
import { appColor } from '../assets/colors';
import { CountdownCircleTimer } from 'react-native-countdown-circle-timer';
import checkNetworkConnectivity from "../utils/NetworkUtils";
import { useTranslation } from "react-i18next";
import LoadingScreen from '../Loading';
import PatientMapView from '../PatientMapView';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';
import { Switch } from 'react-native-paper';


 
const CampQueComponent = ({ route }) => {
  const patientId = route.params.patientId;
  const visitId = route.params.visitId;
 
  console.log('visitId123:-', visitId);
  const navigation = useNavigation();
  const [startVideoCall, setStartVideoCall] = useState(false);
  const [reconnect, setReconnect] = useState(false);
  const [doctorNotAvailable, setDoctorNotAvailable] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isWaiting, setWaiting] = useState(false);
  const [enableReconnect, setEnableReconnect] = useState(false);
  const [disabledReConnect, setDisabledReConnect] = useState(false);
  const [disabledWaitingReConnect, setDisabledWaitingReConnect] = useState(false);
 
  /* "These below flags are received from Firebase through Redux:
  isForConnectToDoctor: This flag is set when the doctor accepts the call on the web.
  isForReConnectToDoctor: This flag is set when the doctor does not accept the call on the web (after 30 seconds)."*/
 
  const isForCampConnectToDoctor = useSelector((state) => state.fireBase.isForCampConnectToDoctor);
  const isForCampReConnectToDoctor = useSelector((state) => state.fireBase.isForCampReConnectToDoctor);
  const campWaitingPatientNotify = useSelector((state) => state.fireBase.isCampWaitingNotify);
   const [enableTranslation, setEnableTranslation] = useState(false);
   const [selectedLanguage, setSelectedLanguage] = useState(null); // Default language
 

  const data = useSelector((state) => state.fireBase.data);
   const scaleAnim = useRef(new Animated.Value(1)).current;
   const [seconds, setSeconds] = useState(); // Initial time in seconds
   const [timerRunning, setTimerRunning] = useState(false);
   const rotation = new Animated.Value(0); // To animate the rotation of the image
  const dispatch = useDispatch();
  const { t, i18n } = useTranslation();
 
 
 
  // useFocusEffect(
  //   React.useCallback(async () => {
  //     console.log('🟢 useFocusEffect Executed!');
  //     await dispatch(isOnCampDoctorCallScreen());
  //     const backAction = () => {
  //       Alert.alert(t("hold_on"), t("video_call_alert"), [
  //         {
  //           text: t("OK"),
  //           onPress: () => null,
  //           style: 'cancel',
  //         },
  //       ]);
  //       return true; // Prevent back navigation
  //     };
  //     const backHandler = BackHandler.addEventListener(
  //       "hardwareBackPress",
  //       backAction
  //     );
  //     return () => {
  //       console.log('🟡 Cleaning up when screen loses focus');
  //       backHandler.remove(); // Properly remove the event listener
  //       // Reset states
  //       setReconnect(false);
  //       setStartVideoCall(false);
  //       setDoctorNotAvailable(false);
  //       setLoading(false);
  //       setWaiting(false);
  //       setEnableReconnect(false);
  //       setDisabledReConnect(false);
  //       // Clear Firebase data
  //       dispatch(clearFirebaseData());
  //     };
  //   }, [dispatch])
  // );

useFocusEffect(
  React.useCallback(() => {
    //const fetchData = async () => {
//await dispatch(isOnCampDoctorCallScreen());
dispatch(isOnCampDoctorCallScreen());

      const backAction = () => {
        Alert.alert(t("hold_on"), t("video_call_alert"), [
          {
            text: t("OK"),
            onPress: () => null,
            style: 'cancel',
          },
        ]);
        return true; // Prevent back navigation
      };

      const backHandler = BackHandler.addEventListener(
        "hardwareBackPress",
        backAction
      );

      return () => {
        console.log('Cleaning up when screen loses focus');
        backHandler.remove(); // Properly remove the event listener

        // Reset states
        setReconnect(false);
        setStartVideoCall(false);
        setDoctorNotAvailable(false);
        setLoading(false);
        setWaiting(false);
        setEnableReconnect(false);
        setDisabledReConnect(false);
        // Clear Firebase data
        dispatch(clearFirebaseData());
      };

  }, [dispatch])
);

  
  useEffect(() => {
    // Scale the image to create a zoom-in/zoom-out effect
    Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.1,  // Zoom-in scale
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,  // Zoom-out to original scale
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);
  useEffect(() => {
    Animated.loop(
      Animated.timing(rotation, {
        toValue: 360, // Rotate to 360 degrees
        duration: 5000, // Duration for one full rotation (adjust as needed)
        useNativeDriver: true,
      })
    ).start();
    let interval;
    if (timerRunning && seconds > 0) {
      interval = setInterval(() => {
        setSeconds((prev) => prev - 1);
      }, 1000);
    } else if (seconds === 0) {
      setSeconds(90);
      // Timer has finished
      // setTimerRunning(false);
      // Handle what happens after the timer finishes (e.g., show reconnect options)
    }
    return () => clearInterval(interval);
  }, [timerRunning, seconds]);
 
  useEffect(() => {
    console.log('isForCampConnectToDoctor changed:', isForCampConnectToDoctor);
    console.log('isForCampReConnectToDoctor changed:', isForCampReConnectToDoctor);
    console.log('CampwaitingPatientNotify changed:', campWaitingPatientNotify);
 
    const handleDoctorConnection = async () => {
      if (isForCampConnectToDoctor) {
        setTimerRunning(false);
        setLoading(false);
        navigation.navigate('CampVideoConsultation', { data, visitId, patientId, selectedLanguage, enableTranslation });
        //navigation.navigate('CampVideoConsultation', { data, visitId, patientId });
      } else if (isForCampReConnectToDoctor) {
        setTimerRunning(false);
        setReconnect(true);
        setLoading(false);
        setStartVideoCall(false);
        setDisabledReConnect(false);
      } else if (campWaitingPatientNotify) {
        setTimerRunning(false);
 
        setEnableReconnect(true);
        setDisabledWaitingReConnect(false);
      }
 
    };
 
    handleDoctorConnection();
  }, [isForCampConnectToDoctor, isForCampReConnectToDoctor, campWaitingPatientNotify]);
 
  const handleCancel = async () => {
    Alert.alert(
        "Confirmation",
        "Are you sure you want to cancel the consultation?",
        [
          {
            text: "No",
            onPress: () => console.log("Cancel Pressed"),
            style: "cancel"
          },
          {
            text: "Yes",
            onPress: async () => {
              await callApiAfterButtonHide();
            }
          }
        ],
        { cancelable: false }
    );
  };
 
  const callApiAfterButtonHide = async () => {
    console.log("data in callApiAfterButtonHide:", data);
    try {
      console.log('dfghhgfd', data.doctorId, patientId);
      const response = await getWaitingPatientRelease(data.doctorId, patientId);
      console.log("API called after 60 seconds", response);
      if (response.status == 200) {
        ToastAndroid.show('Your consultation has been cancelled successfully', ToastAndroid.SHORT);
        navigation.replace('HomePage2');
      } else {
        console.error("Something wents wrong");
      }
    } catch (error) {
      console.error("Error calling doctor release API:", error);
    }
  };
 
  const makeCall = async (isReconnect) => {
 
    const isConnected = await checkNetworkConnectivity();
    if(!isConnected){
      Alert.alert("No Internet", "Please check your Internet connection.");
      return;
    }
    if(enableTranslation){
          if (!selectedLanguage) {
            Alert.alert("Please select language");
            return; // Ensure execution stops here if no language is selected
        }
        }
    setLoading(true);
    console.log('makeCall initiated', { isReconnect, doctorNotAvailable });
    dispatch(clearFirebaseData());
 
 
    try {
      const doctorId = isReconnect && !doctorNotAvailable ? data.doctorId :
        console.log('makeCall doctorId:', doctorId);
       const campId = await AsyncStorage.getItem('campId');
       console.log("campid:",campId);
       const response = await campQueApi(patientId, visitId, campId, selectedLanguage);

      //const response = await campQueApi(patientId, visitId, campId, );
      console.log('makeCall response:', response);
 
      setLoading(false);
 
      if (!response.available && !response.waiting) {
        setDisabledReConnect(false);
        setReconnect(true);
        setStartVideoCall(false);
        setDoctorNotAvailable(true);
        console.log("doctor not available");
        setWaiting(false);
      } else if (response.available && response.waiting) {
        setDisabledWaitingReConnect(false);
        setWaiting(true);
        setStartVideoCall(true);
        setReconnect(false);
        setDoctorNotAvailable(false);
        setEnableReconnect(false);
        console.log("doctor are busy");
      } else if (response.available && !response.waiting) {
        setSeconds(90);
        setTimerRunning(true);
        setStartVideoCall(true);
        setReconnect(false);
        setDoctorNotAvailable(true);
        setWaiting(false);
   
      }
    } catch (error) {
      setLoading(false);
      setDisabledReConnect(false);
      Alert.alert(
        'Error',
        'Some problem occurred, please try again',
        [
          {
            text: 'OK',
            onPress: () => console.log('OK Pressed')
          }
        ],
        { cancelable: false }
      );
      console.error('Error in makeCall:', error);
    }
 
  };
  const reConnectCall = () => {
    setDisabledReConnect(true);
    makeCall(true);
 
  }
  const back = () => {
    // Reset states
    setReconnect(false);
    setStartVideoCall(false);
    setDoctorNotAvailable(false);
    setLoading(false);
    setWaiting(false);
    setEnableReconnect(false);
    setDisabledReConnect(false);
  }
  const waitingReConnectCall = () => {
    setDisabledWaitingReConnect(true);
    makeCall(true);
 
  }
  const translateSelection =(value)=>{
    setEnableTranslation(value);
    if(!value){
     setSelectedLanguage(null);
    }
   }
 
 
  const renderLoader = () => loading && (
    <LoadingScreen/>
    // <View style={styles.loadingContainer}>
    //   <ActivityIndicator size="large" color="black" />
    //   <Text style={styles.loaderText}>{t('connecting')}</Text>
    // </View>
  );
 
  const renderVideoCallConnectingScreen = () => startVideoCall && !reconnect && !loading && !isWaiting && doctorNotAvailable && (
     <ImageBackground
       source={require('../assets/homeBack.jpg')} // Background image for the whole screen
       style={styles.startScreenContainer}
     >
     <TouchableOpacity style={{
        position: 'absolute',
        top: 60,      // Distance from the bottom edge of the screen
        left: 30     // Distance from the right edge of the screen
      }}
                        onPress={back}
      >
             <Image
            source={require('../assets/back-button.png')}
            style={{ width: 30, height: 30, marginRight: 10
            }}
        />
      </TouchableOpacity>
 
         <View style={styles.circleContainer2}>
           {/* Rotating Background Image */}
           <Animated.Image
             source={require('../assets/timer_background.png')} // Rotating image
             style={[
               styles.circleImage,
               {
                 transform: [{
                   rotate: rotation.interpolate({
                     inputRange: [0, 360],
                     outputRange: ['0deg', '360deg'],
                   })
                 }]
               }
             ]}
           />
 
          
         </View>
 
 
 
       {/* Timer Label */}
       <Text style={styles.timerLabel}>Checking the doctor's availability</Text>
       <Text style={styles.timerStatus}>We will connect shortly...</Text>
     </ImageBackground>
  
  );
 
  const renderReconnectVideoCallScreen = () => !startVideoCall && !loading && reconnect && (
  <ImageBackground
          source={require('../assets/homeBack.jpg')}
          style={styles.startScreenContainer}
        >
 
        <View style={styles.iconContainer}>
        <Image
          source={require('../assets/stethoscope.png')} // Add your stethoscope image here
          style={styles.icon}
        />
      </View>
     
      {/* Doctor Status */}
      <Text style={styles.statusText}>Doctor</Text>
      <Text style={styles.unavailableText}>Unavailable</Text>
 
      {/* Reconnect Button */}
      <TouchableOpacity style={styles.reconnectButton} onPress={() => reConnectCall()}
               disabled={disabledReConnect}
               >
        <Text style={styles.buttonText}>     { t('reconnect')  }  </Text>
      </TouchableOpacity>
    
      </ImageBackground>
  );
 
  const renderStartVideoCallScreen = () => !reconnect && !startVideoCall && !loading && (
     <ImageBackground
          source={require('../assets/homeBack.jpg')}
          style={styles.startScreenContainer}
        >
          <ScrollView contentContainerStyle={styles.scrollViewContent}>
 
          {/* Connecting Text */}
          <Text style={styles.connectingText}>{t('connect_to_doctor')}</Text>
          {/* <Animated.Image
              source={require('../assets/pill.png')}  // Replace with the actual image URL
              style={[{height:50,width:50,marginStart:400}, { transform: [{ scale: scaleAnim }] }]}  // Apply scaling animation
            /> */}
          {/* Circular Container for the doctor's image */}
          <View style={styles.circleContainer}>
            {/* Animated Image */}
            <Animated.Image
              source={require('../assets/doctor_connect.png')}  // Replace with the actual image URL
              style={[styles.doctorImage, { transform: [{ scale: scaleAnim }] }]}  // Apply scaling animation
            />
          </View>
          {/* <Animated.Image
              source={require('../assets/medical_plus.png')}  // Replace with the actual image URL
              style={[{height:50,width:50,marginStart:-400}, { transform: [{ scale: scaleAnim }] }]}  // Apply scaling animation
            /> */}

<View style={styles.columnDivide}>
                <Text style={styles.inputColor}>TRANSLATOR</Text>
              <View >
                {/* <RadioButton1
                  value={enableTranslation}
                  onValueChange={value => translateSelection(value)}
                /> */}
                <Switch
        onValueChange={(value) =>translateSelection(value)}
        value={enableTranslation}
        trackColor={{ false: "#767577", true: appColor }} // Track color for off/on state
        thumbColor={enableTranslation ? "#f4f4f4" : "#f4f4f4"} // Thumb color
        style={styles.switch} 
        />
              </View>
            </View>
          {/* Show Language Dropdown when 'Yes' is selected */}
          {enableTranslation && (
            <View style={{alignSelf:"center",backgroundColor:appColor,borderRadius:30,width:"40%",marginTop:30}}>
      <Picker
        selectedValue={selectedLanguage} // Ensure this is linked correctly
        onValueChange={(itemValue) => setSelectedLanguage(itemValue)}
        mode="dropdown" // Use 'dropdown' for Android, 'dialog' for iOS
        dropdownIconColor={"black"}
      >
          <Picker.Item label="Select language" value="" style={styles.pickerItem} enabled={false} />

        <Picker.Item label="English" value="en-IN" style={styles.pickerItem} />
        <Picker.Item label="Hindi" value="hi-IN" style={styles.pickerItem}/>
        <Picker.Item label="Bengali" value="bn-IN" style={styles.pickerItem} />
        <Picker.Item label="Gujarati" value="gu-IN" style={styles.pickerItem}/>
        <Picker.Item label="Kannada" value="kn-IN" style={styles.pickerItem}/>
        <Picker.Item label="Malayalam" value="ml-IN" style={styles.pickerItem} />
        <Picker.Item label="Marathi" value="mr-IN"  style={styles.pickerItem}/>
        <Picker.Item label="Tamil" value="ta-IN" style={styles.pickerItem}/>
        <Picker.Item label="Telugu" value="te-IN" style={styles.pickerItem} />
        <Picker.Item label="Urdu" value="ur-IN" style={styles.pickerItem}/>
      </Picker>
    </View>
          )}
          {/* Call Button */}
          <TouchableOpacity style={styles.callButton} onPress={() => { makeCall(false)}}>
            <Image
              source={require('../assets/call.png')}  // Replace with the actual path to your phone icon image
              style={styles.callIcon}
            />
          </TouchableOpacity>
                    </ScrollView>
 
        </ImageBackground>
  
  );
 
  const renderWaitingScreen = () =>
    isWaiting &&
    startVideoCall &&
    !doctorNotAvailable &&
    !reconnect && 
    !loading && (
      <ImageBackground
      source={require('../assets/homeBack.jpg')}style={styles.startScreenContainer}>
 
<View style={styles.iconContainer}>
        <Image
          source={require('../assets/stethoscope.png')} // Add your stethoscope image here
          style={styles.icon}
        />
      </View>
      
      
              {/* <Text style={{fontSize:18,fontWeight:"bold"}}>Doctors are busy please wait for some time</Text> */}
          
              
              <Text style={{fontSize:30,fontWeight:"bold", color: '#3E5C6E'}}>Doctors are busy</Text>
              <Text style={styles.unavailableText}>Please wait for some time</Text>
              

 
        {enableReconnect && (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
            }}>
            <TouchableOpacity
              onPress={() => waitingReConnectCall()}
              disabled={disabledWaitingReConnect}
              style={{width: '40%'}}>
              <View
                style={[
                  styles.reconnectButton1,
                  disabledWaitingReConnect && {backgroundColor: 'grey'}, // Optional: Change button background when disabled
                ]}>
                <Text style={styles.reconnectButtonText}>{t('reconnect')}</Text>
              </View>
            </TouchableOpacity>
 
            {/* <TouchableOpacity
              onPress={handleCancel}
              style={{marginLeft: 10, width: '25%'}}>
              <Image
                source={require('../assets/wrong.png')}
                style={{height: 40, width: 40}}
              />
            </TouchableOpacity> */}
          </View>
        )}
      </ImageBackground>
    );
 
  return (
    <View style={styles.container}>
      {renderStartVideoCallScreen()}
      {renderVideoCallConnectingScreen()}
      {renderReconnectVideoCallScreen()}
      {renderLoader()}
      {renderWaitingScreen()}
    </View>
  );
};
 
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  startScreenContainer: {
    flex:1,
    justifyContent: 'center',
   alignItems:"center"
  },
  disconnectButtonText: {
    color: appColor,
    marginTop: '2%',
    fontWeight: 'bold',
    fontSize: 20,
    marginLeft: '3%',
  },
  inputTitleContainer: {
    alignItems: 'center',
    borderRadius: 5,
    padding: '2%',
  },
  doctorNotAvailableText: {
    fontSize: 18,
    marginTop: 20,
    textAlign: 'center',
    color: 'red',
  },
 
  reconnectButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
  },
  loaderText: {
    marginTop: 10,
    color: 'black',
    fontSize: 23,
  },
  timerText: {
    color: 'black',
    fontSize: 30,  // Adjust the font size as needed
  },
  innerContainer: {
    marginTop: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reconnectButton1: {
    marginTop: 20,
    alignSelf: 'center',
    backgroundColor: appColor,
    width: '100%',
    borderRadius: 6,
    elevation: 2,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  connectingText: {
    fontSize: 50,
    marginBottom: 50,
    color:"#296485",
    alignSelf:"center"
  },
  circleContainer: {
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  doctorImage: {
    width: 300,
    height: 300,
    borderRadius: 60,
  },
  callButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    paddingTop: 30,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: {width: 0, height: 2},
    shadowRadius: 5,
  },
  callIcon: {
    width: 100,
    height: 100,
  },
  circleImage: {
    width: 400,
    height: 400,
    borderRadius: 100,
    position: 'absolute', // Position the image in the background
    top: 0,
    left: 0,
  },
  circleProgress: {
    width: 160,
    height: 160,
    borderRadius: 80,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute', // Position the timer over the image
  },
  timerText: {
    fontSize: 70,
    color: '#fff',
  },
  timerLabel: {
    fontSize: 30,
    marginBottom: 10,
    color:appColor
 
  },
  timerStatus: {
    fontSize: 20,
    color: appColor,
    marginBottom: 40,
  },
  circleContainer2: {
    width: 400,
    height: 400,
    borderRadius: 100,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
    flexDirection: 'row',
    position: 'relative', // To overlay the timer on top of the image
  },
  iconContainer: {
    marginBottom: 20,
  },
  icon: {
    width: 350,
    height: 350,
  },
  statusText: {
    fontSize: 50,
    fontWeight: 'bold',
    color: '#3E5C6E',
  },
  unavailableText: {
    fontSize: 30,
    color: '#3E5C6E',
    marginBottom: 20,
  },
  reconnectButton: {
    backgroundColor: appColor,
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 25,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
   
    // Elevation for Android (controls shadow depth)
    elevation: 5, // Gives the button a 3D shadow effect
   
    // Optional: Adding border for a more refined 3D effect
    borderWidth: 2,
    borderColor: '#ddd', // Border color for a more realistic 3D look
  },
  buttonText: {
    fontSize: 18,
    color: '#fff',
  },
  scrollViewContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 40,
  },
  columnDivide: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf:"center",
    marginTop: 20,
  },
  inputColor: {
    fontSize: 20,
    color:"#296485",
    fontWeight:"bold"
  },
  switch: {
    transform: [{ scaleX: 1.0 }, { scaleY: 1.0 }], // Increase width & height
    shadowColor: "#000",
    shadowOffset: { width: 3, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8, // 3D effect on Android
    marginStart:10
  },
  pickerItem: {
    backgroundColor: "white", // Background color of dropdown items (may not always apply)
    color: "black",
    borderRadius: 10
  },
});
 
export default CampQueComponent;
 