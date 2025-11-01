import AudioRecord from 'react-native-audio-record';
import RNFS from 'react-native-fs';
//import { sendAudioToGoogleAPI } from './GoogleTranslateApi';
//import { sendAudioToOpenAI } from 'OpenAITranslateApi';
import { sendAudioToGoogleAPI } from './GoogleTranslateApi';
import { sendAudioToOpenAI } from './OpenAiTransalteUtils';


const startAudioRecording = () => {
    const options = {
      sampleRate: 16000,
      channels: 1,
      bitsPerSample: 16,
      wavFile: 'recording.wav',
    };
    AudioRecord.init(options);
    AudioRecord.start();
  };
  
  //const stopAudioRecordingAndProcess = async (selectedLanguage) => {
  const stopAudioRecordingAndProcess = async (selectedLanguage) => {
    try {
      const audioFile = await AudioRecord.stop();
      console.log('Audio file saved at:', audioFile);
      //const audioConvertedText = await sendAudioToOpenAI(audioFile, selectedLanguage);
       const audioConvertedText = await sendAudioToOpenAI(audioFile,selectedLanguage);
     // const audioBase64 = await RNFS.readFile(audioFile, 'base64');
     // const audioConvertedText = await sendAudioToGoogleAPI(audioBase64, "en-US");
      //const audioConvertedText = await sendAudioToGoogleAPI(audioBase64, selectedLanguage );
     // const audioConvertedText = await sendAudioToOpenAI(audioBase64);
      //const audioConvertedText = await sendAudioToDeepgram(audioBase64, selectedLanguage || "en-US");
  
      return audioConvertedText;
    } catch (error) {
      console.error('Error processing recording:', error.message);
      throw error;
    }
  };
  export {startAudioRecording, stopAudioRecordingAndProcess };