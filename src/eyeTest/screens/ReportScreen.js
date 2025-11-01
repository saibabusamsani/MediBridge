// EyeTestKiosk/screens/ReportScreen.js
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Dimensions,
  Linking,
  Platform,
  ScrollView,
  Text,
  View,
} from 'react-native';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import Pdf from 'react-native-pdf';
import PrimaryButton from '../components/PrimaryButton';
import { styles } from '../styles';
import { buildReportHTML } from '../utils/reportHtml';

const ReportScreen = ({patientData, updatePatientData, retake, reset}) => {
  const [pdfPath, setPdfPath] = useState(patientData.reportPdfPath || null);
  const [pdfBase64, setPdfBase64] = useState(
    patientData.reportPdfBase64 || null,
  );

  useEffect(() => {
    if (patientData.reportPdfPath && patientData.reportPdfPath !== pdfPath) {
      setPdfPath(patientData.reportPdfPath);
    }
    if (
      patientData.reportPdfBase64 &&
      patientData.reportPdfBase64 !== pdfBase64
    ) {
      setPdfBase64(patientData.reportPdfBase64);
    }
  }, [patientData.reportPdfPath, patientData.reportPdfBase64]);

  const patientId = useMemo(
    () => patientData.patientId || `EYE${Date.now().toString().slice(-6)}`,
    [patientData.patientId],
  );
  const ensureUri = p => (p?.startsWith('file://') ? p : `file://${p}`);

  const pdfSource = pdfBase64
    ? {uri: `data:application/pdf;base64,${pdfBase64}`}
    : pdfPath
    ? {uri: ensureUri(pdfPath)}
    : null;

  const handleGeneratePDF = async () => {
    try {
      const html = buildReportHTML(patientData);
      const fileName = `Eye_Report_${patientId}`;
      const {filePath, base64} = await RNHTMLtoPDF.convert({
        html,
        fileName,
        directory: Platform.OS === 'android' ? 'Documents' : 'Documents',
        base64: true,
      });
      setPdfPath(filePath || null);
      setPdfBase64(base64 || null);
      updatePatientData('reportPdfPath', filePath || null);
      updatePatientData('reportPdfBase64', base64 || null);
      updatePatientData('reportGeneratedAt', new Date().toISOString());

      await AsyncStorage.multiSet([
        ['eyeReportPdfPath', filePath || ''],
        ['eyeReportPdfBase64', base64 || ''],
        ['eyeReportGeneratedAt', new Date().toISOString()],
      ]);

      Alert.alert('PDF generated', `Saved to:\n${filePath}`);
    } catch (e) {
      Alert.alert('PDF error', e?.message || 'Failed to generate PDF');
    }
  };

  const handleOpenPDF = async () => {
    try {
      let path = pdfPath;
      if (!path && pdfBase64) {
        const html = buildReportHTML(patientData);
        const fileName = `Eye_Report_${patientId}`;
        const {filePath} = await RNHTMLtoPDF.convert({
          html,
          fileName,
          directory: Platform.OS === 'android' ? 'Documents' : 'Documents',
          base64: false,
        });
        path = filePath;
        setPdfPath(filePath);
        updatePatientData('reportPdfPath', filePath);
        await AsyncStorage.setItem('eyeReportPdfPath', filePath || '');
      }
      if (!path) return;
      await Linking.openURL(ensureUri(path));
    } catch (err) {
      Alert.alert(
        'Open failed',
        'Could not open the PDF. Please open it from your Files app.',
      );
    }
  };

  const handleRetake = () => {
    Alert.alert(
      'Retake Eye Test',
      'This will discard the current report and start a fresh Eye test. Continue?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Retake',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.multiRemove([
                'eyeReportPdfPath',
                'eyeReportPdfBase64',
                'eyeReportGeneratedAt',
              ]);
            } catch {}
            updatePatientData('reportPdfPath', null);
            updatePatientData('reportPdfBase64', null);
            updatePatientData('reportGeneratedAt', null);
            if (typeof retake === 'function') {
              retake();
            } else if (typeof reset === 'function') {
              reset();
            }
          },
        },
      ],
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.screenPad}>
      <View>
        {pdfSource ? (
          <View
            style={{
              height: Math.max(520, Dimensions.get('window').height * 0.72),
              borderRadius: 10,
              overflow: 'hidden',
              marginTop: 12,
              backgroundColor: '#fff',
            }}>
            <Pdf
              source={pdfSource}
              style={{flex: 1}}
              onError={e =>
                Alert.alert(
                  'Preview error',
                  e?.message || 'Could not render PDF',
                )
              }
            />
          </View>
        ) : (
          <Text style={[styles.muted, {marginTop: 8}]}>
            No PDF yet. Generate from Observations or tap the button below.
          </Text>
        )}

        <View style={{height: 12}} />

        {/* <PrimaryButton label="Generate PDF" onPress={handleGeneratePDF} /> */}
        {pdfSource ? (
          <PrimaryButton label="Retake Eye Test" onPress={handleRetake} />
        ) : null}
        {/* <PrimaryButton label="New Patient" onPress={reset} /> */}
      </View>
    </ScrollView>
  );
};

export default ReportScreen;
