import { useNavigation } from "@react-navigation/native";
import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import FastImage from "react-native-fast-image";
import { appColor } from "./assets/colors";

const Pairing7361T = ({route}) => {
    const { modelName, image } = route.params;

    const navigation = useNavigation();

    const handleNext = () =>{
        navigation.replace('ScanDeviceScreen', { modelName: modelName, image: image });
    }

    return (
        <View style={style.container}>

            <Text style={style.textStyle}>
                Press and hold
                <Image source={require('../src/assets/bluetooth.png')} style={style.icon} />
                the button.
            </Text>
            <FastImage source={require('../src/assets/7361T.gif')} style={{ width: '65%', height: '40%' , marginTop:50}} />

            {/* <FastImage source={require('../src/assets/7361T.gif')} style={{ width: '65%', height: '40%' , marginTop:100}} /> */}

            <Text style={[style.textStyle]}>
                Press and hold the
                <Image source={require('../src/assets/bluetooth.png')} style={style.icon} />
                button on the back of blood pressure monitor for 2 seconds.
            </Text>
            <TouchableOpacity onPress={handleNext} style={style.button}>
           
           <Text style={{ color: 'white', fontSize: 20, fontWeight:'bold' }}>Next</Text>
         
       </TouchableOpacity>
            
        </View>
    )
}

const style = StyleSheet.create({
    icon: {
        height: 30,
        width: 30,
    },
    textStyle: {
        color: 'black',
        fontSize: 20,
        marginTop: '30%',
        textAlign:'center'

    },
    container: {
        width: '100%',
        height: '100%',
        alignItems: 'center',
        flex: 1,
        padding: '10%',
        backgroundColor:'white'
    },
    button: {
        padding: 10,
        width: '100%',
        backgroundColor: appColor,
        alignItems: 'center',
        marginTop: 50,
        borderRadius: 10,
        shadowColor: '#000',
        shadowOffset: {
          width: 0,
          height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
      }
})
export default Pairing7361T;