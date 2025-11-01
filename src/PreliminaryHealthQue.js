import React, { useEffect, useState } from "react";
import {
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    TextInput,
    ScrollView,
    KeyboardAvoidingView,
    ActivityIndicator
} from 'react-native';
import { PriorityPatientButton, RadioButton1 } from "./RadioButton";
import { appColor, reach } from "./assets/colors";
import { useNavigation } from "@react-navigation/native";
import { useTranslation } from 'react-i18next';
import CustomDropdown from "./Dropdown";
import { imageServerUrl, isForMobile } from "./assets/constants";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useDispatch, useSelector } from "react-redux";
import FastImage from "react-native-fast-image";
import { pastHistoryQR } from "./store/slices/PastHistoryQRImageSlice";
import LoadingScreen from "./Loading";
 
const PreliminaryHealthQue = ({ route, selectedLanguage }) => {
    const { t, i18n } = useTranslation();
    // const [isAiRegistered, setIsAiRegistered] = useState(null);
 
    // const [isLoading, setIsLoading] = useState(true);
    // const [pastQRData, setPastQRData] = useState(null);
    // const [error, setError] = useState(null);
 
    const isLoading = useSelector((state) => state.pastHistoryQR.isLoading);
    const isSuccess = useSelector((state) => state.pastHistoryQR.isSuccess);
    const error = useSelector((state) => state.pastHistoryQR.isError);
    const pastQRData = useSelector((state) => state.pastHistoryQR.pastQRData);
   
 
    const navigation = useNavigation();
    const dispatch = useDispatch();
 
    const userData = route?.params?.userData;
    const isFirstConsult = route?.params?.isFirstConsult;
    const patientId = route?.params?.patientId;
    const isCampMode = route?.params?.isCampMode;
    const appointmentId = route?.params?.appointmentId;
    const hasPackage = route?.params?.hasPackage;


    const [form, setForm] = useState({
        smoking: null,
        drinkingAlcohol: null,
        harmfulSubstance: null,
        allergies: null,
        allergiesData: null,
        pregnant: null,
        specialDiet: null,
        takingMedications: null,
        medicationHistory: null,
        havingSurgery: null,
        surgeryHistory: null,
        // emergencyFirstName: null,
        // emergencyLastName: null,
        // emergencyContactNumber: null,
        // emergencyRelation: null,
        isPriorityPatient: undefined,
    });
    const [errors, setErrors] = useState({});

    const relationData = [
        { value: 'BROTHER', labelKey: t('brother') },
        { value: 'SISTER', labelKey: t('sister') },
        { value: 'MOTHER', labelKey: t('mother') },
        { value: 'FATHER', labelKey: t('father') },
        { value: 'NEIGHBOUR', labelKey: t('neighbour') },
        { value: 'FRIEND', labelKey: t('friend') },
        { value: 'OTHER', labelKey: t('other') },
    ];
 
 
    useEffect(() => {
        // Fetch past QR data only once when the component mounts
        const fetchQRData = async () => {
            if (patientId) {
                try {
                    await dispatch(pastHistoryQR(patientId));
                } catch (error) {
                    console.error("Error fetching QR data:", error);
                }
            } else {
                console.warn("patientId is not available.");
            }
        };
    
        fetchQRData();
        // Only run once on mount
    }, []); // Empty dependency array ensures it runs only on component mount
    
 

 
    useEffect(() => {
        i18n.changeLanguage(selectedLanguage);
    }, [selectedLanguage]);
   
    // useEffect(() => {
    //     const checkRegistrationStatus = async () => {
    //       try {
    //         const registrationStatus = await AsyncStorage.getItem("isAiRegistered");
    //         setIsAiRegistered(registrationStatus);
    //       } catch (error) {
    //         console.error("Error fetching registration status:", error);
    //       }
    //     };
    //     checkRegistrationStatus();
    //   }, []);
 
    const buttonTextAfterSelection = (selectedItem) => {
        return selectedItem.labelKey;
    };

    const rowTextForSelection = (item) => {
        return item.labelKey;
    };

    const handleInputChange = (field, value) => {
        if (field === 'emergencyContactNumber') {
            const numericValue = value.replace(/[^0-9]/g, '');
            setForm({ ...form, emergencyContactNumber: numericValue });
            setErrors({
                ...errors,
                contactNumber: numericValue.length !== 10,
            });
        } else if (field === 'isPriorityPatient') {
            setForm({ ...form, isPriorityPatient: value });
            setErrors({ ...errors, isPriorityPatient: value === undefined });
        } else {
            setForm({ ...form, [field]: value });
        }
    };

    const handleNextScreen = () => {
        const newErrors = {};
        if (!isCampMode && form.isPriorityPatient === undefined) {
          newErrors.isPriorityPatient = true;
      }
        // Validate surgeryHistory if havingSurgery is 'YES'
        if (form.allergies === 'YES' && (!form.allergiesData || form.allergiesData.trim() === '')) {
            newErrors.allergiesDataError= true;
        }
        // Validate surgeryHistory if havingSurgery is 'YES'
        if (form.takingMedications === 'YES' && (!form.medicationHistory || form.medicationHistory.trim() === '')) {
            newErrors.medicationHistoryError= true;
        }
        // Validate surgeryHistory if havingSurgery is 'YES'
        if (form.havingSurgery === 'YES' && (!form.surgeryHistory || form.surgeryHistory.trim() === '')) {
            newErrors.surgeryHistoryError= true;
        }
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }
        const emergencyData = {
            emergencyFirstName: form.emergencyFirstName,
            emergencyLastName: form.emergencyLastName,
            emergencyContactNumber: form.emergencyContactNumber,
            emergencyRelation: form.emergencyRelation,
        };

        const preliminaryData = {
            patientId,
            ...form,
        };

        const combinedData = {
            ...emergencyData,
            healthProfileDTO: preliminaryData,
        };

        if (isForMobile) {
            navigation.navigate('vitals', { combinedData, patientId, isFirstConsult, isCampMode });
        } else {
          navigation.navigate('BasicHealthCheckup', { combinedData, patientId, isFirstConsult ,isCampMode, appointmentId, hasPackage});
        }
        console.log("combined data", combinedData);
    };

    return (
      <KeyboardAvoidingView
        behavior="padding"
        keyboardVerticalOffset={150}
        style={{
          backgroundColor: reach,
          height: '100%',
          justifyContent: 'center',
        }}>
        <ScrollView>
          <View style={{backgroundColor: reach}}>

          { !isCampMode &&  
            <View style={styles.card}>
              <View
                style={{
                  alignItems: 'center',
                  flexDirection: 'row',
                  justifyContent: 'center',
                  marginTop: 20,
                }}>
                <Text
                  style={{color: appColor, fontSize: 20, fontWeight: 'bold'}}>
                  {t('priority_patient_title')}
                </Text>
              </View>
              <View style={{marginTop: 20, width: '100%'}}>
                <Text style={{color: 'black', fontSize: 18}}>
                  {t('priority_patient')}
                  <Text style={{color: 'red'}}>*</Text>
                </Text>
                <PriorityPatientButton
                  value={form.isPriorityPatient}
                  onValueChange={value =>
                    handleInputChange('isPriorityPatient', value)
                  }
                  selectedLanguage={selectedLanguage}
                />
                {errors.isPriorityPatient && (
                  <Text style={{color: 'red'}}>{t('select_priority')}</Text>
                )}
              </View>
            </View>
      }

            <View style={styles.card}>
              <View style={styles.columnDivide}>
                <View style={styles.viewInput}>
                  <Text style={styles.inputColor}>{t('do-you-smoke')}</Text>
                </View>
                <View style={{width: '40%'}}>
                  <RadioButton1
                    value={form.smoking}
                    onValueChange={value => handleInputChange('smoking', value)}
                  />
                </View>
              </View>

              <View style={styles.columnDivide}>
                <View style={styles.viewInput}>
                  <Text style={styles.inputColor}>{t('drinking-alcohol')}</Text>
                </View>
                <View style={{width: '40%'}}>
                  <RadioButton1
                    value={form.drinkingAlcohol}
                    onValueChange={value =>
                      handleInputChange('drinkingAlcohol', value)
                    }
                  />
                </View>
              </View>

              <View style={styles.columnDivide}>
                <View style={styles.viewInput}>
                  <Text style={styles.inputColor}>{t('allergies')}</Text>
                </View>
                <View style={{width: '40%'}}>
                  <RadioButton1
                    value={form.allergies}
                    onValueChange={value =>
                      handleInputChange('allergies', value)
                    }
                  />
                </View>
              </View>
              {form.allergies === 'YES' && (
                <View style={styles.columnDivide}>
                  <TextInput
                    style={styles.input}
                    value={form.allergiesData}
                    placeholder={t('enter_allergies')}
                    placeholderTextColor={
                      (errors.allergiesDataError && 'red') || 'grey'
                    }
                    onChangeText={value =>
                      handleInputChange('allergiesData', value)
                    }
                  />
                </View>
              )}

              <View style={styles.columnDivide}>
                <View style={styles.viewInput}>
                  <Text style={styles.inputColor}>{t('pregnant')}</Text>
                </View>
                <View style={{width: '40%'}}>
                  <RadioButton1
                    value={form.pregnant}
                    onValueChange={value =>
                      handleInputChange('pregnant', value)
                    }
                  />
                </View>
              </View>

              <View style={styles.columnDivide}>
                <View style={styles.viewInput}>
                  <Text style={styles.inputColor}>
                    {t('taking-medication')}
                  </Text>
                </View>
                <View style={{width: '40%'}}>
                  <RadioButton1
                    value={form.takingMedications}
                    onValueChange={value =>
                      handleInputChange('takingMedications', value)
                    }
                  />
                </View>
              </View>
              {form.takingMedications === 'YES' && (
                <View style={styles.columnDivide}>
                  <TextInput
                    style={styles.input}
                    value={form.medicationHistory}
                    placeholder={t('enter_medication')}
                    placeholderTextColor={
                      (errors.medicationHistoryError && 'red') || 'grey'
                    }
                    onChangeText={value =>
                      handleInputChange('medicationHistory', value)
                    }
                  />
                </View>
              )}

              <View style={styles.columnDivide}>
                <View style={styles.viewInput}>
                  <Text style={styles.inputColor}>{t('surgery-history')}</Text>
                </View>
                <View style={{width: '40%'}}>
                  <RadioButton1
                    value={form.havingSurgery}
                    onValueChange={value =>
                      handleInputChange('havingSurgery', value)
                    }
                  />
                </View>
              </View>
              {form.havingSurgery === 'YES' && (
                <View style={styles.columnDivide}>
                  <TextInput
                    style={styles.input}
                    value={form.surgeryHistory}
                    placeholder={t('enter_surgery')}
                    placeholderTextColor={
                      (errors.surgeryHistoryError && 'red') || 'grey'
                    }
                    onChangeText={value =>
                      handleInputChange('surgeryHistory', value)
                    }
                  />
                </View>
              )}
            </View>

            <View style={styles.card}>
              <View
                style={{
                  alignItems: 'center',
                  flexDirection: 'row',
                  justifyContent: 'center',
                }}>
                <Text
                  style={{color: appColor, fontSize: 20, fontWeight: 'bold'}}>
                  Emergency Contact
                </Text>
              </View>

              <View
                style={{flexDirection: 'row', width: '100%', marginTop: 25}}>
                <View style={{width: '45%'}}>
                  <Text style={{color: 'black', fontSize: 18}}>
                    {t('firstname')}
                  </Text>
                  <TextInput
                    style={styles.input}
                    value={form.emergencyFirstName}
                    placeholder={t('enter_first_name')}
                    placeholderTextColor="grey"
                    onChangeText={value =>
                      handleInputChange(
                        'emergencyFirstName',
                        value.replace(/[^a-zA-Z]/g, ''),
                      )
                    }
                  />
                </View>
                <View style={{width: '45%', marginLeft: '10%'}}>
                  <Text style={{color: 'black', fontSize: 18}}>
                    {t('lastname')}
                  </Text>
                  <TextInput
                    style={styles.input}
                    value={form.emergencyLastName}
                    placeholder={t('enter_last_name')}
                    placeholderTextColor="grey"
                    onChangeText={value =>
                      handleInputChange(
                        'emergencyLastName',
                        value.replace(/[^a-zA-Z]/g, ''),
                      )
                    }
                  />
                </View>
              </View>

              <View
                style={{flexDirection: 'row', width: '100%', marginTop: 25}}>
                <View style={{width: '45%'}}>
                  <Text style={{color: 'black', fontSize: 18}}>
                    {t('contact_number')}
                  </Text>
                  <TextInput
                    style={styles.input}
                    value={form.emergencyContactNumber}
                    placeholder={t('enter_contact_number')}
                    placeholderTextColor="grey"
                    maxLength={10}
                    keyboardType="numeric"
                    onChangeText={value =>
                      handleInputChange('emergencyContactNumber', value)
                    }
                  />
                  {errors.contactNumber && (
                    <Text style={{color: 'red'}}>
                      {'Please enter a valid contact number'}
                    </Text>
                  )}
                </View>

                <View style={{width: '45%', marginLeft: '10%'}}>
                  <Text style={{color: 'black', fontSize: 18}}>
                    {t('relationship')}
                  </Text>
                  <CustomDropdown
                    selectedLanguage={selectedLanguage}
                    style={{
                      height: 60,
                      backgroundColor: '#f4f4f4',
                      width: '100%',
                    }}
                    buttonTextAfterSelection={buttonTextAfterSelection}
                    rowTextForSelection={rowTextForSelection}
                    data={relationData}
                    onSelect={selectedItem =>
                      handleInputChange('emergencyRelation', selectedItem.value)
                    }
                    defaultButtonText={t('select')}
                  />
                </View>
              </View>
            </View>

            <View style={styles.pastQR}>
              {isLoading ? (
                <LoadingScreen/>
              ) : error ? (
                <Text style={styles.errorText}>Error fetching QR data</Text>
              ) : pastQRData && pastQRData.pastHistoryQrCodeImage ? (
                <View style={{alignContent:"center",alignSelf:"center",alignItems:"center"}}>
                  <FastImage
                    source={{
                      uri: `${imageServerUrl}${pastQRData.pastHistoryQrCodeImage}`,
                    }}
                    style={{width: 150, height: 150, borderRadius: 55}}
                    placeholder={{uri: './assets/profile.png'}}
                  />
                  <Text style={styles.noDataText}>Please scan the QR code to upload past history.</Text>
                </View>
              ) : (
                <Text style={styles.noDataText}>No QR data available</Text>
              )}
            </View>

            <View
              style={{alignItems: 'center', marginTop: 10, marginBottom: 30}}>
              <TouchableOpacity onPress={handleNextScreen}>
                <View style={styles.nextButton}>
                  <Text style={styles.textColor}>{t('next')}</Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
}

export default PreliminaryHealthQue;

const styles = StyleSheet.create({
    columnDivide: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 20,
        width: '100%'
    },
    card: {
        padding: 20,
        marginTop: 30,
        borderRadius: 5,
        backgroundColor: 'white',
        width: '93%',
        alignSelf: 'center',
        borderBottomRightRadius:50,
        borderTopLeftRadius:50
    },
    viewInput: {
        width: '60%'
    },
    inputColor: {
        fontSize: 18,
        color: 'black'
    },
    input: {
        borderWidth: 1,
    borderRadius: 8,
    padding: 8,
    borderColor: 'black',
    backgroundColor: 'white',
    marginTop: 10,
    color: 'black',
    },
    nextButton: {
        height: 50,
        width: 180,
        backgroundColor: 'white',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 30,
        marginTop: 40
    },
    textColor: {
        fontSize: 18,
        color: appColor,
        fontWeight: 'bold'
    },
    pastQR: {
       
        alignItems: 'center',
        justifyContent: 'center',
        marginTop:30,
    },
    image: {
        width: 150,
        height: 150,
    },
 
});
