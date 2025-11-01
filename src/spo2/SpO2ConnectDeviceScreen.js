import React, { useEffect, useState } from "react";
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { appColor } from "../assets/colors";
import RNBluetoothClassic from 'react-native-bluetooth-classic';
import requestBluetooth from "../utils/BluetoothUtils";
import {t} from "i18next";

const SpO2ConnectDeviceScreen = () => {
    const [spO2DeviceName, setSpO2DeviceName] = useState('');
    const [spO2DeviceId, setSpO2DeviceId] = useState('');

    const navigation = useNavigation();
    useEffect(() => {
        const fetchData = async () => {
            const permissionsGranted = await requestBluetooth();

            try {
                const spO2DeviceId = await AsyncStorage.getItem('spO2DeviceId');
                const spO2DeviceName = await AsyncStorage.getItem('spO2DeviceName');

                //const image = await AsyncStorage.getItem('deviceImage');
                //console.log('image', image);
                setSpO2DeviceId(spO2DeviceId);
                setSpO2DeviceName(spO2DeviceName);
                //setDeviceImage(image);
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        };
        fetchData();

    }, []);

    const handleAddDevice = () => {
        navigation.navigate('SpO2ScanningDeviceScreen');
    }
    const handleLongPress = async () => {
        // Display an alert or modal to confirm deletion
        Alert.alert(
            t('delete_device'),
            t`(delete?) ${spO2DeviceName}?`,
            [
                {
                    text: t('cancel'),
                    style: 'cancel',
                },
                {
                    text: t('delete'),
                    onPress: async () => {
                        // Clear AsyncStorage data for this device
                        try {
                         //   await RNBluetoothClassic.unpairDevice(spO2DeviceId);
                            await AsyncStorage.removeItem('spO2DeviceId');
                            await AsyncStorage.removeItem('spO2DeviceName');

                            setSpO2DeviceName(null);
                            // setDeviceImage(null);
                        } catch (error) {
                            console.error('Error clearing AsyncStorage:', error);
                        }
                    },
                    style: 'destructive',
                },
            ],
            { cancelable: true }
        );

    }
    return (
        <View style={style.container}>
            <View style={style.firstContainer}>
                <Text style={style.textStyle}>{t("spo2_devices")}</Text>
                <Text style={{ color: 'black', fontSize: 17, marginTop: '10%' }}>{t("my_devices")}</Text>

                {spO2DeviceName ? (
                    <View>
                        <View style={style.devicesContainer}>
                            <Image source={require('../assets/spO2_device.jpg')} style={{ width: 150, height: 150}} />
                            <View>
                            <Text style={style.text}>{spO2DeviceName}</Text>
                            <Text style={style.text}>SpO2 Device</Text>
                            </View>
                        </View>
                          <TouchableOpacity onPress={handleLongPress} style={style.button}>
                          <Text style={{color:'black'}}>{t("disconnect_device")}</Text>
                      </TouchableOpacity>
                      </View>

                ) : (
                    <View>
                        <View style={style.devicesContainer}>
                            <Text style={{ color: 'black', fontSize: 13, textAlign: 'center', padding: 10 }}>{t("no_registered_devices")}</Text>
                        </View>
                        <TouchableOpacity onPress={handleAddDevice} style={style.button}>
                                <Text style={{color:'black'}}>{t("connect_device")}</Text>
                            </TouchableOpacity>
                            </View>
                )}


            </View>
            <View style={{ height: '35%', backgroundColor: 'white', alignItems: 'center', }}>
                <Text style={{ fontSize: 20, fontWeight: 'bold', color: 'black', marginTop: '5%' }}>{t("find_device")}</Text>
                <Image source={require('../assets/spO2_device.jpg')}
                    style={{ width: '40%', height: '60%', marginTop: '5%' }} />
            </View>
        </View>
    )

}

const style = StyleSheet.create({
    textStyle: {
        color: 'black',
        fontSize: 25,
        marginTop: '15%',
        fontWeight: 'bold'
    },
    container: {
        width: '100%',
        height: '100%',
        flex: 1,
        backgroundColor: '#E5E9E6'
    },
    button: {
        padding: 10,
        width: '100%',
        alignItems: 'center',
        marginTop: 20,
        borderRadius: 15,
        borderWidth: 1.5,
        borderBlockColor: 'grey'
    },
    firstContainer: {
        height: '65%',
        padding: '4%',
    },
    devicesContainer: {
        // flexDirection: 'row',
        alignItems: 'center',
        marginTop: '5%',
        padding: 8,
        backgroundColor: 'white', // Set background color to white
        borderRadius: 10, // Add some border radius for a rounded look
        shadowColor: '#000000', // Set shadow color to black
        shadowOpacity: 0.5, // Set shadow opacity
        shadowOffset: { width: 2, height: 2 }, // Set shadow offset
        shadowRadius: 5, // Set shadow blur radius
        elevation: 5, // For Android, to achieve elevation shadow
    },
    text: {
        textAlign:'center',
        color:appColor,
        fontWeight:'bold',
        fontSize:18
    },
})
export default SpO2ConnectDeviceScreen;
