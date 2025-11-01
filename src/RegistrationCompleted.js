import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { appColor } from "./assets/colors";
import { useNavigation } from "@react-navigation/native";

const RegistrationCompleted = () => {


    const navigation = useNavigation();

    const handleOk = () => {
        navigation.replace('AddDevice');
    }

    const handleRegisterDevice = () =>{
        navigation.replace('OmronSupportedDeviceList');
    }


    return (
        <View style={style.container}>
            <View>
                <Text style={style.textStyle}>Registration Completed!</Text>

            </View>
            <Image source={require('../src/assets/check.png')} style={{ width: 100, height: 100, marginTop: 150 }} />
            <Text style={{ color: 'black', fontSize: 17, textAlign: 'center', marginTop: 40 }}>You can register 1 OMRON connect device for measurement scan. Existing device will be replaced.</Text>
            <TouchableOpacity onPress={handleRegisterDevice} style={{bottom:110,position:'absolute'}}>

                <Text style={{ color: appColor, fontSize: 17, fontWeight: 'bold', textAlign:'center' }}>Register another device</Text>

            </TouchableOpacity>

            <TouchableOpacity onPress={handleOk} style={style.button}>

                <Text style={{ color: 'white', fontSize: 20, fontWeight: 'bold' }}>OK</Text>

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
        textAlign: 'center'
    },
    container: {
        width: '100%',
        height: '100%',
        alignItems: 'center',
        flex: 1,
        padding: '10%',
        backgroundColor: 'white'
    },
    button: {
        padding: 10,
        width: '100%',
        backgroundColor: appColor,
        alignItems: 'center',
        marginTop: 50,
        borderRadius: 10,
        bottom: 40,
        position: 'absolute',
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
export default RegistrationCompleted;
