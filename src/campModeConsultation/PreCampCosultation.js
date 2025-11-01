import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useRef } from 'react';
import { View,  StyleSheet, ImageBackground} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useGlowAnimation, GlowButton } from '../utils/GlowButton';

const PreCamponsultation = ( ) => {
    const navigation =useNavigation();
  const { t, i18n } = useTranslation();    
      const connectButton = useGlowAnimation();
      const  followUpButton  = useGlowAnimation();
  return (
    <ImageBackground
    source={require('../assets/homeBack.jpg')}
    style={styles.container}
    >
      <View style={styles.buttonContainer}>
        <GlowButton
            text="Connect"
            animation={connectButton}
            callback={() => navigation.navigate("VitalPatientComponent", {isCampMode: true })}
        />
        <GlowButton
            text="Sign - UP"
            animation={followUpButton}
            callback={() => navigation.navigate("UserDetailsForm", {isCampMode: true })}
        />
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  buttonContainer: {
    marginBottom: 35,
    alignItems: "center",
    justifyContent: "center",
    borderColor: "rgba(5, 126, 207, 0.4)",
    width: "48%",
  },
});

export default PreCamponsultation;
