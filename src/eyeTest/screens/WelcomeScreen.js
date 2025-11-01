// EyeTestKiosk/screens/WelcomeScreen.js
import React, {useMemo} from 'react';
import {
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import {styles} from '../styles';
import SelectableRow from '../components/SelectableRow';
import PrimaryButton from '../components/PrimaryButton';
import {
  sanitizeName,
  sanitizeAge,
  sanitizePhone,
  toInt,
} from '../utils/validation';
import {s} from '../../checkList/responsive';
const {height: screenHeight, width: screenWidth} = Dimensions.get('window');

const WelcomeScreen = ({patientData, updatePatientData, nextScreen}) => {
  const canProceedWelcome = useMemo(() => {
    if (patientData.isNewPatient === true) {
      return (
        sanitizeName(patientData.name).length >= 2 &&
        toInt(patientData.age) !== null &&
        sanitizePhone(patientData.phone).length >= 10
      );
    }
    if (patientData.isNewPatient === false) {
      return (
        (patientData.patientId && patientData.patientId.trim().length >= 3) ||
        sanitizePhone(patientData.phone).length >= 10
      );
    }
    return false;
  }, [patientData]);

  return (
    <ScrollView contentContainerStyle={styles.centerScreen}>
      <View style={styles.card}>
        <View style={styles.centerHeader}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              paddingBottom: screenWidth * 0.05,
            }}>
            <Text style={styles.appTitle}>VISION TEST</Text>
          </View>
          <Image
            source={require('../../assets/eyeTest.png')}
            style={{
              width: screenWidth * 0.76,
              height: screenHeight * 0.23,
              marginTop: screenWidth * 0.0321,
              borderRadius: screenHeight * 0.01,
            }}
          />
        </View>

        {/* <View style={{ gap: 12 }}>
          <SelectableRow
            active={patientData.isNewPatient === true}
            onPress={() => updatePatientData('isNewPatient', true)}
            icon="user"
            iconColor="#2563eb"
            title="New Patient"
            subtitle="Create a new patient record"
          />
          <SelectableRow
            active={patientData.isNewPatient === false}
            onPress={() => updatePatientData('isNewPatient', false)}
            icon="clipboard"
            iconColor="#16a34a"
            title="Existing Patient"
            subtitle="Search by Patient ID or Phone"
          />
        </View> */}

        {/* {patientData.isNewPatient !== null && ( */}
        {/* <View style={{ marginTop: 16 }}> */}
        {/* {patientData.isNewPatient ? ( */}
        {/* <> 
                <TextInput
                  placeholder="Full Name"
                  placeholderTextColor="#9ca3af"
                  value={patientData.name}
                  onChangeText={t => updatePatientData('name', sanitizeName(t))}
                  style={styles.input}
                  autoComplete="name"
                  textContentType="name"
                  autoCapitalize="words"
                  returnKeyType="next"
                  maxLength={80}
                />
                <View style={styles.rowGap}>
                  <TextInput
                    placeholder="Age (years)"
                    placeholderTextColor="#9ca3af"
                    keyboardType="number-pad"
                    inputMode="numeric"
                    value={patientData.age}
                    onChangeText={t => updatePatientData('age', sanitizeAge(t))}
                    style={[styles.input, styles.flex1]}
                    returnKeyType="next"
                    maxLength={3}
                  />
                  <TextInput
                    placeholder="Phone Number"
                    placeholderTextColor="#9ca3af"
                    keyboardType="phone-pad"
                    inputMode="tel"
                    value={patientData.phone}
                    onChangeText={t => updatePatientData('phone', sanitizePhone(t))}
                    style={[styles.input, styles.flex1]}
                    autoComplete="tel"
                    textContentType="telephoneNumber"
                    returnKeyType="done"
                    maxLength={15}
                  />
                </View>
              </>
            ) : (
              
              <TextInput
                placeholder="Enter Patient ID or Phone Number"
                placeholderTextColor="#9ca3af"
                value={patientData.patientId}
                onChangeText={t => updatePatientData('patientId', t.trim())}
                style={[styles.input]}
                autoCapitalize="characters"
                returnKeyType="done"
                maxLength={40}
              />
            )}
          </View>
        )}
          */}

        {patientData.isNewPatient !== null && (
          <>
            <TouchableOpacity
              onPress={nextScreen}
              disabled={!canProceedWelcome}
              style={{marginTop: '10%', alignItems: 'center'}}>
              <Image
                source={require('../../assets/touch.png')}
                style={{width: screenWidth * 0.41, height: screenWidth * 0.41}}
              />
            </TouchableOpacity>
          </>
        )}
      </View>
    </ScrollView>
  );
};

export default WelcomeScreen;
