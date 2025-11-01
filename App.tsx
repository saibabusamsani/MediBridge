
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Login from './src/Login';
import HomePage from './src/HomePage';
import Splash from './src/Splash';
import WelcomeScreen from './src/WelcomeScreen';
import { Provider } from 'react-redux';
import store from './src/store/slices/Store';
import patientRegistration from './src/PatientRegistration';
import videoConsult from './src/VideoConsultation';
import UserDetailsForm from './src/UserDetailsForm';
import PreliminaryHealthQue from './src/PreliminaryHealthQue';
import VitalsForm from './src/VitalsForm';
import PatientComponent from './src/PatientComponent';
import ReConsultation from './src/ReConsultation';
import Scan from './src/Scan';
import FaceDetection from './src/FaceDetection';
import PatientView from './src/PatientView';
import QueComponent from './src/QueComponent';
import PrintOutScreen from './src/PrintOutScreen';

const Stack = createNativeStackNavigator();


const App = () => {

  return (
    <Provider store={store}>

      <NavigationContainer >

        <Stack.Navigator initialRouteName="Splash" screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Splash" component={Splash} />
          <Stack.Screen name="Login" component={Login} />
          <Stack.Screen name="Home" component={HomePage} />
          <Stack.Screen name="form" component={patientRegistration} />
          {/* <Stack.Screen name="UserDetailsForm" component={UserDetailsForm} options={{ headerShown: true }} /> */}
          <Stack.Screen name="vitals" component={VitalsForm}
            options={{ headerShown: true }} />
          <Stack.Screen name="video" component={videoConsult} />
          {/* <Stack.Screen name="PreliminaryHealthQue" component={PreliminaryHealthQue} options={{ headerShown: true }} /> */}
          <Stack.Screen name="WelcomeScreen" component={WelcomeScreen} />
          <Stack.Screen name="ReConsultation" component={ReConsultation} options={{ headerShown: true }} />
          <Stack.Screen name="Scan" component={Scan} options={{ headerShown: true }} />
        <Stack.Screen name="PatientView" component={PatientView} options={{headerShown:true}} />

        <Stack.Screen name="Face" component={FaceDetection} options={{headerShown:true}} />

          {/* <Stack.Screen name="PatientComponent" component={PatientComponent} options={{ headerShown: true }} /> */}
          <Stack.Screen name="QueComponent" component={QueComponent} options={{ headerShown: false }} />
          <Stack.Screen name="PrintOutScreen" component={PrintOutScreen} options={{ headerShown: false }} />


        </Stack.Navigator>
      </NavigationContainer>
    </Provider>
  );
};


export default App;
