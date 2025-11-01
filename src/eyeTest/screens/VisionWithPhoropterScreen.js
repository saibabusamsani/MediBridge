import React, {useEffect, useState} from 'react';
import {ScrollView, View, Text, TextInput} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import {useNavigation} from '@react-navigation/native';
import {styles} from '../styles';
import {BackButton} from '../components/Header';
import PrimaryButton from '../components/PrimaryButton';
import VisionInputWithScan from '../components/VisionInputWithScan';
import {sanitizeSignedDecimal, sanitizeVA} from '../utils/validation';
import {commitVA, commitPower, cleanVA} from '../utils/scanCommitters';
import {appColor} from '../../assets/colors';
import {
  notify,
  vaKey,
  pwKey,
  styleFor,
  errorCauseMsg,
  allFilled,
} from '../utils/visionUtils';
import Tts from 'react-native-tts';
import {t} from 'i18next';

const VisionWithPhoropterScreen = ({
  patientData,
  updatePatientData,
  nextScreen,
  prevScreen,
}) => {
  const navigation = useNavigation();
  const [borders, setBorders] = useState({});
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    const initTTS = async () => {
      try {
        await Tts.getInitStatus();
        setIsSpeaking(true);
        speakMessage(t('eyeWith'));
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

  // --- Convenient getters ---
  const vw = patientData?.visionWith ?? {};
  const withDistance = vw.distance ?? {};
  const withNear = vw.near ?? {};

  // --- Nested setters (immutably update patientData) ---
  const setVisionWith = (section, key, value) => {
    const prev = patientData.visionWith || {};
    const sec = prev[section] || {};
    updatePatientData('visionWith', {
      ...prev,
      [section]: {...sec, [key]: value},
    });
  };

  const setVisionWithout = (section, key, value) => {
    const prev = patientData.visionWithout || {};
    const sec = prev[section] || {};
    updatePatientData('visionWithout', {
      ...prev,
      [section]: {...sec, [key]: value},
    });
  };

  // --- Validation / completeness ---
  // const isComplete =
  //   allFilled(
  //     withDistance.right,
  //     withDistance.left,
  //     withDistance.rPower,
  //     withDistance.lPower,
  //   ) &&
  //   allFilled(withNear.right, withNear.left, withNear.rPower, withNear.lPower);

  const fields = [
    withDistance.right,
    withDistance.left,
    withNear.right,
    withNear.left,
  ];
  const anyFilled = fields.some(v => String(v ?? '').trim().length > 0);

  const hasErrors = Object.values(borders || {}).some(v => v === 'red');
  const canSave = anyFilled && !hasErrors;

  const onSaveContinue = () => {
    if (!anyFilled) {
      notify('Please Enter at least one Vision (CVA) fields.');
      return;
    }
    nextScreen();
  };

  // ---- QR scan launchers ----
  const startScan = target => {
    navigation.navigate('Scan', {
      context: 'Exam',
      isMobile: true,
      onScanSuccess: raw => {
        try {
          const text = String(raw ?? '').trim();
          const prefix = text.charAt(0);
          const hasPrefix = /[RrLl]/.test(prefix);
          const side = hasPrefix
            ? /[Rr]/.test(prefix)
              ? 'R'
              : 'L'
            : target.defaultSide;
          const valueText = hasPrefix ? text.slice(1).trim() : text;
          const sanitized = sanitizeSignedDecimal(valueText);
          if (!sanitized) {
            notify('Invalid QR value: could not parse a signed decimal.');
            return;
          }
          const key = side === 'R' ? 'rPower' : 'lPower';
          setVisionWith(target.section, key, sanitized);
          notify(
            `${side === 'R' ? 'Right' : 'Left'} ${
              target.section
            } power set to ${sanitized}`,
          );
        } catch (e) {
          notify('Invalid QR value.');
        }
      },
    });
  };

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

          const prefix = text.charAt(0);
          const hasSide = /[RrLl]/.test(prefix);
          const side = hasSide
            ? /[Rr]/.test(prefix)
              ? 'R'
              : 'L'
            : target.defaultSide;

          const payload = hasSide ? text.slice(1).trim() : text;
          let section = target.defaultSection;
          const upper = payload.toUpperCase().replace(/\s+/g, '');
          if (/^N\d+$/.test(upper)) section = 'near';
          else if (/^\d+\/\d+$/.test(upper)) section = 'distance';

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
          {/* <Icon name="eye" size={32} color="#7c3aed" style={{marginRight: 8}} /> */}
          <Text style={styles.headerTitle}>Vision with Phoropter (CVA)</Text>
        </View>

        <View style={{gap: 16}}>
          {/* Vision with Phoropter (CVA) */}
          <View style={[styles.softCard, {backgroundColor: '#ecfdf5'}]}>
            <Text style={[styles.softTitle, {color: '#059669'}]}>
              Vision with Phoropter (CVA)
            </Text>

            <Text style={[styles.label, {marginTop: 8}]}>Distant Vision</Text>
            <View style={{flexDirection: 'row', gap: 12}}>
              <VisionInputWithScan
                label="Right Eye Vision"
                value={withDistance.right ?? ''}
                placeholder="e.g., 6/6"
                borderStyle={styleFor(vaKey(true, 'distance', 'R'), borders)}
                onFocus={clearAllBorders}
                onChangeText={t => {
                  const v = sanitizeVA
                    ? sanitizeVA(t) || cleanVA(t)
                    : cleanVA(t);
                  setVisionWith('distance', 'right', v || t);
                }}
                onCommit={text =>
                  commitVA({
                    raw: text,
                    withGlasses: true,
                    defaultSection: 'distance',
                    defaultSide: 'R',
                    fieldSection: 'distance',
                    fieldSide: 'R',
                    setVisionWith,
                    setVisionWithout,
                    markCorrect: ({section, side}) =>
                      setGreen(vaKey(true, section, side)),
                    markWrongCurrent: () =>
                      setRed(vaKey(true, 'distance', 'R')),
                  })
                }
                onScanPress={() =>
                  startScanVA({
                    withGlasses: true,
                    defaultSection: 'distance',
                    defaultSide: 'R',
                    fieldSection: 'distance',
                    fieldSide: 'R',
                  })
                }
                errorMsg={errorCauseMsg(vaKey(true, 'distance', 'R'), borders)}
              />
              <VisionInputWithScan
                label="Left Eye Vision"
                value={withDistance.left ?? ''}
                placeholder="e.g., 6/6"
                borderStyle={styleFor(vaKey(true, 'distance', 'L'), borders)}
                onFocus={clearAllBorders}
                onChangeText={t => {
                  const v = sanitizeVA
                    ? sanitizeVA(t) || cleanVA(t)
                    : cleanVA(t);
                  setVisionWith('distance', 'left', v || t);
                }}
                onCommit={text =>
                  commitVA({
                    raw: text,
                    withGlasses: true,
                    defaultSection: 'distance',
                    defaultSide: 'L',
                    fieldSection: 'distance',
                    fieldSide: 'L',
                    setVisionWith,
                    setVisionWithout,
                    markCorrect: ({section, side}) =>
                      setGreen(vaKey(true, section, side)),
                    markWrongCurrent: () =>
                      setRed(vaKey(true, 'distance', 'L')),
                  })
                }
                onScanPress={() =>
                  startScanVA({
                    withGlasses: true,
                    defaultSection: 'distance',
                    defaultSide: 'L',
                    fieldSection: 'distance',
                    fieldSide: 'L',
                  })
                }
                errorMsg={errorCauseMsg(vaKey(true, 'distance', 'L'), borders)}
              />
            </View>

            {/* Distance Power Fields */}
            <View style={{flexDirection: 'row', gap: 12, marginTop: 12}}>
              <View style={{flex: 1}}>
                <Text style={styles.label}>Right Eye Power</Text>
                <View style={{flexDirection: 'row', alignItems: 'center'}}>
                  <TextInput
                    value={withDistance.rPower ?? ''}
                    onChangeText={t =>
                      setVisionWith(
                        'distance',
                        'rPower',
                        sanitizeSignedDecimal(t),
                      )
                    }
                    onSubmitEditing={({nativeEvent}) =>
                      commitPower({
                        raw: nativeEvent.text,
                        section: 'distance',
                        defaultSide: 'R',
                        fieldSide: 'R',
                        setVisionWith,
                        markCorrect: ({section, side}) =>
                          setGreen(pwKey(section, side)),
                        markWrongCurrent: () => setRed(pwKey('distance', 'R')),
                      })
                    }
                    blurOnSubmit
                    returnKeyType="done"
                    placeholder="e.g., 2.00"
                    placeholderTextColor="#9ca3af"
                    onFocus={clearAllBorders}
                    style={[
                      styles.input,
                      styleFor(pwKey('distance', 'R'), borders),
                      {flex: 1, marginRight: 8},
                    ]}
                    keyboardType="decimal-pad"
                    maxLength={8}
                  />
                  <Icon
                    name="camera"
                    size={24}
                    color="#7c3aed"
                    onPress={() =>
                      startScan({section: 'distance', defaultSide: 'R'})
                    }
                  />
                </View>
                {styleFor(pwKey('distance', 'R'), borders)?.borderColor ===
                  '#ef4444' && (
                  <Text style={{color: '#ef4444', fontSize: 13, marginTop: 2}}>
                    {errorCauseMsg(pwKey('distance', 'R'), borders)}
                  </Text>
                )}
              </View>
              <View style={{flex: 1}}>
                <Text style={styles.label}>Left Eye Power</Text>
                <View style={{flexDirection: 'row', alignItems: 'center'}}>
                  <TextInput
                    value={withDistance.lPower ?? ''}
                    onChangeText={t =>
                      setVisionWith(
                        'distance',
                        'lPower',
                        sanitizeSignedDecimal(t),
                      )
                    }
                    onSubmitEditing={({nativeEvent}) =>
                      commitPower({
                        raw: nativeEvent.text,
                        section: 'distance',
                        defaultSide: 'L',
                        fieldSide: 'L',
                        setVisionWith,
                        markCorrect: ({section, side}) =>
                          setGreen(pwKey(section, side)),
                        markWrongCurrent: () => setRed(pwKey('distance', 'L')),
                      })
                    }
                    blurOnSubmit
                    returnKeyType="done"
                    placeholder="e.g., 2.00"
                    placeholderTextColor="#9ca3af"
                    onFocus={clearAllBorders}
                    style={[
                      styles.input,
                      styleFor(pwKey('distance', 'L'), borders),
                      {flex: 1, marginRight: 8},
                    ]}
                    keyboardType="decimal-pad"
                    maxLength={8}
                  />
                  <Icon
                    name="camera"
                    size={24}
                    color="#7c3aed"
                    onPress={() =>
                      startScan({section: 'distance', defaultSide: 'L'})
                    }
                  />
                </View>
                {styleFor(pwKey('distance', 'L'), borders)?.borderColor ===
                  '#ef4444' && (
                  <Text style={{color: '#ef4444', fontSize: 13, marginTop: 2}}>
                    {errorCauseMsg(pwKey('distance', 'L'), borders)}
                  </Text>
                )}
              </View>
            </View>

            <Text style={[styles.label, {marginTop: 16}]}>Near Vision</Text>
            <View style={{flexDirection: 'row', gap: 12}}>
              <VisionInputWithScan
                label="Right Eye Vision"
                value={withNear.right ?? ''}
                placeholder="e.g., N8"
                borderStyle={styleFor(vaKey(true, 'near', 'R'), borders)}
                onFocus={clearAllBorders}
                onChangeText={t => {
                  const v = sanitizeVA
                    ? sanitizeVA(t) || cleanVA(t)
                    : cleanVA(t);
                  setVisionWith('near', 'right', v || t);
                }}
                onCommit={text =>
                  commitVA({
                    raw: text,
                    withGlasses: true,
                    defaultSection: 'near',
                    defaultSide: 'R',
                    fieldSection: 'near',
                    fieldSide: 'R',
                    setVisionWith,
                    setVisionWithout,
                    markCorrect: ({section, side}) =>
                      setGreen(vaKey(true, section, side)),
                    markWrongCurrent: () => setRed(vaKey(true, 'near', 'R')),
                  })
                }
                onScanPress={() =>
                  startScanVA({
                    withGlasses: true,
                    defaultSection: 'near',
                    defaultSide: 'R',
                    fieldSection: 'near',
                    fieldSide: 'R',
                  })
                }
                errorMsg={errorCauseMsg(vaKey(true, 'near', 'R'), borders)}
              />
              <VisionInputWithScan
                label="Left Eye Vision"
                value={withNear.left ?? ''}
                placeholder="e.g., N8"
                borderStyle={styleFor(vaKey(true, 'near', 'L'), borders)}
                onFocus={clearAllBorders}
                onChangeText={t => {
                  const v = sanitizeVA
                    ? sanitizeVA(t) || cleanVA(t)
                    : cleanVA(t);
                  setVisionWith('near', 'left', v || t);
                }}
                onCommit={text =>
                  commitVA({
                    raw: text,
                    withGlasses: true,
                    defaultSection: 'near',
                    defaultSide: 'L',
                    fieldSection: 'near',
                    fieldSide: 'L',
                    setVisionWith,
                    setVisionWithout,
                    markCorrect: ({section, side}) =>
                      setGreen(vaKey(true, section, side)),
                    markWrongCurrent: () => setRed(vaKey(true, 'near', 'L')),
                  })
                }
                onScanPress={() =>
                  startScanVA({
                    withGlasses: true,
                    defaultSection: 'near',
                    defaultSide: 'L',
                    fieldSection: 'near',
                    fieldSide: 'L',
                  })
                }
                errorMsg={errorCauseMsg(vaKey(true, 'near', 'L'), borders)}
              />
            </View>

            {/* Near Power Fields */}
            <View style={{flexDirection: 'row', gap: 12, marginTop: 12}}>
              <View style={{flex: 1}}>
                <Text style={styles.label}>Right Eye Power</Text>
                <View style={{flexDirection: 'row', alignItems: 'center'}}>
                  <TextInput
                    value={withNear.rPower ?? ''}
                    onChangeText={t =>
                      setVisionWith('near', 'rPower', sanitizeSignedDecimal(t))
                    }
                    onSubmitEditing={({nativeEvent}) =>
                      commitPower({
                        raw: nativeEvent.text,
                        section: 'near',
                        defaultSide: 'R',
                        fieldSide: 'R',
                        setVisionWith,
                        markCorrect: ({section, side}) =>
                          setGreen(pwKey(section, side)),
                        markWrongCurrent: () => setRed(pwKey('near', 'R')),
                      })
                    }
                    blurOnSubmit
                    returnKeyType="done"
                    placeholder="e.g., 2.00"
                    placeholderTextColor="#9ca3af"
                    onFocus={clearAllBorders}
                    style={[
                      styles.input,
                      styleFor(pwKey('near', 'R'), borders),
                      {flex: 1, marginRight: 8},
                    ]}
                    keyboardType="decimal-pad"
                    maxLength={8}
                  />
                  <Icon
                    name="camera"
                    size={24}
                    color="#7c3aed"
                    onPress={() =>
                      startScan({section: 'near', defaultSide: 'R'})
                    }
                  />
                </View>
                {styleFor(pwKey('near', 'R'), borders)?.borderColor ===
                  '#ef4444' && (
                  <Text style={{color: '#ef4444', fontSize: 13, marginTop: 2}}>
                    {errorCauseMsg(pwKey('near', 'R'), borders)}
                  </Text>
                )}
              </View>
              <View style={{flex: 1}}>
                <Text style={styles.label}>Left Eye Power</Text>
                <View style={{flexDirection: 'row', alignItems: 'center'}}>
                  <TextInput
                    value={withNear.lPower ?? ''}
                    onChangeText={t =>
                      setVisionWith('near', 'lPower', sanitizeSignedDecimal(t))
                    }
                    onSubmitEditing={({nativeEvent}) =>
                      commitPower({
                        raw: nativeEvent.text,
                        section: 'near',
                        defaultSide: 'L',
                        fieldSide: 'L',
                        setVisionWith,
                        markCorrect: ({section, side}) =>
                          setGreen(pwKey(section, side)),
                        markWrongCurrent: () => setRed(pwKey('near', 'L')),
                      })
                    }
                    blurOnSubmit
                    returnKeyType="done"
                    placeholder="e.g., 2.00"
                    placeholderTextColor="#9ca3af"
                    onFocus={clearAllBorders}
                    style={[
                      styles.input,
                      styleFor(pwKey('near', 'L'), borders),
                      {flex: 1, marginRight: 8},
                    ]}
                    keyboardType="decimal-pad"
                    maxLength={8}
                  />
                  <Icon
                    name="camera"
                    size={24}
                    color="#7c3aed"
                    onPress={() =>
                      startScan({section: 'near', defaultSide: 'L'})
                    }
                  />
                </View>
                {styleFor(pwKey('near', 'L'), borders)?.borderColor ===
                  '#ef4444' && (
                  <Text style={{color: '#ef4444', fontSize: 13, marginTop: 2}}>
                    {errorCauseMsg(pwKey('near', 'L'), borders)}
                  </Text>
                )}
              </View>
            </View>
          </View>
        </View>

        <PrimaryButton
          label="Save & Continue"
          onPress={
            canSave
              ? onSaveContinue
              : () =>
                  notify('Please complete the Vision with Phoropter fields.')
          }
          disabled={!canSave}
        />
      </View>
    </ScrollView>
  );
};

export default VisionWithPhoropterScreen;
