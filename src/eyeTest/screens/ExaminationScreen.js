// EyeTestKiosk/screens/ExaminationScreen.js
import React, {useEffect, useMemo, useState} from 'react';
import {
  ScrollView,
  View,
  Text,
  TextInput,
  Platform,
  Alert,
  ToastAndroid,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import {Picker} from '@react-native-picker/picker';
import {styles} from '../styles';
import {BackButton} from '../components/Header';
import PrimaryButton from '../components/PrimaryButton';
import {
  sanitizeSignedDecimal,
  sanitizeAxis,
  sanitizeVA,
  validateSubjectiveSet,
} from '../utils/validation';
import {appColor} from '../../assets/colors';
import { useNavigation } from '@react-navigation/native';
import { commitVA, commitPower, cleanVA } from '../utils/scanCommitters';


const notify = (msg) => {
  if (!msg) return;
  if (Platform.OS === 'android') {
    ToastAndroid.show(msg, ToastAndroid.LONG);
  } else {
    Alert.alert('Incomplete', msg);
  }
};


// Small helper: Input + scan for VA fields
const VisionInputWithScan = ({
  label,
  value,
  placeholder,
  onChangeText,
  onScanPress,
  onCommit,
  borderStyle,
  onFocus,
  errorMsg, // new prop for error message
}) => {
  return (
    <View style={{flex: 1}}>
      <Text style={styles.label}>{label}</Text>
      <View style={{flexDirection: 'row', alignItems: 'center'}}>
        <TextInput
          value={value ?? ''}
          onChangeText={onChangeText}
          onSubmitEditing={({nativeEvent}) => onCommit?.(nativeEvent.text)}
          onEndEditing={({nativeEvent}) => onCommit?.(nativeEvent.text)}
          onFocus={onFocus}
          blurOnSubmit
          returnKeyType="done"
          placeholder={placeholder}
          placeholderTextColor="#9ca3af"
          style={[styles.input, borderStyle, {flex: 1, marginRight: 8}]}
          autoCapitalize="characters"
          keyboardType="default"
          maxLength={12}
        />
        <Icon
          name="camera"
          size={24}
          color="#7c3aed"
          onPress={onScanPress}
          accessibilityLabel={`${label} - Scan`}
        />
      </View>
      {borderStyle && borderStyle.borderColor === '#ef4444' && errorMsg ? (
        <Text style={{color: '#ef4444', fontSize: 13, marginTop: 2}}>{errorMsg}</Text>
      ) : null}
    </View>
  );
};
// Small helper: our styled dropdown
const LabeledPicker = ({
  label,
  selectedValue,
  onValueChange,
  options,
  prompt,
  placeholder = 'Select...',
}) => {
  return (
    <View style={{flex: 1}}>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[
          styles.input,
          {paddingHorizontal: 0, paddingVertical: 0},
        ]}>
        <Picker
          selectedValue={selectedValue}
          onValueChange={onValueChange}
          mode="dropdown"
          style={{height: 50, color: '#111827'}}
          itemStyle={{color: '#111827'}}
          dropdownIconColor="#111827"
          dropdownIconRippleColor="#e5e7eb"
          prompt={prompt || label}>
          <Picker.Item label={placeholder} value="" />
          {options.map((opt) => (
            <Picker.Item key={opt} label={opt} value={opt} />
          ))}
        </Picker>
      </View>
    </View>
  );
};

const ExaminationScreen = ({patientData, updatePatientData, nextScreen, prevScreen}) => {
  const navigation = useNavigation();
  // --- Standard clinical value options ---
  // const distanceVAOptions = useMemo(
  //   () => ['6/5', '6/6', '6/9', '6/12', '6/18', '6/24', '6/36', '6/60'],
  //   [],
  // );
  // const nearVAOptions = useMemo(
  //   () => ['N5', 'N6', 'N8', 'N10', 'N12', 'N18', 'N24', 'N36', 'N60'],
  //   [],
  // );
  const [version, setVersion] = useState(0);
  const forceRepaint = () => setVersion(v => v + 1);

  const [borders, setBorders] = useState({}); // key -> 'green' | 'red'
  const clearAllBorders = () => {
    // Only clear non-red borders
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
  const styleFor = (key) => {
  const s = borders[key];
  if (s === 'green') return { borderColor: '#22c55e', borderWidth: 2 };
  if (s === 'red')   return { borderColor: '#ef4444', borderWidth: 2 };
  return null;
};

const setGreen = (key) => setBorders(prev => ({ ...prev, [key]: 'green' }));
const setRed   = (key) => setBorders(prev => ({ ...prev, [key]: 'red' }));

// map helpers
const vaKey = (withGlasses, section, side) =>
  `${withGlasses ? 'c' : 'u'}${section === 'distance' ? 'Dist' : 'Near'}${side}`;
const pwKey = (section, side) => `c${section === 'distance' ? 'Dist' : 'Near'}${side}Power`;



  const colorVisionOptions = useMemo(
    () => [
      'Normal',
      'Red-Green Deficiency',
      'Blue-Yellow Deficiency',
      'Complete Color Blindness',
    ],
    [],
  );
  const contrastOptions = useMemo(
    () => [
      'Normal',
      'Mild Reduction',
      'Moderate Reduction',
      'Severe Reduction',
    ],
    [],
  );

  // --- Convenient getters ---
  const vw = patientData?.visionWith ?? {};
  const vwo = patientData?.visionWithout ?? {};
  const withDistance = vw.distance ?? {};
  const withNear = vw.near ?? {};
  const withoutDistance = vwo.distance ?? {};
  const withoutNear = vwo.near ?? {};

  useEffect(() => {
  // Force re-render when vision data changes
  // This ensures UI updates when values are cross-routed between sections
  const timeout = setTimeout(() => {
    setBorders(prev => ({ ...prev }));
  }, 100);
  
  return () => clearTimeout(timeout);
}, [
  withoutDistance.right, withoutDistance.left,
  withoutNear.right, withoutNear.left,
  withDistance.right, withDistance.left, 
  withNear.right, withNear.left
]);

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
  const allFilled = (...vals) =>
    vals.every(v => String(v ?? '').trim().length > 0);

  const isComplete = (
    // Either UVA (without glasses) is complete
    (allFilled(withoutDistance.right, withoutDistance.left) &&
     allFilled(withoutNear.right, withoutNear.left)) ||
    // Or CVA (with glasses) is complete  
    (allFilled(
      withDistance.right,
      withDistance.left,
      withDistance.rPower,
      withDistance.lPower,
    ) &&
    allFilled(
      withNear.right,
      withNear.left,
      withNear.rPower,
      withNear.lPower,
    ))
  );

  const onSaveContinue = () => {
    if (!isComplete) {
      notify(
        'Please complete either Vision Without Glasses (UVA) or Vision with Phoropter (CVA) fields.',
      );
      return;
    }
    nextScreen();
  };

  // ---- QR scan launcher & parser ----
  // target = { section: 'distance'|'near', defaultSide: 'R'|'L' }
  const startScan = target => {
    navigation.navigate('Scan', {
      context: 'Exam',
      isMobile: true, // force mobile back camera // use mobile back camera
      onScanSuccess: raw => {
        try {
          const text = String(raw ?? '').trim();
          // Accept forms like "R-2.00", "l+1.25", or just "-2.00"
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
          } // Write into correct section + side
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

  const startScanVA = (target) => {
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
          const side = hasSide ? (/[Rr]/.test(prefix) ? 'R' : 'L') : target.defaultSide;

          // Strip side from payload if present
          const payload = hasSide ? text.slice(1).trim() : text;

          // Detect section (near/distance)
          // Rule: starts with N -> NEAR; contains "/" -> DISTANCE; else fallback to defaultSection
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

          // const setter = target.withGlasses ? setVisionWith : setVisionWithout;
          // const key = side === 'R' ? 'right' : 'left';
          // setter(section, key, finalVA);

          // notify(
          //   `${target.withGlasses ? 'With' : 'Without'} ${section} (${side}) set to ${finalVA}`
          // );
          commitVA({
       raw,
       withGlasses: target.withGlasses,
       defaultSection: target.defaultSection,
       defaultSide: target.defaultSide,
       fieldSection: target.fieldSection,  // pass these from onScanPress (see below)
       fieldSide: target.fieldSide,
       setVisionWith,
       setVisionWithout,
       notify,
       markCorrect: ({section, side}) =>
         setGreen(vaKey(!!target.withGlasses, section, side)),
       markWrongCurrent: () =>
         setRed(vaKey(!!target.withGlasses, target.fieldSection || target.defaultSection, target.fieldSide || target.defaultSide)),
     });
        } catch (e) {
          notify('Invalid VA QR.');
        }
      },
    });
  };

  const errorCauseMsg = (key) => {
    if (borders[key] === 'red') {
      // Custom error for VA fields
      if (key.includes('Dist')) {
        return 'You have scanned or entered a near vision value in distant vision.';
      }
      if (key.includes('Near')) {
        return 'You have scanned or entered a distant vision value in near vision.';
      }
      // Custom error for Power fields
      if (key.includes('Power')) {
        return 'Invalid power value. Please enter a valid signed decimal.';
      }
      return 'Invalid value.';
    }
    return '';
  };

  return (
    <ScrollView contentContainerStyle={styles.screenPad}>
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <BackButton onBack={prevScreen} />
          <Icon name="eye" size={32} color="#7c3aed" style={{marginRight: 8}} />
          <Text style={styles.headerTitle}>Eye Examination</Text>
        </View>

        <View style={{gap: 16}}>
          {/* ============= Vision Without Glasses and Phoropter (UVA) ============= */}
          <View style={[styles.softCard, {backgroundColor: '#f5f3ff'}]}>
            <Text style={[styles.softTitle, {color: appColor}]}>
              Vision Without Glasses and Phoropter (UVA)
            </Text>

            <Text style={[styles.label, {marginTop: 8}]}>Distant Vision</Text>
            <View style={{flexDirection: 'row', gap: 12}}>
              <VisionInputWithScan
                label="Right Eye Vision"
                value={withoutDistance.right ?? ''}
                placeholder="e.g., 6/6"
                borderStyle={styleFor(vaKey(false, 'distance', 'R'))}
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
                    notify,
                    
                    markCorrect: ({section, side}) => {
                      setGreen(vaKey(false, section, side));
                      // Force component re-render by clearing and setting borders
                      setTimeout(() => {
                        setBorders(prev => ({...prev}));
                      }, 50);
                    },
                    markWrongCurrent: () => {
                      setRed(vaKey(false, 'distance', 'R'));
                      // Force component re-render
                      setTimeout(() => {
                        setBorders(prev => ({...prev}));
                      }, 50);
                    },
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
                errorMsg={errorCauseMsg(vaKey(false, 'distance', 'R'))}
              />
              <VisionInputWithScan
                label="Left Eye Vision"
                value={withoutDistance.left ?? ''}
                placeholder="e.g., 6/6"
                borderStyle={styleFor(vaKey(false, 'distance', 'L'))}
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
                    notify,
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
                errorMsg={errorCauseMsg(vaKey(false, 'distance', 'L'))}
              />
            </View>

            <Text style={[styles.label, {marginTop: 16}]}>Near Vision</Text>
            <View style={{flexDirection: 'row', gap: 12}}>
              <VisionInputWithScan
                label="Right Eye Vision"
                value={withoutNear.right ?? ''}
                placeholder="e.g., N8"
                borderStyle={styleFor(vaKey(false, 'near', 'R'))}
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
                    notify,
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
                errorMsg={errorCauseMsg(vaKey(false, 'near', 'R'))}
              />
              <VisionInputWithScan
                label="Left Eye Vision"
                value={withoutNear.left ?? ''}
                placeholder="e.g., N8"
                borderStyle={styleFor(vaKey(false, 'near', 'L'))}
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
                    notify,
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
                errorMsg={errorCauseMsg(vaKey(false, 'near', 'L'))}
              />
            </View>
          </View>

          {/* ============= Vision with Phoropter (CVA) ============= */}
          <View style={[styles.softCard, {backgroundColor: '#f5f3ff'}]}>
            <Text style={[styles.softTitle, {color: appColor}]}>
              Vision with Phoropter (CVA)
            </Text>

            {/* Distance with powers */}
            <Text style={[styles.label, {marginTop: 8}]}>Distant Vision</Text>
            <View style={{flexDirection: 'row', gap: 12}}>
              <VisionInputWithScan
                label="Right Eye Vision"
                value={withDistance.right ?? ''}
                placeholder="e.g., 6/6"
                borderStyle={styleFor(vaKey(true, 'distance', 'R'))}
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
                    notify,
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
                errorMsg={errorCauseMsg(vaKey(true, 'distance', 'R'))}
              />
              <VisionInputWithScan
                label="Left Eye Vision"
                value={withDistance.left ?? ''}
                placeholder="e.g., 6/6"
                borderStyle={styleFor(vaKey(true, 'distance', 'L'))}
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
                    notify,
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
                errorMsg={errorCauseMsg(vaKey(true, 'distance', 'L'))}
              />
            </View>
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
                        notify,
                        markCorrect: ({section, side}) =>
                          setGreen(pwKey(section, side)),
                        markWrongCurrent: () => setRed(pwKey('distance', 'R')),
                      })
                    }
                    onEndEditing={({nativeEvent}) =>
                      commitPower({
                        raw: nativeEvent.text,
                        section: 'distance',
                        defaultSide: 'R',
                        fieldSide: 'R',
                        setVisionWith,
                        notify,
                        markCorrect: ({section, side}) =>
                          setGreen(pwKey(section, side)),
                        markWrongCurrent: () => setRed(pwKey('distance', 'R')),
                      })
                    }
                    onFocus={clearAllBorders}
                    blurOnSubmit
                    returnKeyType="done"
                    placeholder="e.g., -2.00"
                    placeholderTextColor="#9ca3af"
                    style={[
                      styles.input,
                      styleFor(pwKey('distance', 'R')),
                      {flex: 1, marginRight: 8},
                    ]}
                    keyboardType="decimal-pad"
                    inputMode="text"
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
                        notify,
                        markCorrect: ({section, side}) =>
                          setGreen(pwKey(section, side)),
                        markWrongCurrent: () => setRed(pwKey('distance', 'L')),
                      })
                    }
                    onEndEditing={({nativeEvent}) =>
                      commitPower({
                        raw: nativeEvent.text,
                        section: 'distance',
                        defaultSide: 'L',
                        fieldSide: 'L',
                        setVisionWith,
                        notify,
                        markCorrect: ({section, side}) =>
                          setGreen(pwKey(section, side)),
                        markWrongCurrent: () => setRed(pwKey('distance', 'L')),
                      })
                    }
                    onFocus={clearAllBorders}
                    blurOnSubmit
                    returnKeyType="done"
                    placeholder="e.g., -1.50"
                    placeholderTextColor="#9ca3af"
                    style={[
                      styles.input,
                      styleFor(pwKey('distance', 'L')),
                      {flex: 1, marginRight: 8},
                    ]}
                    keyboardType="decimal-pad"
                    inputMode="text"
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
              </View>
            </View>

            {/* Near with powers */}
            <Text style={[styles.label, {marginTop: 16}]}>Near Vision</Text>
            <View style={{flexDirection: 'row', gap: 12}}>
              <VisionInputWithScan
                label="Right Eye Vision"
                value={withNear.right ?? ''}
                placeholder="e.g., N8"
                borderStyle={styleFor(vaKey(true, 'near', 'R'))}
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
                    notify,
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
                errorMsg={errorCauseMsg(vaKey(true, 'near', 'R'))}
              />
              <VisionInputWithScan
                label="Left Eye Vision"
                value={withNear.left ?? ''}
                placeholder="e.g., N8"
                borderStyle={styleFor(vaKey(true, 'near', 'L'))}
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
                    notify,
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
                errorMsg={errorCauseMsg(vaKey(true, 'near', 'L'))}
              />
            </View>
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
                        notify,
                        markCorrect: ({section, side}) =>
                          setGreen(pwKey(section, side)),
                        markWrongCurrent: () => setRed(pwKey('near', 'R')),
                      })
                    }
                    onEndEditing={({nativeEvent}) =>
                      commitPower({
                        raw: nativeEvent.text,
                        section: 'near',
                        defaultSide: 'R',
                        fieldSection: 'near',
                        fieldSide: 'R',
                        setVisionWith,
                        notify,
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
                      styleFor(pwKey('near', 'R')),
                      {flex: 1, marginRight: 8},
                    ]}
                    keyboardType="decimal-pad"
                    inputMode="text"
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
                        notify,
                        markCorrect: ({section, side}) =>
                          setGreen(pwKey(section, side)),
                        markWrongCurrent: () => setRed(pwKey('near', 'L')),
                      })
                    }
                    onEndEditing={({nativeEvent}) =>
                      commitPower({
                        raw: nativeEvent.text,
                        section: 'near',
                        defaultSide: 'L',
                        fieldSection: 'near',
                        fieldSide: 'L',
                        setVisionWith,
                        notify,
                        markCorrect: ({section, side}) =>
                          setGreen(pwKey(section, side)),
                        markWrongCurrent: () => setRed(pwKey('near', 'L')),
                      })
                    }
                    onFocus={clearAllBorders}
                    blurOnSubmit
                    returnKeyType="done"
                    placeholder="e.g., 2.00"
                    placeholderTextColor="#9ca3af"
                    style={[
                      styles.input,
                      styleFor(pwKey('near', 'L')),
                      {flex: 1, marginRight: 8},
                    ]}
                    keyboardType="decimal-pad"
                    inputMode="text"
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
              </View>
            </View>
          </View>

          {/* Color Vision */}
          <View style={[styles.softCard, {backgroundColor: '#eff6ff'}]}>
            <Text style={[styles.softTitle, {color: appColor}]}>
              Color Vision
            </Text>
            <Text style={styles.label}>Select result</Text>
            <View
              style={[
                styles.input,
                {paddingHorizontal: 0, paddingVertical: 0},
              ]}>
              <Picker
                selectedValue={patientData.colorVisionTest ?? ''}
                onValueChange={v => updatePatientData('colorVisionTest', v)}
                mode="dropdown"
                style={{height: 50, color: '#111827'}}
                itemStyle={{color: '#111827'}}
                dropdownIconColor="#111827"
                dropdownIconRippleColor="#e5e7eb"
                prompt="Color Vision">
                <Picker.Item label="Select..." value="" />
                {colorVisionOptions.map(opt => (
                  <Picker.Item key={opt} label={opt} value={opt} />
                ))}
              </Picker>
            </View>
          </View>

          {/* Contrast Sensitivity */}
          <View style={[styles.softCard, {backgroundColor: '#eff6ff'}]}>
            <Text style={[styles.softTitle, {color: '#a16207'}]}>
              Contrast Sensitivity
            </Text>
            <Text style={styles.label}>Select level</Text>
            <View
              style={[
                styles.input,
                {paddingHorizontal: 0, paddingVertical: 0},
              ]}>
              <Picker
                selectedValue={patientData.contrastSensitivity ?? ''}
                onValueChange={v => updatePatientData('contrastSensitivity', v)}
                mode="dropdown"
                style={{height: 50, color: '#111827'}}
                itemStyle={{color: '#111827'}}
                dropdownIconColor="#111827"
                dropdownIconRippleColor="#e5e7eb"
                prompt="Contrast Sensitivity">
                <Picker.Item label="Select..." value="" />
                {contrastOptions.map(opt => (
                  <Picker.Item key={opt} label={opt} value={opt} />
                ))}
              </Picker>
            </View>
          </View>
        </View>

        <PrimaryButton
          label="Save & Continue"
          onPress={
            isComplete
              ? onSaveContinue
              : () => notify('Please complete the vision fields and powers.')
          }
          disabled={!isComplete}
        />
      </View>
    </ScrollView>
  );
};

export default ExaminationScreen;