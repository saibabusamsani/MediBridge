// EyeTestKiosk/screens/SubjectiveCorrectionScreen.js
import React from 'react';
import {ScrollView, View, Text, TextInput} from 'react-native';
import Header from '../components/Header';
import PrimaryButton from '../components/PrimaryButton';
import {styles} from '../styles';
import {
  sanitizeSignedDecimal,
  sanitizeAxis,
  sanitizeVA,
} from '../utils/validation';

const Field = ({
  label,
  value,
  onChange,
  placeholder,
  keyboardType = 'default',
  inputMode = 'text',
  maxLength = 20,
}) => (
  <View style={{flex: 1}}>
    <Text style={styles.label}>{label}</Text>
    <TextInput
      value={value}
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor="#9ca3af"
      style={styles.input}
      keyboardType={keyboardType}
      inputMode={inputMode}
      maxLength={maxLength}
      autoCapitalize="none"
      autoCorrect={false}
    />
  </View>
);

const EyeRow = ({title, data, onChange}) => (
  <View style={{marginTop: 8}}>
    <Text style={styles.label}>{title}</Text>

    <Field
      label="UVA"
      value={data.uva}
      onChange={t => onChange({...data, uva: sanitizeVA(t)})}
      placeholder="e.g., 6/6"
      maxLength={10}
    />

    <View style={styles.grid3}>
      <Field
        label="SPH (±)"
        value={data.sphere}
        onChange={t => onChange({...data, sphere: sanitizeSignedDecimal(t)})}
        placeholder="e.g.,+2.0"
        keyboardType="default"
        inputMode="text"
        maxLength={6}
      />
      <Field
        label="CYL (±)"
        value={data.cyl}
        onChange={t => onChange({...data, cyl: sanitizeSignedDecimal(t)})}
        placeholder="e.g., -0.75"
        keyboardType="default"
        inputMode="text"
        maxLength={6}
      />
      <Field
        label="AXIS (0–180)"
        value={data.axis}
        onChange={t => onChange({...data, axis: sanitizeAxis(t)})}
        placeholder="e.g., 180"
        keyboardType="number-pad"
        inputMode="numeric"
        maxLength={3}
      />
    </View>

    <View style={styles.grid3}>
      <Field
        label="ADD (±)"
        value={data.add}
        onChange={t => onChange({...data, add: sanitizeSignedDecimal(t)})}
        placeholder="e.g., +2.00"
        keyboardType="default"
        inputMode="text"
        maxLength={6}
      />
      <Field
        label="CVA"
        value={data.cva}
        onChange={t => onChange({...data, cva: sanitizeVA(t)})}
        placeholder="e.g., 6/6 "
        maxLength={12}
      />
      <View style={{flex: 1}} />
    </View>
  </View>
);

const SubjectiveCorrectionScreen = ({
  patientData,
  updatePatientData,
  nextScreen,
  prevScreen,
}) => {
  const setEye = (eye, obj) => {
    updatePatientData('subjectiveCorrection', {
      ...patientData.subjectiveCorrection,
      [eye]: obj,
    });
  };

  return (
    <ScrollView contentContainerStyle={styles.screenPad}>
      <View style={styles.card}>
        <Header
          title="Subjective Correction"
          onBack={prevScreen}
          icon="sliders"
          iconColor="#8b5cf6"
        />
        <EyeRow
          title="Right (OD)"
          data={patientData.subjectiveCorrection.right}
          onChange={v => setEye('right', v)}
        />
        <EyeRow
          title="Left (OS)"
          data={patientData.subjectiveCorrection.left}
          onChange={v => setEye('left', v)}
        />
        <PrimaryButton label="Next" onPress={nextScreen} />
      </View>
    </ScrollView>
  );
};

export default SubjectiveCorrectionScreen;
