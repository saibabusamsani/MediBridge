import React from 'react';
import MedibuddyScreen from '../medibuddy/MedibuddyScreen';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import BasicHealthCheckup from '../BasicHealthChekup';
import SensorVitals_MB from '../medibuddy/SensorVitals_MB';
import ProceedForConsultation from '../medibuddy/ProceedForConsultation';
import CustomHeader from '../CustomHeader';



const Stack = createNativeStackNavigator();

const MedibuddyStackNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false ,header: () => <CustomHeader  showBackButton={true} />}}>
      <Stack.Screen name="MedibuddyScreen" component={MedibuddyScreen} />
      <Stack.Screen name="BasicHealthCheckup" component={BasicHealthCheckup} options={{ headerShown: true }} />
      <Stack.Screen name="SensorVitals_MB" component={SensorVitals_MB} />
      <Stack.Screen name="ProceedForConsultation" component={ProceedForConsultation} options={{ headerShown: true }}/>
    </Stack.Navigator>
  );
};

export default MedibuddyStackNavigator;
