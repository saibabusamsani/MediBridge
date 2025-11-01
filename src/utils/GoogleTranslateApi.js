// utils/googleAPIs.js
import axios from 'axios';
const googleTTSUrl = 'https://texttospeech.googleapis.com/v1/text:synthesize';
const googleApiKey = 'AIzaSyDINVAAOE75_K3ujey1cCn9PrYPR-SqvA8';
import RNFS from 'react-native-fs';

const sendAudioToGoogleAPI = async (audioBase64, selectedLanguage) => {
  const GOOGLE_API_KEY = 'AIzaSyCeV6SdWWIPaTw9WOwCFKFYdruDKQvJIY8';

  const requestPayload = {
    config: {
      encoding: 'LINEAR16',
      sampleRateHertz: 16000,
      languageCode:'hi', // Hindi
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

    console.log('Full response from Google API:', response.data);

    if (response.data.results && response.data.results.length > 0) {
      const transcription = response.data.results
        .map((result) => result.alternatives[0].transcript)
        .join('\n');
      return transcription;
    } else {
      console.warn('No transcription results found in the response.');
      return null;
    }
  } catch (error) {
    console.error('Error calling Google Speech-to-Text API:', error.response?.data || error.message);
    throw error;
  }
};

const translateText = async (text, targetLanguage) => {
  const TRANSLATE_API_KEY = 'AIzaSyCeV6SdWWIPaTw9WOwCFKFYdruDKQvJIY8';

  try {
    const response = await axios.post(
      `https://translation.googleapis.com/language/translate/v2?key=${TRANSLATE_API_KEY}`,
      {
        q: text,
        target: targetLanguage,
      }
    );

    const translatedText = response.data.data.translations[0].translatedText;
    console.log('Translated Text:', translatedText);
    return translatedText;
  } catch (error) {
    console.error('Error calling Google Translation API:', error.response?.data || error.message);
    throw error;
  }
};

 const textToSpeech = async (text, languageCode, voice) => {
  try {
    const body = {
      input: { text },
      voice: { languageCode, ssmlGender: voice },
      audioConfig: { audioEncoding: 'MP3' },
    };

    const response = await axios.post(`${googleTTSUrl}?key=${googleApiKey}`, body, {
      headers: { 'Content-Type': 'application/json' },
    });

    if (response.data && response.data.audioContent) {
      const base64Audio = response.data.audioContent;

      // Convert Base64 to a temporary file
      const path = `${RNFS.DocumentDirectoryPath}/tts_audio.mp3`;
      await RNFS.writeFile(path, base64Audio, 'base64');
      
      return path; // Return the local file path
    } else {
      throw new Error('No audio content received');
    }
  } catch (error) {
    console.error('Error in TTS API:', error);
    throw error;
  }
};

export { sendAudioToGoogleAPI, translateText,textToSpeech };