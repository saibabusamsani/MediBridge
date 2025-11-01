import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, Dimensions, NativeEventEmitter } from 'react-native';
import { appColor } from './assets/colors';
import OmronSdkModule from './OmronNativeModuleSdk';

const { width } = Dimensions.get('window');

const OmronAddDevicesScreen = () => {
    const [devices, setDevices] = useState([]);
    const [scanning, setScanning] = useState(false);
    const [isDeviceSetted, setIsDeviceSetted] = useState(false);
    const eventEmitter = new NativeEventEmitter(OmronSdkModule);
    // deviceList
    // Simulated Bluetooth scanning function
    const scanForDevices = () => {
        setScanning(true);
        OmronSdkModule.startScanProcess();
    };
    useEffect(() => {
        const subscription = eventEmitter.addListener('availableOmronDevices', (payload) => {
            console.log('payload:', payload);
                const availableDevices = payload.availableOmronDevicesData;
                setDevices(availableDevices);
                setIsDeviceSetted(true);
                setScanning(false);
        });         

        return () => {
          subscription.remove();
        };
      }, []);

    useEffect(() => {
       

        // Call the method with the callback function
    }, []);
    const handleItemClick = (uuid) => {
        // Do something with the uuid, like sending it somewhere
        OmronSdkModule.startPairing(uuid);
        console.log('Clicked UUID:', uuid);
    };







    const renderItem = ({ item, index }) => (
        <TouchableOpacity onPress={() => handleItemClick(item.uuid)}>


        <View key={item.uuid} style={styles.itemContainer}>
            <View style={styles.itemHeader}>
                <Text style={styles.itemCount}>{index + 1}</Text>
                <Text style={styles.itemText}>{item.modelName}</Text>
            </View>
             <Text style={styles.priceText}>{item.localName}</Text> 
        </View>
        </TouchableOpacity>

    );


    return (
        <View style={styles.container}>
            <Text style={styles.header}>Searching Devices</Text>
            {scanning && <ActivityIndicator size="large" color="#0000ff" />}
            <FlatList
                data={devices}
                renderItem={renderItem}
                keyExtractor={(item) => item.uuid}
            />
            <TouchableOpacity style={styles.button} onPress={scanForDevices} disabled={scanning}>
                <Text style={styles.buttonText}>Scan</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        paddingHorizontal: '5%',
    },
    header: {
        fontSize: 24,
        color: appColor,
        fontWeight: 'bold',
        marginBottom: 20,
        marginTop: '15%'
    },
    deviceItem: {
        paddingVertical: 10,
        borderBottomWidth: 1,
    },
    button: {
        backgroundColor: appColor,
        width: '50%',
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 10,
        marginBottom: '10%',
    },
    buttonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    itemContainer: {
        marginBottom: 10,
        width: width * 0.8, // Set width to 70% of screen width
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
        backgroundColor: appColor,
        borderRadius: 10,
        padding: 10
    },
    itemText: {
        flex: 1,
        marginLeft: 10,
        color: 'white',
        fontWeight: 'bold',
    },
    itemHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 5,
    },
    itemCount: {
        marginRight: 10,
        color: 'white',
        fontWeight: 'bold',
    },
    priceText: {
        marginLeft: 30,
        color: 'white',
    },
});

export default OmronAddDevicesScreen;
