import React, { useEffect, useState } from 'react';
import { View, Text, Image, TouchableOpacity, Modal } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import LogoutDialog from './LogoutDialog';
import AsyncStorage from '@react-native-async-storage/async-storage';
import UserDetailsForm from './UserDetailsForm';
import { appColor } from './assets/colors';
import { useTranslation } from 'react-i18next';
import PreliminaryHealthQue from './PreliminaryHealthQue';
import PatientComponent from './PatientComponent';
import apiService from './AxiosClient';
import { logout } from './ApiService';
import PrintOutScreen from './PrintOutScreen';
import SensorScreen from './SensorScreen';
import BasicHealthCheckup from './BasicHealthChekup';


const HomePage = () => {

    const navigation = useNavigation();
    const [employeeName, setEmployeeName] = useState('');
    const [designationName, setDesignationName] = useState('');
    const [isModalVisible, setModalVisible] = useState(false);
    const [selectedLanguage, setSelectedLanguage] = useState(null);

    const { t, i18n } = useTranslation();

    useEffect(() => {
        getLoginData();

    }, []);

    const getLoginData = async () => {
        try {
            const loginInfoo = await AsyncStorage.getItem('loginInfo');
            const loginInfo = JSON.parse(loginInfoo);
            console.log("loginInfo",loginInfo);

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

    const handleFirstImageClick = () => {
        navigation.navigate("UserDetailsForm");

    }
    const handleSecondImageClick = () => {
         navigation.navigate("PatientComponent");
       // navigation.navigate("SensorScreen");
        //navigation.navigate("SensorVitals");
       // navigation.navigate("BasicHealthCheckup");
       // navigation.navigate("OpenPDF");
    }

    const selectLanguage = (lng) => {
        setSelectedLanguage(lng);
    };

    useEffect(() => {
        console.log('Updated Language:', selectedLanguage);
        i18n.changeLanguage(selectedLanguage);
        closeModal();
        console.log('Translated text for new-patient:', t('new-patient'));

    }, [selectedLanguage]);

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
                    await  logout();
                    // Clear AsyncStorage on successful logout
                    await AsyncStorage.setItem('isLoggedIn', '0');
                    await AsyncStorage.removeItem('loginResponseEntityToken');
                    await AsyncStorage.removeItem('loginInfo');
                    await AsyncStorage.removeItem('doctorId');
                    // await AsyncStorage.removeItem('baseUrl');

                    navigation.replace('Login');

                },
            });

            logoutDialog.show();
        } catch (error) {
            console.error('Error during logout:', error);
        }
    };

    return (
        <View style={{ backgroundColor: '#32879B', width: "100%", height: "100%" }}>
            <View style={styles.headerContainer}>
                <View style={styles.userInfoContainer}>
                    <Image source={require('./assets/profile.png')} style={styles.profileImage} />
                {/* </View> */}
                {/* <View style={styles.userInfoContainer}> */}
                    <View style={{marginStart:'5%'}} >
                        <Text style={styles.greetingText}>Hello,</Text>
                        <Text style={styles.nameText}>{employeeName}</Text>
                    </View>

                </View>
                <View style={styles.logoutImageContainer}>

                    <TouchableOpacity onPress={openModal}>
                        <Image source={require('./assets/language.png')} style={{ width: 40, height: 40 }} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleLogout}>
                        <Image source={require('./assets/logout.png')} style={styles.logoutImage} />
                    </TouchableOpacity>


                </View>

            </View>

            <View style={styles.languageIcon}>

                {/* <TouchableOpacity onPress={openModal}>
                    <Image source={require('./assets/language.png')} style={{ width: 30, height: 30 }} />
                </TouchableOpacity> */}

                {/* {selectedLanguage && (
                    <Text style={styles.selectedLanguage}>{selectedLanguage}</Text>
                )} */}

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


            </View>


            <View style={styles.logoImageContainer} >
                <Image source={require('./assets/dashboard_icon.png')} style={styles.logoImageStyles} />

            </View>
            <View style={styles.imageContainer} >
                <Image source={require('./assets/doctor.png')} style={styles.imageStyles} />

            </View>
            <View style={styles.contentContainer}>
                <View style={styles.row}>
                    {/* <TouchableOpacity onPress={handleFirstImageClick} style={styles.card}>

                        <Image source={require('./assets/checkup1.gif')} style={styles.moduleImageStyles} />
                        <Text style={styles.optionText}>{t('new-patient')}</Text>

                        <Text style={styles.descriptionText} multiline={true}>
                            {t('byclick')}
                        </Text>
                    </TouchableOpacity>


                    <TouchableOpacity onPress={handleSecondImageClick} style={styles.card}>
                        <Image source={require('./assets/reconsultation.gif')} style={styles.moduleImageStyles} />
                        <Text style={styles.optionText}>{t('reconsultation')}</Text>
                        <Text style={styles.descriptionText} multiline={true}>
                            {t('by_click')}
                        </Text>
                    </TouchableOpacity> */}
                </View>
                {/* <View style={styles.belowContainer}   >
                    <TouchableOpacity onPress={handleSecondImageClick} >
                        <Image source={require('./assets/report.gif')} style={styles.belowModuleImageStyles} />
                        <Text style={styles.belowModuleoptionText} >Records</Text>
                        <Text style={styles.belowModuledescriptionText} multiline={true}>
                            Here you can check patients history.
                        </Text>
                    </TouchableOpacity>

                </View> */}

            </View>
            <UserDetailsForm selectedLanguage={selectedLanguage} />
            <PreliminaryHealthQue selectLanguage={selectedLanguage} />
            <PatientComponent selectLanguage={selectedLanguage} />


        </View>



    );
}
const styles = {

    headerContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        height: '5%',
    },

    profileImageContainer: {
        flexDirection: 'column',
        width: '10%',
        height: '50%',
        marginVertical: 30,
        marginEnd: 5,
    },
    profileImage: {
        height: 55,
        width: 60,
    },
    userInfoContainer: {
        flexDirection: 'row',
        width: '70%',
        height: '85%',
        marginStart:'5%',
        marginVertical:'10%'
    },
    greetingText: {
        color: 'white',
        fontSize: 16,
        marginTop: 7,
    },
    nameText: {
        color: 'white',
        fontSize: 16,
    },
    loginText: {
        fontSize: 52,
        color: 'white',
        fontWeight: 'bold',
        marginVertical: 10,
    },
    logoutImageContainer: {
        flexDirection: 'row', // Add flexDirection: 'row' to make the images display horizontally
        height: '83%',
        width:'25%',
        marginVertical:'12%',
        justifyContent: 'space-between', // Add justifyContent: 'space-between' to separate the images
    },
    logoutImage: {
        height: 30,
        width: 30,
        marginHorizontal: 10,
        alignItems: 'flex-end',
    },
    logoImageContainer: {
        width: '100%',
        height: '30%',
        marginTop: '0.5%'
    },
    logoImageStyles: {
        height: '100%',
        width: '100%',
    },

    imageContainer: {
        backgroundColor: 'white',
        height: '25%',
        width: "100%",

    },
    contentContainer: {
        backgroundColor: 'white',
        height: '35%',
        width: "100%",

    },

    row: {
        width: '100%',
        height: '60%',
        backgroundColor: 'white',
        flexDirection: 'row',
    },

    imageStyles: {
        height: '90%',
        width: '98%',
        alignSelf: 'center',

    },
    optionText: {
        color: 'white',
        marginTop: 15,
        marginLeft: 10,
        fontSize: 20,
        fontWeight: 'bold',
        alignSelf: 'center',
    },
    descriptionText: {
        color: 'white',
        marginTop: 5,
        marginLeft: 10,
        fontSize: 13,
        alignSelf: 'center',
    },
    card: {
        width: '44%',
        height: '100%',
        borderRadius: 5,
        alignItems: 'center',
        elevation: 1, // for Android shadow
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        backgroundColor: appColor,
        marginHorizontal: '3%',


    },

    belowContainer: {
        backgroundColor: 'white',
        height: '34%',
        width: '94%',
        alignSelf: 'center',
        borderRadius: 5,
        elevation: 1, // for Android shadow
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        // Center the container horizontally
        backgroundColor: '#32879B',
        marginVertical: '4%', // Added horizontal margin

    },

    moduleImageStyles: {
        height: '30%',
        width: '30%',
        marginTop: "10%",
        alignSelf: 'center',
    },
    belowModuleImageStyles: {
        height: '40%',
        width: "10%",
        marginTop: "3%",
        alignSelf: 'center',
    },
    belowModuleoptionText: {
        color: 'white',
        marginTop: 5,
        marginLeft: 10,
        fontSize: 20,
        fontWeight: 'bold',
        alignSelf: 'center',
    },
    belowModuledescriptionText: {
        color: 'white',
        marginLeft: 10,
        fontSize: 13,
        alignSelf: 'center',
        // Add bottom margin of 10 units (adjust as needed)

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
        fontWeight: 'bold'
    },
    selectedLanguage: {
        color: 'white' // Adjust the margin as needed
    },

};

export default HomePage;
