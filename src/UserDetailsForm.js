import React, { useState, useEffect } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
  Modal,
  ActivityIndicator,
  KeyboardAvoidingView,
} from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { GenderRadioButton } from './RadioButton';
import { patientRegisterList, clearPatientRegisterData } from './store/slices/PatientRegistrationSlice';
import SuccessScreen from './SuccessScreen';
import FailureScreen from './FailureScreen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DatePicker from 'react-native-date-picker';
import { isForMobile } from './assets/constants';
import checkNetworkConnectivity from "./utils/NetworkUtils";
import Snackbar from "react-native-snackbar";
import {t} from "i18next";
import LoadingScreen from './Loading';
import CheckBox from '@react-native-community/checkbox';
import SuccessScreen2 from './SuccessScreen2';

const UserDetailsForm = ({ route,selectedLanguage }) => {
  const { isSpecialization, isCampMode } = route?.params;
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { t, i18n } = useTranslation();
  const [isChecked, setIsChecked] = useState(false); // State for checkbox
  const isFocused = useIsFocused();

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    address: '',
    email: '',
    contactNumber: '',
    gender: '',
    date: null,
    age: '',
    capturedImage: null,
  });

  const [errors, setErrors] = useState({});
  const [isDatePickerVisible, setDatePickerVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(new Date());
  const [minDate, setMinDate] = useState(); // Initial min date
  const [maxDate, setMaxDate] = useState(); // Initial max date
  const [selectedDate, setSelectedDate] = useState();
  const [isAgeEntered, setIsAgeEntered] = useState(false);
  const [years, setYears] = useState([]); // List of years for dropdown
  const [selectedYear, setSelectedYear] = useState(''); // Selected year

  const isLoading = useSelector((state) => state.register.isLoading);
  const isSuccess = useSelector((state) => state.register.isSuccess);
  const isError = useSelector((state) => state.register.isError);
  const response = useSelector((state) => state.register.response);
  const isFirstConsult = true;
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    i18n.changeLanguage(selectedLanguage);
  }, [selectedLanguage]);

  useEffect(() => {
    return (() => {
      dispatch(clearPatientRegisterData());
    })
  }, []);




    // Toggle the modal visibility
    const toggleModal = () => {
      setModalVisible(!modalVisible);
    };


  const handleInputChange = (field, value) => {
    if (typeof value === 'string') {
      value = value.trim();
    }
    let newErrors = { ...errors };

    switch (field) {

      case 'age':
        if (!value || isNaN(value) || value < 1 || value > 110) {
          newErrors.age = true;
          setIsAgeEntered(false);
          setForm({ ...form, date: '' });

        } else {
          newErrors.age = false;
          setIsAgeEntered(true);

        }
        break;
      // Other cases for handling other inputs

      case 'contactNumber':
        if (!value || value.replace(/[^0-9]/g, '').length < 10) {
          newErrors.contactNumber = true;
        } else {
          newErrors.contactNumber = false;
        }
        break;

       case 'isChecked':
      const isCheckedValue = value; // Checkbox value directly
      if (!isCheckedValue) {
        newErrors.isChecked = true;
      } else {
        newErrors.isChecked = false;
      }
      setIsChecked(isCheckedValue); // Update the checkbox state
      break;

      default:
        newErrors[field] = false;
        break;
    }

    setForm({ ...form, [field]: value });
    setErrors(newErrors);
  };

  const handleCaptureImage = (imageUri) => {
    setForm({ ...form, capturedImage: imageUri });
    setErrors((prevErrors) => ({ ...prevErrors, capturedImage: false }));
  };

  const handleNextScreen = async () => {
    const newErrors = {};
    if (!form.firstName) newErrors.firstName = true;
    if (!form.lastName) newErrors.lastName = true;
    if (!form.date) newErrors.date = true;
    if (!form.age) newErrors.age = true;

    // } else {
    //   const dateRegex = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/(\d{4})$/;
    //   if (!dateRegex.test(form.date)) {
    //     newErrors.date = true;
    //   } else {
    //     const [day, month, year] = form.date.split('/');
    //     const dateOfBirth = new Date(`${year}-${month}-${day}`);
    //     const currentDate = new Date();
    //     if (dateOfBirth > currentDate) {
    //       newErrors.date = true;
    //     }
    //   }
    // }
    if (!form.contactNumber || form.contactNumber.replace(/[^0-9]/g, '').length < 10) {
      newErrors.contactNumber = true;
    }
    if (!form.gender) newErrors.gender = true;
    // if(!form.capturedImage) newErrors.capturedImage = true;

    // if (!form.capturedImage) {
    //   Alert.alert('Capture Required', 'Please capture the image.', [{ text: 'OK', style: 'cancel', color: 'red' }]);
    //   return;
    // }
    if (!form.isChecked) newErrors.isChecked = true; // If checkbox is unchecked, add an error for it
    

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const [day, month, year] = form.date.split('/');
    const dateOfBirth = new Date(`${year}-${month}-${day}`).getTime();

 
    await AsyncStorage.setItem("isAiRegistered","no");
    let base64Image =     await AsyncStorage.getItem("capturedImageBase64");
  



    const userData = {
      ...form,
      // dateOfBirth: new Date(form.date).getTime(),
      dateOfBirth,
      capturedImage: base64Image,
    };

    const isConnected = await checkNetworkConnectivity();
    if(!isConnected){
      Alert.alert(t("no_internet"), t("check_internet"));
      return;
    }

    try {
      console.log("userdata:-", userData);

      await dispatch(patientRegisterList({ combinedAllData: userData }));

      //This we are storing for to pass the data in AliveCorKardiaECG
      // const jsonValue = JSON.stringify(userData);
      // await AsyncStorage.setItem('patientData', jsonValue);

    } catch (error) {
      console.error('Error submitting form:', error);
      Alert.alert('Submission Failed', 'There was an error submitting the form. Please try again.');
    }
  };

  useEffect(() => {
    if (isFocused) {
      const fetchCapturedImage = async () => {
        try {
          const capturedImage = await AsyncStorage.getItem('capturedImage');
          console.log("Image from AsyncStorage:", capturedImage);
          if (capturedImage) {
            setForm((prevForm) => ({ ...prevForm, capturedImage }));
            console.log("Form updated with capturedImage:", capturedImage);
            await AsyncStorage.removeItem('capturedImage'); // Cleanup
          }
        } catch (error) {
          console.error('Error fetching captured image:', error);
        }
      };
  
      fetchCapturedImage();
    }
  }, [isFocused]);

  const handleFaceDetection = () => {
    navigation.navigate('FaceDetection');
    // navigation.navigate('FaceDetection', { onCaptureImage: handleCaptureImage,isSpecialization:isSpecialization },);
  };
  const handleAgreeChange = (newValue) => {
    setIsChecked((prevState) => !prevState);
    // Perform additional actions if needed
    console.log('Checkbox is now:', !isChecked);
  };

  // const handleTextInputChange = (input) => {
  //   let formattedInput = input;

  //   // Automatically add slashes after day and month
  //   if (formattedInput.length === 2 || formattedInput.length === 5) {
  //     if (!formattedInput.endsWith('/')) {
  //       formattedInput += '/';
  //     }
  //   }

  //   // Allow only numbers and slashes
  //   formattedInput = formattedInput.replace(/[^0-9/]/g, '');

  //   // Enforce the max length of 10 characters (dd/mm/yyyy)
  //   if (formattedInput.length > 10) {
  //     formattedInput = formattedInput.slice(0, 10);
  //   }

  //   setForm({ ...form, date: formattedInput });

  //   // Validate the date format
  //   const dateRegex = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/(\d{4})$/;
  //   if (!dateRegex.test(formattedInput)) {
  //     setErrors({ ...errors, date: true });
  //   } else {
  //     setErrors({ ...errors, date: false });
  //   }
  // };
  useEffect(() => {
    const storeUserData = async () => {
      if (isSuccess) {
      const patientId=  response.patientId;
        const [day, month, year] = form.date.split('/');
         const dateOfBirth = new Date(`${year}-${month}-${day}`).getTime();
        const userData = {
          ...form,
          // dateOfBirth: new Date(form.date).getTime(),
          dateOfBirth,
          patientId,
        };
        console.log("response:-",response)
        const jsonValue = JSON.stringify(userData);
        await AsyncStorage.setItem('patientData', jsonValue);
        await AsyncStorage.removeItem("capturedImageBase64");
      }
    };

    storeUserData();
  }, [isSuccess]);

  const calculateMinMaxDates = () => {

    if (form.age.trim() !== '' && !isNaN(form.age)) {
      const currentYear = new Date().getFullYear();

      const birthYear = currentYear - parseInt(form.age, 10);
      setMinDate(new Date(birthYear - 1, 0, 1));
      setMaxDate(new Date(birthYear + 1, 11, 31));
      setDate(new Date(birthYear, 0, 1));
    }
  };

  const showDatepicker = () => {
    calculateMinMaxDates(); // Calculate minYear when the date picker is opened
    setOpen(true);
  };

  return (
    isLoading ? (
      // <Modal transparent={true} animationType="none" visible={isLoading}>
      //   <View style={styles.loaderContainer}>
      //     <ActivityIndicator size="large" color="white" />
      //   </View>
      // </Modal>
      <LoadingScreen/>

    ) : isError ? (
      <FailureScreen onTryAgain={() => {
        dispatch(clearPatientRegisterData());
        navigation.replace('UserDetailsForm',{isSpecialization:route.params.isSpecialization, isCampMode: route.params.isCampMode});
      }} />
    ) : isSuccess ? (
      isSpecialization ? (
        <SuccessScreen2
        label1={t("congratulations")}
        label2={`${t("patient_register")} ${response.patientId}`}
        handleBackPress={()=>{
          navigation.navigate("BookingScreen")
        }}
        
        />
      ) : (
        <SuccessScreen
        label1={t("congratulations")}
        label2={t("patient_register")}
        onNavigate={() => {

          // Navigate to another screen
          navigation.replace('ModeOfService', { isFirstConsult: isFirstConsult,isCampMode: route.params.isCampMode, patientId: response.patientId, hasPackage: response.hasPackage });
        }}
         
        />
      )
    ) : (
      <KeyboardAvoidingView behavior='padding' keyboardVerticalOffset={50} style={styles.container}>
        <View style={styles.card}>
          <ScrollView>
            <View style={{ alignItems: 'center', width: '100%', justifyContent: 'center' }}>
              <Image source={require('./assets/patientRegister.png')} style={{ width: 200, height: 200, marginTop: 13 }} />
            </View>

            <View style={{ flexDirection: 'row', width: '100%', marginTop: 10 }}>
              <View style={{ width: '45%' }}>
                <Text style={{ color: 'white', fontSize: 18 }}>{t('firstname')}<Text style={{ color: 'red' }}>*</Text></Text>
                <TextInput
                  style={[styles.input, errors.firstName && styles.errorInput]}
                  value={form.firstName}
                  placeholder={t('enter_first_name')}
                  placeholderTextColor={(errors.firstName && 'red') || 'grey'}
                  onChangeText={(value) => handleInputChange('firstName', value.replace(/[^a-zA-Z]/g, ''))}
                />
              </View>
              <View style={{ width: '45%', marginStart: 20 }}>
                <Text style={{ color: 'white', fontSize: 18 }}>{t('lastname')}<Text style={{ color: 'red' }}>*</Text></Text>
                <TextInput
                  style={[styles.input, errors.lastName && styles.errorInput]}
                  value={form.lastName}
                  placeholder={t('enter_last_name')}
                  placeholderTextColor={(errors.lastName && 'red') || 'grey'}
                  onChangeText={(value) => handleInputChange('lastName', value.replace(/[^a-zA-Z]/g, ''))}
                />
              </View>
            </View>

            <View style={{ marginTop: 20, width: '100%' }}>
            <Text style={{ color: 'white', fontSize: 18 }}>
             {t('age')}
              <Text style={{ color: 'red' }}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, errors.age && styles.errorInput]}
              value={form.age}
              keyboardType="numeric"
              maxLength={3} // Limit to 3 digits
              placeholder={t('enter_age')}
              placeholderTextColor={(errors.age && 'red') || 'grey'}
              onChangeText={(value) => handleInputChange('age', value.replace(/[^0-9]/g, ''))}
            />
          </View>


          {isAgeEntered && (
            <View style={{ marginTop: 20, width: '100%' }}>
              <Text style={{ color: 'white', fontSize: 18 }}>
                {t('date_of_birth')}
                <Text style={{ color: 'red' }}>*</Text>
              </Text>
              <TouchableOpacity >
                <TextInput
                  style={[styles.input, errors.date && styles.errorInput]}
                  value={form.date}
                  placeholder={"DD/MM/YYYY"}
                  placeholderTextColor={(errors.date && 'red') || 'grey'}
                  onTouchStart={showDatepicker}
                  showSoftInputOnFocus={false}
                />
              </TouchableOpacity>
            </View>
          )}

          <DatePicker
            modal
            open={open}
            date={date}
            mode="date"
            minimumDate={minDate}
             maximumDate={maxDate}
            onConfirm={(selectedDate) => {
              setOpen(false);
              setDate(selectedDate);
              setSelectedDate(selectedDate);

              // Format the selected date as DD/MM/YYYY
              const formattedDate = selectedDate.toLocaleDateString('en-GB');
              handleInputChange('date', formattedDate);
            }}
            onCancel={() => {
              setOpen(false);
            }}
          />


                {/* <View style={{ marginTop: 20, width: '100%' }}>
              <Text style={{ color: 'white', fontSize: 18 }}>
                {t('dateofbirth')}
                <Text style={{ color: 'red' }}>*</Text>
              </Text>
              <TextInput
                style={[styles.input, errors.date && styles.errorInput]}
                placeholder={"DD/MM/YYYY"}
                placeholderTextColor={(errors.date && 'red') || 'grey'}
                editable={true}
                value={form.date}
                onChangeText={handleTextInputChange}
                keyboardType="numeric"
              />
              {errors.date && <Text style={{ color: 'red' }}>{t('Invalid date')}</Text>}
            </View> */}


            <View style={{ marginTop: 20, width: '100%' }}>
              <Text style={{ color: 'white', fontSize: 18 }}>{t('mobile_number')}<Text style={{ color: 'red' }}>*</Text></Text>
              <View style={{ flexDirection: 'row' }}>
                <View style={{ width: '15%' }}>
                  <TextInput
                    style={styles.input}
                    editable={false}
                    placeholder='+91'
                    placeholderTextColor='grey'
                  />
                </View>
                <View style={{ width: '80%', marginStart: 10 }}>
                  <TextInput
                    style={[styles.input, errors.contactNumber && styles.errorInput]}
                    maxLength={10}
                    value={form.contactNumber}
                    keyboardType="numeric"
                    placeholder={t('enter_mobile_number')}
                    placeholderTextColor={(errors.contactNumber && 'red') || 'grey'}
                    onChangeText={(value) => handleInputChange('contactNumber', value.replace(/[^0-9]/g, ''))}
                  />
                  {errors.contactNumber && <Text style={{ color: 'red' }}>{t('Invalid contact number')}</Text>}

                </View>
              </View>
            </View>

            <View style={{ marginTop: 20, width: '100%' }}>
              <Text style={{ color: 'white', fontSize: 18 }}>{t('gender')}<Text style={{ color: 'red' }}>*</Text></Text>
              <GenderRadioButton value={form.gender} onValueChange={(value) => handleInputChange('gender', value)} selectedLanguage={selectedLanguage} />
              {errors.gender && <Text style={{ color: 'red' }}>{"Select the gender"}</Text>}
            </View>
           

            <View style={{ marginTop: 20, width: '100%' }}>
              <View style={{ marginTop: 20, width: '100%', flexDirection: 'row' }}>
                <View>
                  <Text style={{ color: 'white', fontSize: 20, marginRight: 30 }}>{t('capture-image')}
                    {/* <Text style={{ color: 'red' }}>*</Text> */}
                    </Text>
                </View>
                <View>
                  <TouchableOpacity onPress={handleFaceDetection}>
                    <Image source={require('../src/assets/camera.png')} style={{ width: 30, height: 30 }} />
                  </TouchableOpacity>
                </View>
              </View>

              {form.capturedImage && (
  <View style={{ marginTop: 20, width: '100%' }}>
    <Image
      source={{ uri: `file://${form.capturedImage}`}} // Use the direct file path
      style={{ width: 200, height: 200, transform: [{ rotate: '0deg' }]}}
    />
  </View>
)}

{errors.capturedImage && <Text style={{ color: 'red' }}>{t('capture_image')}</Text>}

              <View style={styles.checkboxContainer}>

            <TouchableOpacity
            onPress={() => handleInputChange('isChecked', !isChecked)}
            //  value={form.isChecked} onValueChange={(value) => handleInputChange('isChecked', value)}
            style={styles.checkbox}>
            {isChecked && <Text style={styles.checkMark}>✔</Text>}
          </TouchableOpacity>
      
    <Text style={styles.introText}>
        By using this app, you agree to the{' '}
        <Text style={styles.link} onPress={toggleModal}>
          Terms and Conditions
        </Text>
      </Text>     
        </View>
        {errors.isChecked && <Text style={{ color: 'red' }}>To proceed, please agree to the terms and conditions</Text>}


      {/* Modal for showing full Terms and Conditions */}
       <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={toggleModal}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <ScrollView style={styles.scrollContainer}>
              <Text style={styles.modalTitle}>Terms and Conditions</Text>
              <Text style={styles.modalText}> 
                {/* Insert your full Terms and Conditions text here */}
                 1. I voluntarily agree to consult with a doctor using this device.
                 {'\n'}
                2. I understand the limitations of remote consultations, including the inability to perform physical examinations. {'\n'}
                3. I consent to the collection, storage, and secure use of my health data in compliance with applicable laws. {'\n'}
                {/* Add more terms as needed */}
              </Text>
            </ScrollView> 
            <TouchableOpacity onPress={toggleModal} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal> 
     
            </View>
          
          </ScrollView>
        </View>
        
        {isLoading && (
          <Modal transparent={true} animationType="none" visible={isLoading}>
            <View style={styles.loaderContainer}>
              <ActivityIndicator size="large" color="white" />
            </View>
          </Modal>
        )}

        <TouchableOpacity onPress={handleNextScreen} style={styles.nextButton}>
          <Image source={require('./assets/right-arrow.png')} style={{ width: 40, height: 25 }} />
        </TouchableOpacity>
      </KeyboardAvoidingView>
    ));
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#52b1c7',
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#32879B',
    width: '86%',
    height: '80%',
    borderRadius: 10,
    padding: 20,
    position: 'relative',
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 8,
    borderColor: 'white',
    backgroundColor: 'white',
    marginTop: 10,
    color: 'black',
  },
  calendarIcon: {
    position: 'absolute',
    right: 10,
    top: 40,
    zIndex: 1,
  },
  doneButton: {
    backgroundColor: '#32879B',
    padding: 8,
    alignItems: 'center',
    width: '100%',
    justifyContent: 'center',
  },
  rightArrowContainer: {
    position: 'absolute',
    bottom: 0,
    margin: 20,
  },
  errorInput: {
    borderColor: 'red',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  nextButton: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    alignItems: 'center',
    borderRadius: 8,
    marginTop: 20,
    width: '40%',
  },
  enterButton: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 3,
    borderColor: 'white',
    backgroundColor: 'white',
    color: 'black',
    marginTop:10,
    alignItems:'center',
    justifyContent:'center'
  },
  introText: {
    fontSize: 20,
  },
  link: {
    color: 'blue',
    textDecorationLine: 'underline',
  },
  modalBackground: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContainer: {
    width: '80%',
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
  },
  scrollContainer: {
    maxHeight: '70%',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    color:"black"
  },
  modalText: {
    fontSize: 16,
    lineHeight: 24,
    color:"black"

  },
  closeButton: {
    marginTop: 20,
    backgroundColor: '#2196F3',
    padding: 10,
    borderRadius: 5,
    alignItems: 'center',
  },
  closeButtonText: {
    color: 'white',
    fontSize: 16,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    marginTop:20
  },
  checkboxText: {
    fontSize: 16,
    marginLeft: 8,
  },
  checkbox: {
    width: 30,
    height: 30,
    borderWidth: 1,
    borderColor: "#000",
    borderRadius: 4,
    marginRight: 10,
    backgroundColor: "#FFF",
    alignItems:"center",
    justifyContent:"center"
  },
});

export default UserDetailsForm;
