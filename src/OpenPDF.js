import React from 'react';
import { View, Text, Button } from 'react-native';
import Pdf from 'react-native-pdf';
import { appColor } from './assets/colors';

const OpenPDF = () => {
  // const [selectedPDFUri, setSelectedPDFUri] = useState(null);

  // const checkStoragePermission = async () => {
  //   try {
  //     const granted = await PermissionsAndroid.request(
  //       PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
  //       {
  //         title: 'Storage Permission',
  //         message: 'App needs access to your storage to delete files.',
  //         buttonNeutral: 'Ask Me Later',
  //         buttonNegative: 'Cancel',
  //         buttonPositive: 'OK',
  //       },
  //     );
  //     return granted === PermissionsAndroid.RESULTS.GRANTED;
  //   } catch (err) {
  //     console.warn(err);
  //     return false;
  //   }
  // };

  // const openDocumentPicker = async () => {
  //   try {
  //     const res = await DocumentPicker.pick({
  //       type: [DocumentPicker.types.pdf],
  //       copyTo: 'documentDirectory',
  //     });
  //     console.log('Selected files:', res);
  //     if (Array.isArray(res) && res.length > 0) {
  //       // Take the first selected file
  //       setSelectedPDFUri(res[0].fileCopyUri);
  //       const hasPermission = await checkStoragePermission();
  //       if (hasPermission) {
  //         const fileUri = await contentUriToFileUri(res[0].name);
  //         const fileExists = await RNFS.exists(fileUri);
  //         if (fileExists) {
  //           await RNFS.unlink(fileUri);
  //           console.log('File deleted successfully:', fileUri);
  //         } else {
  //           console.log('Failed to delete file:', res[0].uri);
  //         }
  //       } else {
  //         console.log('Storage permission denied');
  //       }
  //     } else {
  //       console.log('No files selected');
  //     }
  //   } catch (err) {
  //     if (DocumentPicker.isCancel(err)) {
  //       // User cancelled the picker
  //       console.log('Document picker cancelled');
  //     } else {
  //       // Error handling
  //       console.error('Error selecting PDF:', err);
  //     }
  //   }
  // };


  // const contentUriToFileUri = async (contentUri) => {
  //   if (Platform.OS === 'android' ) {
  //     try {
  //       // Use RNFS to copy the file from content URI to the app's document directory
  //       //const fileName = contentUri.split('/').pop(); // Extract file name from content URI
  //       const destinationPath = `${RNFS.DownloadDirectoryPath}/${contentUri}`;
        
  //      // await RNFS.copyFile(contentUri, destinationPath);
  //       //return `file://${destinationPath}`;
  //       return destinationPath;
  //     } catch (error) {
  //       console.error('Error resolving content URI:', error);
  //       return null;
  //     }
  //   } else {
  //     // URI is already in file format, return it as is
  //     return contentUri;
  //   }
  // };

  // const deleteImage = async() => {
  //   const uri = "file:///storage/emulated/0/DCIM/Camera/puja.jpg";
  
  //   const fileExists = await RNFS.exists(uri);
  //         if (fileExists) {
  //           await RNFS.unlink(uri);
  //           console.log('File deleted successfully:', uri);
  //         } else {
  //           console.log('Failed to delete file:', res[0].uri);
  //         }
  // };
  return (
    <View style={{ flex: 1, width:'100%', height:'100%'}}>
      {selectedPDFUri ? (
        <View style={{ flex: 1, width: '100%' }}>
          <Text style={{fontWeight:'bold',color:appColor,fontSize:22}}> ECG Reach Report:</Text>
          {/* <Text>{selectedPDFUri}</Text> */}
          <Pdf source={{ uri: selectedPDFUri, cache: true }} style={{ flex: 1, width: '100%' }} />
        </View>
      ) : (
        <View>
          <Text>No PDF selected</Text>
          <Button title="Open Document Picker" />
        </View>
      )}
    </View>
  );
};

export default OpenPDF;
