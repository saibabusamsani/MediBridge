import React, {useEffect, useRef, useCallback, useState} from 'react';
import {
  View,
  StyleSheet,
  ImageBackground,
  ActivityIndicator,
  Alert, 
  Text,
  ScrollView,
  TouchableOpacity,
  Dimensions
} from 'react-native';
import {ProgressSteps, ProgressStep} from 'react-native-progress-steps';
// import TemperatureScreen from './TemperatureScreen';
import TemperatureScreen from './tempetature/TemperatureScreen';
import BloodPressureScreen from './BloodPressureScreen';
import HeightScreen from './HeightScreen';
import WeightScreen from './WeightScreen';
import Glucose from './Glucose';
import {
  clearPatientDetailsData,
  patientDetailsList,
} from './store/slices/PatientDetailsSlice';
import {
  UsbSerialManager,
  Parity,
} from 'react-native-usb-serialport-for-android';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useDispatch, useSelector} from 'react-redux';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import FailureScreen from './FailureScreen';
import SuccessScreen from './SuccessScreen';
import AliveCorKardiaECG from './aliveCorECG/AliveCorKardiaECG';
import {appColor} from './assets/colors';
import checkNetworkConnectivity from "./utils/NetworkUtils";
import {t} from "i18next";
import SpO2Screen from './SpO2Screen';
import LoadingScreen from './Loading';
import WeightScaleScreen from './weightScale/WeightScaleScreen';
import { getVitalsCheckInfo } from './ApiService';
import { deleteExistingPdf } from './utils/pdfManager';
import { cleargetTwelveLeadEcgPdf } from './store/slices/TwelveLeadEcgSlice';
import { resetVitals } from './store/slices/VitalSlice';
import HomeScreen from './spirometer/screens/HomeScreen';
import EyeTestKiosk from './eyeTest/EyeTestKiosk';
import RNFS from 'react-native-fs';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';

const {width} = Dimensions.get('window');

// Custom Scrollable Progress Header Component
const ScrollableProgressHeader = ({
  steps,
  activeStep,
  onStepPress,
  allowNavigation = false
}) => {
  const scrollViewRef = useRef(null);
  const stepWidth = 80; // Fixed width for each step
  const margin = 10;
  const totalStepWidth = stepWidth + margin;

  useEffect(() => {
    // Auto-scroll to active step
    if (scrollViewRef.current && activeStep >= 0) {
      const scrollToX = Math.max(0, (activeStep * totalStepWidth) - (width / 2) + (totalStepWidth / 2));
      scrollViewRef.current.scrollTo({ x: scrollToX, animated: true });
    }
  }, [activeStep]);

  const getStepStatus = (index) => {
    if (index < activeStep) return 'completed';
    if (index === activeStep) return 'active';
    return 'inactive';
  };

  const getStepColor = (status) => {
    switch (status) {
      case 'completed': return appColor;
      case 'active': return '#0fccf1ff';
      default: return '#686868';
    }
  };

  const getTextColor = (status) => {
    switch (status) {
      case 'completed': return '#32879B';
      case 'active': return '#32879B';
      default: return '#686868';
    }
  };

  return (
    <View style={styles.gradientContainer}>
      <View style={styles.headerContainer}>

        <Svg style={StyleSheet.absoluteFill} width="100%" height="1100%">
          <Defs>
            <LinearGradient id="stepsBg" x1="50%" y1="0%" x2="50%" y2="100%">
              <Stop offset="0%" stopColor="#afe4e6ff" />
              <Stop offset="25%" stopColor="#afe4e6ff" />
              <Stop offset="50%" stopColor="#7aedf1ff" />
              <Stop offset="75%" stopColor="#fff" />
              <Stop offset="100%" stopColor="#fff" />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#stepsBg)" />
        </Svg>
        <ScrollView
          ref={scrollViewRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          style={styles.scrollView}
        >
          {steps.map((step, index) => {
            const status = getStepStatus(index);
            const stepColor = getStepColor(status);
            const textColor = getTextColor(status);

            return (
              <TouchableOpacity
                key={step.key}
                style={[styles.stepContainer, { width: stepWidth }]}
                onPress={() => allowNavigation && onStepPress && onStepPress(index)}
                disabled={!allowNavigation}
                activeOpacity={allowNavigation ? 0.7 : 1}
              >
                <View style={[styles.stepCircle, { backgroundColor: stepColor }]}>
                  <Text style={styles.stepNumber}>{index + 1}</Text>
                </View>
                <Text style={[styles.stepLabel, { color: textColor }]} numberOfLines={2}>
                  {step.label}
                </Text>
                {index < steps.length - 1 && (
                  <View style={[styles.connector, {
                    backgroundColor: index < activeStep ? '#32879B' : '#686868'
                  }]} />
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    </View>

  );
};

function SensorVitals({route}) {
const {isFirstConsult, patientId, combinedData,appointmentId,isCampMode,medibuddyOrderId=null,medibuddyPatientBarcode=null, hasPackage} = route.params??null;
 
 
  //  const patientId="123456";
  //  const isFirstConsult=true;
 
  const usbSerialRef = useRef(null);
  const dispatch = useDispatch();
 
  //const [weightKg, setWeightKg] = useState(null);
  const [heightCm, setHeightCm] = useState(null);
  // const [temperature, setTemperature] = useState(null);
  const [ecgData, setEcgData] = useState(null); // State to hold ECG data
 
  const [errors, setErrors] = useState({});
  const [isPreviousHeight, setIsPreviousHeight] = useState(false);
  const [isPreviousWeight, setIsPreviousWeight] = useState(false);
  const [isPreviousTemperature, setIsPreviousTemperature] = useState(false);
  const [isPreviousBP, setIsPreviousBP] = useState(false);
  const [isPreviousECG, setIsPreviousECG] = useState(false);
  const [isPreviousGlucose, setIsPreviousGlucose] = useState(false);
  const [isPreviousSpO2, setIsPreviousSpO2] = useState(false);
  const [isPreviousSpirometer, setIsPreviousSpirometer] = useState(false);
 
  const [isVital, setIsVital] = useState(false);
  const [consultationModuleEnabled, setConsultationModuleEnabled] =
    useState(false);
 
  const isLoading = useSelector(state => state.patientDetails.isLoading);
  const isSuccess = useSelector(state => state.patientDetails.isSuccess);
  const isError = useSelector(state => state.patientDetails.isError);
  const response = useSelector(state => state.patientDetails.response);
 
  const [usbSerial, setUsbSerial] = useState(null);
 
  const navigation = useNavigation();
 
  const [vitalsCheck, setVitalsCheck] = useState(null);
  const [ecgType, setEcgType] = useState("");
  const [currentStep, setCurrentStep] = useState(0);
  const medibuddyPatient = useSelector(state => state.permission.medibuddyEnabled);
  const { _12EcgPdfPath, patientId: _12EcgPdfPatientId, ecgFileName, isViewed } = useSelector(state => state.twelveEcgPdf);

  const vitalDataInfo = useSelector(state => state.vitalsDataInfo);

  // Spirometer
  const [spirometerBase64, setSpirometerBase64] = useState(null);
  const [spirometerReportReady, setSpirometerReportReady] = useState(false);
  const spirometerRef = useRef(null);

  // Eye test
  const [eyePatientData, setEyePatientData] = useState(null);
  const [eyeFreshToken, setEyeFreshToken] = useState(null);
  const [eyeTaken, setEyeTaken] = useState(false);
  const eyeKey = suffix => `eye:${patientId}:${suffix}`;

  //vitals enabling and disabling related states
  const [allowedFlags, setAllowedFlags] = useState(null);

  //helper methods for vitals enabling and disabling
  // --- BEGIN: module gating helpers ---
  const norm = s => String(s || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase();

  const pickAllowedFromModules = (modules = []) => {
    const S = new Set(modules.map(norm));

    const flags = {
      height: S.has('HEIGHT'),
      weight: S.has('WEIGHT'),
      temperature: S.has('TEMPERATURE'),
      bp: S.has('BLOODPRESSURE'),
      spo2: S.has('SPO2'),
      glucose: S.has('GLUCOSE'),
      ecg6: S.has('ECGSIXLEAD'),
      ecg12: S.has('ECGTWELVELEAD'),
      spirometry: S.has('SPIROMETRY'),
      eyetest: S.has('VISION') || S.has('EYETEST'),
      // audiometry: S.has('AUDIOMETRY'), // (future step)
    };

    const ecgMode =
      flags.ecg6 && flags.ecg12 ? 'both' : flags.ecg12 ? '12LEAD' : flags.ecg6 ? '6LEAD' : null;
    console.log("ecg mode", ecgMode)

    setEcgType(ecgMode);
    console.log("ecg mode@", ecgMode, flags)

    return { flags, ecgMode };
  };

  const permissionNameForKey = (key) => {
    // Maps a step to the "vitalsCheck" permission name used by your API
    switch (key) {
      case 'height': return 'Height';
      case 'weight': return 'Weight';
      case 'temperature': return 'Temperature';
      case 'bp': return 'Blood Pressure';
      case 'spo2': return 'spo2';
      case 'glucose': return 'Glucose';
      case 'ecg': return 'ecg';           // you already fold 6L/12L -> "ecg" in getVitalsInfo
      default: return key;
    }
  };
  // --- useeffects for modules ---
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem('loginInfo');
        const modules = raw ? (JSON.parse(raw)?.modules || []) : [];
        const { flags } = pickAllowedFromModules(modules);

        setAllowedFlags(flags);

        // Prefer ECG mode from modules (CAMP can have both)
        //  if (ecgMode) setEcgType(ecgMode);
      } catch (e) {
        console.warn('loginInfo parse failed, showing all steps by default', e);
        setAllowedFlags(null); // null => no gating (fallback)
      }
    })();
  }, []);

  useEffect(() => {
    setCurrentStep(0);
  }, [allowedFlags]);

  // Compute the ordered list of enabled steps (matching your current order)
  const allowedOrder = React.useMemo(() => {
    const order = [];
    if (!allowedFlags) {
      // no gating yet -> default to all (matches current behavior)
      return ['height', 'weight', 'temperature', 'bp', 'spo2', 'ecg', 'spirometry', 'eyetest', 'glucose'];
    }
    if (allowedFlags.height) order.push('height');
    if (allowedFlags.weight) order.push('weight');
    if (allowedFlags.temperature) order.push('temperature');
    if (allowedFlags.bp) order.push('bp');
    if (allowedFlags.spo2) order.push('spo2');
    if (allowedFlags.ecg6 || allowedFlags.ecg12) order.push('ecg');
    if (allowedFlags.spirometry) order.push('spirometry');
    if (allowedFlags.eyetest) order.push('eyetest');
    if (allowedFlags.glucose) order.push('glucose');
    return order;
  }, [allowedFlags]);

  const lastKey = allowedOrder[allowedOrder.length - 1];
  const isLastStep = (stepKey) => {
    return stepKey === lastKey; // lastKey is already calculated in your useMemo
  };

  useEffect(() => {
    (async () => {
      try {
        const patientDataJson = await AsyncStorage.getItem('patientData');
        const p = patientDataJson ? JSON.parse(patientDataJson) : null;
        if (p) {
          const dobMs = Number(p.dateOfBirth || 0);
          const now = Date.now();
          const ageYears =
            dobMs > 0 ? Math.max(0, Math.floor((now - dobMs) / (365.25 * 24 * 3600 * 1000))) : null;
          const fullName = [p.firstName, p.lastName].filter(Boolean).join(' ').trim();
          const phone = String(p.contactNumber || '').replace(/\D/g, '').slice(-15);
          setEyePatientData({
            name: fullName,
            age: ageYears ?? '',
            phone,
            patientId: p.patientId || '',
          });
        }
      } catch (e) {
        console.warn('Failed to parse patientData from AsyncStorage:', e);
      }
    })();
  }, []);

  async function saveSpirometryPdfBase64ToFile(base64, patientFName, patientId) {
  const dateStr = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  const fileName = `SpirometryReport_${patientFName || 'Patient'}_${patientId || 'NA'}_${dateStr}.pdf`;

  // Match your existing convention: iOS -> DocumentDirectory, Android -> Download
  const dir = Platform.OS === 'ios'
    ? RNFS.DocumentDirectoryPath
    : RNFS.DownloadDirectoryPath;

  const filePath = `${dir}/${fileName}`;

  try {
    await RNFS.writeFile(filePath, base64, 'base64');
    await AsyncStorage.setItem('spirometryReportPdfPath', filePath); // <-- KEY THAT UI READS
    return filePath;
  } catch (e) {
    console.warn('saveSpirometryPdfBase64ToFile failed:', e);
    return null;
  }
}
  const handleSpirometerReport = useCallback(
    async (base64String) => {
      try {
        if (base64String && base64String.length > 0) {
          setSpirometerBase64(base64String);
          setSpirometerReportReady(true);
          setIsPreviousSpirometer(true);
          setErrors(prev => ({ ...prev, spirometer: null }));
           // Persist a real PDF file + path for later display/print
       try {
         const raw = await AsyncStorage.getItem('patientData');
         const p = raw ? JSON.parse(raw) : {};
         await saveSpirometryPdfBase64ToFile(
           base64String,
           `${p?.firstName || ''}`,
           p?.patientId || ''
         );
       } catch (e) {
         console.warn('Could not persist spirometry PDF:', e);
       }
          setTimeout(async () => {
            if (spirometerRef.current) {
              try {
                await spirometerRef.current.forceDisconnect();
              } catch (error) {
                console.warn('Error during auto-cleanup:', error);
              }
            }
          }, 2000);
          // Alert.alert('Success', 'Spirometry test completed successfully! Report is ready.', [{ text: 'OK' }]);
        } else {
          setErrors(prev => ({
            ...prev,
            spirometer: t('spirometer_invalid_data') || 'Invalid spirometer data received',
          }));
        }
      } catch (error) {
        console.error('Error handling spirometer report:', error);
        setErrors(prev => ({
          ...prev,
          spirometer: t('spirometer_error') || 'Error processing spirometer data',
        }));
      }
    },
    [t]
  );

  const clearSpirometerData = useCallback(async () => {
    try {
      setSpirometerBase64(null);
      setSpirometerReportReady(false);
      setIsPreviousSpirometer(false);
      setErrors(prev => ({ ...prev, spirometer: null }));
      if (spirometerRef.current) {
        await spirometerRef.current.forceDisconnect();
      }
    } catch (error) {
      console.error('Error clearing spirometer data:', error);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      return () => {
        if (spirometerRef.current) {
          try {
            spirometerRef.current.forceDisconnect();   // ✅ correct cleanup
          } catch (error) {
            console.warn('Cleanup error:', error);
          }
        }
      };
    }, [])
  );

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
   // setEcgType("both"); // commented it due there is no use of it and if we place uncommented one its effecting  flow
    convertedData["ecg"] = true;
  } else if (has6Lead) {
    //setEcgType("6LEAD");
    convertedData["ecg"] = true;
  } else if (has12Lead) {
   // setEcgType("12LEAD");
    convertedData["ecg"] = true;
  } else {
   // setEcgType("6LEAD");
    convertedData["ecg"] = false;
  }
  console.log("convertedData:", convertedData);
 
  setVitalsCheck(convertedData);
};
 
 
  useEffect(() => {
    const initialize = async () => {
      await initSerialPort();
    };
    initialize();
    getVitalsInfo();
    const delete_12EcgPdf=async()=>{
      await deleteExistingPdf();
    }
    delete_12EcgPdf();
    dispatch(cleargetTwelveLeadEcgPdf());
    dispatch(resetVitals());
  }, []);
 
  useEffect(() => {
    return () => {
      dispatch(clearPatientDetailsData());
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
 
  useEffect(() => {
    const fetchStorageData = async () => {
      try {
        const vitals = await AsyncStorage.getItem('Vitals');
        const consultationModuleEnabled = await AsyncStorage.getItem(
          'consultationModuleEnabled',
        );
 
        console.log('isvital', vitals);
        setConsultationModuleEnabled(JSON.parse(consultationModuleEnabled));
        setIsVital(JSON.parse(vitals));
      } catch (error) {
        console.error('Failed to load data from AsyncStorage', error);
      }
    };
 
    fetchStorageData();
  }, []);
 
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

  const persistEyeReportForCurrentPatient = async () => {
    const genericPath = await AsyncStorage.getItem('eyeReportPdfPath');
    const genericBase64 = await AsyncStorage.getItem('eyeReportPdfBase64');

    if (!genericPath && !genericBase64) {
      await AsyncStorage.multiRemove([
        eyeKey('taken'),
        eyeKey('pdfPath'),
        eyeKey('pdfBase64'),
        eyeKey('takenAt'),
      ]);
      setEyeTaken(false);
      return false;
    }

    const kv = [];
    if (genericPath) kv.push([eyeKey('pdfPath'), genericPath]);
    if (genericBase64) kv.push([eyeKey('pdfBase64'), genericBase64]);
    kv.push([eyeKey('taken'), 'true'], [eyeKey('takenAt'), String(Date.now())]);

    await AsyncStorage.multiSet(kv);
    return true;
  };

  const getEyeTestPdfBase64 = async () => {
    try {
      const cached = await AsyncStorage.getItem('eyeReportPdfBase64');
      if (cached && cached.length > 0) return cached;

      const path = await AsyncStorage.getItem('eyeReportPdfPath');
      if (path) {
        const normalized = path.startsWith('file://') ? path.replace('file://', '') : path;
        const exists = await RNFS.exists(normalized);
        if (exists) {
          const base64 = await RNFS.readFile(normalized, 'base64');
          await AsyncStorage.setItem('eyeReportPdfBase64', base64);
          return base64;
        }
      }
      return null;
    } catch (err) {
      console.warn('EyeTest PDF read failed:', err);
      return null;
    }
  };

  const getBloodPressureData = async () => {
    if (!vitalDataInfo.bloodSugarValue && vitalsCheck["Glucose"]) {
        showAlert(t("glucose_alert"));
        return ""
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
      const eyeTestData = await getEyeTestPdfBase64();
      const spirometerData = spirometerBase64;

      submitAllData(
        bloodPressureData,
        heartRate,
        bloodSugarValue,
        pulseValue,
        weightKg,
        temperature,
        spirometerData,
        eyeTestData
      );
    } catch (error) {
      console.error('Error retrieving vitals from AsyncStorage:', error);
    }
  };
  const submitAllData = (bloodPressure, heartRate, randomBloodSugar,spo2Percentage, weightKg, temperature, spirometerData, eyeTestData) => {
    const isCampModeDefined = isCampMode ?? false;  // Default to false if undefined
 
    // let visitType = isVital ? "VITAL" : "CONSULTATION";
    const visitTypeMap = {
      true: { true: "CAMP_VITAL", false: "CAMP_CONSULTATION" },
      false: { true: "VITAL", false: "CONSULTATION" },
    };
   
    let visitType = visitTypeMap[isCampModeDefined][isVital];  
    const vitalSignsDTO = {
      bloodPressure,
      weightKg,
      heightCm,
      heartRate,
      ecgData:ecgData,
      randomBloodSugar,
      spo2Percentage,
      temperature,
      spirometerData,
      eyeTestData,
    };
 
    const combinedAllData = {
      visitType:medibuddyPatient?"VITAL":visitType,
      patientId,
      ...combinedData,
      vitalSignsDTO,
      medibuddyOrderId,
      medibuddyPatient,
      medibuddyPatientBarcode
    };
 
    dispatch(patientDetailsList({combinedAllData, isFirstConsult}));
   
  };
 
  const handleBase64Data = base64Data => {
    setEcgData(base64Data);
  };
 
  const getSpirometerPdfBase64 = async (patientFName, patientId) => {
    const currentDate = new Date().toISOString().split('T')[0];
    const fileName = `SpirometryReport_${patientFName}_${patientId}_${currentDate}.pdf`;
    const directory = Platform.OS === 'ios' ? RNFS.DocumentDirectoryPath : RNFS.DownloadDirectoryPath;
    const filePath = `${directory}/${fileName}`;
    try {
      const exists = await RNFS.exists(filePath);
      if (!exists) return null;
      const base64 = await RNFS.readFile(filePath, 'base64');
      return base64;
    } catch (error) {
      console.error('Error reading Spirometry PDF:', error);
      return null;
    }
  };

  // Create step mapping to track step indices
  const stepMapping = React.useMemo(() => {
    const mapping = {};
    let index = 0;
    
    if (!allowedFlags) {
      // Default mapping when no flags are set
      ['height','weight','temperature','bp','spo2','ecg','spirometry','eyetest','glucose'].forEach((key, idx) => {
        mapping[key] = idx;
      });
      return mapping;
    }
    
    if (allowedFlags.height) mapping.height = index++;
    if (allowedFlags.weight) mapping.weight = index++;
    if (allowedFlags.temperature) mapping.temperature = index++;
    if (allowedFlags.bp) mapping.bp = index++;
    if (allowedFlags.spo2) mapping.spo2 = index++;
    if (allowedFlags.ecg6 || allowedFlags.ecg12) mapping.ecg = index++;
    if (allowedFlags.spirometry) mapping.spirometry = index++;
    if (allowedFlags.eyetest) mapping.eyetest = index++;
    if (allowedFlags.glucose) mapping.glucose = index++;
    
    return mapping;
  }, [allowedFlags]);

   const validateStep = async (stepKey, permission) => {
     let newErrors = {};
    let canProceed = true;

    switch (stepKey) {
      case 'height': {
        const vitalValue = heightCm;
        if (!vitalValue && Boolean(vitalsCheck?.[permission])) {
          showAlert(t('height_alert'));
          newErrors.height = true;
          canProceed = false;
        }
        setIsPreviousWeight(false);
        break;
      }
      case 'weight': {
        if (!vitalDataInfo.weightValue && Boolean(vitalsCheck?.[permission])) {
          showAlert(t('weight_alert'));
          newErrors.weight = true;
          canProceed = false;
        }
        setIsPreviousTemperature(false);
        clearTempData();
        break;
      }
      case 'temperature': {
        if (!vitalDataInfo.temperatureValue && Boolean(vitalsCheck?.[permission])) {
          showAlert(t('temperature_alert'));
          newErrors.temperature = true;
          canProceed = false;
        }
        setIsPreviousBP(false);
        clearBpData();
        break;
      }
      case 'bp': {
        if (!vitalDataInfo.bloodPressure && Boolean(vitalsCheck?.[permission])) {
          showAlert(t('bp_alert1'));
          newErrors.bp = true;
          canProceed = false;
        }
        setIsPreviousGlucose(false);
        clearBloodSugarData();
        break;
      }
      case 'spo2': {
        if (!vitalDataInfo.spO2Value && Boolean(vitalsCheck?.[permission])) {
          showAlert(t('spo2_alert'));
          newErrors.spo2 = true;
          canProceed = false;
        }
        break;
      }
       case 'ecg':
             {
               const _12Ecg=_12EcgPdfPath && !isViewed;
               const _6ECG=ecgData ;
 
               console.log("_12ecg : ",_12EcgPdfPath, isViewed ,vitalsCheck[permission])
               console.log("_6ecg : ",ecgData)
 
                if ((!_12Ecg && !_6ECG )&& Boolean(vitalsCheck?.[permission])) {   // ✅ use logical &&
 
                 showAlert(t("ecg_alert"));
                 newErrors.ecg = true;
                 canProceed = false;
               }
               const isKardiaProcess = vitalDataInfo.isKardiaProcess;
               if (isKardiaProcess === 'true') {
                 newErrors.ecg = 'You click on start please continue process';
                 canProceed = false;
               }
               break;
             }
      case 'spirometry': {
        setIsPreviousECG(true);
        if (spirometerRef.current) {
          clearEyeData();
          try {
             spirometerRef.current.forceDisconnect();
          } catch (error) {
            console.warn('Error disconnecting spirometer:', error);
          }
        }
        break;
      }
      case 'eyetest': {
        try {
           persistEyeReportForCurrentPatient();
        } catch {}
        break;
      }
      default:
        break;
    }

    setErrors(newErrors);
    
    if (canProceed && Object.keys(newErrors).length === 0) {
      const nextStepIndex = currentStep + 1;
      if (nextStepIndex < allowedOrder.length) {
        setCurrentStep(nextStepIndex);
      }
      return true;
    }
    return false;
   };
 
 
  const previousStepProcess = async (stepKey) => {
    switch (stepKey) {
      case 'weight': // Coming back from weight to height
        if(heightCm!=null){
          setIsPreviousHeight(true);
        }
        break;
      case 'temperature': // Coming back from temperature to weight
        setIsPreviousWeight(true);
        break;
      case 'bp': // Coming back from BP to temperature
        setIsPreviousTemperature(true);
        break;
      case 'spo2': // Coming back from SpO2 to BP
        const bloodPressureData = await AsyncStorage.getItem('bloodPressure');
        if(bloodPressureData!=null){
          setIsPreviousBP(true);
        }
        break;
      case 'ecg': // Coming back from ECG to SpO2
        setIsPreviousSpO2(true);
        break;
      case 'spirometry': // Coming back from Spirometry to ECG
        setIsPreviousECG(true);
        if (spirometerRef.current) {
          try {
            await spirometerRef.current.forceDisconnect();
          } catch (error) {
            console.warn('Error disconnecting spirometer:', error);
          }
        }
        break;
      default:
        break;
    }
    
    const prevStepIndex = currentStep - 1;
    if (prevStepIndex >= 0) {
      setCurrentStep(prevStepIndex);
    }
  };

  const clearData = async sensor => {
    switch (sensor) {
      case 'height':
        setIsPreviousHeight(false);
        setHeightCm(null);
        break;
      case 'weight':
        setIsPreviousWeight(false);
        clearWeightData();
        break;
      case 'temperature':
        setIsPreviousTemperature(false);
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
        setEcgData(null);
        break;
      case 'spirometer':
         clearSpirometerData();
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

  const clearEyeData = async () => {
    try {
      await AsyncStorage.multiRemove(['eyeReportPdfPath', 'eyeReportPdfBase64', 'eyeReportGeneratedAt']);
      await AsyncStorage.multiRemove([eyeKey('taken'), eyeKey('pdfPath'), eyeKey('pdfBase64'), eyeKey('takenAt')]);
      setEyeTaken(false);
    } catch (e) {
      console.warn('Could not clear previous Eye report:', e);
    }
    return true;
  };

  const clearBloodSugarData = async () => {
    const bloodSugarData = await AsyncStorage.getItem('bloodSugarValue');
    if (bloodSugarData != null) {
      await AsyncStorage.removeItem('bloodSugarValue');
 
    }
  };
  const clearSpO2Data = async () => {
    const spo2 = await AsyncStorage.getItem('spO2Value');
    if (spo2 != null) await AsyncStorage.removeItem('spO2Value');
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

  // Render helper function to wrap step content
  const renderStepContent = (component, mode = 'centered') => {
   if (mode === 'full') {
     return (
       <View style={{ flex: 1, width: '100%', alignItems: 'stretch', justifyContent: 'flex-start' }}>
         {component}
       </View>
     );
   }
   return (
     <View style={{ width: '100%', height: 900, alignItems: 'center', justifyContent: 'center' }}>
       {component}
     </View>
   );
 };

  // Build steps data for custom header
  const buildStepsData = () => {
    const stepsData = [];
    
    if (!allowedFlags) {
      // Default steps when no flags are set
      const defaultSteps = [
        { key: 'height', label: t("height_title") },
        { key: 'weight', label: t("weight_title") },
        { key: 'temperature', label: t("temperature_title") },
        { key: 'bp', label: t("bp_title") },
        { key: 'spo2', label: t("spo2_title") },
        { key: 'ecg', label: t("ecg_title") },
        { key: 'spirometry', label: t('spirometry') },
        { key: 'eyetest', label: 'Eye Test' },
        { key: 'glucose', label: t('glucose_title') }
      ];
      return defaultSteps;
    }
    
    if (allowedFlags.height) stepsData.push({ key: 'height', label: t("height_title") });
    if (allowedFlags.weight) stepsData.push({ key: 'weight', label: t("weight_title") });
    if (allowedFlags.temperature) stepsData.push({ key: 'temperature', label: t("temperature_title") });
    if (allowedFlags.bp) stepsData.push({ key: 'bp', label: t("bp_title") });
    if (allowedFlags.spo2) stepsData.push({ key: 'spo2', label: t("spo2_title") });
    if (allowedFlags.ecg6 || allowedFlags.ecg12) stepsData.push({ key: 'ecg', label: t("ecg_title") });
    if (allowedFlags.spirometry) stepsData.push({ key: 'spirometry', label: t('spirometry') });
    if (allowedFlags.eyetest) stepsData.push({ key: 'eyetest', label: 'Eye Test' });
    if (allowedFlags.glucose) stepsData.push({ key: 'glucose', label: t('glucose_title') });
    
    return stepsData;
  };
 
  return isLoading ? (
       <LoadingScreen/>
  ) : isError ? (
    <FailureScreen
      onTryAgain={() => {
        getBloodPressureData();
      }}
    />
  ) : isSuccess ? (
    <SuccessScreen
      label1={t("congratulations")}
      label2={t("submitted")}
      onNavigate={() => {
        if(appointmentId){
          navigation.replace('BookingCallConnectComponent', {
            patientId: response.patientId,
            visitId: response.visitId,
            appointmentId:appointmentId
          });
       
        }
        else if(isCampMode){
          if(isVital){
            navigation.replace('ProceedForConsultation', {
              response,
              isFirstConsult: isFirstConsult,
              consultationModuleEnabled: consultationModuleEnabled,
              isCampMode:isCampMode,
              hasPackage,
            });
          }else{
            navigation.replace('CampQueComponent', {
              patientId: response.patientId,
              visitId: response.visitId,
              isCampMode:isCampMode
            });
          }
         
        }else{
          // changed
          if (isVital || medibuddyPatient) {
          navigation.replace('ProceedForConsultation', {
            response,
            isFirstConsult: true,
            consultationModuleEnabled: false,
            isCampMode:false,
            hasPackage
          });
        } else {
          navigation.replace('QueComponent', {
            patientId: response.patientId,
            visitId: response.visitId,
          });
        }
     
        }
      }}
    />
  ) : (
    <ImageBackground
      source={require('../src/assets/homeBack.jpg')}
      style={styles.container}
      opacity={0.8}
    >
      {(() => {
        // Wait for allowedFlags to be loaded and vitalsCheck to be available
        if (allowedFlags === null || vitalsCheck === null) {
          return (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#32879B" />
              <Text>Loading vitals configuration...</Text>
            </View>
          );
        }

        const stepsData = buildStepsData();
        const steps = [];

        // HEIGHT
        if (!allowedFlags || allowedFlags.height) {
          steps.push(
            <ProgressStep
              key="height"
              label="" // Empty label since we're using custom header
              nextBtnTextStyle={buttonTextStyle}
              previousBtnTextStyle={buttonTextStyle}
              onSubmit={isLastStep('height') ? getBloodPressureData : undefined}
              onNext={!isLastStep('height') ? () => validateStep('height', "Height") : undefined}
              errors={errors.height}
            >
              {renderStepContent(
                <HeightScreen
                  sendData={sendData}
                  height={heightCm}
                  previous={isPreviousHeight}
                  clearData={clearData}
                />
              )}
            </ProgressStep>
          );
        }

        // WEIGHT
        if (!allowedFlags || allowedFlags.weight) {
          steps.push(
            <ProgressStep
              key="weight"
              label=""
              nextBtnTextStyle={buttonTextStyle}
              previousBtnTextStyle={buttonTextStyle}
              onSubmit={isLastStep('weight') ? getBloodPressureData : undefined}
              onNext={!isLastStep('weight') ? () => validateStep('weight', "Weight") : undefined}
              onPrevious={() => previousStepProcess('weight')}
              errors={errors.weight}
            >
              {renderStepContent(<WeightScaleScreen previous={isPreviousWeight} clearData={clearData} />)}
            </ProgressStep>
          );
        }

        // TEMPERATURE
        if (!allowedFlags || allowedFlags.temperature) {
          steps.push(
            <ProgressStep
              key="temperature"
              label=""
              nextBtnTextStyle={buttonTextStyle}
              previousBtnTextStyle={buttonTextStyle}
              activeLabelColor="#32879B"
              completedLabelColor="#808080"
              onSubmit={isLastStep('temperature') ? getBloodPressureData : undefined}
              onNext={!isLastStep('temperature') ? () => validateStep('temperature', "Temperature") : undefined}
              onPrevious={() => previousStepProcess('temperature')}
              errors={errors.temperature}
            >
              {renderStepContent(<TemperatureScreen previous={isPreviousTemperature} clearData={clearData} />)}
            </ProgressStep>
          );
        }

        // BLOOD PRESSURE
        if (!allowedFlags || allowedFlags.bp) {
          steps.push(
            <ProgressStep
              key="bp"
              label=""
              nextBtnTextStyle={buttonTextStyle}
              previousBtnTextStyle={buttonTextStyle}
              onSubmit={isLastStep('bp') ? getBloodPressureData : undefined}
              onNext={!isLastStep('bp') ? () => validateStep('bp', "Blood Pressure") : undefined}
              onPrevious={() => previousStepProcess('bp')}
              errors={errors.bp}
            >
              {renderStepContent(<BloodPressureScreen previous={isPreviousBP} clearData={clearData} />)}
            </ProgressStep>
          );
        }

        // SpO2
        if (!allowedFlags || allowedFlags.spo2) {
          steps.push(
            <ProgressStep
              key="spo2"
              label=""
              nextBtnTextStyle={buttonTextStyle}
              previousBtnTextStyle={buttonTextStyle}
              onSubmit={isLastStep('spo2') ? getBloodPressureData : undefined}
              onNext={!isLastStep('spo2') ? () => validateStep('spo2', "spo2") : undefined}
              onPrevious={() => previousStepProcess('spo2')}
              errors={errors.spo2}
            >
              {renderStepContent(<SpO2Screen previous={isPreviousSpO2} clearData={clearData} />)}
            </ProgressStep>
          );
        }

        // ECG (6L / 12L / both)
        if (!allowedFlags || allowedFlags.ecg6 || allowedFlags.ecg12) {
          steps.push(
            <ProgressStep
              key="ecg"
              label=""
              nextBtnTextStyle={buttonTextStyle}
              previousBtnTextStyle={buttonTextStyle}
              onSubmit={isLastStep('ecg') ? getBloodPressureData : undefined}
              onNext={!isLastStep('ecg') ? () => validateStep('ecg', "ecg"): undefined}
              onPrevious={() => previousStepProcess('ecg')}
              errors={errors.ecg}
            >
              {renderStepContent(
                <AliveCorKardiaECG
                  onBase64Data={handleBase64Data}
                  patientId={patientId}
                  isFirstConsult={isFirstConsult}
                  ecgModel={ecgType} // '6LEAD' | '12LEAD' | 'both'
                />
              )}
            </ProgressStep>
          );
        }

        // SPIROMETRY
        if (!allowedFlags || allowedFlags.spirometry) {
          steps.push(
            <ProgressStep
              key="spirometry"
              label=""
              nextBtnTextStyle={buttonTextStyle}
              previousBtnTextStyle={buttonTextStyle}
              onSubmit={isLastStep('spirometry') ? getBloodPressureData : undefined}
              onNext={!isLastStep('spirometry') ? () => validateStep('spirometry'): undefined}
              onPrevious={() => previousStepProcess('spirometry')}
              errors={errors.spirometer}
            >
              {renderStepContent(
                <HomeScreen
                  ref={spirometerRef}
                  patientData={{
                    firstName: 'Sensor',
                    lastName: 'Sensor',
                    birthDate: new Date(
                      combinedData?.dob || new Date().setFullYear(new Date().getFullYear() - 30)
                    ).getTime(),
                    gender: 'male',
                    height: heightCm || 170,
                    weight: 70,
                  }}
                  onBase64Data={handleSpirometerReport}
                  patientId={patientId}
                  isFirstConsult={isFirstConsult}
                />, 'full'
              )}
            </ProgressStep>
          );
        }

        // EYE TEST (Vision)
        if (!allowedFlags || allowedFlags.eyetest) {
          steps.push(
            <ProgressStep
              key="eyetest"
              label=""
              nextBtnTextStyle={buttonTextStyle}
              previousBtnTextStyle={buttonTextStyle}
              onSubmit={isLastStep('eyetest') ? getBloodPressureData : undefined}
              onNext={!isLastStep('eyetest') ? () => validateStep('eyetest'): undefined}
              onPrevious={() => previousStepProcess('eyetest')}
              errors={errors.eye}
            >
              {renderStepContent(<EyeTestKiosk initialPatientData={eyePatientData} startFreshToken={eyeFreshToken} />, 'full')}
            </ProgressStep>
          );
        }

        // GLUCOSE (final if enabled)
        if (!allowedFlags || allowedFlags.glucose) {
          steps.push(
            <ProgressStep
              key="glucose"
              label=""
              nextBtnTextStyle={buttonTextStyle}
              previousBtnTextStyle={buttonTextStyle}
              onSubmit={getBloodPressureData}
              onPrevious={() => previousStepProcess('glucose')}

            >
              {renderStepContent(<Glucose previous={isPreviousGlucose} clearData={clearData} />)}
            </ProgressStep>
          );
        }

        // If no steps are enabled, show a message
        if (steps.length === 0) {
          return (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
              <Text>No enabled vitals for this user. Please check login modules.</Text>
            </View>
          );
        }

        // Ensure currentStep is within bounds
        const safeCurrentStep = Math.max(0, Math.min(currentStep, steps.length - 1));

        return (
          <View style={styles.mainContainer}>
            {/* Custom Scrollable Header */}
            <ScrollableProgressHeader 
              steps={stepsData}
              activeStep={safeCurrentStep}
              onStepPress={null} // Disable navigation for now
              allowNavigation={false}
            />
            
            {/* Progress Steps Body - Hidden Header */}
            <View style={styles.progressContainer}>
              <ProgressSteps
                activeStep={safeCurrentStep}
                activeStepIconBorderColor="transparent" // Hide default header
                completedStepIconColor="transparent"
                activeStepNumColor="#C6F1FF80"
                completedStepNumColor="#C6F1FF80"
                disabledStepNumColor="#C6F1FF80"
                activeLabelColor="transparent"
                completedLabelColor="#C6F1FF80"
                completedProgressBarColor="transparent"
                disabledStepIconColor="transparent"
                progressBarColor="transparent"
                labelColor="transparent"
                borderWidth={0}
                marginBottom={0}
                topOffset={0}
              >
                {steps}
              </ProgressSteps>
            </View>
          </View>
        );
      })()}
    </ImageBackground>
  );
}
 
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 30,
  },
  mainContainer: {
    flex: 1,
  },
  gradientContainer: {
    position: 'relative',
    overflow: 'hidden',
    zIndex:200,
  },
  headerContainer: {
    paddingVertical: 25,
    borderBottomColor: '#C6F1FF80',
    elevation: 2,
    zIndex:20,
  },
  scrollView: {
    flexGrow: 0,
  },
  scrollContent: {
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  stepContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 5,
    position: 'relative',
  },
  stepCircle: {
    width: 40,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  stepNumber: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  stepLabel: {
    fontSize: 12,
    textAlign: 'center',
    fontWeight: '500',
    lineHeight: 14,
  },
  connector: {
    position: 'absolute',
    top: 15,
    left: 40,
    width: 69,
    height: 2,
    zIndex: -1,
  },
  progressContainer: {
    flex: 1,
    marginTop: -50, // Adjust to hide default header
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
 
export default SensorVitals;
 
 