import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, StyleSheet, Modal, ActivityIndicator } from 'react-native';
import Background from './Background';
import { appColor, darkgreen, red } from './assets/colors';
import Field from './Field';
import Btn from './Btn';
import { AUTH_SESSION_OPEN, AUTH_SUCCESS, AUTH_FAILURE, AUTH_UNAUTHORISED } from './assets/constants';
import Snackbar from 'react-native-snackbar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { loginUser } from './ApiService';
import SuccessScreen from './SuccessScreen';
import messaging from '@react-native-firebase/messaging';
import checkNetworkConnectivity from "./utils/NetworkUtils";
import NetInfo from "@react-native-community/netinfo"; // Import Firebase Messaging
import LoadingScreen from './Loading';
import { useNavigation } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import { setMedibuddyEnabled } from './store/slices/PermissionSlice';


// Move storeData outside of the Login component
const storeData = async (dataToStore) => {
  try {
    // Convert the data to a JSON string before storing
    const jsonString = JSON.stringify(dataToStore);
    await AsyncStorage.setItem('loginResponseEntityToken', dataToStore.token);
    await AsyncStorage.setItem('loginInfo', jsonString);
    await AsyncStorage.setItem('isLoggedIn', '1');
    await AsyncStorage.setItem('doctorId', '');
    await AsyncStorage.setItem('isFirstTimeLaunch', 'true');


    console.log('Data stored successfully');
  } catch (error) {
    console.error('Error storing data:', error);
  }
};

const Login = (props) => {

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  // const [regId, setRegId] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);  //for setting password visible
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [isLoading, setIsLoading] = useState(false);


  const [deviceId, setDeviceId] = useState('33fdc0e5b531e669');
  const [deviceModel, setDeviceModel] = useState('RMX2061');
  const [mobileIpAddress, setMobileIpAddress] = useState('192.168.1.54');
  const [mobileLastLocation, setMobileLastLocation] = useState('17.4500963,78.3811002');
  const [mobileVersion, setMobileVersion] = useState('1.0.0');
  const [isModalVisible, setModalVisible] = useState(false);

  const [selectedLanguage, setSelectedLanguage] = useState(null);

  const navigation = useNavigation();
  const dispatch=useDispatch();
  // Add other state variables for remaining parameters

  const togglePasswordVisibility = () => {
    setIsPasswordVisible(!isPasswordVisible);
  };

  const selectLanguage = (language) => {
    setSelectedLanguage(language);
    closeModal();
  };

  const openModal = () => {
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
  };

  const handleLogin = async (regId) => {
    try {

      setIsLoading(true);

      // const requestBody = {
      //   username: username,
      //   password: password,
      //     regId: regId,
      //   //   deviceId: deviceId,
      //   //   deviceModel: deviceModel,
      //   // //   mobileIpAddress: mobileIpAddress,
      //   // //   mobileLastLocation: mobileLastLocation,
      //   //   mobileVersion: mobileVersion,
      //   // Add other parameters as needed
      // };

      if (!username.trim()) {
        // Check if username or password is empty
        Snackbar.show({
          text: 'Please enter the Username',
          duration: Snackbar.LENGTH_LONG,
          backgroundColor: red,
        });
        return;
      } else if (!password) {
        Snackbar.show({
          text: 'Please enter the Password',
          duration: Snackbar.LENGTH_LONG,
          backgroundColor: red,
        });
        return;
      }

      // Make an API call using Axios with the request body
      const response = await loginUser(username, password, regId);
      if (response.status == 200) {
        const responseData = response.data;
        console.log("responseData:-",responseData);
        switch (responseData.status) {
          case AUTH_SUCCESS:
            let hasValidDesignation = responseData.ulbList.some(ulb => ulb.designationId === 3);
            
            dispatch(setMedibuddyEnabled(responseData?.modules.includes("Medibuddy_Client")));
            await storeData(responseData);

            if (hasValidDesignation) {

              setShowSuccessMessage(true);
              // setTimeout(() => {
              //   setShowSuccessMessage(false);
              //   props.navigation.replace('HomePage2');
              // }, 2500);
            } else {
              Snackbar.show({
                text: 'Invalid Access',
                duration: Snackbar.LENGTH_LONG,
                backgroundColor: red,
              });
            }
            break;
          case AUTH_FAILURE:
            Snackbar.show({
              text: 'Some problem occurred.. Please try after some time..',
              duration: Snackbar.LENGTH_LONG,
              backgroundColor: red,
            });
            break;
          case AUTH_UNAUTHORISED:
            Snackbar.show({
              text: 'Invalid User Name or Password',
              duration: Snackbar.LENGTH_LONG,
              backgroundColor: red,
            });
            break;
          case AUTH_SESSION_OPEN:
             hasValidDesignation = responseData.ulbList.some(ulb => ulb.designationId === 3);

            if(hasValidDesignation){
              Snackbar.show({
                text: 'User already logged in',
                duration: Snackbar.LENGTH_LONG,
                backgroundColor: red,
              });
            }else{
              Snackbar.show({
                text: 'Invalid Access',
                duration: Snackbar.LENGTH_LONG,
                backgroundColor: red,
              });
            }

            break;
          default:
            console.error('Login:', 'An unexpected error occurred.');
            break;
        }
      } else {
        Snackbar.show({
          text: 'Invalid login',
          duration: Snackbar.LENGTH_LONG,
          backgroundColor: red,
        });
      }
    } catch (err) {
      Snackbar.show({
        text: 'Some problem occurred.... Please try after some time..',
        duration: Snackbar.LENGTH_LONG,
        backgroundColor: red,
      });
      console.error('Login:', err.message);
    } finally {
      setIsLoading(false);
    }
  };


  // ...

  const getFCMToken = async () => {
    try {

      const isConnected = await checkNetworkConnectivity();
      if (!isConnected) {
          Snackbar.show({
              text: 'No internet connection. Please check your network settings.',
              duration: Snackbar.LENGTH_LONG,
              backgroundColor: red,
          });
          return;
      }

      const fcmToken = await messaging().getToken();
      // setRegId(fcmToken)
      if (fcmToken) {
        console.log('FCM Token:', fcmToken);
        handleLogin(fcmToken);
        // You can save or use the FCM token as needed
      } else {
        console.log('No FCM Token received');
      }
    } catch (error) {
      console.error('Error getting FCM Token:', error);
    }
  };

  // Call the function to get the FCM Token
  // getFCMToken();

  return (
    <View style={{ flex: 1 }}>
      {isLoading ? (
        // Show a loading indicator while loading
    <LoadingScreen/>
      ) :
        showSuccessMessage ? (
          <SuccessScreen label1="Welcome" label2="Login Success"
          onNavigate={() => {
            navigation.replace('HomePage2');  
    }} />        ) : (
          <View style={{ flex: 1, backgroundColor: appColor, width: '100%', height: '100%' }}>

            {/* Your other UI components */}

            <View style={{ alignItems: 'center', width: '100%', height: '30%', alignSelf: 'center' }}>
              <Image source={require('./assets/reach.png')} style={{ height: '100%', width: '55%', marginTop: '25%', alignSelf: 'center' }} />
            </View>
            <View style={{ height: '70%' }}>

              <View style={{ backgroundColor: 'white', height: '100%', width: '100%', alignItems: 'center', borderTopLeftRadius: 15, borderTopRightRadius: 15 }}>
                <Text style={{ fontSize: 30, fontWeight: 'bold', color: appColor, marginTop: '20%' }}>Welcome Back </Text>
                <Text style={{ fontSize: 19, fontWeight: 'bold', color: "grey", marginBottom: 20 }}>Login to your account </Text>
                <Field placeholder="Username/Email"
                  onChangeText={(text) => setUsername(text.trim())}
                  value={username}
                />

                <View style={{ flexDirection: 'row', alignItems: 'center', width: '78%', position: 'relative' }}>
                  <TextInput
                    placeholder="Password"
                    secureTextEntry={!isPasswordVisible}
                    onChangeText={(text) => setPassword(text)}
                    value={password}
                    style={{
                      borderRadius: 100,
                      color: appColor,
                      padding: '6%',
                      backgroundColor: 'rgb(220,220,220)',
                      marginVertical: 10,
                      flex: 1,
                    }}
                    placeholderTextColor={appColor}
                  />
                  <TouchableOpacity onPress={togglePasswordVisibility} style={{
                    position: 'absolute',
                    right: 15,
                    top: '50%',
                    transform: [{ translateY: -10 }], // Center the icon vertically
                  }}>
                    <Image
                      source={
                        isPasswordVisible
                          ? require('./assets/open_eye.png')
                          : require('./assets/close_eye.png')
                      }
                      style={{ width: 20, height: 20, marginRight: 10 }}
                    />
                  </TouchableOpacity>
                </View>

                <View style={{ alignItems: 'flex-end', paddingRight: 16, width: '78%', marginBottom: '10%' }}>
                  <Text style={{ color: appColor, fontWeight: 'bold', fontSize: 16 }}>forgot password?</Text>

                </View >

                <Btn bgColor={appColor} textColor='white' btnLabel="Log In" Press={getFCMToken} />
                {/* <View style={{ display: 'flex' }}>
                <Text style={{ fontWeight: 'bold', fontSize: 16 }}>Don't have an account?..............</Text>

              </View> */}
              </View>
            </View>

          </View>
        )}
    </View>

  );

};

const styles = StyleSheet.create({

  languageIcon: {
    alignItems: 'flex-end',
    width: '95%',
    height: '10%',
    justifyContent: 'flex-end',
    marginRight: 20,
    marginTop: 10,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: 200,
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 10,
  },
  languageText: {
    fontSize: 18,
    marginVertical: 10,
    textAlign: 'center',
    color: appColor,
  },
  closeButton: {
    fontSize: 20,
    color: 'red',
    textAlign: 'center',
    marginTop: 10,
    fontWeight: 'bold'
  },
  selectedLanguage: {
    color: 'white' // Adjust the margin as needed
  },
})

export default Login;
