import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, ActivityIndicator } from 'react-native';
import { appColor, red } from './assets/colors';
import Field from './Field';
import Snackbar from 'react-native-snackbar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SuccessScreen from './SuccessScreen';
import messaging from '@react-native-firebase/messaging'; // Import Firebase Messaging
import NetInfo from '@react-native-community/netinfo'; // Import NetInfo
import { clearKioskSetupData, kioskSetup } from './store/slices/KioskSetupSlice';
import { useDispatch, useSelector } from 'react-redux';
import FailureScreen from './FailureScreen';

const KioskSetupScreen = (props) => {
    const [kioskId, setKioskId] = useState('');
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const [showSuccessMessage, setShowSuccessMessage] = useState(false);
    const isLoading = useSelector((state) => state.kioskSetup.isLoading);
    const kioskSetupResponse = useSelector((state) => state.kioskSetup.kioskSetupData);
    const isSuccess = useSelector((state) => state.kioskSetup.isSuccess);
    const isError = useSelector((state) => state.kioskSetup.isError);
    const dispatch = useDispatch();

    const getFCMToken = async () => {
        if (!kioskId) {
            Snackbar.show({
                text: 'Please enter the Kiosk Id',
                duration: Snackbar.LENGTH_LONG,
                backgroundColor: red,
            });
            return;
        }

        try {
            const state = await NetInfo.fetch();
            if (!state.isConnected) {
                Snackbar.show({
                    text: 'No internet connection. Please check your network settings.',
                    duration: Snackbar.LENGTH_LONG,
                    backgroundColor: red,
                });
                return;
            }
                        handleLogin();

            // const fetchToken = async () => {
            //     try {
            //         const fcmToken = await messaging().getToken();
            //         if (fcmToken) {
            //             console.log('FCM Token:', fcmToken);
            //             handleLogin(fcmToken);
            //         } else {
            //             console.log('No FCM Token received');
            //         }
            //     } catch (error) {
                   
            //             Snackbar.show({
            //                 text: 'Failed to get FCM Token. Please try again later.',
            //                 duration: Snackbar.LENGTH_LONG,
            //                 backgroundColor: red,
            //             });
                    
            //     }
            // };

            // fetchToken();
        } catch (error) {
            console.error('Error getting FCM Token:', error);
        }
    };

    const handleLogin = async () => {
        try {
         await dispatch(kioskSetup(kioskId));

        } catch (err) {
            Snackbar.show({
                text: 'Some problem occurred.... Please try after some time..',
                duration: Snackbar.LENGTH_LONG,
                backgroundColor: red,
            });
            // console.error('register:', err.message);
        }
    };


   useEffect(() => {
    if (isSuccess && kioskSetupResponse != null) {
       
        if (kioskSetupResponse.statusFlag) {
            AsyncStorage.setItem('isFirstTimeLaunch', 'true');
            AsyncStorage.setItem('kioskId', kioskId);
            props.navigation.replace('Login');
        } else {
            Snackbar.show({
                text: kioskSetupResponse.message,
                duration: Snackbar.LENGTH_LONG,
                backgroundColor: red,
            });
        }
        dispatch(clearKioskSetupData());
    }
}, [isSuccess, kioskSetupResponse, kioskId, props.navigation]);

    return (
        <View style={styles.container}>
            {isLoading ? (
                <View style={styles.activityIndicatorContainer}>
                    <ActivityIndicator size="large" color="white" />
                </View>
            ) : showSuccessMessage ? (
                <SuccessScreen label1="Welcome" label2="Login Success" />
            )   : isError ? (
                <FailureScreen onTryAgain={() => {
                    dispatch(clearKioskSetupData()),
        handleLogin();
        
      }} />            ) 
             : (
                <>
                    <View style={styles.center}>
                        <Image source={require('./assets/reach.png')} style={styles.image} />
                    </View>
                    <View style={styles.formContainer}>
                        <Text style={styles.title}>Welcome</Text>
                        <Text style={styles.subtitle}>Setup your Kiosk</Text>
                        <Field
                            placeholder="Kiosk Registration Id"
                            onChangeText={(text) => setKioskId(text)}
                            value={kioskId}
                        />
                        <TouchableOpacity
                            style={[styles.btnContainer, { backgroundColor: appColor }]}
                            onPress={getFCMToken}
                        >
                            <Text style={styles.btnLabel}>Register</Text>
                        </TouchableOpacity>
                    </View>
                </>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        width: '100%',
        height: '100%',
        backgroundColor: appColor,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        height:'40%',
    },
    image: {
        height: '115%',
        width: '72%',
        marginTop: '67.5%',
        alignSelf: 'center',
    },
    formContainer: {
        height: '60%',
        backgroundColor: 'white',
        borderTopLeftRadius: 15,
        borderTopRightRadius: 15,
        alignItems: 'center',
    },
    title: {
        fontSize: 30,
        fontWeight: 'bold',
        color: appColor,
        marginTop: '20%',
    },
    subtitle: {
        fontSize: 19,
        fontWeight: 'bold',
        color: 'grey',
        marginBottom: 20,
    },
    passwordContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '78%',
        position: 'relative',
    },
    input: {
        borderRadius: 100,
        color: appColor,
        padding: '6%',
        backgroundColor: 'rgb(220,220,220)',
        marginVertical: 10,
        flex: 1,
    },
    eyeIconContainer: {
        position: 'absolute',
        right: 15,
        top: '50%',
        transform: [{ translateY: -10 }],
    },
    eyeIcon: {
        width: 20,
        height: 20,
        marginRight: 10,
    },
    btnContainer: {
        borderRadius: 100,
        width: '80%',
        padding: '3%',
        marginTop: 20,
        alignItems: 'center',
    },
    btnLabel: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },
    activityIndicatorContainer: {
        position: 'absolute',
        top: '50%',
        left: '50%',
        zIndex: 9999,
    },
});

export default KioskSetupScreen;
