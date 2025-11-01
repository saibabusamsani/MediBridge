// EyeTestKiosk/screens/EyeHistoryScreen.js
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  ScrollView,
  View,
  Text,
  TextInput,
  Platform,
  ToastAndroid,
  Alert,
} from 'react-native';
import {styles} from '../styles';
import Header from '../components/Header';
import PillButton from '../components/PillButton';

// sanitizers
import {
  sanitizeAxis,
  sanitizeSignedDecimal,
  sanitizeVA,
  toInt,
  clamp,
} from '../utils/validation';
// validators
import {
  validateSPH,
  validateCYL,
  validateAXIS,
  validateADD,
  validateVA,
} from '../utils/validation';
import Tts from 'react-native-tts';
import {t} from 'i18next';

const notify = msg => {
  if (!msg) return;
  if (Platform.OS === 'android') ToastAndroid.show(msg, ToastAndroid.LONG);
  else Alert.alert('Invalid input', msg);
};

const Field = ({
  label,
  value,
  onChange,
  placeholder,
  keyboardType = 'default',
  inputMode = 'text',
  maxLength = 20,
  error,
  onFocus,
}) => (
  <View style={{flex: 1}}>
    <Text style={styles.label}>{label}</Text>
    <TextInput
      value={value ?? ''}
      onFocus={onFocus}
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor="#9ca3af"
      style={[
        styles.input,
        error ? {borderColor: '#dc2626', borderWidth: 1} : null,
      ]}
      keyboardType={keyboardType}
      inputMode={inputMode}
      maxLength={maxLength}
      autoCorrect={false}
      autoCapitalize="none"
      returnKeyType="next"
    />
    {error ? (
      <Text style={{color: '#dc2626', fontSize: 12, marginTop: 4}}>
        {error}
      </Text>
    ) : null}
  </View>
);

const PresentGlassesEyeRow = ({
  title,
  data,
  onChange,
  errors = {},
  onAnyFieldFocus,
}) => (
  <View style={{marginTop: 8}}>
    <Text style={styles.label}>{title}</Text>

    <View style={styles.grid3}>
      <Field
        label="SPH (±)"
        value={data.sphere}
        onChange={t => onChange({...data, sphere: sanitizeSignedDecimal(t)})}
        placeholder="–20.00 D to +20.00 D"
        error={errors.sphere}
        onFocus={onAnyFieldFocus}
      />
      <Field
        label="CYL (±)"
        value={data.cyl}
        onChange={t => onChange({...data, cyl: sanitizeSignedDecimal(t)})}
        placeholder="–6.00 D to +6.00 D"
        error={errors.cyl}
        onFocus={onAnyFieldFocus}
      />
      <Field
        label="AXIS (0–180)"
        value={data.axis}
        onChange={t => onChange({...data, axis: sanitizeAxis(t)})}
        placeholder="0° to 180°"
        keyboardType="number-pad"
        inputMode="numeric"
        maxLength={3}
        error={errors.axis}
        onFocus={onAnyFieldFocus}
      />
    </View>

    <View className="grid3" style={styles.grid3}>
      <Field
        label="ADD (±)"
        value={data.add}
        onChange={t => onChange({...data, add: sanitizeSignedDecimal(t)})}
        placeholder="+0.75 D to +4.00 D"
        error={errors.add}
        onFocus={onAnyFieldFocus}
      />
      <Field
        label="CVA"
        value={data.cva}
        onChange={t => onChange({...data, cva: sanitizeVA(t)})}
        placeholder="e.g., 6/6, 1.0, or 0 to −0.3"
        maxLength={16}
        error={errors.cva}
        onFocus={onAnyFieldFocus}
      />
      <View style={{flex: 1}} />
    </View>
  </View>
);

// Validate one eye (present glasses)
const validatePresentSet = (eyeData = {}) => {
  const {sphere, cyl, axis, add, cva} = eyeData;
  return {
    sphere: validateSPH(sphere),
    cyl: validateCYL(cyl),
    axis: validateAXIS(cyl, axis),
    add: validateADD(add),
    cva: validateVA('CVA', cva),
  };
};

// NEW: At least one field entered for an eye?
const atLeastOneFilled = ({sphere, cyl, axis, add, cva} = {}) => {
  const vals = [sphere, cyl, axis, add, cva];
  return vals.some(v => v != null && String(v).trim() !== '');
};

// All fields filled? (AXIS only required when CYL provided and non-zero)
const isPresentSetFilled = ({sphere, cyl, axis, add, cva}) => {
  const hasCyl = !(cyl == null || cyl === '' || Number(cyl) === 0);
  const axisOk = hasCyl ? axis != null && axis !== '' : true;
  return (
    sphere != null &&
    sphere !== '' &&
    cyl != null &&
    cyl !== '' &&
    axisOk &&
    add != null &&
    add !== '' &&
    cva != null &&
    cva !== ''
  );
};

const EyeHistoryScreen = ({
  patientData,
  updatePatientData,
  nextScreen,
  prevScreen,
}) => {
  const [errors, setErrors] = useState({
    right: {sphere: null, cyl: null, axis: null, add: null, cva: null},
    left: {sphere: null, cyl: null, axis: null, add: null, cva: null},
  });
  const DURATION_MAX = 200;
  const [durationNotesMaxed, setDurationNotesMaxed] = useState(false);
  const scrollRef = useRef(null);
  // Smoothly bring focused field into view
  const scrollToFocused = useCallback(() => {
    // Let the keyboard open first, then scroll to end (simple + reliable)
    requestAnimationFrame(() => {
      scrollRef.current?.scrollToEnd({animated: true});
    });
  }, []);

  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    const initTTS = async () => {
      try {
        await Tts.getInitStatus();
        setIsSpeaking(true);
        speakMessage(t('eyeHistory'));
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

  const rightData = useMemo(
    () =>
      patientData.presentGlasses?.right ?? {
        sphere: '',
        cyl: '',
        axis: '',
        add: '',
        cva: '',
      },
    [patientData.presentGlasses?.right],
  );
  const leftData = useMemo(
    () =>
      patientData.presentGlasses?.left ?? {
        sphere: '',
        cyl: '',
        axis: '',
        add: '',
        cva: '',
      },
    [patientData.presentGlasses?.left],
  );

  const setPG = (eye, obj) => {
    // keep legacy history fields in sync for the report's "History" section
    if (eye === 'right') {
      updatePatientData('sph', obj.sphere ?? '');
      updatePatientData('cyl', obj.cyl ?? '');
      const n = toInt(obj.axis);
      updatePatientData(
        'axis',
        n == null ? obj.axis ?? '' : String(clamp(n, 0, 180)),
      );
    }
    // write full presentGlasses
    const updated = {...patientData.presentGlasses, [eye]: obj};
    updatePatientData('presentGlasses', updated);

    // live-validate this eye and update error state
    const eyeErrs = validatePresentSet(obj);
    setErrors(prev => ({...prev, [eye]: eyeErrs}));
  };

  // compute if "Next" should be enabled
  const canProceed = (() => {
    const hp = patientData.hasPreviousProblems;
    if (hp === null || hp === undefined) return false; // must answer first question

    if (hp === false) return true; // no problems -> ok to go next

    const gc = patientData.hasGlassesContacts;
    if (gc === null || gc === undefined) return false; // must answer glasses question

    if (gc === false) return true; // no glasses -> ok to go next

    // glasses = true -> require fully filled + valid for both eyes
    //for all fields validation
    // const rFilled = isPresentSetFilled(rightData);

    //for atleast one field validation
    const rFilled = atLeastOneFilled(rightData);

    const lFilled = atLeastOneFilled(leftData);

    const rErrs = validatePresentSet(rightData);
    const lErrs = validatePresentSet(leftData);
    const hasErrors =
      Object.values(rErrs).some(Boolean) || Object.values(lErrs).some(Boolean);
    //for checking madatory fields
    // return rFilled && lFilled && !hasErrors;
    return true;
  })();

  const onNext = () => {
    if (!canProceed) {
      // set and surface first error for UX
      const rErrs = validatePresentSet(rightData);
      const lErrs = validatePresentSet(leftData);
      setErrors({right: rErrs, left: lErrs});

      const rFilled = atLeastOneFilled(rightData);
      const lFilled = atLeastOneFilled(leftData);
      const firstErr =
        (!rFilled && 'Please enter at least one value for the Right eye.') ||
        (!lFilled && 'Please enter at least one value for the Left eye.') ||
        Object.values(rErrs).find(Boolean) ||
        Object.values(lErrs).find(Boolean) ||
        'Please complete the required info before proceeding.';

      notify(firstErr);
      return;
    }
    nextScreen();
  };

  return (
    <ScrollView contentContainerStyle={styles.screenPad}>
      <View style={styles.card}>
        <Header title="Eye History" onBack={prevScreen} />

        <View style={[{gap: 24}]}>
          {/* Q1: Any previous eye problems? */}
          <View style={styles.softCard}>
            <Text style={styles.sectionTitle}>
              Do you have any previous eye problems?
            </Text>
            <View style={styles.rowGap}>
              <PillButton
                label="Yes"
                active={patientData.hasPreviousProblems === true}
                onPress={() => updatePatientData('hasPreviousProblems', true)}
              />
              <PillButton
                label="No"
                active={patientData.hasPreviousProblems === false}
                onPress={() => updatePatientData('hasPreviousProblems', false)}
              />
            </View>
          </View>

          {/* If previous problems = Yes, ask about glasses */}
          {patientData.hasPreviousProblems ? (
            <View style={styles.softCard}>
              <Text style={styles.softTitle}>
                Do you wear glasses or contacts?
              </Text>
              <View style={styles.rowGap}>
                <PillButton
                  label="Yes"
                  active={patientData.hasGlassesContacts === true}
                  onPress={() => updatePatientData('hasGlassesContacts', true)}
                />
                <PillButton
                  label="No"
                  active={patientData.hasGlassesContacts === false}
                  onPress={() => updatePatientData('hasGlassesContacts', false)}
                />
              </View>

              {/* If glasses = Yes, require details for both eyes */}
              {patientData.hasGlassesContacts ? (
                <View style={{marginTop: 12}}>
                  <Text style={styles.softSubtitle}>Present Glasses</Text>

                  <PresentGlassesEyeRow
                    title="Right (OD)"
                    data={rightData}
                    onChange={v => setPG('right', v)}
                    errors={errors.right}
                  />
                  <PresentGlassesEyeRow
                    title="Left (OS)"
                    data={leftData}
                    onChange={v => setPG('left', v)}
                    errors={errors.left}
                  />

                  <Text style={[styles.label, {marginTop: 12}]}>
                    Duration / Notes
                  </Text>
                  <TextInput
                    placeholder="e.g., Using for 2 years, progressive lenses"
                    placeholderTextColor="#9ca3af"
                    value={patientData.presentGlasses?.durationNotes ?? ''}
                    onFocus={scrollToFocused}
                    onChangeText={t => {
                      // show toast once when the user hits the cap
                      if (t.length >= DURATION_MAX && !durationNotesMaxed) {
                        notify(`Max ${DURATION_MAX} characters reached`);
                        setDurationNotesMaxed(true);
                      }
                      // reset the guard if they go back under the limit
                      if (t.length < DURATION_MAX && durationNotesMaxed) {
                        setDurationNotesMaxed(false);
                      }

                      updatePatientData('presentGlasses', {
                        ...patientData.presentGlasses,
                        durationNotes: t,
                      });
                    }}
                    style={[
                      styles.input,
                      {height: 80, textAlignVertical: 'top'},
                    ]}
                    maxLength={70}
                    multiline
                  />
                </View>
              ) : null}
            </View>
          ) : null}
        </View>

        <View style={{marginTop: 12}}>
          <PillButton label="Next" active={canProceed} onPress={onNext} />
        </View>
      </View>
    </ScrollView>
  );
};

export default EyeHistoryScreen;
