import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, ImageBackground, ScrollView, ActivityIndicator, BackHandler, Alert } from 'react-native';
import { appColor } from '../assets/colors';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCampDetails } from '../store/slices/campModeSlices/CampDetailsSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { formatDate, formatTotalTimeDate } from '../Utils';
import {isForMobile} from "../assets/constants";


const CampModeScreen = () => {
    const dispatch = useDispatch();
    const navigation = useNavigation();
    let duration;

     // Get camp details from Redux store
  const { campDetails, isLoading, isError } = useSelector(
    (state) => state.campDetails
  );

  useEffect(() => {
    dispatch(fetchCampDetails()); // Fetch camp details on mount
  
  }, [dispatch]);

   // Check for required devices in AsyncStorage
   const checkRequiredDevices = async () => {
    try {
        const bloodPressure = await AsyncStorage.getItem('modelName');
        const glucoseDeviceId = await AsyncStorage.getItem('glucoseDeviceId');
        const spO2DeviceId = await AsyncStorage.getItem('spO2DeviceId');
        const weightScaleDeviceId = await AsyncStorage.getItem('weightScaleDeviceId');
        const temperatureDeviceId = await AsyncStorage.getItem('temperatureDeviceId');

        if (!bloodPressure || !glucoseDeviceId || !spO2DeviceId || !weightScaleDeviceId || !temperatureDeviceId) {
            
            Alert.alert(
                'Missing Devices',
                'Please add all required devices to proceed.',
                [
                    {
                        text: 'OK',
                        onPress: () => navigation.goBack(),
                    },
                ],
                { cancelable: false }
            );
        }
    } catch (error) {
        console.error('Error checking devices:', error);
    }
};

 useEffect(() => {
     if (!isForMobile) {
         checkRequiredDevices(); // Only check for devices if not on mobile
     }
 }, [navigation]);


  useEffect(() => {
    // Store camp details in AsyncStorage once they are available
    const storeCampDetails = async () => {
        if (campDetails && campDetails.campId) { // Ensure data exists
            try {
                await AsyncStorage.setItem('campId', campDetails.campId);
               
                console.log("Camp details saved successfully:", campDetails.campId);
            } catch (error) {
                console.error("Error saving camp details:", error);
            }
        }
    };
    
    storeCampDetails();
}, [campDetails]);

    const handleNext = () => {
        setTimeout(() => {
            navigation.navigate("PreCampConsultation", { isSpecialization: false, isCampMode: true });
        }, 500);
    }

    const handleNewConsultation = () => {
        //setIsTouched(!isTouched);
        setTimeout(() => {
            
           navigation.navigate("UserDetailsForm", { isSpecialization: false, isCampMode: true   });
           //   navigation.navigate("UserDetailsForm");
            // navigation.navigate("PatientWaitingList", { patientId: "PSTYUG01010119288", visitId: "3cf17b05-c4f3-4382-a972-9a871e30e032" });


        }, 500);
    }

    const handleBack = () =>{
        navigation.goBack();
    }

    const handleDuration = () => {
        if (!campDetails?.endDate || !campDetails?.startDate) return "TBD"; // Fallback if dates are missing
    
        const endDate = new Date(campDetails.endDate);  // Convert to Date object
        const startDate = new Date(campDetails.startDate);
    
        if (isNaN(endDate) || isNaN(startDate)) return "Invalid Date"; // Handle incorrect date values
    
        const diffInMs = endDate - startDate; // Difference in milliseconds
        const durationInDays = diffInMs / (1000 * 60 * 60 * 24); // Convert to days
    
        return `${durationInDays} days`; // Return duration as readable text
    };

    return (
        <ImageBackground
            source={require('../assets/homeBack.jpg')}
            style={styles.container}
        >
<ScrollView  contentContainerStyle={styles.scrollViewContent}>

                {isLoading ? (
                    <View style={styles.container}>
                        <ActivityIndicator size="large" color="#458AA0" />
                    </View>
                ) : campDetails?.campId ? (
                    <View style={{width:'70%'}}>
                        <View style={styles.header}>
                            <Image source={require('../assets/reach_home.png')} style={styles.logo} />
                            <View style={styles.borderWrapper}>
                                <Text style={styles.title}>{campDetails?.campName?.toUpperCase()}</Text>
                            </View>
                        </View>

                        <View style={styles.infoSection}>
                            <View style={styles.row}>
                                <Text style={styles.label}>Start Date:</Text>
                                <Text style={styles.detail}>
                                    {campDetails?.startDate
                                        ? `${formatDate(campDetails.startDate)} `
                                        : 'TBD'}
                                </Text>
                            </View>

                            <View style={styles.row}>
                                <Text style={styles.label}>End Date:</Text>
                                <Text style={styles.detail}>
                                    {campDetails?.endDate
                                        ? ` ${formatDate(campDetails.endDate)}`
                                        : 'TBD'}
                                </Text>
                            </View>

                            <View style={styles.row}>
                                <Text style={styles.label}>Duration:</Text>
                                <Text style={styles.detail}>
                                    {campDetails?.endDate && campDetails.startDate
                                        ? handleDuration()
                                        : 'TBD'}
                                </Text>
                            </View>
                        </View>

                        {new Date() >= new Date(campDetails.startDate) && new Date() <= new Date(campDetails.endDate) && (
                            <TouchableOpacity style={styles.payNowContainer} onPress={handleNext}>
                                <LinearGradient
                                    colors={['#458AA0', '#19323A']}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                    style={styles.payNowButton}
                                >
                                    <Text style={styles.payNowText}>Proceed</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        )}
                    </View>
                ) : (
                    <View style={styles.startScreenContainer}>
                        <Text style={styles.unavailableText}>No Camp Available</Text>
                        <TouchableOpacity style={styles.reconnectButton} onPress={handleBack}>
                            <Text style={styles.buttonText}> Go Back </Text>
                        </TouchableOpacity>
                    </View>
                )}
            </ScrollView>

        </ImageBackground>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
       // backgroundColor: '#E0FAFF',
         justifyContent: 'center',
        // alignItems:'center',
        width:'100%'
    },
    header: {
        marginTop: '20%',
        alignItems: 'center',
        //marginBottom: 4,
    },

    logo: {
        width: 250,
        height: 100,
        marginBottom: 30,
    },
    borderWrapper: {
        borderLeftWidth: 6, // Set border thickness
        borderRightWidth: 6,
        borderColor: '#2D4E77', // Border color
        borderRadius: 60, // Optional: rounded corners for the border
        padding: 10, // Padding inside the bordered area
        //marginBottom: 10, // Space between the title and next section
    },
    title: {
        padding: 10,
        fontSize: 45,
        alignItems: 'center',
        textAlign: 'center',
        fontWeight: 'bold',
        
        color: 'background: rgba(25, 50, 58, 1)',

    },
    infoSection: {

        width:'100%',
        //marginTop: 0,
        paddingVertical: 20,
        borderWidth: 3,
        borderRadius: 50,
        alignSelf:'center',
        //borderTopWidth: 1,
        borderColor: appColor,
        marginTop:20
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,  // Add spacing between each row
        borderRightWidth: 0.1,
        borderLeftWidth: 0.1,
        borderBottomWidth: 3,
        paddingVertical: 10, 
        borderBottomLeftRadius: 50,
       borderBottomRightRadius: 50,
       borderColor: appColor,
          //borderBottomRightRadius: 20,
        
        
    },
    label: {
        fontSize: 32,
        fontWeight: 'bold',
        color: appColor,
        flex: 0.35,
        //paddingLeft:10,
        alignSelf: 'center',
        textAlign: 'center',
        alignItems:'center',
        // marginBottom: 5,
    },
    detail: {
        fontSize: 28,
        color: '#4C5D6F',
        margin:15,
        //marginBottom: 15,
        flex: 1,  // This allows the detail text to take up remaining space
        textAlign: 'center',
        alignItems:'center',
        flex: 0.65,
    },
    paymentStatus: {
        fontSize: 32,
        color: '#28A745',
        fontWeight: 'bold',
        marginTop: 10,
        textAlign:"center",
        alignSelf: 'center',
    },
    payNowContainer: {
        alignSelf: 'center',
        marginBottom: "10%",
        width: '100%',
        marginTop:40
      },
    payNowButton: {
        fontWeight: 'bold',
        fontSize:18,
        backgroundColor: appColor,
        width: '50%',
        paddingVertical: 10,
        borderRadius: 25,
        alignSelf: 'center',
        alignItems: 'center',
        justifyContent: 'center',
        
    },
    payNowText: {
        color: '#FFFFFF',
        fontSize: 32,
        fontWeight: 'bold',
    },
    footer: {
        alignItems: 'center',
        marginVertical: 20,
    },
    footerText: {
        fontSize: 14,
        color: '#6C7B8B',
    },
    startScreenContainer: {
        flex:1,
        justifyContent: 'center',
       alignItems:"center"
      },
      iconContainer: {
        marginBottom: 20,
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
      scrollViewContent: {
        flexGrow: 1, 
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
    },
   
});

export default CampModeScreen;
