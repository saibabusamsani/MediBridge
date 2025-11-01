import React, { useEffect } from 'react';
import { View, Text, Image, TouchableOpacity, ActivityIndicator, StyleSheet, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { appColor } from '../assets/colors';
import FailureScreen from '../FailureScreen';
import checkNetworkConnectivity from '../utils/NetworkUtils';
import { clearPatientPrescriptionNullApi, PatientPrescriptionNullApi } from '../store/slices/PatientPrescriptionNullApiSlice';
import {t} from "i18next";
import { campDisconnectCallDetails, clearCampDisconnectCallDetails } from '../store/slices/campModeSlices/CampCallDisconnectSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
 //did i need to send camp id also
const CampCallDisconnectScreen = ({ route }) => {
    const patientId = route.params.patientId;
    const visitId = route.params.visitId;
    const docId = route.params.docId;
    //visitId: route.params.visitId,
     // patientId: route.params.patientId,
     // docId: route.params.data.doctorId,
    //const appointmentId = route.params.appointmentId;
 
    const navigation = useNavigation();
    const dispatch = useDispatch();
   
     const { campDisconnectCallDetailsData, isLoading, isSuccess, isError } = useSelector((state) => state.campDisconnectCallDetails);
    const { isLoading: isLoadingPatientApI, isSuccess: isSuccessPatientApI, isError: isErrorPatientApI } = useSelector((state) => state.patientPrescriptionNullApi);
 
 
    const handleConnectAgain = async () => {
         //did i need to send camp id also
         const campId = await AsyncStorage.getItem('campId')
        navigation.replace('CampQueComponent', { patientId: patientId, visitId: visitId, campId: campId });
 
    };
 
    const callPatientPrescriptionNullApi = async () => {
        const isConnected = await checkNetworkConnectivity();
        console.log('network',isConnected);
        if (isConnected) {
            dispatch(PatientPrescriptionNullApi({ visitId }));
        } else {
            // Show the alert
            Alert.alert(
                t("no_internet"),
                t("check_internet"),
 
                [
                    {
                        text: t('OK'),
                        onPress: () => callPatientPrescriptionNullApi()
                    }
                ],
                { cancelable: false }
            );
        }
    };
 
 
    const getDisconnectCallDetails = async () => {
        const isConnected = await checkNetworkConnectivity();
        console.log('network',isConnected);
        if (isConnected) {
            dispatch(campDisconnectCallDetails({ visitId, docId }));
        } else {
            // Show the alert
            Alert.alert(
                t("no_internet"),
                t("check_internet"),
                [
                    {
                        text: t('OK'),
                        onPress: () => getDisconnectCallDetails()
                    }
                ],
                { cancelable: false }
            );
        }
    };
    useEffect(() => {
        getDisconnectCallDetails();
        return () => {
            dispatch(clearCampDisconnectCallDetails());
            dispatch(clearPatientPrescriptionNullApi());
 
        };
    }, [dispatch, visitId]);
 
    useEffect(() => {
        if (isSuccessPatientApI) {
            handleConnectAgain();
        }
    }, [isSuccessPatientApI]);
 
 
    const handleGoToHome = () => {
        navigation.replace('PrintOutScreen', { visitId: visitId, docId: docId });
    };
 
    return (
        <View style={styles.container}>
            {isLoading || isLoadingPatientApI ? (
                <ActivityIndicator />
            ) :
                isError || isErrorPatientApI ? (
                    <FailureScreen onTryAgain={() => {
                        if(isError){
                            getDisconnectCallDetails();
 
                        } else if(isErrorPatientApI){
                            callPatientPrescriptionNullApi();
                        }
                    }} />
                ) :
 
                    (
                        <View style={styles.contentContainer}>
                            <Image style={styles.image} source={require('../assets/diconnected.png')} />
                            <Text style={styles.text}>
                                {t("technical_glitch")}
                            </Text>
                            <View style={styles.buttonContainer}>
                                <TouchableOpacity
                                    style={styles.homeButton}
                                    onPress={callPatientPrescriptionNullApi}
                                >
                                    <Text style={styles.buttonText}>{t("connect_again")}
                                    </Text>
                                </TouchableOpacity>
                                {campDisconnectCallDetailsData && !campDisconnectCallDetailsData.isNotPrescribed && (
                                    <TouchableOpacity
                                        style={styles.takePresButton}
                                        onPress={handleGoToHome}
                                    >
                                        <Text style={styles.buttonText}>Take Prescription</Text>
                                    </TouchableOpacity>
                                )}
 
                            </View>
                        </View>
                    )}
 
        </View>
    );
};
 
const styles = StyleSheet.create({
    container: {
        flex: 1,
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'white',
    },
    contentContainer: {
        width: '60%',
        aspectRatio: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    image: {
        width: '30%',
        height: '50%',
        resizeMode: 'contain',
    },
    text: {
        color: 'black',
        fontSize: 16,
        fontWeight: 'bold',
        marginTop: 5,
        textAlign: 'center',
    },
    buttonContainer: {
        flexDirection: 'row',
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 20,
    },
    homeButton: {
        backgroundColor: appColor,
        padding: 10,
        borderRadius: 5,
        marginRight: 10,
    },
    takePresButton: {
        backgroundColor: appColor,
        padding: 10,
        borderRadius: 5,
        alignItems: 'center',
        justifyContent: 'center',
    },
    buttonText: {
        color: 'white',
        fontSize: 16,
    },
});
 
export default CampCallDisconnectScreen;