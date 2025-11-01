import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useState } from 'react';
import { Alert, Platform, ScrollView, Text, TextInput, View } from 'react-native';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import Header from '../components/Header';
import PillButton from '../components/PillButton';
import PrimaryButton from '../components/PrimaryButton';
import { styles } from '../styles';
import { buildReportHTML } from '../utils/reportHtml';

const ObservationsScreen = ({
  patientData,
  updatePatientData,
  nextScreen,
  prevScreen,
}) => {
  const DURATION_MAX = 200;
  const [durationNotesMaxed, setDurationNotesMaxed] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateAndGoToReport = async () => {
    try {
      setIsGenerating(true);
      const html = buildReportHTML(patientData);
      const fileName = `Eye_Report_${patientData.patientId || Date.now()}_${
        (patientData.name || '').split(' ')[0] || ''
      }`;
      const {filePath, base64} = await RNHTMLtoPDF.convert({
        html,
        fileName,
        directory: Platform.OS === 'android' ? 'Documents' : 'Documents',
        base64: true,
        width: 595,
        height: 842,
      });

      updatePatientData('reportPdfPath', filePath || null);
      updatePatientData('reportPdfBase64', base64 || null);
      updatePatientData('reportGeneratedAt', new Date().toISOString());

      await AsyncStorage.multiSet([
        ['eyeReportPdfPath', filePath || ''],
        ['eyeReportPdfBase64', base64 || ''],
        ['eyeReportGeneratedAt', new Date().toISOString()],
      ]);

      nextScreen(); // → ReportScreen
    } catch (e) {
      Alert.alert('PDF error', e?.message || 'Failed to generate PDF');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.screenPad}>
      <View style={styles.card}>
        <Header
          title="Doctor Observations"
          onBack={prevScreen}
          icon="file-text"
          iconColor="#0d9488"
        />
        <View style={{gap: 20}}>
          <View>
            <Text style={styles.labelStrong}>Clinical Remarks</Text>
            <TextInput
              placeholder="Enter detailed observations, findings, and recommendations..."
              placeholderTextColor="#9ca3af"
              value={patientData.doctorRemarks}
              onChangeText={t => {
                // Show toast once when the user hits the cap
                if (t.length >= DURATION_MAX && !durationNotesMaxed) {
                  notify(`Max ${DURATION_MAX} characters reached`);
                  setDurationNotesMaxed(true);
                }

                // Reset the guard if they go back under the limit
                if (t.length < DURATION_MAX && durationNotesMaxed) {
                  setDurationNotesMaxed(false);
                }

                updatePatientData('doctorRemarks', t);
              }}
              style={[styles.input, {height: 128, textAlignVertical: 'top'}]}
              multiline
              maxLength={DURATION_MAX}
            />
          </View>

          <View>
            <Text style={styles.labelStrong}>Abnormality Detected?</Text>
            <View style={styles.rowGap}>
              <PillButton
                label="Yes"
                active={patientData.abnormalityDetected === true}
                onPress={() => updatePatientData('abnormalityDetected', true)}
                activeColor="#ef4444"
              />
              <PillButton
                label="No"
                active={patientData.abnormalityDetected === false}
                onPress={() => updatePatientData('abnormalityDetected', false)}
                activeColor="#22c55e"
              />
            </View>
          </View>

          {/* {patientData.abnormalityDetected ? (
            <View>
              <Text style={styles.labelStrong}>Additional Notes</Text>
              <TextInput
                placeholder="Describe the abnormality and recommended follow-up..."
                placeholderTextColor="#9ca3af"
                value={patientData.additionalNotes}
                onChangeText={t => updatePatientData('additionalNotes', t)}
                style={[styles.input, { height: 96, textAlignVertical: 'top' }]}
                multiline
                maxLength={1000}
              />
            </View>
          ) : null} */}
        </View>

        <PrimaryButton
          label={isGenerating ? "Generating Report..." : "Generate Report"}
          onPress={generateAndGoToReport}
          disabled={isGenerating}
        />
      </View>
    </ScrollView>
  );
};

export default ObservationsScreen;
