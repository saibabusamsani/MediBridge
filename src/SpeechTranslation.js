import React, { useState } from 'react';
import { View, Button, Text } from 'react-native';
import AudioRecord from 'react-native-audio-record';
import RNFS from 'react-native-fs';
import axios from 'axios';
import Tts from 'react-native-tts';
 
const SpeechTranslation = () => {
  const [transcription, setTranscription] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [recording, setRecording] = useState(false);
 
  const startRecording = () => {
    const options = {
      sampleRate: 16000, // For Google Speech-to-Text
      channels: 1,
      bitsPerSample: 16,
      wavFile: 'recording.wav',
    };
 
    AudioRecord.init(options);
    AudioRecord.start();
    setRecording(true);
  };
 
  const stopRecording = async () => {
    const audioFile = await AudioRecord.stop();
    setRecording(false);
    console.log('Audio file saved at:', audioFile);
 
    // Read the audio file as base64
    const audioBase64 = await RNFS.readFile(audioFile, 'base64');
    sendAudioToGoogleAPI(audioBase64);
  };
 
  const sendAudioToGoogleAPI = async (audioBase64) => {
    const GOOGLE_API_KEY = 'AIzaSyCeV6SdWWIPaTw9WOwCFKFYdruDKQvJIY8'; // Replace with your actual API Key
 
    const requestPayload = {
      config: {
        encoding: 'LINEAR16',
        sampleRateHertz: 16000,
        languageCode: 'hi', // Telugu language
      },
      audio: {
        content: audioBase64,
      },
    };
 
    try {
      const response = await axios.post(
        `https://speech.googleapis.com/v1/speech:recognize?key=${GOOGLE_API_KEY}`,
        requestPayload
      );
 
      const transcription = response.data.results
        .map((result) => result.alternatives[0].transcript)
        .join('\n');
 
      console.log('Transcription:', transcription);
      setTranscription(transcription);
 
      // Translate the transcription to the desired language
      translateText(transcription, 'en'); // Example: Translating to English
    } catch (error) {
      console.error('Error calling Google Speech-to-Text API:', error.response?.data || error.message);
    }
  };
 
  const translateText = async (text, targetLanguage) => {
    const TRANSLATE_API_KEY = 'AIzaSyCeV6SdWWIPaTw9WOwCFKFYdruDKQvJIY8'; // Replace with your actual Translation API Key
 
    try {
      const response = await axios.post(
        `https://translation.googleapis.com/language/translate/v2?key=${TRANSLATE_API_KEY}`,
        {
          q: text,
          target: targetLanguage, // Target language (e.g., 'en' for English)
        }
      );
 
      const translatedText = response.data.data.translations[0].translatedText;
      console.log('Translated Text:', translatedText);
      setTranslatedText(translatedText);
      speakTranslatedText(translatedText);
    } catch (error) {
      console.error('Error calling Google Translation API:', error.response?.data || error.message);
    }
  };
 
  const speakTranslatedText = (text) => {
    if (text.trim()) {
      Tts.speak(text, {
        onDone: () => console.log('Finished speaking'),
        onError: (error) => console.error('TTS Error:', error),
      });
    } else {
      Alert.alert('Error', 'No text available to speak.');
    }
  };
 
  return (
    <View style={{ marginTop: '70%', padding: 20 }}>
      
      <Text style={{ marginTop: 20, fontSize: 18, fontWeight: 'bold' }}>
        Transcription:
      </Text>
      <Text style={{ marginTop: 10, fontSize: 16, color: 'blue' }}>
        {transcription || 'Speak and see the transcription here.'}
      </Text>
      <Text style={{ marginTop: 20, fontSize: 18, fontWeight: 'bold' }}>
        Translated Text:
      </Text>
      <Text style={{ marginTop: 10, fontSize: 16, color: 'green' }}>
        {translatedText || 'Translation will appear here.'}
      </Text>
      <Button
        title={recording ? 'Stop Recording' : 'Start Recording'}
        onPress={recording ? stopRecording : startRecording}
      />
    </View>
  );
};
 
export default SpeechTranslation;