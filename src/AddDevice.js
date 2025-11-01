import React, { useEffect, useState } from "react";
import { Alert, BackHandler, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {t} from "i18next";

const AddDevice = () => {
    const[modelName,setModelName]=useState();
    const[deviceImage,setDeviceImage]=useState();

    const navigation = useNavigation();


    useEffect(() => {
        const backAction = () => {
          navigation.navigate('SettingsScreen');
          return true;
        };

        const backHandler = BackHandler.addEventListener(
          'hardwareBackPress',
          backAction
        );

        return () => backHandler.remove();
      }, [navigation]);
    useEffect(() => {
        const fetchData = async () => {
            try {
                const modelName = await AsyncStorage.getItem('modelName');
                const image = await AsyncStorage.getItem('deviceImage');
                console.log('image',image);
                setModelName(modelName);
                setDeviceImage(image);
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        };
        fetchData();

    }, []);

    const handleAddDevice = () => {
        navigation.navigate('OmronSupportedDeviceList');
    }
    const handleLongPress = async () => {
        // Display an alert or modal to confirm deletion
        Alert.alert(
          'Delete Device',
          `Are you sure you want to delete ${modelName}?`,
          [
            {
              text: 'Cancel',
              style: 'cancel',
            },
            {
              text: 'Delete',
              onPress: async () => {
                // Clear AsyncStorage data for this device
                try {
                  await AsyncStorage.removeItem('deviceUuid');
                  await AsyncStorage.removeItem('localName');
                  await AsyncStorage.removeItem('deviceImage');
                  await AsyncStorage.removeItem('modelName');
                  setModelName(null);
                  setDeviceImage(null);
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
            <Text style={style.textStyle}>{t('device')}</Text>
            <Text style={{ color: 'black', fontSize: 17, marginTop: '10%' }}>{t('my_devices')}</Text>

            {deviceImage && modelName ? (
                <TouchableOpacity onLongPress={handleLongPress}>
                <View style={style.devicesContainer}>
                  <Image source={{ uri: deviceImage }} style={{ width: 70, height: 70, marginStart: 10 }} />
                  <Text style={style.text}>{modelName}</Text>
                </View>
              </TouchableOpacity>
            ) : (
                <View style={style.devicesContainer}>

                <Text style={{ color: 'black', fontSize: 13,textAlign:'center',padding:10 }}>{t('no_registered_devices')}</Text>
                </View>

            )}

            <TouchableOpacity onPress={handleAddDevice} style={style.button}>
                <Text style={style.text}>+ {t('add_device')}</Text>
            </TouchableOpacity>
        </View>
        <View style={{ height: '60%', backgroundColor: 'white', alignItems: 'center',alignContent:'center',justifyContent:'center' }}>
            <Text style={{  fontSize: 20, fontWeight: 'bold',color:'black' }}>{t('find_device')}</Text>
            <Image source={require('../src/assets/omronMain.png')} style={{ width: '50%', height: '50%',marginTop:'5%' }} />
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
        borderWidth:1.5,
        borderBlockColor: 'grey'
    },
    firstContainer: {
        height: '40%',
        padding: '4%',
    },
    devicesContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop:'5%',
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
        color: 'black',
        marginStart: 10,
    },
})
export default AddDevice;
