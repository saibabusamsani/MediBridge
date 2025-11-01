import React, { useState } from 'react';
import { View, Text, Button, StyleSheet, PermissionsAndroid, Platform } from 'react-native';
import AudioRecord from 'react-native-audio-record';

const VoiceRecognition = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState('');

  // AWS Configuration
//   AWS.config.update({
//     region: 'your-region', // e.g., us-east-1
//     accessKeyId: 'your-access-key-id',
//     secretAccessKey: 'your-secret-access-key',
//   });

//   const transcribeService = new AWS.TranscribeService();

//   // Request Permissions (for Android)
//   const requestPermissions = async () => {
//     if (Platform.OS === 'android') {
//       await PermissionsAndroid.requestMultiple([
//         PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
//         PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
//       ]);
//     }
//   };

//   const startRecording = async () => {
//     await requestPermissions();

//     AudioRecord.init({
//       sampleRate: 16000,
//       channels: 1,
//       bitsPerSample: 16,
//       wavFile: 'voice.wav',
//     });

//     setIsRecording(true);
//     AudioRecord.start();
//   };

//   const stopRecording = async () => {
//     setIsRecording(false);
//     const audioFile = await AudioRecord.stop();
//     console.log('Audio file path:', audioFile);

//     uploadToAWS(audioFile);
//   };

//   const uploadToAWS = async (filePath) => {
//     const s3 = new AWS.S3();

//     const fileContent = await fetch(filePath).then((res) => res.blob());

//     const params = {
//       Bucket: 'your-s3-bucket-name',
//       Key: `audio-${Date.now()}.wav`, // Unique file name
//       Body: fileContent,
//       ContentType: 'audio/wav',
//     };

//     // Upload to S3
//     s3.upload(params, (err, data) => {
//       if (err) {
//         console.error('Error uploading to S3:', err);
//         return;
//       }
//       console.log('File uploaded successfully:', data);
//       startTranscription(data.Location);
//     });
//   };

//   const startTranscription = (fileUrl) => {
//     const params = {
//       TranscriptionJobName: `TranscriptionJob-${Date.now()}`,
//       LanguageCode: 'en-US', // Change based on the language
//       Media: { MediaFileUri: fileUrl },
//       OutputBucketName: 'your-s3-bucket-name',
//     };

//     transcribeService.startTranscriptionJob(params, (err, data) => {
//       if (err) {
//         console.error('Error starting transcription:', err);
//         return;
//       }
//       console.log('Transcription started:', data);
//       fetchTranscriptionResult(params.TranscriptionJobName);
//     });
//   };

//   const fetchTranscriptionResult = (jobName) => {
//     const params = { TranscriptionJobName: jobName };

//     transcribeService.getTranscriptionJob(params, (err, data) => {
//       if (err) {
//         console.error('Error fetching transcription result:', err);
//         return;
//       }
//       const transcriptFileUrl = data.TranscriptionJob.Transcript.TranscriptFileUri;
//       fetch(transcriptFileUrl)
//         .then((response) => response.json())
//         .then((result) => {
//           const text = result.results.transcripts[0].transcript;
//           setTranscription(text);
//           console.log('Transcription:', text);
//         });
//     });
//   };

  return (
    <View style={styles.container}>
      {/* <Text style={styles.header}>AWS Voice Recognition</Text>
      <Button
        title={isRecording ? 'Stop Recording' : 'Start Recording'}
        onPress={isRecording ? stopRecording : startRecording}
      />
      <Text style={styles.transcriptionHeader}>Transcription:</Text>
      <Text style={styles.transcriptionText}>{transcription}</Text> */}
    </View>
  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  transcriptionHeader: {
    fontSize: 18,
    marginTop: 20,
  },
  transcriptionText: {
    fontSize: 16,
    marginTop: 10,
  },
});

export default VoiceRecognition;
