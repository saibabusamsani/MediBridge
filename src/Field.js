import React from 'react';
import {TextInput} from 'react-native';
import { appColor, darkgreen } from './assets/colors';

const Field = props => {
  return (
    <TextInput
    {...props}
    style={{borderRadius:100,color: appColor,padding:'5%',width:"78%",
    backgroundColor:'rgb(220,220,220)', marginVertical:10
   }}
     placeholderTextColor={appColor}
    >
    </TextInput>

  );
}


export default Field;