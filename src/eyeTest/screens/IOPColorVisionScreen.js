import React from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import Header from '../components/Header';
import PillButton from '../components/PillButton';
import PrimaryButton from '../components/PrimaryButton';
import { styles } from '../styles';

const IOPRow = ({title, nct, at, onChange}) => (
  <View style={{marginTop: 8}}>
    <Text style={styles.label}>{title}</Text>
    <View style={styles.grid3}>
      <TextInput
        placeholder="NCT"
        placeholderTextColor="#9ca3af"
        value={nct}
        onChangeText={t =>
          onChange({nct: t.replace(/[^0-9.]/g, '').slice(0, 5)})
        }
        style={styles.input}
        keyboardType="decimal-pad"
        inputMode="decimal"
        maxLength={5}
      />
      <TextInput
        placeholder="AT"
        placeholderTextColor="#9ca3af"
        value={at}
        onChangeText={t =>
          onChange({at: t.replace(/[^0-9.]/g, '').slice(0, 5)})
        }
        style={styles.input}
        keyboardType="decimal-pad"
        inputMode="decimal"
        maxLength={5}
      />
    </View>
  </View>
);

const IOPColorVisionScreen = ({
  patientData,
  updatePatientData,
  nextScreen,
  prevScreen,
}) => {
  const setEye = (eye, patch) => {
    updatePatientData('iop', {
      ...patientData.iop,
      [eye]: {...patientData.iop[eye], ...patch},
    });
  };
  return (
    <ScrollView contentContainerStyle={styles.screenPad}>
      <View style={styles.card}>
        <Header
          title="IOP & Color Vision"
          onBack={prevScreen}
          icon="activity"
          iconColor="#14b8a6"
        />
        <IOPRow
          title="Right (OD)"
          nct={patientData.iop.right.nct}
          at={patientData.iop.right.at}
          onChange={p => setEye('right', p)}
        />
        <IOPRow
          title="Left (OS)"
          nct={patientData.iop.left.nct}
          at={patientData.iop.left.at}
          onChange={p => setEye('left', p)}
        />

        <Text style={[styles.label, {marginTop: 12}]}>Color Vision</Text>
        <View style={{flexDirection: 'row', gap: 10}}>
          {['Normal', 'Abnormal'].map(opt => (
            <PillButton
              key={opt}
              label={opt}
              active={patientData.colorVisionTest === opt}
              onPress={() => updatePatientData('colorVisionTest', opt)}
            />
          ))}
        </View>

        <PrimaryButton label="Next" onPress={nextScreen} />
      </View>
    </ScrollView>
  );
};

export default IOPColorVisionScreen;
