import React, { useEffect, useRef } from 'react';
import { Alert, LogBox } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Login from './src/Login';
import HomePage from './src/HomePage';
import Splash from './src/Splash';
import WelcomeScreen from './src/WelcomeScreen';
import { Provider, useDispatch } from 'react-redux';
import store from './src/store/slices/Store';
import patientRegistration from './src/PatientRegistration';
import videoConsult from './src/VideoConsultation';
import UserDetailsForm from './src/UserDetailsForm';
import PreliminaryHealthQue from './src/PreliminaryHealthQue';
import VitalsForm from './src/VitalsForm';
import PatientComponent from './src/PatientComponent';
import ReConsultation from './src/ReConsultation';
import Scan from './src/Scan';
import FaceDetection from './src/FaceDetection';
import PatientView from './src/PatientView';
import QueComponent from './src/QueComponent';
import PrintOutScreen from './src/PrintOutScreen';
import { campConnectToDoctor, campReConnectToDoctor, campWaitingPatientNotify, connectToDoctor, connectToSpecialDoctor, reConnectToDoctor, reConnectToSpecialDoctor, waitingPatientNotify } from './src/store/slices/FireBaseUpdateSlice';
import BaseUrlScreen from './src/BaseUrlScreen';
import SensorScreen from './src/SensorScreen';
import BasicHealthCheckup from './src/BasicHealthChekup';
import TemperatureScreen1 from './src/TemperatureScreen1';
import SensorVitals from './src/SensorVitals' ;
import BloodPressureScreen from './src/BloodPressureScreen';
import KioskSetupScreen from './src/KioskSetupScreen';
import Glucose from './src/Glucose';
import PathLabTests from './src/PathLabTests';
import TestOrderSummaryScreen from './src/TestOrderSummaryScreen';
import ECGScreen from './src/ECGScreen';
import PatientWaitingList from './src/PatientWaitingList';
import HomePage2 from './src/HomePage2';

import OpenPDF from './src/OpenPDF';
import DoctorFeedBackScreen from './src/DoctorFeedBackScreen';

import ScanDeviceScreen from './src/ScanDeviceScreen';
import OmronAddDevicesScreen from './src/OmronAddDevicesScreen';
import OmronSupportedDeviceList from './src/OmronSupportedDeviceList';
import Pairing7361T from './src/Pairing7361T';
import Pairing7600T from './src/Pairing7600T';
import PDisplay7600T from './src/PDisplay7600T';
import RegistrationCompleted from './src/RegistrationCompleted';
import AddDevice from './src/AddDevice';
import BpDeviceScreen from './src/BpDeviceScreen';
import Payment from './src/Payment';
import ProcessPayment from './src/paymentGateway/ProcessPayment';
import AvailableDoctor from './src/AvailableDoctor';
import RazorPayQRGeneration from './src/paymentGateway/RazorPayQRGeneration';
import PaymentOptions from './src/paymentGateway/PaymentOptions';
import LabTestOrder from './src/LabTestOrder';
import PaymentSuccess from './src/paymentGateway/PaymentSuccess';
import ModeOfService from './src/paymentGateway/ModeOfService';
import ProceedForConsultation from './src/ProceedForConsultation';
import HeightScreen from './src/HeightScreen';
import GlucoseScreen from './src/glucose/GlucoseScreen';
import GlucoseScanningDeviceScreen from './src/glucose/GlucoseScanningDeviceScreen';
import GlucoseConnectDeviceScreen from './src/glucose/GlucoseConnectDeviceScreen';
import GlucosePairingScreen from './src/glucose/GlucosePairingScreen';
import SettingsScreen from './src/SettingsScreen';
import AliveCorKardiaECG from './src/aliveCorECG/AliveCorKardiaECG';
import SampleVideoCall from './src/SampleVideoCall';
import PatientMapView from './src/PatientMapView';
import Consultation from './src/Consultation';
import MapWaitingQue from './src/MapWaitingQue';
import Print from './src/PrintScreen';
import PrintScreen from './src/PrintScreen';
import CallDisconnectScreen from './src/CallDisconnectScreen';
import CustomHeader from './src/CustomHeader';
import SpO2Bluetooth from './src/spo2/SpO2Bluetooth';
import SpO2ConnectDeviceScreen from './src/spo2/SpO2ConnectDeviceScreen';
import SpO2ScanningDeviceScreen from './src/spo2/SpO2ScanningDeviceScreen';
import SpO2Screen from './src/SpO2Screen';

import FaceDetectionCamera from './src/FaceDetectionCamera';
 
import KioskCheckList from './src/KioskCheckList';
import RegistrationScreen from './src/RegistrationScreen';
import AiRegisteredPatientsScreen from './src/AiRegisteredPatientsScreen';
import SuccessScreen2 from './src/SuccessScreen2';


import BookingScreen from './src/specialConsultation/BookingScreen';
import BookingPatientsSlotsList from './src/specialConsultation/BookingPatientsSlotsList';
import BookingCallConnectComponent from './src/specialConsultation/BookingCallConnectComponent';
import SpecialistVideoCallComponent from './src/specialConsultation/SpecialistVideoCallComponent';
import BookingModuleScreen from './src/specialConsultation/BookingModuleScreen';
import SpecialistCallDisconnectScreen from './src/specialConsultation/SpecialistCallDisconnectScreen';
import SpeechTranslation from './src/SpeechTranslation';
import CampModeScreen from './src/campModeConsultation/CampModeScreen';
import CampQueComponent from './src/campModeConsultation/CampQueComponent';
import CampVideoConsultation from './src/campModeConsultation/CampVideoConsultation';
import CampCallDisconnectScreen from './src/campModeConsultation/CampCallDisconnectScreen';

import WeightScaleBluetooth from './src/weightScale/WeightScaleBluetooth';
import WeightScaleConnectDeviceScreen from './src/weightScale/WeightScaleConnectDeviceScreen';
import WeightScaleScanningDeviceScreen from './src/weightScale/WeightScaleScanningDeviceScreen';
//import TemperatureScreen from './src/TemperatureScreen';
import TemperatureScreen from './src/tempetature/TemperatureScreen';
import TemperatureConnectDeviceScreen from './src/tempetature/TemperatureConnectDeviceScreen';
import TemperatureScanningDeviceScreen from './src/tempetature/TemperatureScanningDeviceScreen'; 
import VideoPlayerScreen from './src/VideoPlayerScreen';
import PreReconsultation from './src/PreRecosultation';
import VitalPatientComponent from './src/VitalPatientComponent';

import SensorVitalsDemo from './src/checkList/SensorVitals';
import CheckList from './src/checkList/CheckList';
import PreCampConsultation from './src/campModeConsultation/PreCampCosultation'
import {triggerEcgNotification} from "./src/store/slices/TwelveLeadEcgSlice"
import MedibuddyStackNavigator from "./src/navigations/MedibuddyStackNavigator";



// Ignore all log notifications
LogBox.ignoreAllLogs(true);
const Stack = createNativeStackNavigator();
function App() {
  const navigationContainerRef = useRef();
  const dispatch=useDispatch();
  useEffect(() => {
    const refreshToken = messaging().onTokenRefresh((newToken) => {
      // Send the newToken to your server for updating
      console.log('FCM Token refreshed:', newToken);
    });

    const unsubscribe = messaging().onMessage(async (remoteMessage) => {
      console.log('fire base recieved',remoteMessage);
      const type=remoteMessage.data.type
      const data =remoteMessage.data;

       const notificationType = remoteMessage?.notification?.body;

      if(type=='Connect Doctor'){
        console.log('fire base tyepe',type);
        dispatch(connectToDoctor({data}));
      }else if(type=='Reconnect Doctor'){
        console.log('fire base type',type);
        dispatch(reConnectToDoctor({data}));
      } else if(type=='Waiting time over'){
        console.log('fire base type',type);
        dispatch(waitingPatientNotify({data}));
      } 
      else if(type=='Specialist Doctor Connect'){
        console.log('fire base type',type);
        dispatch(connectToSpecialDoctor({data}));
      } 
      else if(type=='Reconnect Specialist Doctor'){
        console.log('fire base type',type);
        dispatch(reConnectToSpecialDoctor({data}));
      }
      else if(type=='Camp Connect Doctor'){
        console.log('fire base tyepe',type);
        dispatch(campConnectToDoctor({data}));
      }else if(type=='Camp Reconnect Doctor'){
        console.log('fire base type',type);
        dispatch(campReConnectToDoctor({data}));
      } else if(type=='Camp Waiting time over'){
        console.log('fire base type',type);
        dispatch(campWaitingPatientNotify({data}));
      }
      
      else if(type=='MOBILE FORCED LOGOUT') {
        console.log('fire base type',type);

        Alert.alert(
          'Forced Logout',
          'You have been logged out due to a forced logout.',
          [
            {
              text: 'OK',
              onPress: () => {
                if (navigationContainerRef.current) {
                  navigationContainerRef.current.navigate('Login');
              }
              },
            },
          ],
          { cancelable: false }
        );

      }
      else if(notificationType.includes('ecgPdfSaved'))
      {
        console.log("my patient id: ",data);
         dispatch(triggerEcgNotification(data.patientId))
      }

    });

 // Return a combined cleanup function
 return () => {
  refreshToken(); // Clean up token refresh listener
  unsubscribe();  // Clean up onMessage listener
};
  }, []);

  return (
    <Provider store={store}>

      <NavigationContainer ref={navigationContainerRef}>
        <Stack.Navigator initialRouteName="Splash" screenOptions={{ headerShown: false ,header: () => <CustomHeader  showBackButton={true} />,
        }}>
          <Stack.Screen name="Splash" component={Splash} />
          <Stack.Screen name="Login" component={Login} />
          <Stack.Screen name="Home" component={HomePage} />
          <Stack.Screen name="HomePage2" component={HomePage2} />
          <Stack.Screen name="form" component={patientRegistration} />
          <Stack.Screen name="UserDetailsForm" component={UserDetailsForm} options={{ headerShown: true , title: 'Patient Details Form'  }} />
          <Stack.Screen name="vitals" component={VitalsForm} options={{ headerShown: true }} />
          <Stack.Screen name="video" component={videoConsult} options={{ headerShown: false }} />
          <Stack.Screen name="PreliminaryHealthQue" component={PreliminaryHealthQue} options={{ headerShown: true , title: 'Preliminary Health Details' }} />
          <Stack.Screen name="WelcomeScreen" component={WelcomeScreen} />
          <Stack.Screen name="ReConsultation" component={ReConsultation} options={{ headerShown: true }} />
          <Stack.Screen name="Scan" component={Scan} options={{ headerShown: true }} />
          <Stack.Screen name="PatientView" component={PatientView} options={{ headerShown: true }} />
          <Stack.Screen name="FaceDetection" component={FaceDetection} options={{ headerShown: true , unmountOnBlur: true}} />
          <Stack.Screen name="PatientComponent"  component={PatientComponent} options={{ headerShown: true }}/>

          <Stack.Screen name="QueComponent" component={QueComponent} options={{ headerShown: true }} />
          <Stack.Screen name="PrintOutScreen" component={PrintOutScreen} options={{ headerShown: false }} />
          <Stack.Screen name="BaseUrlScreen" component={BaseUrlScreen} options={{ headerShown: false }} />
          <Stack.Screen name="SensorScreen" component={SensorScreen} options={{ headerShown: true }} />
          <Stack.Screen name="BasicHealthCheckup" component={BasicHealthCheckup} options={{ headerShown: true }} />
          <Stack.Screen name="SensorVitals" component={SensorVitals} options={{ headerShown: false }} />
          <Stack.Screen name="BloodPressureScreen" component={BloodPressureScreen} options={{ headerShown: false }} />
          <Stack.Screen name="KioskSetupScreen" component={KioskSetupScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Glucose" component={Glucose} options={{ headerShown: false }} />
          <Stack.Screen name="OpenPDF" component={OpenPDF} options={{ headerShown: false }} />
          <Stack.Screen name="PathLabTests" component={PathLabTests} options={{ headerShown: false }} />
          <Stack.Screen name="TestOrderSummaryScreen" component={TestOrderSummaryScreen} options={{ headerShown: false }} />
          <Stack.Screen name="ECGScreen" component={ECGScreen} options={{ headerShown: false }} />
          <Stack.Screen name="DoctorFeedBackScreen" component={DoctorFeedBackScreen} options={{ headerShown: true }} />
          <Stack.Screen name="ScanDeviceScreen" component={ScanDeviceScreen} options={{ headerShown: true }} />
          <Stack.Screen name="OmronAddDevicesScreen" component={OmronAddDevicesScreen} options={{ headerShown: true }} />
          <Stack.Screen name="OmronSupportedDeviceList" component={OmronSupportedDeviceList} options={{ headerShown: true }} />
          <Stack.Screen name="Pairing7361T" component={Pairing7361T} options={{ headerShown: true }} />
          <Stack.Screen name="Pairing7600T" component={Pairing7600T} options={{ headerShown: true }} />
          <Stack.Screen name="PDisplay7600T" component={PDisplay7600T} options={{ headerShown: true }} />
          <Stack.Screen name="RegistrationCompleted" component={RegistrationCompleted} options={{ headerShown: true }} />
          <Stack.Screen name="AddDevice" component={AddDevice} options={{ headerShown: true ,title:'Blood Pressure'}} />
          <Stack.Screen name="BpDeviceScreen" component={BpDeviceScreen} options={{ headerShown: true }} />
          <Stack.Screen name="HeightScreen" component={HeightScreen} options={{ headerShown: true }} />
          <Stack.Screen name="LabTestOrder" component={LabTestOrder} options={{ headerShown: true }} />
          <Stack.Screen name="GlucoseScreen" component={GlucoseScreen} options={{ headerShown: true }} />
          <Stack.Screen name="GlucoseScanningDeviceScreen" component={GlucoseScanningDeviceScreen} options={{ headerShown: true }} />
          <Stack.Screen name="GlucoseConnectDeviceScreen" component={GlucoseConnectDeviceScreen} options={{ headerShown: true,title:'Glucose' }} />
          <Stack.Screen name="GlucosePairingScreen" component={GlucosePairingScreen} options={{ headerShown: true }} />
          <Stack.Screen name="SettingsScreen" component={SettingsScreen} options={{ headerShown: false }}  />
          <Stack.Screen name="Payment" component={Payment} options={{ headerShown: true }} />
          <Stack.Screen name="ProcessPayment" component={ProcessPayment} options={{ headerShown: true }} />
          <Stack.Screen name="RazorPayQRGeneration" component={RazorPayQRGeneration} options={{ headerShown: true }} />
          <Stack.Screen name="PaymentOptions" component={PaymentOptions} options={{ headerShown: true }} />
          <Stack.Screen name="AvailableDoctor" component={AvailableDoctor} options={{ headerShown: true }} />
          <Stack.Screen name="PaymentSuccess" component={PaymentSuccess} options={{ headerShown: true }} />
          <Stack.Screen name="ModeOfService" component={ModeOfService} options={{ headerShown: true }} />
          <Stack.Screen name="ProceedForConsultation" component={ProceedForConsultation} options={{ headerShown: true }} />
          <Stack.Screen name="AliveCorKardiaECG" component={AliveCorKardiaECG} options={{ headerShown: false }} />
          <Stack.Screen name="PatientWaitingList" component={PatientWaitingList} options={{ headerShown: true }} />
          <Stack.Screen name="SampleVideoCall" component={SampleVideoCall} options={{ headerShown: false }} />
          <Stack.Screen name="PatientMapView" component={PatientMapView} options={{ headerShown: true }} />
          <Stack.Screen name="Consultation" component={Consultation} options={{ headerShown: true }} />
          <Stack.Screen name="MapWaitingQue" component={MapWaitingQue} options={{ headerShown: true }} />
          <Stack.Screen name="PrintScreen" component={PrintScreen} options={{ headerShown: false }} />
          <Stack.Screen name="CallDisconnectScreen" component={CallDisconnectScreen} options={{ headerShown: true }} />
          <Stack.Screen name="SpO2Bluetooth" component={SpO2Bluetooth} options={{ headerShown: true }} />
          <Stack.Screen name="SpO2ConnectDeviceScreen" component={SpO2ConnectDeviceScreen} options={{ headerShown: true }} />
          <Stack.Screen name="SpO2ScanningDeviceScreen" component={SpO2ScanningDeviceScreen} options={{ headerShown: true }} />
          <Stack.Screen name="SpO2Screen" component={SpO2Screen} options={{ headerShown: true }} />
          <Stack.Screen name="FaceDetectionCamera" component={FaceDetectionCamera} options={{ headerShown: false }} />
          <Stack.Screen name="KioskCheckList" component={KioskCheckList} options={{ headerShown: false }} />
          <Stack.Screen name="RegistrationScreen" component={RegistrationScreen} options={{ headerShown: true }} />
          <Stack.Screen name="AiRegisteredPatientsScreen" component={AiRegisteredPatientsScreen} options={{ headerShown: false }} />
          <Stack.Screen name="BookingScreen" component={BookingScreen} options={{ headerShown: false }} />
          <Stack.Screen name="BookingPatientsSlotsList" component={BookingPatientsSlotsList} options={{ headerShown: false }} />
          <Stack.Screen name="BookingCallConnectComponent" component={BookingCallConnectComponent} options={{ headerShown: false }} />
          <Stack.Screen name="SpecialistVideoCallComponent" component={SpecialistVideoCallComponent} options={{ headerShown: false }} />
          <Stack.Screen name="BookingModuleScreen" component={BookingModuleScreen} options={{ headerShown: false }} />
          <Stack.Screen name="SpecialistCallDisconnectScreen" component={SpecialistCallDisconnectScreen} options={{ headerShown: false }} />
          <Stack.Screen name="SuccessScreen2" component={SuccessScreen2} options={{ headerShown: false }} />
          <Stack.Screen name="SpeechTranslation" component={SpeechTranslation} options={{ headerShown: false }} />
          <Stack.Screen name="CampModeScreen" component={CampModeScreen} options={{ headerShown: false }} />

          <Stack.Screen name="CampQueComponent" component={CampQueComponent} options={{ headerShown: true }} />
          <Stack.Screen name="CampVideoConsultation" component={CampVideoConsultation} options={{ headerShown: false }} />
          <Stack.Screen name="CampCallDisconnectScreen" component={CampCallDisconnectScreen} options={{ headerShown: false }} />
          <Stack.Screen name="WeightScaleBluetooth" component={WeightScaleBluetooth} options={{ headerShown: true }} />
          <Stack.Screen name="WeightScaleConnectDeviceScreen" component={WeightScaleConnectDeviceScreen} options={{ headerShown: true }} />
          <Stack.Screen name="WeightScaleScanningDeviceScreen" component={WeightScaleScanningDeviceScreen} options={{ headerShown: true }} />
          <Stack.Screen name="TemperatureScreen" component={TemperatureScreen} options={{ headerShown: true }} />
          <Stack.Screen name="TemperatureConnectDeviceScreen" component={TemperatureConnectDeviceScreen} options={{ headerShown: true }} />
          <Stack.Screen name="TemperatureScanningDeviceScreen" component={TemperatureScanningDeviceScreen} options={{ headerShown: true }} />
          <Stack.Screen name="PreReconsultation" component={PreReconsultation} options={{ headerShown: false }} />
          <Stack.Screen name="VitalPatientComponent" component={VitalPatientComponent} options={{ headerShown: true }} />
          <Stack.Screen name="VideoPlayerScreen" component={VideoPlayerScreen} options={{ headerShown: false }} />
          <Stack.Screen name="SensorVitalsDemo" component={SensorVitalsDemo} options={{ headerShown: false }} />
          <Stack.Screen name="CheckListScreen" component={CheckList} options={{ headerShown: true }} />
          <Stack.Screen name="PreCampConsultation" component={PreCampConsultation} options={{ headerShown: false }} />
          <Stack.Screen name="MedibuddyStackNavigator" component={MedibuddyStackNavigator} options={{ headerShown: false }} />
        </Stack.Navigator>
      </NavigationContainer>
    </Provider>
  );
}

export default App;
