import React, {useEffect, useState} from 'react';
import {View} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {styles} from './styles';
import {sanitizePhone} from './utils/validation';

import WelcomeScreen from './screens/WelcomeScreen';
import EyeHistoryScreen from './screens/EyeHistoryScreen';
import SymptomsScreen from './screens/SymptomsScreen';
import VisionWithoutGlassesScreen from './screens/VisionWithoutGlassesScreen';
import VisionWithPhoropterScreen from './screens/VisionWithPhoropterScreen';
import ColorVisionContrastScreen from './screens/ColorVisionContrastScreen';
import ObservationsScreen from './screens/ObservationsScreen';
import ReportScreen from './screens/ReportScreen';
import Tts from 'react-native-tts';
import {t} from 'i18next';

const INITIAL_EYE_TEST_PATCH = {
  hasPreviousProblems: null,
  hasGlassesContacts: null,
  sph: '',
  cyl: '',
  axis: '',
  prescriptionNotes: '',
  presentGlasses: {
    right: {sphere: '', cyl: '', axis: '', add: '', cva: ''},
    left: {sphere: '', cyl: '', axis: '', add: '', cva: ''},
    durationNotes: '',
  },
  subjectiveCorrection: {
    right: {uva: '', sphere: '', cyl: '', axis: '', add: '', cva: ''},
    left: {uva: '', sphere: '', cyl: '', axis: '', add: '', cva: ''},
  },
  // Updated vision data structure for new screens
  visionWithout: {
    distance: {right: '', left: ''},
    near: {right: '', left: ''},
  },
  visionWith: {
    distance: {right: '', left: '', rPower: '', lPower: ''},
    near: {right: '', left: '', rPower: '', lPower: ''},
  },
  visualAcuityTest: {left: '', right: ''},
  refractionTest: {
    left: {sph: '', cyl: '', axis: ''},
    right: {sph: '', cyl: '', axis: ''},
  },
  colorVisionTest: 'Normal',
  contrastSensitivity: 'Normal',
  iop: {right: {nct: '', at: ''}, left: {nct: '', at: ''}},
  dominantEye: '',
  anteriorSegment: {
    right: {
      lids: 'Normal',
      conj: 'Normal',
      cornea: 'Normal',
      ac: 'Normal',
      iris: 'Normal',
      pupil: 'Normal',
      lens: 'Normal',
      vitreous: 'Normal',
      notes: '',
    },
    left: {
      lids: 'Normal',
      conj: 'Normal',
      cornea: 'Normal',
      ac: 'Normal',
      iris: 'Normal',
      pupil: 'Normal',
      lens: 'Normal',
      vitreous: 'Normal',
      notes: '',
    },
  },
  fundus: {right: '', left: ''},
  doctorRemarks: '',
  abnormalityDetected: null,
  additionalNotes: '',
  reportPdfPath: null,
  reportPdfBase64: null,
  reportGeneratedAt: null,
};

const EyeTestKiosk = ({startFreshToken, initialPatientData}) => {
  const [currentScreen, setCurrentScreen] = useState(1);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const SCREENS = {
    WELCOME: 1,
    HISTORY: 2,
    SYMPTOMS: 3,
    VISION_WITHOUT_GLASSES: 4, // New screen 1
    VISION_WITH_PHOROPTER: 5, // New screen 2
    COLOR_VISION_CONTRAST: 6, // New screen 3
    OBSERVATIONS: 7, // Moved to 7
    REPORT: 8, // Moved to 8
  };

  const [patientData, setPatientData] = useState({
    isNewPatient: null,
    name: '',
    age: '',
    phone: '',
    patientId: '',

    hasPreviousProblems: null,
    hasGlassesContacts: null,
    sph: '',
    cyl: '',
    axis: '',
    prescriptionNotes: '',
    presentGlasses: {
      right: {sphere: '', cyl: '', axis: '', add: '', cva: ''},
      left: {sphere: '', cyl: '', axis: '', add: '', cva: ''},
      durationNotes: '',
    },

    symptoms: [],
    otherSymptoms: '',

    // Updated vision data structure
    visionWithout: {
      distance: {right: '', left: ''},
      near: {right: '', left: ''},
    },
    visionWith: {
      distance: {right: '', left: '', rPower: '', lPower: ''},
      near: {right: '', left: '', rPower: '', lPower: ''},
    },
    visualAcuityTest: {left: '', right: ''},
    refractionTest: {
      left: {sph: '', cyl: '', axis: ''},
      right: {sph: '', cyl: '', axis: ''},
    },
    colorVisionTest: 'Normal',
    contrastSensitivity: 'Normal',

    subjectiveCorrection: {
      right: {uva: '', sphere: '', cyl: '', axis: '', add: '', cva: ''},
      left: {uva: '', sphere: '', cyl: '', axis: '', add: '', cva: ''},
    },

    iop: {right: {nct: '', at: ''}, left: {nct: '', at: ''}},

    dominantEye: '',
    anteriorSegment: {
      right: {
        lids: 'Normal',
        conj: 'Normal',
        cornea: 'Normal',
        ac: 'Normal',
        iris: 'Normal',
        pupil: 'Normal',
        lens: 'Normal',
        vitreous: 'Normal',
        notes: '',
      },
      left: {
        lids: 'Normal',
        conj: 'Normal',
        cornea: 'Normal',
        ac: 'Normal',
        iris: 'Normal',
        pupil: 'Normal',
        lens: 'Normal',
        vitreous: 'Normal',
        notes: '',
      },
    },
    fundus: {right: '', left: ''},

    allergies: [],
    medicalConditions: [],
    anticoagulants: [],
    otherMedications: '',

    diagnosis: '',
    investigations: '',
    treatmentAdvice: '',
    remarks: '',
    optometristName: '',

    doctorRemarks: '',
    abnormalityDetected: null,
    additionalNotes: '',

    reportPdfPath: null,
    reportPdfBase64: null,
    reportGeneratedAt: null,
  });

  // Fill demographics from parent
  useEffect(() => {
    if (initialPatientData) {
      setPatientData(prev => ({
        ...prev,
        isNewPatient: false,
        name: initialPatientData.name || '',
        age: String(initialPatientData.age ?? ''),
        phone: sanitizePhone(initialPatientData.phone || ''),
        patientId: initialPatientData.patientId || '',
      }));
    }
  }, [initialPatientData]);

  useEffect(() => {
    const initTTS = async () => {
      try {
        await Tts.getInitStatus();
        setIsSpeaking(true);
        speakMessage(t('eye'));
      } catch (error) {
        console.error('TTS Init Error:', error);
        setIsSpeaking(false);
      }
    };
    initTTS();

    const ttsStart = Tts.addEventListener('tts-start', () =>
      setIsSpeaking(true),
    );
    const ttsFinish = Tts.addEventListener('tts-finish', () =>
      setIsSpeaking(false),
    );
    const ttsCancel = Tts.addEventListener('tts-cancel', () =>
      setIsSpeaking(false),
    );

    return () => {
      ttsStart.remove();
      ttsFinish.remove();
      ttsCancel.remove();
      Tts.stop();
    };
  }, []);

  const speakMessage = msg => {
    Tts.speak(msg, {
      androidParams: {
        KEY_PARAM_PAN: -1,
        KEY_PARAM_VOLUME: 1,
        KEY_PARAM_STREAM: 'STREAM_MUSIC',
      },
    });
  };

  // Decide which screen to show ON ENTRY and whenever startFreshToken changes:
  // - If a saved PDF exists → show Report screen.
  // - Else → start at Eye History for a fresh test.
  useEffect(() => {
    (async () => {
      try {
        const entries = await AsyncStorage.multiGet([
          'eyeReportPdfPath',
          'eyeReportPdfBase64',
        ]);
        const map = Object.fromEntries(entries);
        const hasReport =
          (map.eyeReportPdfPath && map.eyeReportPdfPath.length > 0) ||
          (map.eyeReportPdfBase64 && map.eyeReportPdfBase64.length > 0);

        if (hasReport) {
          // hydrate and go to report preview
          setPatientData(prev => ({
            ...prev,
            reportPdfPath: map.eyeReportPdfPath || prev.reportPdfPath,
            reportPdfBase64: map.eyeReportPdfBase64 || prev.reportPdfBase64,
          }));
          setCurrentScreen(SCREENS.REPORT); // 8
        } else {
          // fresh test flow
          setPatientData(prev => ({
            ...prev,
            ...INITIAL_EYE_TEST_PATCH,
            // keep demographics
            isNewPatient: prev.isNewPatient,
            name: prev.name,
            age: prev.age,
            phone: prev.phone,
            patientId: prev.patientId,
          }));
          setCurrentScreen(1);
        }
      } catch (e) {
        // fallback to fresh flow
        setCurrentScreen(1);
      }
    })();
  }, [startFreshToken]); // token only changes when entering from previous step (SpO2)

  const updatePatientData = (key, value) =>
    setPatientData(prev => ({...prev, [key]: value}));

  const nextScreen = () => setCurrentScreen(s => s + 1);
  const prevScreen = () => setCurrentScreen(s => Math.max(1, s - 1));

  // Retake wipes report and restarts from history (keeps demographics)
  const retakeEyeTest = async () => {
    try {
      await AsyncStorage.multiRemove([
        'eyeReportPdfPath',
        'eyeReportPdfBase64',
        'eyeReportGeneratedAt',
      ]);
    } catch {}
    setPatientData(prev => ({
      ...prev,
      ...INITIAL_EYE_TEST_PATCH,
      isNewPatient: prev.isNewPatient,
      name: prev.name,
      age: prev.age,
      phone: prev.phone,
      patientId: prev.patientId,
    }));
    setCurrentScreen(2);
  };

  switch (currentScreen) {
    case SCREENS.WELCOME:
      return (
        <View style={{flex: 1, backgroundColor: '#f8fafc'}}>
          <WelcomeScreen
            patientData={patientData}
            updatePatientData={updatePatientData}
            nextScreen={nextScreen}
          />
        </View>
      );
    case SCREENS.HISTORY:
      return (
        <View style={{flex: 1, backgroundColor: '#f8fafc'}}>
          <EyeHistoryScreen
            patientData={patientData}
            updatePatientData={updatePatientData}
            nextScreen={nextScreen}
            prevScreen={prevScreen}
          />
        </View>
      );
    case SCREENS.SYMPTOMS:
      return (
        <View style={{flex: 1, backgroundColor: '#f8fafc'}}>
          <SymptomsScreen
            patientData={patientData}
            updatePatientData={updatePatientData}
            nextScreen={nextScreen}
            prevScreen={prevScreen}
          />
        </View>
      );
    case SCREENS.VISION_WITHOUT_GLASSES:
      return (
        <View style={{flex: 1, backgroundColor: '#f8fafc'}}>
          <VisionWithoutGlassesScreen
            patientData={patientData}
            updatePatientData={updatePatientData}
            nextScreen={nextScreen}
            prevScreen={prevScreen}
          />
        </View>
      );
    case SCREENS.VISION_WITH_PHOROPTER:
      return (
        <View style={{flex: 1, backgroundColor: '#f8fafc'}}>
          <VisionWithPhoropterScreen
            patientData={patientData}
            updatePatientData={updatePatientData}
            nextScreen={nextScreen}
            prevScreen={prevScreen}
          />
        </View>
      );
    case SCREENS.COLOR_VISION_CONTRAST:
      return (
        <View style={{flex: 1, backgroundColor: '#f8fafc'}}>
          <ColorVisionContrastScreen
            patientData={patientData}
            updatePatientData={updatePatientData}
            nextScreen={nextScreen}
            prevScreen={prevScreen}
          />
        </View>
      );
    case SCREENS.OBSERVATIONS:
      return (
        <View style={{flex: 1, backgroundColor: '#f8fafc'}}>
          <ObservationsScreen
            patientData={patientData}
            updatePatientData={updatePatientData}
            nextScreen={nextScreen}
            prevScreen={prevScreen}
          />
        </View>
      );
    case SCREENS.REPORT:
      return (
        <View style={{flex: 1, backgroundColor: '#f8fafc'}}>
          <ReportScreen
            patientData={patientData}
            updatePatientData={updatePatientData}
            retake={retakeEyeTest}
            reset={() => {
              setCurrentScreen(1);
            }}
          />
        </View>
      );
    default:
      return null;
  }
};

export default EyeTestKiosk;
