import React, {useEffect, useState} from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import {styles} from '../styles';
import Header from '../components/Header';
import PrimaryButton from '../components/PrimaryButton';
import Tts from 'react-native-tts';
import {t} from 'i18next';

const symptomsList = [
  'Blurred Vision',
  'Headache',
  'Eye Pain',
  'Dry Eyes',
  'Watering/Itching',
  'Sensitivity to Light',
  'Others',
];

const SymptomsScreen = ({
  patientData,
  updatePatientData,
  nextScreen,
  prevScreen,
}) => {
  const toggleSymptom = symptom => {
    const has = patientData.symptoms.includes(symptom);
    const next = has
      ? patientData.symptoms.filter(s => s !== symptom)
      : [...patientData.symptoms, symptom];
    updatePatientData('symptoms', next);
  };

  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    const initTTS = async () => {
      try {
        await Tts.getInitStatus();
        setIsSpeaking(true);
        speakMessage(t('eyeSymptoms'));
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

  return (
    <ScrollView contentContainerStyle={styles.screenPad}>
      <View style={styles.card}>
        <Header title="Current Symptoms" onBack={prevScreen} />
        <Text style={{color: '#6b7280', marginBottom: 8}}>
          Select all symptoms you are currently experiencing:
        </Text>

        <View style={styles.grid2}>
          {symptomsList.map(symptom => {
            const selected = patientData.symptoms.includes(symptom);
            return (
              <TouchableOpacity
                key={symptom}
                onPress={() => toggleSymptom(symptom)}
                style={[
                  styles.selectCard,
                  selected && styles.selectCardActive,
                ]}>
                <View style={styles.rowBetween}>
                  <Text
                    style={[
                      styles.selectText,
                      selected && styles.selectTextActive,
                    ]}>
                    {symptom}
                  </Text>
                  {selected ? (
                    <Icon name="check" size={20} color="#fff" />
                  ) : null}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {patientData.symptoms.includes('Others') && (
          <TextInput
            placeholder="Please describe other symptoms..."
            placeholderTextColor="#9ca3af"
            value={patientData.otherSymptoms}
            onChangeText={t => updatePatientData('otherSymptoms', t)}
            style={[
              styles.input,
              {height: 96, textAlignVertical: 'top', marginTop: 8},
            ]}
            multiline
            maxLength={50}
          />
        )}

        <PrimaryButton label="Next" onPress={nextScreen} />
      </View>
    </ScrollView>
  );
};

export default SymptomsScreen;
