import { useNavigation } from '@react-navigation/native';
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Modal, NativeModules, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { appliteColor } from './assets/colors';
import { useTranslation } from 'react-i18next';
import { Switch } from 'react-native-paper';
import { imageServerUrl } from './assets/constants';
import { h, s, w } from './checkList/responsive';
import { useSelector } from 'react-redux';
const SettingsScreen = () => {
  const navigation = useNavigation();
  const [selectedLanguage, setSelectedLanguage] = useState(null);
  const { t, i18n } = useTranslation();
  const[isKioskModeEnabled,setIsKioskModeEnabled]=useState(false);
  const[profileImagePath,setProfileImagePath]=useState();
  const [profile, setProfile] = useState({
    employeeName: '',
    employeeId:'',
    email: '',
    mobileNumber: '',
    designationName: '',
  });
  const [isModalVisible, setModalVisible] = useState(false);
   const medibuddyEnabled = useSelector(state => state.permission.medibuddyEnabled);

  useEffect(() => {
    const fetchLoginInfo = async () => {
      try {
        const loginInfo = await AsyncStorage.getItem('loginInfo');
        const kioskId = await AsyncStorage.getItem('kioskId');
        // const isKioskMOde=await AsyncStorage.getItem('isKioskModeEnabled');
        NativeModules.KioskMode.isKioskModeEnabled((isEnabled) => {
          console.log("kiosk mode",isEnabled);
          if (isEnabled) {
            setIsKioskModeEnabled(true);
            // console.log('Kiosk mode is enabled');
          } else {
            setIsKioskModeEnabled(false);

            // console.log('Kiosk mode is not enabled');
          }
        });
        // if(isKioskMOde!==null){
        //   if(isKioskMOde==="true")
        //   setIsKioskModeEnabled(true);
        // }else{
        //   setIsKioskModeEnabled(false);
        // }
        if (loginInfo !== null) {
          const parsedInfo = JSON.parse(loginInfo);
          console.log("parsedInfo",parsedInfo);

          setProfile({
            employeeName: parsedInfo.employeeName,
            employeeId:parsedInfo.employeeId,
            email: parsedInfo.email,
            mobileNumber: parsedInfo.mobileNumber,
            designationName: parsedInfo.ulbList[0]?.designationName,
            kioskId: kioskId
          });
          const healthWorkerPhoto=parsedInfo.photoPath;
          if (healthWorkerPhoto) {
            setProfileImagePath({ uri: `${imageServerUrl}${healthWorkerPhoto}` }); // Remote URL
          } else {
            setProfileImagePath(require('./assets/profile.png')); // Local placeholder
          }
        }
      } catch (error) {
        console.error('Error fetching login info:', error);
      }
    };

    fetchLoginInfo();
  }, []);


  useEffect(() => {
    console.log('Updated Language:', selectedLanguage);
    i18n.changeLanguage(selectedLanguage);
    closeModal();
}, [selectedLanguage]);

  const handleAddBloodPressureDevice = () => {
    navigation.navigate('AddDevice');
  };

  const handleAddGlucoseDevice = () => {
    navigation.navigate('GlucoseConnectDeviceScreen');
  };
  const handleAddSpO2Device = () => {
    navigation.navigate('SpO2ConnectDeviceScreen');
  };
  const handleAddWeightScaleDevice = () => {
    navigation.navigate('WeightScaleConnectDeviceScreen');
  };
  const handleAddTemperatureDevice= () => {
    navigation.navigate('TemperatureConnectDeviceScreen');
  };
  
  const toggleKioskMode=async (value)=>{
    setIsKioskModeEnabled(value);
    if(value){
      NativeModules.KioskMode.startKioskMode();
    }else{
      NativeModules.KioskMode.stopKioskMode();
    }

  }
  // const selectLanguage = (language) => {
  //   // Logic for selecting the language
  //   setModalVisible(false);
  //   console.log(`Selected language: ${language}`);
  // };

  const selectLanguage = (lng) => {
    setSelectedLanguage(lng);
};


  const closeModal = () => {
    setModalVisible(false);
  };
  const handleReConsultation = () => {
       navigation.navigate("SampleVideoCall");
}
const handleCheckList = () => {
  navigation.navigate("CheckListScreen");
}
const handleVideoPlayer = () => {
  navigation.navigate("VideoPlayerScreen");
}

  return (
    <View style={styles.container}>
     
    <Image source={require('./assets/reach_home.png')} style={styles.logo} />
     
 
      {/* Profile Details */}
      <View style={styles.profileContainer}>
      <View style={styles.profileImageContainer}>
      <Image source={profileImagePath} style={styles.profileImage}/>
      </View>
     
        <View style={styles.profileDetails}>
        <View style={styles.profileRow}>
          <Text style={styles.label}>{t('name')}</Text>
          <Text style={styles.value}>{profile.employeeName}</Text>
        </View>
        <View style={styles.profileRow}>
          <Text style={styles.label}>Employee Id</Text>
          <Text style={styles.value}>{profile.employeeId}</Text>
        </View>
        <View style={styles.profileRow}>
        <Text style={styles.label}>{t('email')}</Text>
        <Text style={styles.value}>{profile.email}</Text>
        </View>
        <View style={styles.profileRow}>
        <Text style={styles.label}>{t('mobile_number')}</Text>
        <Text style={styles.value}>{profile.mobileNumber}</Text>
        </View>
        <View style={styles.profileRow}>
        <Text style={styles.label}>{t('designation')}</Text>
        <Text style={styles.value}>{profile.designationName}</Text>
          </View>
        <View style={styles.profileRow}>
        <Text style={styles.label}>{t('kiosk_id')}</Text>
        <Text style={styles.value}>{profile.kioskId}</Text>
          </View>
        </View>
      </View>
    <View style={styles.scroll}>
      <ScrollView contentContainerStyle={styles.buttonsContainer}>

            <TouchableOpacity style={styles.button} onPress={() => handleVideoPlayer()}>
              <Text style={styles.buttonText}>{t("add_videoplayer")}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.button} onPress={() => handleCheckList()}>
              <Text style={styles.buttonText}>{t('add_checklist')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.button} onPress={handleAddTemperatureDevice}>
              <Text style={styles.buttonText}>{t("add_temaprature")}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.button} onPress={handleAddWeightScaleDevice}>
              <Text style={styles.buttonText}>{t("add_weightscale")}</Text>
            </TouchableOpacity>
      
            {/* <TouchableOpacity style={styles.button} onPress={() => handleReConsultation()}>
              <Text style={styles.buttonText}>SampleVideoCall</Text>
            </TouchableOpacity> */}

            <TouchableOpacity style={styles.button} onPress={handleAddBloodPressureDevice}>
              <Text style={styles.buttonText}> {t('bp_device_add')}</Text>
            </TouchableOpacity>

            {

          !medibuddyEnabled&&<TouchableOpacity style={styles.button} onPress={handleAddGlucoseDevice}>
              <Text style={styles.buttonText}>{t('glucose_add')}</Text>
            </TouchableOpacity>
            }
          
            <TouchableOpacity style={styles.button} onPress={handleAddSpO2Device}>
              <Text style={styles.buttonText}>{t('add_spo2')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.button} onPress={() => setModalVisible(true)}>
              <Text style={styles.buttonText}>{t('language_select')}</Text>
            </TouchableOpacity>
          
            <View style={[styles.button,{flexDirection:'row',justifyContent:"space-between",alignItems:'center'}]}>
            <Text style={{fontWeight:'bold',fontSize:s(1.2),color:'#fff', paddingLeft:20}}>
                Kiosk Mode
              </Text>
              <Switch
              onValueChange={toggleKioskMode}
              value={isKioskModeEnabled}
              />
            </View>
      </ScrollView>
 
    </View>
     
     
      {/* Language Selection Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isModalVisible}
        onRequestClose={closeModal}
      >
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
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    //justifyContent: 'center',
    //padding: 20,
    alignItems: 'center',
    backgroundColor: appliteColor,
    gap:"3%"
    //paddingVertical: 20,
  },
  logo: {
    //padding: 40,
    width: '100%',
    height: h(16),
    resizeMode: 'contain',
    //marginBottom: 20,
  },
 
  title: {
    fontSize: 24,
    marginBottom: 32,
    textAlign: 'center',
  },
 
  profileContainer: {
    flexDirection: 'row',
    width: '80%',
    //marginLeft:40,
   // marginRight: 40,
  
    //padding: 2,
    backgroundColor: '#f8f8f8',
    borderRadius: 10,
    //alignItems: 'center',
    justifyContent: 'flex-start',
    //justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  
  },
  profileImageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    //padding: 20,
  },
  profileImage: {
    width: w(18),
    height: w(18),
    borderRadius: w(9),
   
  },
 
  profileDetails: {
    flex: 3,
    justifyContent: 'center',
    //marginLeft: 10,
 
  },
  profileRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    width: '100%',
  },
  label: {
    backgroundColor: 'linear-gradient(141.85deg,rgb(33, 132, 157) 100%,rgb(188, 197, 219) 100%)',
    paddingVertical: 6,
    paddingHorizontal: 10,
    fontWeight: 'bold',
    fontSize: s(1),
    color: '#fff',
 
    marginRight: 5,
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
  },
  value: {
    fontSize: s(1),
    color: '#333',
    flex: 2,
    textAlign:"center",
    textAlignVertical:"center"
  },
  profileText: {
    fontSize: 18,
    marginBottom: 8,
    color: 'black',
    textAlign: 'center',
    justifyContent: 'center',
    alignItems: 'center',
  },
  button: {
    width: '60%',
    backgroundColor: 'linear-gradient(141.85deg,rgb(33, 132, 157) 100%,rgb(83, 122, 222) 199%)',
    borderRadius: 20,
    borderColor: 'white',
    borderWidth: 2,
    paddingVertical: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    //elevation: 3,
  },
  buttonText: {
    color: '#fff',
    fontSize: s(1.4),
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '80%',
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
  },
  languageText: {
    fontSize: 18,
    marginVertical: 10,
    color: 'black',
  },
  closeButton: {
    marginTop: 20,
    fontSize: 18,
    color: 'blue',
  },
  buttonsContainer:{
    width:w(100),
    alignItems:"center",
    gap:h(1.5),
    padding:10
  },
  scroll:{
    flex:1
    
  }
});

export default SettingsScreen;
