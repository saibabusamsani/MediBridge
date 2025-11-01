// EyeTestKiosk/screens/PresentGlassesScreen.js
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

    <View style={styles.grid3}>
      <Field
        label="SPH (±)"
        value={data.sphere}
        onChange={t => onChange({...data, sphere: sanitizeSignedDecimal(t)})}
        placeholder="e.g.,+2.0"
        // text keyboard so + / − are available
        keyboardType="default"
        inputMode="text"
        maxLength={6}
      />
      <Field
        label="CYL (±)"
        value={data.cyl}
        onChange={t => onChange({...data, cyl: sanitizeSignedDecimal(t)})}
        placeholder="e.g.,-0.75"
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
        placeholder="e.g.,+2.0"
        keyboardType="default"
        inputMode="text"
        maxLength={6}
      />
      <Field
        label="CVA"
        value={data.cva}
        onChangeText={t => onChange({...data, cva: sanitizeVA(t)})}
        placeholder="e.g.,6/6"
        maxLength={12}
      />
      <View style={{flex: 1}} />
    </View>
  </View>
);

const PresentGlassesScreen = ({
  patientData,
  updatePatientData,
  nextScreen,
  prevScreen,
}) => {
  const setEye = (eye, obj) => {
    updatePatientData('presentGlasses', {
      ...patientData.presentGlasses,
      [eye]: obj,
    });
  };

  return (
    <ScrollView contentContainerStyle={styles.screenPad}>
      <View style={styles.card}>
        <Header
          title="Present Glasses Power & Duration"
          onBack={prevScreen}
          icon="bookmark"
          iconColor="#0ea5e9"
        />
        <EyeRow
          title="Right (OD)"
          data={patientData.presentGlasses.right}
          onChange={v => setEye('right', v)}
        />
        <EyeRow
          title="Left (OS)"
          data={patientData.presentGlasses.left}
          onChange={v => setEye('left', v)}
        />

        <Text style={[styles.label, {marginTop: 12}]}>Duration / Notes</Text>
        <TextInput
          placeholder="e.g., Using for 2 years, progressive lenses"
          placeholderTextColor="#9ca3af"
          value={patientData.presentGlasses.durationNotes}
          onChangeText={t =>
            updatePatientData('presentGlasses', {
              ...patientData.presentGlasses,
              durationNotes: t,
            })
          }
          style={[styles.input, {height: 80, textAlignVertical: 'top'}]}
          maxLength={200}
          multiline
        />

        <PrimaryButton label="Next" onPress={nextScreen} />
      </View>
    </ScrollView>
  );
};

export default PresentGlassesScreen;
