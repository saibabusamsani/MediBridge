import {Platform, Alert, ToastAndroid} from 'react-native';

export const notify = msg => {
  if (!msg) return;
  if (Platform.OS === 'android') {
    ToastAndroid.show(msg, ToastAndroid.LONG);
  } else {
    Alert.alert('Incomplete', msg);
  }
};

export const vaKey = (withGlasses, section, side) =>
  `${withGlasses ? 'c' : 'u'}${
    section === 'distance' ? 'Dist' : 'Near'
  }${side}`;

export const pwKey = (section, side) =>
  `c${section === 'distance' ? 'Dist' : 'Near'}${side}Power`;

export const styleFor = (key, borders) => {
  const s = borders[key];
  if (s === 'green') return {borderColor: '#22c55e', borderWidth: 2};
  if (s === 'red') return {borderColor: '#ef4444', borderWidth: 2};
  return null;
};

export const errorCauseMsg = (key, borders) => {
  if (borders[key] === 'red') {
    // Custom error for VA fields
    if (key.includes('Dist')) {
      return 'You have scanned or entered a near vision value in distant vision.';
    }
    if (key.includes('Near')) {
      return 'You have scanned or entered a distant vision value in near vision.';
    }
    // Custom error for Power fields
    if (key.includes('Power')) {
      return 'Invalid power value. Please enter a valid signed decimal.';
    }
    return 'Invalid value.';
  }
  return '';
};

export const allFilled = (...vals) =>
  vals.every(v => String(v ?? '').trim().length > 0);
