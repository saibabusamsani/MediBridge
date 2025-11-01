import React from 'react';
import {
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import Header from '../components/Header';
import PrimaryButton from '../components/PrimaryButton';
import {styles} from '../styles';

const allergiesList = [
  'Penicillin',
  'Xylocaine',
  'Sulpha',
  'Atropine',
  'Dropsyn',
  'Nil',
];
const conditionsList = [
  'DM',
  'Thyroid',
  'CVA',
  'Asthma',
  'Heart Disease',
  'Fever',
  'HTN',
  'Recent Cough & Cold',
];
const anticoagulantsList = ['Aspirin', 'Clopidogrel', 'Dipyridamole'];

const Pill = ({label, active, onPress}) => (
  <TouchableOpacity
    onPress={onPress}
    style={[
      styles.pill,
      {paddingVertical: 10},
      active && {backgroundColor: '#10b981', borderColor: '#10b981'},
    ]}>
    <Text style={[styles.pillText, active && {color: '#fff'}]}>{label}</Text>
  </TouchableOpacity>
);

const ToggleGroup = ({title, items, values, onToggle}) => (
  <View style={{marginTop: 10}}>
    <Text style={styles.label}>{title}</Text>
    <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 8}}>
      {items.map(item => (
        <Pill
          key={item}
          label={item}
          active={values.includes(item)}
          onPress={() => {
            const next = values.includes(item)
              ? values.filter(x => x !== item)
              : [...values, item];
            onToggle(next);
          }}
        />
      ))}
    </View>
  </View>
);

const MedicalHistoryScreen = ({
  patientData,
  updatePatientData,
  nextScreen,
  prevScreen,
}) => {
  return (
    <ScrollView contentContainerStyle={styles.screenPad}>
      <View style={styles.card}>
        <Header
          title="Medical History & Allergies"
          onBack={prevScreen}
          icon="clipboard"
          iconColor="#22c55e"
        />

        <ToggleGroup
          title="Allergies"
          items={allergiesList}
          values={patientData.allergies}
          onToggle={v => updatePatientData('allergies', v)}
        />
        <ToggleGroup
          title="Other Medical Conditions"
          items={conditionsList}
          values={patientData.medicalConditions}
          onToggle={v => updatePatientData('medicalConditions', v)}
        />
        <ToggleGroup
          title="Anticoagulants (tick if taking)"
          items={anticoagulantsList}
          values={patientData.anticoagulants}
          onToggle={v => updatePatientData('anticoagulants', v)}
        />

        <Text style={[styles.label, {marginTop: 12}]}>
          Other Medications / Usage
        </Text>
        <TextInput
          placeholder="e.g., Metformin 500mg bd; Nil"
          placeholderTextColor="#9ca3af"
          value={patientData.otherMedications}
          onChangeText={t => updatePatientData('otherMedications', t)}
          style={[styles.input, {height: 80, textAlignVertical: 'top'}]}
          maxLength={300}
          multiline
        />

        <PrimaryButton label="Next" onPress={nextScreen} />
      </View>
    </ScrollView>
  );
};

export default MedicalHistoryScreen;
