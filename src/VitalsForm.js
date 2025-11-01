
import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  Alert,
} from "react-native";
import { appColor, appliteColor, grey } from './assets/colors';
import { useDispatch, useSelector } from 'react-redux';
import { clearPatientDetailsData, patientDetailsList } from './store/slices/PatientDetailsSlice';
import FailureScreen from './FailureScreen';
import SuccessScreen from './SuccessScreen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import checkNetworkConnectivity from "./utils/NetworkUtils";

const VitalsForm = ({ route }) => {
  const navigation = useNavigation();
  const [bloodPressure, setBloodPressure] = useState();
  const [heartRate, setHeartRate] = useState();
  const [temperature, setTemperature] = useState();
  const [heightCm, setHeightCm] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [spo2Percentage, setSpo2Percentage] = useState('');
  const [fastingBloodSugar, setFastingBloodSugar] = useState('');
  const [beforeMealBloodSugar, setBeforeMealBloodSugar] = useState('');
  const [afterMealBloodSugar, setAfterMealBloodSugar] = useState('');
  const [randomBloodSugar, setRandomBloodSugar] = useState('');
  const [symptoms, setSympotms] = useState('');
  const [isVital, setIsVital] = useState(false);
  const [consultationModuleEnabled, setConsultationModuleEnabled] = useState(false);


  const [showBasicVitals, setshowBasicVitals] = useState(true);

  const [state, setState] = useState(false);
  const [showSuccessScreen, setShowSuccessScreen] = useState(false);

  const [bpError, setBpError] = useState(false);
  const [pulseError, setPulseError] = useState(false);
  const [heightError, setHeightError] = useState(false);
  const [weightError, setWeightError] = useState(false);
  const [spO2Error, setSPO2Error] = useState(false);
  const [temperatureError, setTemperatureError] = useState(false);
  //const [patientId, setPatientId] = useState(null);

  const dispatch = useDispatch();

  const isLoading = useSelector((state) => state.patientDetails.isLoading);
  const isSuccess = useSelector((state) => state.patientDetails.isSuccess);
  const isError = useSelector((state) => state.patientDetails.isError);
  const response = useSelector((state) => state.patientDetails.response);

  const isFirstConsult = route?.params?.isFirstConsult;
  const patientId = route.params.patientId;
  const { combinedData } = route.params;
  
  const isCampMode=route?.params?.isCampMode;
   const isCampModeDefined = isCampMode ?? false; 
    const visitTypeMap = {
      true: { true: "CAMP_VITAL", false: "CAMP_CONSULTATION" },
      false: { true: "VITAL", false: "CONSULTATION" },
    };

  const submitAllData = {
    bloodPressure,
    heartRate,
    weightKg,
    heightCm,
    spo2Percentage,
    temperature,
    fastingBloodSugar,
    beforeMealBloodSugar,
    afterMealBloodSugar,
    randomBloodSugar,
    symptoms
  }

  const combinedAllData = {
    patientId: patientId,
    ...combinedData,
    vitalSignsDTO: submitAllData,
    visitType: visitTypeMap[isCampModeDefined][isVital]
  };

  useEffect(() => {
    const fetchStorageData = async () => {
      try {
        const vitals = await AsyncStorage.getItem('Vitals');
        const consultationModuleEnabled = await AsyncStorage.getItem('consultationModuleEnabled');


        console.log("isvital",vitals);
        setConsultationModuleEnabled(JSON.parse(consultationModuleEnabled));
        setIsVital(JSON.parse(vitals));

      } catch (error) {
        console.error('Failed to load data from AsyncStorage', error);
      }
    };

    fetchStorageData();
  }, []);

  useEffect(() => {

    return () => {
      dispatch(clearPatientDetailsData());
    };
  }, []);
  const validateData = () => {
    if (!bloodPressure) {
      setBpError(true);
      return;
    }

    if (!heartRate) {
      setPulseError(true);
      return;
    }


    if (!heightCm) {
      setHeightError(true);
      return;
    }

    if (!weightKg) {
      setWeightError(true);
      return;
    }

    if (!spo2Percentage) {
      setSPO2Error(true);
      return;
    }

    if (!temperature) {
      setTemperatureError(true);
      return;
    }

    onSubmit();
  }
  const onSubmit = async () => {

    const isConnected = await checkNetworkConnectivity();
    if(!isConnected){
      Alert.alert("No Internet", "Please check your Internet connection.");
      return;
    }
    await dispatch(patientDetailsList({ combinedAllData}));
    // navigation.navigate('PatientComponent', combinedAllData);
  };



  const handleBpInputChange = (text) => {
    if (bloodPressure) {
      setBpError(false);
    }
    // Add '/' after entering 3 digits
    if (text.length === 3 && !text.includes('/')) {
      text += '/';
    }

    setBloodPressure(text);
  };

  const handleTemperature = (value) => {
    if (temperature) {
      setTemperatureError(false);
    }
    setTemperature(value);
  }
  const handleHeight = (value) => {
    if (heightCm) {
      setHeightError(false);
    }
    setHeightCm(value);
  }

  const handleWeight = (value) => {
    if (weightKg) {
      setWeightError(false);
    }
    setWeightKg(value);
  }
  const handleSPO2 = (value) => {
    if (spo2Percentage) {
      setSPO2Error(false);
    }
    setSpo2Percentage(value);
  }
  const handleHeartRate = (value) => {
    if (heartRate) {
      setPulseError(false);
    }
    setHeartRate(value);
  }
  return (
    isLoading ? (
      <ActivityIndicator size="large" color="#0000ff" />

    ) : isError ? (
      <FailureScreen onTryAgain={() => {
        navigation.replace('Home');
      }} />
    ) : isSuccess ? (
      <SuccessScreen
        label1="Congratulations"
        label2="Patient Registered Successful"
        onNavigate={() => {

          console.log("isVital after success:", isVital);

          // Navigate to another screen
          console.log('response',response)
          console.log('isVital',isVital);
          if(isVital ){
            navigation.replace('ProceedForConsultation',{response,isFirstConsult:isFirstConsult,consultationModuleEnabled:consultationModuleEnabled});
          }else{
            navigation.replace('QueComponent',{patientId:response.patientId, visitId:response.visitId });
          }
        }} />
    ) : (
      <KeyboardAvoidingView behavior='padding'
          keyboardVerticalOffset={90}
       style={{ flex: 1 }}>
        <ScrollView style={{ flexGrow: 1, backgroundColor: '#52b1c7' }}>
          <View style={styles.container}>
            <View style={styles.heading}>
              <Text style={styles.title}>Vitals</Text>
              <TouchableOpacity
                onPress={validateData} >
                <Image
                  source={require('./assets/right-arrow.png')}
                  style={{ width: 40, height: 25, marginRight: 10 }}
                />
              </TouchableOpacity>
            </View>


            <TouchableOpacity style={styles.bloodGlucoseContainer} onPress={() => setshowBasicVitals(!showBasicVitals)}>
              <View style={styles.arrowContainer}>
                <Text style={styles.arrow}>Basic Vitals</Text>
                <Text style={styles.arrow}>{showBasicVitals ? '▲' : '▼'}</Text>
              </View>
            </TouchableOpacity>

            {showBasicVitals && (
              <View style={styles.formContainer}>
                <View style={styles.inputTitleContainer}>
                  <Image
                    source={require('./assets/bp_icon.png')}
                    style={styles.formTitleIcon}
                  />
                  <Text style={styles.inputTitle}>BP</Text>
                </View>
                <View style={styles.inputContainer}>
                  <TextInput
                    style={[styles.input, bpError && styles.errorInput]}
                    keyboardType="numeric"
                    placeholder="Enter BP Value (e.g., 120/80)"
                    fontSize={12}
                    placeholderTextColor={(bpError && 'red') || 'grey'}
                    value={bloodPressure}
                    onChangeText={handleBpInputChange}
                  />
                  <Text style={styles.unitsText}>mmHg</Text>

                </View>

                <View style={styles.inputTitleContainer}>
                  <Image
                    source={require('./assets/pulse_icon.png')}
                    style={styles.formTitleIcon}
                  />
                  <Text style={styles.inputTitle}>Pulse</Text>
                </View>
                <View style={styles.inputContainer}>
                  <TextInput
                    style={[styles.input, pulseError && styles.errorInput]}
                    keyboardType="numeric"
                    placeholder=" Enter Pulse (bpm)"
                    placeholderTextColor={(pulseError && 'red') || 'grey'}
                    fontSize={12}
                    value={heartRate}
                    onChangeText={handleHeartRate}
                  />
                  <Text style={styles.unitsText}>bpm</Text>

                </View>
                <View style={styles.inputTitleContainer}>
                  <Image
                    source={require('./assets/height_icon.png')}
                    style={styles.formTitleIcon}
                  />
                  <Text style={styles.inputTitle}>Height</Text>
                </View>
                <View style={styles.inputContainer}>
                  <TextInput
                    style={[styles.input, heightError && styles.errorInput]}
                    keyboardType="numeric"
                    placeholder="Enter Height (Cm)"
                    fontSize={12}
                    value={heightCm}
                    onChangeText={handleHeight}
                    placeholderTextColor={(heightError && 'red') || 'grey'}
                  />
                  <Text style={styles.unitsText}>Cm</Text>

                </View>
                <View style={styles.inputTitleContainer}>
                  <Image
                    source={require('./assets/weight_icon.png')}
                    style={styles.formTitleIcon}
                  />
                  <Text style={styles.inputTitle}>Weight</Text>
                </View>
                <View style={styles.inputContainer}>
                  <TextInput
                    style={[styles.input, weightError && styles.errorInput]}
                    keyboardType="numeric"
                    placeholder="Enter Weight (Kg)"
                    fontSize={12}
                    value={weightKg}
                    onChangeText={handleWeight}
                    placeholderTextColor={(weightError && 'red') || 'grey'}

                  />
                  <Text style={styles.unitsText}>Kg</Text>

                </View>
                <View style={styles.inputTitleContainer}>
                  <Image
                    source={require('./assets/oximeter.png')}
                    style={styles.formTitleIcon}
                  />
                  <Text style={styles.inputTitle}>SPO2</Text>
                </View>
                <View style={styles.inputContainer}>
                  <TextInput
                    style={[styles.input, spO2Error && styles.errorInput]}
                    keyboardType="numeric"
                    placeholder="Enter SPO2 (%)"
                    fontSize={12}
                    value={spo2Percentage}
                    onChangeText={handleSPO2}
                    placeholderTextColor={(spO2Error && 'red') || 'grey'}

                  />
                  <Text style={styles.unitsText}>%</Text>

                </View>
                <View style={styles.inputTitleContainer}>
                  <Image
                    source={require('./assets/temperature_icon.png')}
                    style={styles.formTitleIcon}
                  />
                  <Text style={styles.inputTitle}>Temperature</Text>
                </View>
                <View style={styles.inputContainer}>
                  <TextInput
                    style={[styles.input, temperatureError && styles.errorInput]}
                    keyboardType="numeric"
                    placeholder="Enter Temperature (F)"
                    fontSize={12}
                    value={temperature}
                    onChangeText={handleTemperature}
                    placeholderTextColor={(temperatureError && 'red') || 'grey'}
                  />
                  <Text style={styles.unitsText}>F</Text>
                </View>
              </View>)}


            <TouchableOpacity style={styles.bloodGlucoseContainer} onPress={() => setState(!state)}>
              <View style={styles.arrowContainer}>
                <Text style={styles.arrow}>Blood Glucose</Text>
                <Text style={styles.arrow}>{state ? '▲' : '▼'}</Text>
              </View>
            </TouchableOpacity>

            {state && (
              <View style={styles.formContainer}>
                <View style={{ alignSelf: 'center' }}>
                  {/* Blood Sugar Fields */}
                  <View style={styles.inputTitleContainer}>
                    <Image
                      source={require('./assets/sugar_icon.png')}
                      style={styles.formTitleIcon}
                    />
                    <Text style={styles.inputTitle}>Fasting Blood Sugar</Text>
                  </View>
                  <View style={styles.inputContainer}>
                    <TextInput
                      style={styles.input}
                      keyboardType="numeric"
                      placeholder="Enter Fasting Blood Sugar (mg/dL)"
                      fontSize={11}
                      placeholderTextColor='grey'
                      value={fastingBloodSugar}
                      onChangeText={(text) => setFastingBloodSugar(text)}
                    />
                    <Text style={styles.unitsText}>mg/dL</Text>
                  </View>

                  <View style={styles.inputTitleContainer}>
                    <Image
                      source={require('./assets/sugar_icon3.png')}
                      style={styles.formTitleIcon}
                    />
                    <Text style={styles.inputTitle}>Before Meal</Text>
                  </View>
                  <View style={styles.inputContainer}>
                    <TextInput
                      style={styles.input}
                      keyboardType="numeric"
                      placeholder="Enter Blood Sugar (mg/dL)"
                      fontSize={12}
                      placeholderTextColor='grey'
                      value={beforeMealBloodSugar}
                      onChangeText={(text) => setBeforeMealBloodSugar(text)}
                    />
                    <Text style={styles.unitsText}>mg/dL</Text>
                  </View>

                  <View style={styles.inputTitleContainer}>
                    <Image
                      source={require('./assets/sogar_icon2.png')}
                      style={styles.formTitleIcon}
                    />
                    <Text style={styles.inputTitle}>After Meal</Text>
                  </View>
                  <View style={styles.inputContainer}>
                    <TextInput
                      style={styles.input}
                      keyboardType="numeric"
                      placeholder="Enter Blood Sugar (mg/dL)"
                      fontSize={12}
                      placeholderTextColor='grey'
                      value={afterMealBloodSugar}
                      onChangeText={(text) => setAfterMealBloodSugar(text)}
                    />
                    <Text style={styles.unitsText}>mg/dL</Text>
                  </View>

                  <View style={styles.inputTitleContainer}>
                    <Image
                      source={require('./assets/sugar_icon4.png')}
                      style={styles.formTitleIcon}
                    />
                    <Text style={styles.inputTitle}>Random Blood Sugar</Text>
                  </View>
                  <View style={styles.inputContainer}>
                    <TextInput
                      style={styles.input}
                      keyboardType="numeric"
                      placeholder="Enter Random Blood Sugar (mg/dL)"
                      fontSize={11}
                      placeholderTextColor='grey'
                      value={randomBloodSugar}
                      onChangeText={(text) => setRandomBloodSugar(text)}
                    />
                    <Text style={styles.unitsText}>mg/dL</Text>
                  </View>
                </View>
              </View>
            )}

            <Text style={{ color: 'white', fontSize: 18, margin: '2%' }}>Symptoms</Text>
            <TextInput
              style={styles.descriptionInput}
              placeholder="Describe symptoms (e.g., fever, headache)"
              placeholderTextColor={grey}
              multiline={true}
              numberOfLines={4}
              onChangeText={(text) => setSympotms(text)}

              fontSize={12}
            />

          </View>

        </ScrollView>

      </KeyboardAvoidingView>
    )
  );
};

const styles = StyleSheet.create({

  container: {
    marginTop: 1,
    padding: 10,
  },
  heading: {
    flexDirection: 'row',
    justifyContent: 'space-between', // Align items horizontally
    alignItems: 'center', // Align items vertically
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: '2%',
    height: '100%',

  },
  submitButton: {
    backgroundColor: appColor,
    width: 80, // Set the width according to your needs
    paddingVertical: 10,
    borderRadius: 10,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  input: {
    borderWidth: 1,
    borderColor: 'black',
    width: '60%',
    borderRadius: 5,
    borderBottomRightRadius: 0,
    borderTopRightRadius: 0,
    padding: 10,
    color: 'black',
  },

  inputTitle: {
    fontSize: 18,
    color: appColor,
    marginTop: '1%'
  },
  inputContainer: {
    flexDirection: 'row',
    marginBottom: '1%'
  },

  unitsText: {
    borderWidth: 1,
    borderLeftWidth: 0,
    borderRadius: 5,
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
    borderColor: 'black',
    backgroundColor: appliteColor,
    color: 'white',
    fontSize: 18,
    textAlignVertical: 'center',
    textAlign: 'center',
    fontWeight: 'bold',
    width: '25%',
  },
  descriptionInput: {
    borderWidth: 1,
    borderColor: 'black',
    borderRadius: 5,
    marginBottom: 20,
    padding: 10,
    color: 'black',
    backgroundColor: 'white'
  },
  arrowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',

  },

  arrow: {
    fontSize: 20,
    color: 'white',
  },
  bloodGlucoseContainer: {
    borderRadius: 5, // Add this line to give radius to the Blood Glucose section
    overflow: 'hidden', // Use overflow: 'hidden' to clip the border-radius
    backgroundColor: appColor, // Optional background color for the content area
    margin: 18,
    padding: 5,
  },
  formContainer: {
    backgroundColor: 'white',
    borderRadius: 5,
    alignSelf: 'center',
    paddingLeft: '6%',
    paddingBottom: '5%'
  },
  logoImageContainer: {
    width: '100%',
    height: '25%',
    marginTop: '0.5%',
  },
  logoImageStyles: {
    height: '80%',
    width: '100%',
  },
  inputTitleContainer: {
    flexDirection: 'row',
    height: 50,
    marginBottom: '3%',
    marginTop: '3%',
  },
  formTitleIcon: {
    width: '10%',
    height: '100%',
    marginRight: '5%'
  },
  errorInput: {
    borderColor: 'red',
  },
});

export default VitalsForm;
