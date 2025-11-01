import React, { useEffect, useState, useRef, useCallback } from "react";
import { Image, ImageBackground, Modal, StyleSheet, Text, TouchableOpacity, TouchableWithoutFeedback, ScrollView, Alert } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { Animated,Button } from "react-native";
import { View } from "react-native-animatable";
import { appColor } from "./assets/colors";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useTranslation } from 'react-i18next';
import AsyncStorage from "@react-native-async-storage/async-storage";
import LogoutDialog from "./LogoutDialog";
import { logout } from "./ApiService";
import OmronSdkModule from "./OmronNativeModuleSdk";
import { omronsdkApiKey } from "./assets/constants";
import { useGlowAnimation } from "./utils/GlowButton";
import { markAlertShown, shouldShowAlert } from "./checkList/AlertChecker";
import { h, s, w } from "./checkList/responsive";
import { useSelector } from "react-redux";

const HomePage2 = () => {

    const navigation = useNavigation();
    const [employeeName, setEmployeeName] = useState('');
    const [isModalVisible, setModalVisible] = useState(false);
    const [selectedLanguage, setSelectedLanguage] = useState(null);
    const [isTouched, setIsTouched] = useState(false);
    const [isSecondIcon, setIsSecondIcon] = useState(false);


    const medibuddyEnabled = useSelector(state => state.permission.medibuddyEnabled);

    const { t, i18n } = useTranslation();

    useFocusEffect(

        useCallback(() => {
            const checkOncePerDay = async () => {

                try {
                    const bloodPressure = await AsyncStorage.getItem('modelName');
                    const glucoseDeviceId = await AsyncStorage.getItem('glucoseDeviceId');
                    const spO2DeviceId = await AsyncStorage.getItem('spO2DeviceId');
                    const weightScaleDeviceId = await AsyncStorage.getItem('weightScaleDeviceId');
                    const temperatureDeviceId = await AsyncStorage.getItem('temperatureDeviceId');

                    console.log("Device IDs =>", {
                        bloodPressure,
                        glucoseDeviceId,
                        spO2DeviceId,
                        weightScaleDeviceId,
                        temperatureDeviceId
                    });

                    const hasAllRequiredDevices = medibuddyEnabled
                        ? (bloodPressure && spO2DeviceId && weightScaleDeviceId && temperatureDeviceId)
                        : (bloodPressure && spO2DeviceId && weightScaleDeviceId && temperatureDeviceId && glucoseDeviceId);

                    if (hasAllRequiredDevices) {
                        const today = new Date().toISOString().split('T')[0];
                        const lastRun = await AsyncStorage.getItem('lastChecklistRun');

                        if (lastRun !== today) {
                            navigation.navigate('CheckListScreen');
                        }
                    }
                    else if (shouldShowAlert()) {
                        markAlertShown();
                        Alert.alert(
                            t('missing_devices'),
                            t('device_add_alert'),
                            [
                                {
                                    text: t('OK'),
                                    onPress: () => navigation.navigate("SettingsScreen"),
                                },
                            ],
                            { cancelable: false }
                        );
                    }
                } catch (error) {
                    console.error('Error fetching data:', error);
                }
            };

            checkOncePerDay();
        }, [navigation])
    );

    useEffect(() => {
        OmronSdkModule.setApiKey(omronsdkApiKey);

        getLoginData();

    }, []);


    const getLoginData = async () => {
        try {
            const loginInfoo = await AsyncStorage.getItem('loginInfo');
            const loginInfo = JSON.parse(loginInfoo);
            console.log("loginInfo", loginInfo);

            if (loginInfo && loginInfo != null) {

              
                // Add headers from loginInfo
                const ulbList = loginInfo.ulbList[0]
                if (ulbList) {
                    //  Add headers from loginInfo
                    setEmployeeName(ulbList.employeeId);
                }
            }
        } catch (error) {
            console.error('Error fetching employeeName:', error);
        }
    };

    const handleNewConsultation = () => {
        setIsTouched(!isTouched);
        setTimeout(() => {
            setIsTouched(false);
           navigation.navigate("RegistrationScreen");
           //   navigation.navigate("UserDetailsForm");
            // navigation.navigate("PatientWaitingList", { patientId: "PSTYUG01010119288", visitId: "3cf17b05-c4f3-4382-a972-9a871e30e032" });


        }, 500);
    }
    const handleConsultation = () => {
        // setIsTouched(!isTouched);
        setTimeout(() => {
            // setIsTouched(false);
            navigation.navigate("Consultation");

        }, 500);
    }


    const handleReConsultation = () => {
        setIsSecondIcon(!isTouched);
        setTimeout(() => {
            setIsSecondIcon(false);
             navigation.navigate("PatientComponent");
           // navigation.navigate("SpeechTranslation");
           // navigation.navigate("VoiceRecognization");

            // navigation.navigate("ServiceSelectionScreen");
            // navigation.navigate("RegistrationCompleted");
            // navigation.navigate("AddDevice");
            // navigation.navigate("AliveCorKardiaECG");
            //  navigation.navigate("SensorVitals");


        }, 500);
        // navigation.navigate("SensorScreen");
        //navigation.navigate("SensorVitals");
        //  navigation.navigate("QueComponent");

        // navigation.navigate("OpenPDF");
    }

    // const selectLanguage = (lng) => {
    //     setSelectedLanguage(lng);
    // };

    // useEffect(() => {
    //     console.log('Updated Language:', selectedLanguage);
    //     i18n.changeLanguage(selectedLanguage);
    //     closeModal();
    //     console.log('Translated text for new-patient:', t('new-patient'));
    //
    // }, [selectedLanguage]);

    const openModal = () => {
        setModalVisible(true);
    };

    const closeModal = () => {
        setModalVisible(false);
    };


    const handleLogout = async () => {
        // Call the logout API

        try {
            const logoutDialog = new LogoutDialog({
                onConfirm: async () => {
                    // Call the logout API only when the user confirms
                    const response = await logout();
                    if (response.status === 200) {

                        await AsyncStorage.setItem('isLoggedIn', '0');
                        await AsyncStorage.removeItem('loginResponseEntityToken');
                        await AsyncStorage.removeItem('loginInfo');
                        await AsyncStorage.removeItem('doctorId');
                        navigation.replace('Login');

                    }
                    // Clear AsyncStorage on successful logout

                    // await AsyncStorage.removeItem('baseUrl');


                },
            });

            logoutDialog.show();
        } catch (error) {
            console.error('Error during logout:', error);
        }


    };
    const handleProfile = () => {
        navigation.navigate('SettingsScreen');
    };
    // Glow animations for each button
  
 
    const newButton = useGlowAnimation();
    const existingButton = useGlowAnimation();
    const specialistButton = useGlowAnimation();
    const campButton = useGlowAnimation();
 
    const renderButton = (text, animation, callback) => (
      <TouchableWithoutFeedback onPress={() => animation.handlePress(callback)}>
        <Animated.View
          style={[
            styles.buttonContainer,
            {
              transform: [{ scale: animation.scale }],
            },
          ]}
        >
          {/* Circular Glow */}
          <Animated.View
            style={[
              styles.circularGlow,
              {
                opacity: animation.glowOpacity,
              },
            ]}
          />
          {/* Button */}
          <LinearGradient
            colors={["#449BB9", "#1F4653"]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.button}
          >
            <Text style={styles.buttonText}>{text}</Text>
          </LinearGradient>
        </Animated.View>
      </TouchableWithoutFeedback>
    );
 
   
    return (
        // <View style={styles.container}>
            <ImageBackground source={require('./assets/homeBack.jpg')} style={styles.container} >
 
           
                <View style={styles.topContainer}>
                    <View style={styles.userInfoContainer}>
                        <TouchableOpacity onPress={handleProfile}>
                            <Image source={require('./assets/profile.png')} style={styles.profileImage} />
                        </TouchableOpacity>
 
                    </View>
 
                    {/* <View style={{ width: '40%' }}>
                        <Text style={styles.greetingText}>Hello,</Text>
                        <Text style={styles.nameText}>{employeeName}</Text>
                    </View> */}
                    <View style={styles.logoutImageContainer}>
                        {/* <TouchableOpacity onPress={openModal}>
                            <Image source={require('./assets/translation.png')} style={{ width: 60, height: 60, marginLeft: -20 }} />
                        </TouchableOpacity> */}
                        <TouchableOpacity onPress={handleLogout}>
                            <Image source={require('./assets/logout_h.png')} style={styles.logoutImage} />
                        </TouchableOpacity>
                    </View>
 
 
                    {/* <View>
 
                        <Modal
                            animationType="slide"
                            transparent={true}
                            visible={isModalVisible}
                            onRequestClose={closeModal}>

                            <View style={styles.modalContainer}>
                                <View style={styles.modalContent}>
                                    <Text style={styles.languageText} onPress={() => selectLanguage('en')}>
                                        English
                                    </Text>
                                    <Text style={styles.languageText} onPress={() => selectLanguage('hi')}>
                                        Hindi
                                    </Text>
                                    <Text style={styles.languageText} onPress={() => selectLanguage('te')}>
                                        Telugu
                                    </Text>
                                    <TouchableOpacity onPress={closeModal}>
                                        <Text style={styles.closeButton}>Close</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </Modal>
 
 
                    </View> */}
 
                </View>
 
                <TouchableOpacity style={styles.middleContainer} onPress={handleConsultation}>
                    <Image source={require('./assets/reach_home.png')} style={{height:h(25),width:w(50)}} />
                </TouchableOpacity>
 
    
                {
                    medibuddyEnabled?
                                <View style={styles.medibudyContainer}>
                                    <TouchableOpacity onPress={() => navigation.navigate("MedibuddyStackNavigator")}>
                                    <Image source={require("./assets/touch.png")} style={styles.medibudyContainer.img} /> 
                                    </TouchableOpacity>

                                </View>
                                :
                                <View style={styles.consultationContainer}>
                                    <Text style={styles.consultationTitle}>Consultation</Text>
                                    {
                                    
                                        
                                            
                                            <View style={styles.buttonGrid}>
                                                {renderButton("New", newButton, () =>
                                                    navigation.navigate("RegistrationScreen")
                                                    // navigation.navigate("VideoPlayerScreen", { nextScreen: "RegistrationScreen" })


                                                )}
                                                {renderButton("Existing", existingButton, () =>
                                                    navigation.navigate("PreReconsultation")
                                                    // navigation.navigate("VideoPlayerScreen", { nextScreen: "CampModeScreen" })


                                                )}
                                                {renderButton("Specialist", specialistButton, () =>
                                                    navigation.navigate("BookingModuleScreen")
                                                    // navigation.navigate("VideoPlayerScreen", { nextScreen: "BookingModuleScreen" })

                                                )}
                                                {renderButton("Camp", campButton, () =>
                                                    navigation.navigate("CampModeScreen")
                                                    // navigation.navigate("VideoPlayerScreen", { nextScreen: "CampModeScreen" })
                                                )}
                                            </View>


                                    }
                                </View>


                }
            </ImageBackground>
 
 
       
    )
}
 
const styles = StyleSheet.create({
    container: {
        flex: 1,
        width: '100%',
        flexDirection:"column",
        alignItems: 'center',
       
       
 
    },
    topContainer: {
        flexDirection: 'row',
        // alignItems: 'center',
        // justifyContent: 'center',
        width: '100%',
        marginTop: 60
    },
    middleContainer: {
        alignItems: 'center',
       justifyContent: 'center',
    
    },
    bottomContainer: {
        height: '50%',
       flex:3.6,
        width: '100%',
       alignItems: 'center',
       justifyContent: 'center',
    },
    userInfoContainer: {
        width: '19%',
        marginStart: '10%',
        alignItems:'flex-start'
    },
    logoutImage: {
        height: w(10),
        width: w(10),
        marginHorizontal: 10,
        alignItems: 'flex-end',
    },
    profileImage: {
        height: w(12),
        width: w(12),
    },
    logoutImageContainer: {
        width: '30%',
        alignItems: 'flex-end',
        marginRight: 30,
        justifyContent: 'flex-end',
        position:'absolute',
        right:15
    },
    greetingText: {
        color: appColor,
        fontSize: 20,
        marginTop: 7,
    },
    nameText: {
        color: appColor,
        fontSize: 16,
    },
    upperSemiCircle: {
        width: 320,
        height: 180,
        backgroundColor: 'white',
        borderTopLeftRadius: 140,
        borderTopRightRadius: 140,
        position:"absolute",
        top:40,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: 'black',
        shadowOffset: {
            width: 0,
            height: -100,
        },
        shadowOpacity: 0.55,
        shadowRadius: 20,
        elevation: 10, // For Android
    },
    touchedColor: {
        backgroundColor: appColor,
    },
    touchedTextColor: {
        color: 'white',
    },
    bottomSemiCircle: {
        width: 320,
        height: 180,
        backgroundColor: 'white',
        borderBottomLeftRadius: 140,
        borderBottomRightRadius: 140,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: 'black',
        shadowOffset: {
            width: 0,
            height: -200,
        },
        shadowOpacity: 0.55,
        shadowRadius: 20,
        elevation: 10, // For Android
        position: 'absolute',
        bottom:70      
    },
    rectangularButton: {
        width: 320,
        height: 180,
        backgroundColor: 'white',
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: 'black',
        shadowOffset: {
            width: 0,
            height: 0,
        },
        shadowOpacity: 0.55,
        shadowRadius: 10,
        elevation: 5, // For Android
        marginBottom: 20,
    },
    textStyle: {
        color: appColor,
        fontSize: 20,
    },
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
        fontWeight: 'bold',
    },
    selectedLanguage: {
        color: 'white',
    },
    consultationContainer: {
       // marginTop: ,
       marginStart:40,
       marginEnd:40,
       marginBottom: 60,
        // width: '90%',
       // height: '50%',
        padding: 20,
        //paddingBottom: 20,
        backgroundColor: "#fff",
        borderRadius: 15,
        borderWidth: 5,
        borderColor: "#449BB9",
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.2,
        shadowRadius: 70,
        elevation: 10,
      },
      consultationTitle: {
        fontSize: s(3),
        fontWeight: "600",
        marginBottom: 20,
        color: "#2D5C6E",
      },
      buttonGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
        alignItems: 'center',
        width: "100%",
        height:h(40)
      },
      buttonContainer: {
        marginBottom: 35,
        alignItems: "center",
        justifyContent: "center",
        borderColor: "rgba(5, 126, 207, 0.4)",
        width: "48%",
      },
      button: {
        width: w(30), // Adjust size as needed
        height: w(30),
        borderRadius: w(15),
        borderWidth: 5,
        borderColor: "rgba(51, 138, 238, 0.4)",
        //borderColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
      },
 
      buttonText: {
        color: "#fff",
        fontSize: s(2),
        fontWeight: "600",
      },
      circularGlow: {
        position: "absolute",
        width: 250,
        height: 250,
        borderRadius: 125,
        backgroundColor: "rgba(34, 239, 187, 0.4)",
        zIndex: -1,
      },
      medibudyContainer:{
        width:w(80),
        height:h(40),
        justifyContent:"center",
        alignItems:"center",

        img:{
            width:w(35),
            height:w(35)
        }
      }
 
});
 
export default HomePage2;
 
 