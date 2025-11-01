import { Image, NativeModules, StyleSheet, Switch, Text, TouchableOpacity, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useEffect, useState } from "react";
import { appColor } from "./assets/colors";

const CustomVideoHeader = ({ title, showBackButton }) => {
    const navigation = useNavigation();
    const [isKioskModeEnabled, setIsKioskModeEnabled] = useState(false);

    useEffect(() => {
        const kioskModeStatus = async () => {
            try {
             NativeModules.KioskMode.isKioskModeEnabled((isEnabled) => {
                      console.log("kiosk mode",isEnabled);
                      if (isEnabled) {
                        setIsKioskModeEnabled(true);
                        // console.log('Kiosk mode is enabled');
                      } else {
                        setIsKioskModeEnabled(false);
            
                        // console.log('Kiosk mode is not enabled');
                      }
                    });
            } catch (error) {
                console.error("Error reading kiosk mode status:", error);
            }
        };
        kioskModeStatus();
    }, []);

    const goBack = () => {
        navigation.goBack();
    };

    const toggleKioskMode = async (value) => {
        try {
            setIsKioskModeEnabled(value);
            if (value) {
                NativeModules.KioskMode.startKioskMode();
            } else {
                NativeModules.KioskMode.stopKioskMode();
            }
        } catch (error) {
            console.error("Error toggling kiosk mode:", error);
        }
    };

    return (
        <View style={styles.headerContainer}>
            <View style={styles.leftContainer}>
              
                    <TouchableOpacity onPress={goBack} style={styles.backButton}>
                        <Image source={require('./assets/back.png')} 
                            style={{height:30,width:30, tintColor: 'white'}}
                        />
                    </TouchableOpacity>
               
                <Text style={styles.titleStyle}>{title}</Text>
            </View>
            <View style={{marginRight:20}}>
                <Switch
                    onValueChange={toggleKioskMode}
                    value={isKioskModeEnabled}
                    
                />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    headerContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        backgroundColor: "transparent",
        paddingHorizontal: 10,
        marginTop:30,
        height: 60,
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000, // Ensure the header is above other components
    },
    leftContainer: {
        flexDirection: "row",
        alignItems: "center",
    },
    backButton: {
        marginStart: 20, // Add some space between the back button and the title
    },
    titleStyle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: 'black',
    },
});

export default CustomVideoHeader;
