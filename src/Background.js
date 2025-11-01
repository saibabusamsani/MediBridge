import React from "react";
import { appColor } from "./assets/colors";
const { View, ImageBackground } = require("react-native");

const Background = ({children}) => {
  return (
    <View style={{ backgroundColor: appColor}}>
      {/* <ImageBackground
      source={require('./assets/new_patient-icon.png')}
      style={{ height: '100%', width: '100%' }} // Set width as well to cover the entire view
      /> */}
      <View style={{position :"absolute"}}>
        {children}
      </View>
    
    </View>
    
  );
};
export default Background
