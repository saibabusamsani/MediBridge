/**
 * @format
 */
import React from 'react'; // Import React at the top
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import './src/locals/i18next';
import { Provider } from 'react-redux';
import store from './src/store/slices/Store';
import messaging from '@react-native-firebase/messaging';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Set the background message handler
messaging().setBackgroundMessageHandler(async remoteMessage => {
  await AsyncStorage.setItem('isLoggedIn', '0');
  console.log('Message handled in the background!', remoteMessage);

  // Handle navigation if necessary
  // Note: navigation logic should be handled in a different way, this is just an example
  // navigationContainerRef.current.navigate('Login');
});

// Define the root component wrapped in the Provider
const Root = () => (
  <Provider store={store}>
    <App />
  </Provider>
);

// Register the main application component
AppRegistry.registerComponent(appName, () => Root);
