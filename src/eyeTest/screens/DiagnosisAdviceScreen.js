import React from 'react';
import {ScrollView, View, Text, TextInput} from 'react-native';
import Header from '../components/Header';
import PrimaryButton from '../components/PrimaryButton';
import {styles} from '../styles';

const DiagnosisAdviceScreen = ({
  patientData,
  updatePatientData,
  nextScreen,
  prevScreen,
}) => {
  return (
    <ScrollView contentContainerStyle={styles.screenPad}>
      <View style={styles.card}>
        <Header
          title="Diagnosis & Advice"
          onBack={prevScreen}
          icon="file-text"
          iconColor="#f43f5e"
        />
        <Text style={styles.label}>Provisional Diagnosis</Text>
        <TextInput
          placeholder="e.g., Dry eye; Refractive error"
          placeholderTextColor="#9ca3af"
          value={patientData.diagnosis}
          onChangeText={t => updatePatientData('diagnosis', t)}
          style={styles.input}
          maxLength={200}
        />
        <Text style={[styles.label, {marginTop: 10}]}>Investigations</Text>
        <TextInput
          placeholder="e.g., NCT; Dilated Fundus Exam; OCT"
          placeholderTextColor="#9ca3af"
          value={patientData.investigations}
          onChangeText={t => updatePatientData('investigations', t)}
          style={[styles.input, {height: 80, textAlignVertical: 'top'}]}
          maxLength={300}
          multiline
        />
        <Text style={[styles.label, {marginTop: 10}]}>Treatment & Advice</Text>
        <TextInput
          placeholder="e.g., Hylofresh eye drops 1-1-1 x 2 weeks"
          placeholderTextColor="#9ca3af"
          value={patientData.treatmentAdvice}
          onChangeText={t => updatePatientData('treatmentAdvice', t)}
          style={[styles.input, {height: 100, textAlignVertical: 'top'}]}
          maxLength={400}
          multiline
        />
        <Text style={[styles.label, {marginTop: 10}]}>Remarks</Text>
        <TextInput
          placeholder="Remarks..."
          placeholderTextColor="#9ca3af"
          value={patientData.remarks}
          onChangeText={t => updatePatientData('remarks', t)}
          style={[styles.input, {height: 80, textAlignVertical: 'top'}]}
          maxLength={300}
          multiline
        />
        <Text style={[styles.label, {marginTop: 10}]}>Optometrist Name</Text>
        <TextInput
          placeholder="e.g., Sravani"
          placeholderTextColor="#9ca3af"
          value={patientData.optometristName}
          onChangeText={t => updatePatientData('optometristName', t)}
          style={styles.input}
          maxLength={60}
        />
        <PrimaryButton label="Next" onPress={nextScreen} />
      </View>
    </ScrollView>
  );
};

export default DiagnosisAdviceScreen;
