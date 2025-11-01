import React from "react";
import { StyleSheet, View } from "react-native";
// import MapView from "react-native-maps";

const MapWaitingQue = () => {
    return (
        <View style={styles.container}>
            {/* <MapView
                style={styles.map}
                initialRegion={{
                    latitude: 17.123184, // Approximate latitude of Telangana
                    longitude: 79.208824, // Approximate longitude of Telangana
                    latitudeDelta: 3.5, // Adjust the delta values to fit the state within the view
                    longitudeDelta: 3.5,
                }}
            /> */}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'flex-end',
        alignItems: 'center',
    },
    map: {
        ...StyleSheet.absoluteFillObject,
    },
});

export default MapWaitingQue;
