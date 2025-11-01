import React, {useEffect, useRef, useState} from 'react';
import {
  View,
  StyleSheet,
  ImageBackground,
  Alert
} from 'react-native';
import {ProgressSteps, ProgressStep} from 'react-native-progress-steps';
import TemperatureScreen from '../tempetature/TemperatureScreen';
import BloodPressureScreen from '../BloodPressureScreen';
import HeightScreen from '../HeightScreen';
import WeightScreen from '../WeightScreen';
import Glucose from '../Glucose';
import {
  UsbSerialManager,
  Parity,
} from 'react-native-usb-serialport-for-android';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useDispatch, useSelector} from 'react-redux';
import {useNavigation} from '@react-navigation/native';
import FailureScreen from '../FailureScreen';
import AliveCorKardiaECG from '../aliveCorECG/AliveCorKardiaECG';
import {appColor} from '../assets/colors';
import checkNetworkConnectivity from "../utils/NetworkUtils";
import {t} from "i18next";
import SpO2Screen from '../SpO2Screen';
import LoadingScreen from '../Loading';
import WeightScaleScreen from '../weightScale/WeightScaleScreen';
import { checkList, clearCheckListData } from '../store/slices/CheckListSlice';
import SuccessScreen from '../SuccessScreen';
import { getVitalsCheckInfo } from '../ApiService';
import { cleargetTwelveLeadEcgPdf } from '../store/slices/TwelveLeadEcgSlice';
import { deleteExistingPdf } from '../utils/pdfManager';
import { resetVitals } from '../store/slices/VitalSlice';
 
const  SensorVitalsDemo=({route})=> {
 
 
  const usbSerialRef = useRef(null);
  const dispatch = useDispatch();
  const [heightCm, setHeightCm] = useState(null);
  const [ecgData, setEcgData] = useState(null); 
 
  const [errors, setErrors] = useState({});
  const [isPreviousHeight, setIsPreviousHeight] = useState(false);
  const [isPreviousWeight, setIsPreviousWeight] = useState(false);
  const [isPreviousTemperature, setIsPreviousTemperature] = useState(false);
  const [isPreviousBP, setIsPreviousBP] = useState(false);
  const [isPreviousECG, setIsPreviousECG] = useState(false);
  const [isPreviousGlucose, setIsPreviousGlucose] = useState(false);
  const [isPreviousSpO2, setIsPreviousSpO2] = useState(false);
 
    const {isLoading,isSuccess,isError}=useSelector(state=>state.kioskCheckList);
       const medibuddyEnabled = useSelector(state => state.permission.medibuddyEnabled);
  const [usbSerial, setUsbSerial] = useState(null);
 
  const navigation = useNavigation();




const [vitalsCheck,setVitalsCheck]=useState(null);
const [ecgType,setEcgType]=useState("");
const [currentStep, setCurrentStep] = useState(0);

const vitals=useSelector(state=>state.vitalsDataInfo);
console.log("vital values : ",vitals)



const getVitalsInfo = async () => {
  const res = await getVitalsCheckInfo();

  let has6Lead = false;
  let has12Lead = false;

  const convertedData = res.reduce((acc, data) => {
    if (data.name === "6Lead ECG" && data.required) has6Lead = true;
    if (data.name === "12Lead ECG" && data.required) has12Lead = true;

    acc[data.name] = data.required;
    return acc;
  }, {});

  if(has6Lead || has12Lead)
  {
    convertedData["ecg"]=true;
  }
  
  if (has6Lead && has12Lead) {
    setEcgType("both");
    convertedData["ecg"] = true;
  } else if (has6Lead) {
    setEcgType("6LEAD");
    convertedData["ecg"] = true;
  } else if (has12Lead) {
    setEcgType("12LEAD");
    convertedData["ecg"] = true;
  } else {
    setEcgType("6LEAD");
    convertedData["ecg"] = false;
  }
  console.log("convertedData:", convertedData);
  
  setVitalsCheck(convertedData);
};



  useEffect(() => {
    const storePatientData = async () => {
      const patientData = {
        firstName: "Sample",
        lastName: "Test",
        address: "",
        email: "",
        contactNumber: "0625286555",
        gender: "MALE",
        date: "01/01/2000",
        age: "25",
        capturedImage: null,
        isChecked: true,
        dateOfBirth: 946684800000,
        patientId: "SAMPLE250420250001"
      };

      try {
        await AsyncStorage.setItem('patientData', JSON.stringify(patientData));
        console.log('Patient data saved in AsyncStorage');
      } catch (error) {
        console.error('Failed to save patient data:', error);
      }
    };
    clearPreviousVitals(); // 🧹 Clean up AsyncStorage values
    storePatientData();
    dispatch(clearCheckListData());
    getVitalsInfo();

    const delete_12EcgPdf=async()=>{
      await deleteExistingPdf();
    }
    delete_12EcgPdf();
    dispatch(cleargetTwelveLeadEcgPdf());
    dispatch(resetVitals());
  
  }, []);

  const clearPreviousVitals = async () => {
  await AsyncStorage.multiRemove([
    'bloodPressure',
    'heartRate',
    'bloodSugarValue',
    'spO2Value',
    'weightValue',
    'temperatureValue',
    'isKardiaProcess',
    'isGlucoseProcess'
  ]);
  console.log("✅ Cleared old vitals from AsyncStorage");
};


 
  useEffect(() => {
    const initialize = async () => {
      await initSerialPort();
    };
    initialize();
  }, []);
 
  useEffect(() => {
    return () => {
        disconnectSerialPort();
 
    };
  }, [dispatch]);
 
  const initSerialPort = async () => {
    try {
      const devices = await UsbSerialManager.list();
      console.log('devices', devices);
 
      if (devices.length === 0) {
        Alert.alert('No USB devices found');
        return;
      }
 
      const desiredDevice = devices.find(
        device => device.productId === 29987 && device.vendorId === 6790,
      );
 
      if (!desiredDevice) {
        Alert.alert('Please check your sensor connections to proceed next process');
        return;
      }
 
      const granted = await UsbSerialManager.tryRequestPermission(
        desiredDevice.deviceId,
      );
      if (granted) {
        const usbSerialport = await UsbSerialManager.open(
          desiredDevice.deviceId,
          {
            baudRate: 9600,
            parity: Parity.None,
            dataBits: 8,
            stopBits: 1,
          },
        );
        setUsbSerial(usbSerialport);
 
        usbSerialRef.current = usbSerialport;
 
        usbSerialport.onReceived(data => {
          console.log(data);
          processData(data.data);
        });
      } else {
        Alert.alert('USB permission denied');
      }
    } catch (err) {
      console.error(err);
    }
  };
 
  const disconnectSerialPort = async () => {
    try {
      if (usbSerial) {
        usbSerial.close();
        // Set connection status to false
        console.log('USB Serial Port disconnected');
      }
    } catch (err) {
      console.error('Error disconnecting USB Serial Port:', err);
    }
  };
 
 
 
  const sendData = async data => {
    console.log('send', data);
    if (usbSerialRef.current) {
      try {
        await usbSerialRef.current.send(data);
      } catch (e) {
        console.error(e);
      }
    }
  };
 
 
 
  const processData = data => {
    let asciiString = '';
    for (let i = 0; i < data.length; i += 2) {
      asciiString += String.fromCharCode(parseInt(data.substr(i, 2), 16));
    }
    let parts = asciiString.split('/');
    console.log('part', parts);
 
    if (parts.length >= 2) {
      let firstPart = parts[0];
      let secondPart = parts[1];
      console.log('firstpart', firstPart);
      console.log('secondPart', secondPart);
      setTimeout(() => {
        if (firstPart === '02') {
          setHeightCm(secondPart);
        } else if (firstPart === '03') {
        //  setWeightKg(secondPart);
        } else if (firstPart === '01') {
          //setTemperature(secondPart);
        }
      }, 2000); // 4000 milliseconds = 4 seconds
    } else {
      console.error('Invalid data format:', data);
    }
  };
 
  const getBloodPressureData = async () => {

    if (!medibuddyEnabled && !vitals.bloodSugarValue && vitalsCheck["Glucose"]) {
      showAlert(t("glucose_alert"));
      return "";
    }

          
        
    const isGlucoseProcess = await AsyncStorage.getItem('isGlucoseProcess');
    if (isGlucoseProcess === 'true') {
      showAlert('You click on start please continue process');
      return;
    }
    const isConnected = await checkNetworkConnectivity();
    if(!isConnected){
      Alert.alert(t("no_internet"), t("check_internet"));
      return;
    }
    try {
      const bloodPressureData = await AsyncStorage.getItem('bloodPressure');
      const heartRate = await AsyncStorage.getItem('heartRate');
      const bloodSugarValue = await AsyncStorage.getItem('bloodSugarValue');
      const pulseValue = await AsyncStorage.getItem('spO2Value');
      const weightKg = await AsyncStorage.getItem('weightValue');
      const temperature = await AsyncStorage.getItem('temperatureValue');
 
 
      submitAllData(bloodPressureData, heartRate, bloodSugarValue,pulseValue, weightKg, temperature);
    } catch (error) {
      console.error(
        'Error retrieving blood pressure data from AsyncStorage:',
        error,
      );
    }
  };
 
  const submitAllData = async (bloodPressure, heartRate, randomBloodSugar,spo2Percentage, weightKg, temperature) => {
   
    const checkListDTO = {
      internetConnection: true,
      bluetooth: true,
      sound: true,
      cameraImage:route.params.capturedImage,
      bloodPressure: bloodPressure,
      heartRate: heartRate,
      temperature:temperature,
      heightCm: heightCm,
      weightKg: weightKg,
      spo2Percentage: spo2Percentage,
      randomBloodSugar: randomBloodSugar,
      ecgData: ecgData
    };
    
   dispatch(checkList(checkListDTO));


 
    

  };
 
  const handleBase64Data = base64Data => {
    setEcgData(base64Data);
  };
 
  //commented code related to  validations
   const validateStep = async (step,permission) => {
    let newErrors = {};
 
        switch (step) {
            case 0:
            {

              const vitalValue = heightCm;
              if (!vitalValue && vitalsCheck[permission]) {

                showAlert(t("height_alert"));
                newErrors.height = true;
              }
              setIsPreviousWeight(false);
              break;
            }
            case 1:

            {
             
              if (!vitals.weightValue&& vitalsCheck[permission]) {

                showAlert(t("weight_alert"));
                newErrors.weight = true;
              }
              setIsPreviousTemperature(false);
              clearTempData();
              break;
            }
             

 
            case 2:
              {
                
                  
                    if (!vitals.temperatureValue && vitalsCheck[permission]) {
      
                      showAlert(t("temperature_alert"));
                      newErrors.temperature =true ;
                    }
                      setIsPreviousBP(false);
                      clearBpData();
                  break;
              }

            case 3:
            {
            
              if (!vitals.bloodPressure && vitalsCheck[permission]) {

                showAlert(t("bp_alert1"));
                newErrors.bp = true;
              }
              setIsPreviousGlucose(false);

              clearBloodSugarData();

              break;
            }

            case 4:
            {

             
              if (!vitals.spO2Value && vitalsCheck[permission]) {

                showAlert(t("spo2_alert"));
                newErrors.spo2 = true;
              }

              break;
            }
      case 5:
            {
              const vitalValue = ecgData;

              if (!vitalValue && vitalsCheck[permission]) {

                showAlert(t("ecg_alert"));
                newErrors.ecg = true;
              }
              const isKardiaProcess = vitals.isKardiaProcess;
              if (isKardiaProcess === 'true') {
                newErrors.ecg = 'You click on start please continue process';

              }
              break;
            } 
      default:
  
        break;
    }
 
    setErrors(newErrors);
    setCurrentStep(step);  

  };


  
 
  const previousStepProcess = async currentStep => {
    switch (currentStep) {
      case 1: // Weight
      if(heightCm!=null){
        setIsPreviousHeight(true);
 
      }
        break;
      case 2: // Temperature
      setIsPreviousWeight(true);
        break;
      case 3: //BP
        setIsPreviousTemperature(true);
        break;
      case 4:
       const bloodPressureData = await AsyncStorage.getItem('bloodPressure');
       if(bloodPressureData!=null){
        setIsPreviousBP(true);
 
       }
        break;
      case 5:
        setIsPreviousSpO2(true);
        break;
      default:
        break;
    }
  };
  const clearData = async sensor => {
    switch (sensor) {
      case 'height':
        setIsPreviousHeight(false);
        setHeightCm(null);
        // if (weightKg != null) {
        //   setWeightKg(null);
        // }
 
        break;
      case 'weight':
        setIsPreviousWeight(false);
        if (temperature != null) {
          clearWeightData();
          setTemperature(null);
        }
       // setWeightKg(null);
        break;
      case 'temperature':
        setIsPreviousTemperature(false);
        setTemperature(null);
        clearTempData();
        break;
      case 'bp':
        clearBpData();
        clearBloodSugarData();
        setIsPreviousBP(false);
        break;
      case 'glucose':
        clearBloodSugarData();
        setIsPreviousGlucose(false);
        // setGlucose(null);
        break;
        case 'spo2':
          clearSpO2Data();
          setIsPreviousSpO2(false);
          // setGlucose(null);
          break;
      case 'ecg':
        setIsPreviousECG(false);
        setECG(null);
        break;
      // Add cases for other sensors if needed
      default:
        break;
    }
  };
 
  const clearBpData = async () => {
    const bloodPressureData = await AsyncStorage.getItem('bloodPressure');
    if (bloodPressureData != null) {
      await AsyncStorage.removeItem('bloodPressure');


    }
  };
 
  const clearBloodSugarData = async () => {
    const bloodSugarData = await AsyncStorage.getItem('bloodSugarValue');
    if (bloodSugarData != null) {
      await AsyncStorage.removeItem('bloodSugarValue');

    }
  };
  const clearSpO2Data = async () => {
    const bloodSugarData = await AsyncStorage.getItem('spO2Value');
    if (bloodSugarData != null) {
      await AsyncStorage.removeItem('spO2Value');

      
    }
  };
  const clearTempData = async () => {
    const tempData = await AsyncStorage.getItem('temperatureValue');
    if (tempData != null) {
      await AsyncStorage.removeItem('temperatureValue');

    }
  };
  const clearWeightData = async () => {
    const weightData = await AsyncStorage.getItem('weightValue');
    if (weightData != null) {
      await AsyncStorage.removeItem('weightValue');

    }
  };

 
  const buttonTextStyle = {
    color: '#393939',
  };
  const showAlert = errorMessage => {
    Alert.alert(t('data_missing'), errorMessage, [{text: t('OK')}], {
      cancelable: false,
    });
  };


useEffect(()=>{

  const finishChecklist=async ()=>{
    if(isSuccess)
    {
           const today = new Date().toISOString().split('T')[0];
          await AsyncStorage.setItem('lastChecklistRun', today);
    }
  }

  finishChecklist();
},[isSuccess])


  const steps = [
  {
    label: t("height_title"),
    onNext: () => validateStep(0, "Height"),
    errors: errors.height,
    component: (
      <HeightScreen
        sendData={sendData}
        height={heightCm}
        previous={isPreviousHeight}
        clearData={clearData}
      />
    ),
  },
  {
    label: t("weight_title"),
    onNext: () => validateStep(1, "Weight"),
    onPrevious: () => previousStepProcess(1),
    errors: errors.weight,
    component: (
      <WeightScaleScreen
        previous={isPreviousWeight}
        clearData={clearData}
      />
    ),
  },
  {
    label: t("temperature_title"),
    onNext: () => validateStep(2, "Temperature"),
    onPrevious: () => previousStepProcess(2),
    errors: errors.temperature,
    component: (
      <TemperatureScreen
        previous={isPreviousTemperature}
        clearData={clearData}
      />
    ),
  },
  {
    label: t("bp_title"),
    onNext: () => validateStep(3, "Blood Pressure"),
    onPrevious: () => previousStepProcess(3),
    errors: errors.bp,
    component: (
      <BloodPressureScreen
        previous={isPreviousBP}
        clearData={clearData}
      />
    ),
  },
  {
    label: t("spo2_title"),
    onNext: !medibuddyEnabled ? () => validateStep(4, "spo2") : undefined,
    onPrevious: () => previousStepProcess(4),
    onSubmit: medibuddyEnabled ? getBloodPressureData : undefined,
    errors: errors.bp,
    component: (
      <SpO2Screen
        previous={isPreviousSpO2}
        clearData={clearData}
      />
    ),
  },
];

if (!medibuddyEnabled) {
  steps.push(
    {
      label: t("ecg_title"),
      onNext: () => validateStep(5, "ecg"),
      onPrevious: () => previousStepProcess(5),
      errors: errors.ecg,
      component: (
        <AliveCorKardiaECG
          onBase64Data={handleBase64Data}
          patientId={"PSTXXXXXXXXX"}
          isFirstConsult={"true"}
          ecgModel={ecgType}
        />
      ),
    },
    {
      label: t("glucose_title"),
      onSubmit: getBloodPressureData,
      component: (
        <Glucose
          previous={isPreviousGlucose}
          clearData={clearData}
        />
      ),
    }
  );
}
 
  return (
            isLoading ? <LoadingScreen/>
                     : isError ? 
                              <FailureScreen
                                onTryAgain={() => {
                                  getBloodPressureData();
                                }}
                              />
                              :isSuccess?
                                         <SuccessScreen
                                            label1={t("congratulations")}
                                            label2={t("Checklist detailes submitted succesfully")}
                                            onNavigate={() =>navigation.replace("HomePage2")}
                                            />
                                        :
                                        <ImageBackground
                                          source={require('../assets/homeBack.jpg')}
                                          style={styles.container}
                                          opacity={0.8}>
                                            
                                                  <ProgressSteps
                                                   activeStep={currentStep}
                                                    activeStepIconBorderColor="#32879B"
                                                    completedStepIconColor="#32879B"
                                                    activeLabelColor="#32879B"
                                                    completedLabelColor="#808080"
                                                    completedProgressBarColor="#32879B"
                                                    disabledStepIconColor="#686868"
                                                    progressBarColor="#686868"
                                                    labelColor="#686868">
                                                    
                                                      {steps.map((s, index) => (
                                                        <ProgressStep
                                                          key={index}
                                                          label={s.label}
                                                          nextBtnTextStyle={buttonTextStyle}
                                                          previousBtnTextStyle={buttonTextStyle}
                                                          onNext={s.onNext}
                                                          onPrevious={s.onPrevious}
                                                          onSubmit={s.onSubmit}
                                                          errors={s.errors}
                                                        >
                                                          <View
                                                            style={{
                                                              width: "100%",
                                                              height: 900,
                                                              alignItems: "center",
                                                              justifyContent: "center",
                                                            }}
                                                          >
                                                            {s.component}
                                                          </View>
                                                        </ProgressStep>
                                                      ))}
                                                      

                                            
                                                  </ProgressSteps>

                                          
                                        </ImageBackground>
     
      

  )
  
}
 
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 30,
  },
  temperatureContainer: {
    flex: 1,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
 
  button: {
    padding: 8,
    width: '9%',
    backgroundColor: appColor,
    alignItems: 'center',
    margin: 40,
    marginBottom: 2,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 4,
  },
  buttonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
  },
 
});
 
export default SensorVitalsDemo;
 