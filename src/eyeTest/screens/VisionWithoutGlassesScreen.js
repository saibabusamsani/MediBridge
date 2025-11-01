import React, {useEffect, useState} from 'react';
import {ScrollView, View, Text} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import {useNavigation} from '@react-navigation/native';
import {styles} from '../styles';
import {BackButton} from '../components/Header';
import PrimaryButton from '../components/PrimaryButton';
import VisionInputWithScan from '../components/VisionInputWithScan';
import {sanitizeSignedDecimal, sanitizeVA} from '../utils/validation';
import {commitVA, cleanVA} from '../utils/scanCommitters';
import {appColor} from '../../assets/colors';
import {
  notify,
  vaKey,
  styleFor,
  errorCauseMsg,
  allFilled,
} from '../utils/visionUtils';
import Tts from 'react-native-tts';
import {t} from 'i18next';

const VisionWithoutGlassesScreen = ({
  patientData,
  updatePatientData,
  nextScreen,
  prevScreen,
}) => {
  const navigation = useNavigation();
  const [borders, setBorders] = useState({});

  const clearAllBorders = () => {
    setBorders(prev => {
      const newBorders = {};
      Object.entries(prev).forEach(([key, value]) => {
        if (value === 'red') {
          newBorders[key] = value;
        }
      });
      return newBorders;
    });
  };

  const setGreen = key => setBorders(prev => ({...prev, [key]: 'green'}));
  const setRed = key => setBorders(prev => ({...prev, [key]: 'red'}));
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    const initTTS = async () => {
      try {
        await Tts.getInitStatus();
        setIsSpeaking(true);
        speakMessage(t('eyeWithout'));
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

  // --- Convenient getters ---
  const vwo = patientData?.visionWithout ?? {};
  const withoutDistance = vwo.distance ?? {};
  const withoutNear = vwo.near ?? {};

  // --- Nested setters (immutably update patientData) ---
  const setVisionWithout = (section, key, value) => {
    const prev = patientData.visionWithout || {};
    const sec = prev[section] || {};
    updatePatientData('visionWithout', {
      ...prev,
      [section]: {...sec, [key]: value},
    });
  };

  const setVisionWith = (section, key, value) => {
    const prev = patientData.visionWith || {};
    const sec = prev[section] || {};
    updatePatientData('visionWith', {
      ...prev,
      [section]: {...sec, [key]: value},
    });
  };

  // --- Validation / completeness ---
  // const isComplete =
  //   allFilled(withoutDistance.right, withoutDistance.left) &&
  //   allFilled(withoutNear.right, withoutNear.left);
  const fields = [
    withoutDistance.right,
    withoutDistance.left,
    withoutNear.right,
    withoutNear.left,
  ];
  const anyFilled = fields.some(v => String(v ?? '').trim().length > 0);

  const hasErrors = Object.values(borders || {}).some(v => v === 'red');
  const canSave = anyFilled && !hasErrors;

  const onSaveContinue = () => {
    if (!anyFilled) {
      notify('Enter at least one Vision Without (UVA) value.');
      return;
    }
    nextScreen();
  };

  // ---- QR scan launcher & parser ----
  const startScanVA = target => {
    navigation.navigate('Scan', {
      context: 'ExamVA',
      isMobile: true,
      onScanSuccess: raw => {
        try {
          const text = String(raw ?? '').trim();
          if (!text) {
            notify('Empty QR');
            return;
          }

          // Parse side (optional)
          const prefix = text.charAt(0);
          const hasSide = /[RrLl]/.test(prefix);
          const side = hasSide
            ? /[Rr]/.test(prefix)
              ? 'R'
              : 'L'
            : target.defaultSide;

          // Strip side from payload if present
          const payload = hasSide ? text.slice(1).trim() : text;

          // Detect section (near/distance)
          let section = target.defaultSection;
          const upper = payload.toUpperCase().replace(/\s+/g, '');
          if (/^N\d+$/.test(upper)) section = 'near';
          else if (/^\d+\/\d+$/.test(upper)) section = 'distance';

          // Sanitize VA
          const sanitizedFromLib = sanitizeVA ? sanitizeVA(upper) : null;
          const finalVA = sanitizedFromLib || cleanVA(upper);
          if (!finalVA) {
            notify('Invalid VA in QR (expected like N8 or 6/6).');
            return;
          }

          commitVA({
            raw,
            withGlasses: target.withGlasses,
            defaultSection: target.defaultSection,
            defaultSide: target.defaultSide,
            fieldSection: target.fieldSection,
            fieldSide: target.fieldSide,
            setVisionWith,
            setVisionWithout,
            markCorrect: ({section, side}) =>
              setGreen(vaKey(!!target.withGlasses, section, side)),
            markWrongCurrent: () =>
              setRed(
                vaKey(
                  !!target.withGlasses,
                  target.fieldSection || target.defaultSection,
                  target.fieldSide || target.defaultSide,
                ),
              ),
          });
        } catch (e) {
          notify('Invalid VA QR.');
        }
      },
    });
  };

  return (
    <ScrollView contentContainerStyle={styles.screenPad}>
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <BackButton onBack={prevScreen} />
          {/* <Icon
            name="eye-off"
            size={32}
            color="#7c3aed"
            style={{marginRight: 8}}
          /> */}
          <Text style={styles.headerTitle}>Vision Without Phoropter (UVA)</Text>
        </View>

        <View style={{gap: 16}}>
          {/* Vision Without Glasses and Phoropter (UVA) */}
          <View style={[styles.softCard, {backgroundColor: '#f5f3ff'}]}>
            <Text style={[styles.softTitle, {color: appColor}]}>
              Vision Without Phoropter (UVA)
            </Text>

            <Text style={[styles.label, {marginTop: 8}]}>Distant Vision</Text>
            <View style={{flexDirection: 'row', gap: 12}}>
              <VisionInputWithScan
                label="Right Eye Vision"
                value={withoutDistance.right ?? ''}
                placeholder="e.g., 6/6"
                borderStyle={styleFor(vaKey(false, 'distance', 'R'), borders)}
                onFocus={clearAllBorders}
                onChangeText={t => {
                  const v = sanitizeVA
                    ? sanitizeVA(t) || cleanVA(t)
                    : cleanVA(t);
                  setVisionWithout('distance', 'right', v || t);
                }}
                onCommit={text =>
                  commitVA({
                    raw: text,
                    withGlasses: false,
                    defaultSection: 'distance',
                    defaultSide: 'R',
                    fieldSection: 'distance',
                    fieldSide: 'R',
                    setVisionWith,
                    setVisionWithout,
                    markCorrect: ({section, side}) =>
                      setGreen(vaKey(false, section, side)),
                    markWrongCurrent: () =>
                      setRed(vaKey(false, 'distance', 'R')),
                  })
                }
                onScanPress={() =>
                  startScanVA({
                    withGlasses: false,
                    defaultSection: 'distance',
                    defaultSide: 'R',
                    fieldSection: 'distance',
                    fieldSide: 'R',
                  })
                }
                errorMsg={errorCauseMsg(vaKey(false, 'distance', 'R'), borders)}
              />
              <VisionInputWithScan
                label="Left Eye Vision"
                value={withoutDistance.left ?? ''}
                placeholder="e.g., 6/6"
                borderStyle={styleFor(vaKey(false, 'distance', 'L'), borders)}
                onFocus={clearAllBorders}
                onChangeText={t => {
                  const v = sanitizeVA
                    ? sanitizeVA(t) || cleanVA(t)
                    : cleanVA(t);
                  setVisionWithout('distance', 'left', v || t);
                }}
                onCommit={text =>
                  commitVA({
                    raw: text,
                    withGlasses: false,
                    defaultSection: 'distance',
                    defaultSide: 'L',
                    fieldSection: 'distance',
                    fieldSide: 'L',
                    setVisionWith,
                    setVisionWithout,
                    markCorrect: ({section, side}) =>
                      setGreen(vaKey(false, section, side)),
                    markWrongCurrent: () =>
                      setRed(vaKey(false, 'distance', 'L')),
                  })
                }
                onScanPress={() =>
                  startScanVA({
                    withGlasses: false,
                    defaultSection: 'distance',
                    defaultSide: 'L',
                    fieldSection: 'distance',
                    fieldSide: 'L',
                  })
                }
                errorMsg={errorCauseMsg(vaKey(false, 'distance', 'L'), borders)}
              />
            </View>

            <Text style={[styles.label, {marginTop: 16}]}>Near Vision</Text>
            <View style={{flexDirection: 'row', gap: 12}}>
              <VisionInputWithScan
                label="Right Eye Vision"
                value={withoutNear.right ?? ''}
                placeholder="e.g., N8"
                borderStyle={styleFor(vaKey(false, 'near', 'R'), borders)}
                onFocus={clearAllBorders}
                onChangeText={t => {
                  const v = sanitizeVA
                    ? sanitizeVA(t) || cleanVA(t)
                    : cleanVA(t);
                  setVisionWithout('near', 'right', v || t);
                }}
                onCommit={text =>
                  commitVA({
                    raw: text,
                    withGlasses: false,
                    defaultSection: 'near',
                    defaultSide: 'R',
                    fieldSection: 'near',
                    fieldSide: 'R',
                    setVisionWith,
                    setVisionWithout,
                    markCorrect: ({section, side}) =>
                      setGreen(vaKey(false, section, side)),
                    markWrongCurrent: () => setRed(vaKey(false, 'near', 'R')),
                  })
                }
                onScanPress={() =>
                  startScanVA({
                    withGlasses: false,
                    defaultSection: 'near',
                    defaultSide: 'R',
                    fieldSection: 'near',
                    fieldSide: 'R',
                  })
                }
                errorMsg={errorCauseMsg(vaKey(false, 'near', 'R'), borders)}
              />
              <VisionInputWithScan
                label="Left Eye Vision"
                value={withoutNear.left ?? ''}
                placeholder="e.g., N8"
                borderStyle={styleFor(vaKey(false, 'near', 'L'), borders)}
                onFocus={clearAllBorders}
                onChangeText={t => {
                  const v = sanitizeVA
                    ? sanitizeVA(t) || cleanVA(t)
                    : cleanVA(t);
                  setVisionWithout('near', 'left', v || t);
                }}
                onCommit={text =>
                  commitVA({
                    raw: text,
                    withGlasses: false,
                    defaultSection: 'near',
                    defaultSide: 'L',
                    fieldSection: 'near',
                    fieldSide: 'L',
                    setVisionWith,
                    setVisionWithout,
                    markCorrect: ({section, side}) =>
                      setGreen(vaKey(false, section, side)),
                    markWrongCurrent: () => setRed(vaKey(false, 'near', 'L')),
                  })
                }
                onScanPress={() =>
                  startScanVA({
                    withGlasses: false,
                    defaultSection: 'near',
                    defaultSide: 'L',
                    fieldSection: 'near',
                    fieldSide: 'L',
                  })
                }
                errorMsg={errorCauseMsg(vaKey(false, 'near', 'L'), borders)}
              />
            </View>
          </View>
        </View>

        <PrimaryButton
          label="Save & Continue"
          onPress={
            canSave
              ? onSaveContinue
              : () =>
                  notify('Please complete the Vision Without Glasses fields.')
          }
          disabled={!canSave}
        />
      </View>
    </ScrollView>
  );
};

export default VisionWithoutGlassesScreen;
