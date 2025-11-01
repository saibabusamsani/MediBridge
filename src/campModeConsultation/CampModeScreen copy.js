import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, ImageBackground } from 'react-native';
import { appColor } from '../assets/colors';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';

const CampModeScreen = () => {
    const navigation = useNavigation();

    const handleNewConsultation = () => {
        //setIsTouched(!isTouched);
        setTimeout(() => {
            
           navigation.navigate("RegistrationScreen");
           //   navigation.navigate("UserDetailsForm");
            // navigation.navigate("PatientWaitingList", { patientId: "PSTYUG01010119288", visitId: "3cf17b05-c4f3-4382-a972-9a871e30e032" });


        }, 500);
    }

    return (
        <ImageBackground
              source={require('../assets/homeBack.jpg')}
              style={styles.container}
            >
        
        <View style={styles.container}>
            <View style={styles.header}>

                <Image source={require('../assets/reach_home.png')} style={styles.logo} />
                <View style={styles.borderWrapper}>
                    <Text style={styles.title}>DIABETES AWARENESS WEEK</Text>
                </View>
            </View>

            <View style={styles.infoSection}>
                <View style={styles.row}>
                    <Text style={styles.label}>Location</Text>
                    <Text style={styles.detail}>Jubilee Hills, Hyderabad</Text>
                </View>
                <View style={styles.row}>
                    <Text style={styles.label}>Specialist Doctor</Text>
                    <Text style={styles.detail}>Dr. Meera Shenoy (Diabetes Specialist)</Text>
                </View>
                <View style={styles.row}>
                    <Text style={styles.label}>Timing</Text>
                    <Text style={styles.detail}>10:00 am to 5:00 pm</Text>
                </View>
                
                <Text style={styles.paymentStatus}>Paid</Text>
            </View>

            <TouchableOpacity style={styles.payNowContainer} onPress={handleNewConsultation}>
            <LinearGradient
    colors={['#458AA0', '#19323A']} // Gradient colors from dark to light blue
    start={{ x: 0, y: 0 }}
    end={{ x: 1, y: 0 }}
    style={styles.payNowButton}
  >
                <Text style={styles.payNowText}>Register now</Text>
                </LinearGradient>
            </TouchableOpacity>

            
        </View>
        </ImageBackground>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
       // backgroundColor: '#E0FAFF',
        padding: 20,
        justifyContent: 'space-between',
    },
    header: {
        marginTop: '20%',
        alignItems: 'center',
        //marginBottom: 4,
    },

    logo: {
        width: 250,
        height: 100,
        marginBottom: 30,
    },
    borderWrapper: {
        borderLeftWidth: 6, // Set border thickness
        borderRightWidth: 6,
        borderColor: '#2D4E77', // Border color
        borderRadius: 60, // Optional: rounded corners for the border
        padding: 10, // Padding inside the bordered area
        //marginBottom: 10, // Space between the title and next section
    },
    title: {
        padding: 10,
        fontSize: 45,
        alignItems: 'center',
        textAlign: 'center',
        fontWeight: 'bold',
        
        color: 'background: rgba(25, 50, 58, 1)',

    },
    infoSection: {

        width:'80%',
        //marginTop: 0,
        paddingVertical: 20,
        borderWidth: 3,
        borderRadius: 50,
        alignSelf:'center',
        //borderTopWidth: 1,
        borderColor: appColor,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,  // Add spacing between each row
        borderRightWidth: 0.1,
        borderLeftWidth: 0.1,
        borderBottomWidth: 3,
        paddingVertical: 10, 
        borderBottomLeftRadius: 50,
       borderBottomRightRadius: 50,
       borderColor: appColor,
          //borderBottomRightRadius: 20,
        
        
    },
    label: {
        fontSize: 32,
        fontWeight: 'bold',
        color: appColor,
        flex: 0.35,
        //paddingLeft:10,
        alignSelf: 'center',
        textAlign: 'center',
        alignItems:'center',
        // marginBottom: 5,
    },
    detail: {
        fontSize: 28,
        color: '#4C5D6F',
        margin:15,
        //marginBottom: 15,
        flex: 1,  // This allows the detail text to take up remaining space
        textAlign: 'center',
        alignItems:'center',
        flex: 0.65,
    },
    paymentStatus: {
        fontSize: 32,
        color: '#28A745',
        fontWeight: 'bold',
        marginTop: 10,
        textAlign:"center",
        alignSelf: 'center',
    },
    payNowContainer: {
        alignSelf: 'center',
        marginBottom: "10%",
        width: '100%',
      },
    payNowButton: {
        fontWeight: 'bold',
        fontSize:18,
        backgroundColor: appColor,
        width: '50%',
        paddingVertical: 10,
        borderRadius: 25,
        alignSelf: 'center',
        alignItems: 'center',
        justifyContent: 'center',
        
    },
    payNowText: {
        color: '#FFFFFF',
        fontSize: 32,
        fontWeight: 'bold',
    },
    footer: {
        alignItems: 'center',
        marginVertical: 20,
    },
    footerText: {
        fontSize: 14,
        color: '#6C7B8B',
    },
});

export default CampModeScreen;
