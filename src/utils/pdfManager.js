import RNBlobUtil from 'react-native-blob-util';

const TEMP_PDF_NAME = 'temp.pdf';
const TEMP_PDF_PATH = `${RNBlobUtil.fs.dirs.DocumentDir}/${TEMP_PDF_NAME}`;

const downloadPdf = async (url) => {
  try {
    const exists = await RNBlobUtil.fs.exists(TEMP_PDF_PATH);
    if (exists) {
      console.log('PDF already exists.');
      return 'file://' + TEMP_PDF_PATH;
    }

    const res = await RNBlobUtil.config({ path: TEMP_PDF_PATH }).fetch('GET', url);
    const stat = await RNBlobUtil.fs.stat(TEMP_PDF_PATH);

    if (stat.size === 0) throw new Error('Downloaded PDF is empty');

    console.log('PDF downloaded to:', TEMP_PDF_PATH);
    return 'file://' + TEMP_PDF_PATH;
  } catch (error) {
    console.error('PDF download error:', error.message);
    return null;
  }
};

const deleteExistingPdf = async () => {
  const exists = await RNBlobUtil.fs.exists(TEMP_PDF_PATH);
  if (exists) {
    await RNBlobUtil.fs.unlink(TEMP_PDF_PATH);
    console.log('Old PDF deleted');
  }
};





export {downloadPdf,deleteExistingPdf};
