// screens/ColorVisionContrastScreen.js
import React, {useEffect, useMemo, useState} from 'react';
import {ScrollView, View, Text} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import {Picker} from '@react-native-picker/picker';
import {styles} from '../styles';
import {BackButton} from '../components/Header';
import PrimaryButton from '../components/PrimaryButton';
import {notify} from '../utils/visionUtils';
import Tts from 'react-native-tts';
import {t} from 'i18next';

const ColorVisionContrastScreen = ({
  patientData,
  updatePatientData,
  nextScreen,
  prevScreen,
}) => {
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
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    const initTTS = async () => {
      try {
        await Tts.getInitStatus();
        setIsSpeaking(true);
        speakMessage(t('eyeColor'));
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

  // --- Validation / completeness ---
  const isComplete =
    patientData.colorVisionTest &&
    patientData.colorVisionTest !== '' &&
    patientData.contrastSensitivity &&
    patientData.contrastSensitivity !== '';

  const onSaveContinue = () => {
    if (!isComplete) {
      notify('Please complete Color Vision and Contrast Sensitivity fields.');
      return;
    }
    nextScreen();
  };

  return (
    <ScrollView contentContainerStyle={styles.screenPad}>
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <BackButton onBack={prevScreen} />
          {/* <Icon
            name="palette"
            size={32}
            color="#7c3aed"
            style={{marginRight: 8}}
          /> */}
          <Text style={styles.headerTitle}>
            Color Vision & Contrast Sensitivity
          </Text>
        </View>

        <View style={{gap: 16}}>
          {/* Color Vision Test */}
          <View style={[styles.softCard, {backgroundColor: '#fef3c7'}]}>
            <Text style={[styles.softTitle, {color: '#d97706'}]}>
              Color Vision Test
            </Text>
            <Text style={styles.label}>Select color vision status</Text>
            <View
              style={[
                styles.input,
                {paddingHorizontal: 0, paddingVertical: 0},
              ]}>
              <Picker
                selectedValue={patientData.colorVisionTest ?? 'Normal'}
                onValueChange={v => updatePatientData('colorVisionTest', v)}
                mode="dropdown"
                style={{height: 50, color: '#111827'}}
                itemStyle={{color: '#111827'}}
                dropdownIconColor="#111827"
                dropdownIconRippleColor="#e5e7eb"
                prompt="Color Vision Test">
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
                selectedValue={patientData.contrastSensitivity ?? 'Normal'}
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
              : () =>
                  notify(
                    'Please complete Color Vision and Contrast Sensitivity fields.',
                  )
          }
          disabled={!isComplete}
        />
      </View>
    </ScrollView>
  );
};

export default ColorVisionContrastScreen;
