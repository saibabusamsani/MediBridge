// EyeTestKiosk/screens/OcularExamScreen.js
import React from 'react';
import {ScrollView, View, Text, TextInput} from 'react-native';
import Header from '../components/Header';
import PrimaryButton from '../components/PrimaryButton';
import PillButton from '../components/PillButton';
import {styles} from '../styles';

const structures = [
  'lids',
  'conj',
  'cornea',
  'ac',
  'iris',
  'pupil',
  'lens',
  'vitreous',
];

const EyeBlock = ({title, data, onChange}) => (
  <View style={{marginTop: 10}}>
    <Text style={styles.label}>{title}</Text>

    {structures.map(key => (
      <View key={key} style={{marginTop: 6}}>
        <Text style={{fontWeight: '700', color: '#374151', marginBottom: 4}}>
          {key.toUpperCase()}
        </Text>

        <View style={{flexDirection: 'row', gap: 8, flexWrap: 'wrap'}}>
          <PillButton
            label="Normal"
            active={data[key] === 'Normal'}
            onPress={() => onChange({...data, [key]: 'Normal'})}
            activeColor="#10b981" // green
          />
          <PillButton
            label="Abnormal"
            active={data[key] === 'Abnormal'}
            onPress={() => onChange({...data, [key]: 'Abnormal'})}
            activeColor="#ef4444" // red
          />
        </View>
      </View>
    ))}

    <TextInput
      placeholder="Notes"
      placeholderTextColor="#9ca3af"
      value={data.notes}
      onChangeText={t => onChange({...data, notes: t})}
      style={[
        styles.input,
        {height: 80, textAlignVertical: 'top', marginTop: 8},
      ]}
      multiline
      maxLength={300}
    />
  </View>
);

const OcularExamScreen = ({
  patientData,
  updatePatientData,
  nextScreen,
  prevScreen,
}) => {
  const setAnterior = (eye, obj) => {
    updatePatientData('anteriorSegment', {
      ...patientData.anteriorSegment,
      [eye]: obj,
    });
  };

  return (
    <ScrollView contentContainerStyle={styles.screenPad}>
      <View style={styles.card}>
        <Header
          title="Ocular Examination"
          onBack={prevScreen}
          icon="eye"
          iconColor="#f97316"
        />

        {/* Dominant Eye */}
        <Text style={styles.label}>Dominant Eye</Text>
        <View style={{flexDirection: 'row', gap: 10, flexWrap: 'wrap'}}>
          {['RE', 'LE'].map(opt => (
            <PillButton
              key={opt}
              label={opt}
              active={patientData.dominantEye === opt}
              onPress={() => updatePatientData('dominantEye', opt)}
            />
          ))}
        </View>

        {/* Ocular Movements */}
        <Text style={[styles.label, {marginTop: 12}]}>Ocular Movements</Text>
        <View style={{flexDirection: 'row', gap: 10, flexWrap: 'wrap'}}>
          {['FULL', 'RESTRICTED'].map(opt => (
            <PillButton
              key={opt}
              label={opt}
              active={patientData.ocularMovements === opt}
              onPress={() => updatePatientData('ocularMovements', opt)}
            />
          ))}
        </View>

        {/* Anterior Segment */}
        <EyeBlock
          title="Right (OD) - Anterior Segment"
          data={patientData.anteriorSegment.right}
          onChange={obj => setAnterior('right', obj)}
        />
        <EyeBlock
          title="Left (OS) - Anterior Segment"
          data={patientData.anteriorSegment.left}
          onChange={obj => setAnterior('left', obj)}
        />

        {/* Fundus */}
        <Text style={[styles.label, {marginTop: 12}]}>Fundus Examination</Text>
        <View style={{gap: 8}}>
          <TextInput
            placeholder="Right (OD)"
            placeholderTextColor="#9ca3af"
            value={patientData.fundus.right}
            onChangeText={t =>
              updatePatientData('fundus', {...patientData.fundus, right: t})
            }
            style={styles.input}
            maxLength={200}
          />
          <TextInput
            placeholder="Left (OS)"
            placeholderTextColor="#9ca3af"
            value={patientData.fundus.left}
            onChangeText={t =>
              updatePatientData('fundus', {...patientData.fundus, left: t})
            }
            style={styles.input}
            maxLength={200}
          />
        </View>

        <PrimaryButton label="Next" onPress={nextScreen} />
      </View>
    </ScrollView>
  );
};

export default OcularExamScreen;
