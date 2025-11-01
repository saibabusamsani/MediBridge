import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import FastImage from "react-native-fast-image";
import { appColor } from "./assets/colors";
import { useNavigation } from "@react-navigation/native";
import {t} from "i18next";

const PDisplay7600T = ({route}) => {

    const { modelName, image } = route.params;

    const navigation = useNavigation();

    const handleNext = () =>{
        navigation.navigate('ScanDeviceScreen', { modelName: modelName, image: image });
    }


    return (
        <View style={style.container}>

            <Text style={style.textStyle}>
                <Image source={require('../src/assets/hold.png')} style={style.icon} />
                {t("is_display")}
            </Text>

            <FastImage source={require('../src/assets/P7600T.gif')} style={{ width: '65%', height: '40%' , marginTop:50}} />

            <Text style={[style.textStyle]}>
                <Image source={require('../src/assets/hold.png')} style={style.icon} />
                {t("p_display_instruction")}
            </Text>

            <TouchableOpacity onPress={handleNext} style={style.button}>

              <Text style={{ color: 'white', fontSize: 20, fontWeight:'bold' }}>{t("next")}</Text>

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
export default PDisplay7600T;
