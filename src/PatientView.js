import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Dimensions, StyleSheet, View, TouchableOpacity, Text, FlatList, Alert } from "react-native";
import { clearReConsultationDetailsData, reConsultationDetailsList, } from "./store/slices/ReConsultationSlice";
import { ActivityIndicator } from "react-native-paper";
import { appColor } from "./assets/colors";
import FailureScreen from "./FailureScreen";
import { useNavigation } from "@react-navigation/native";
import { formatTotalTimeDate } from "./Utils";
import { clearPatientPaymentDetailsData, patientPaymentDetails } from "./store/slices/PatientPaymentDetailsSlice";
import AsyncStorage from "@react-native-async-storage/async-storage";
import checkNetworkConnectivity from "./utils/NetworkUtils";
import {t} from "i18next";
import LoadingScreen from "./Loading";

const PatientView = ({ route }) => {

  const navigation = useNavigation();
  const dispatch = useDispatch();
  const hasPackage = route?.params?.hasPackage;


  const reConsultation = useSelector((state) => state.reconsultationDetails.reConsultationData);
  const isLoading = useSelector((state) => state.reconsultationDetails.isLoading);
  const isSuccess = useSelector((state) => state.reconsultationDetails.isSuccess);
  const isError = useSelector((state) => state.reconsultationDetails.isError);
  const isFirstConsult = false;

  const paymentEnableDetails = useSelector((state) => state.patientPaymentDetails.patientPaymentDetailsData);
  const [isPaymentEnable, setIsPaymentEnable] = useState(false);



  useEffect(() => {

    const fetchData = async () => {

      if (route && route.params && route.params.patientId) {
        const isConnected = await checkNetworkConnectivity();
        if(!isConnected){
          Alert.alert(t("no_internet"), t("check_internet"));
          return;
        }
        await dispatch(patientPaymentDetails(route.params.patientId));

        await dispatch(reConsultationDetailsList(route.params.patientId));
      }
    };

    fetchData();

    return () => {
      // Dispatch clearProjectDetailsData to reset the state when the component is unmounted
      dispatch(clearPatientPaymentDetailsData());

      dispatch(clearReConsultationDetailsData());
    };

  }, []);

  useEffect(() => {
    console.log('paymentttt',paymentEnableDetails);

    if(paymentEnableDetails){
      setIsPaymentEnable(paymentEnableDetails.paymentApplicable);

    }

    return () => {
      // Dispatch clearProjectDetailsData to reset the state when the component is unmounted

    };

  }, [paymentEnableDetails]);

  const handleItemClick = async () => {

    const patientId = reConsultation.patientId;
    const dob = reConsultation.dateOfBirth;
    console.log("DOB:-", dob);
    const timestamp = Date.parse(dob);
    console.log("timestamp:-", timestamp);

  console.log("DOB Timestamp:", timestamp); // Print the timestamp for verification

  const formattedData = {
    ...reConsultation,
    dateOfBirth: timestamp, // Replace ISO date string with timestamp
  };
    await AsyncStorage.setItem('patientData', JSON.stringify(formattedData));

   if(isPaymentEnable){
    navigation.replace('ModeOfService',{isFirstConsult:isFirstConsult,patientId: patientId, hasPackage: hasPackage  });

   }else{
    await AsyncStorage.setItem("Vitals", JSON.stringify(false));

    navigation.navigate('PreliminaryHealthQue', { isFirstConsult, patientId });

   }
  };
   const convertCmToFeetInches = (cm) => {
    if (!cm) return { feet: 0, inches: 0 };

    const totalInches = parseFloat(cm) * 0.393701;
    const feet = Math.floor(totalInches / 12);
    const inches = Math.round(totalInches % 12);
    return `${feet} ft ${inches} in`;
};


  return (
    <View style={styles.container}>
      {isLoading ? (
        <LoadingScreen text="loading" />
      ) : isError ? (
        <FailureScreen onTryAgain={() => { }} />
      ) : reConsultation ? (
        <View style={{marginTop:20}}>

          <TouchableOpacity
            style={styles.reconsultBtn} onPress={handleItemClick}>

            <Text style={{ color: 'white', fontSize: 20, fontWeight: 'bold', textAlign: 'center' }}>{t("re_consult")}</Text>
          </TouchableOpacity>

          <FlatList
            data={reConsultation.visits}
            renderItem={({ item }) => (
              <View style={styles.card} key={item.id}>
                <View style={styles.innerCard}>
                  <View >
                    <Text style={{ textAlign: 'right', color: 'blue', margin: '2%' }}>Visit Date: {formatTotalTimeDate(item.visitedAt)}</Text>

                    <Text style={styles.healthDetailsTitle}>Vitals Details:</Text>
                    <View style={styles.titleContainer}>
                      <Text style={styles.title}>Blood Pressure</Text>
                      <Text style={styles.colon}>: </Text>
                      <Text style={styles.itemTitle}>
                        {item.vitalSigns && item.vitalSigns.bloodPressure ? `${item.vitalSigns.bloodPressure} mmHg` : '_'}
                      </Text>
                    </View>
                    <View style={styles.titleContainer}>
                      <Text style={styles.title}>Heart Rate</Text>
                      <Text style={styles.colon}>: </Text>
                      <Text style={styles.itemTitle}>
                        {item.vitalSigns && item.vitalSigns.heartRate ? `${item.vitalSigns.heartRate} bpm` : '-'}
                      </Text>
                    </View>
                    <View style={styles.titleContainer}>
                      <Text style={styles.title}>Temperature</Text>
                      <Text style={styles.colon}>: </Text>
                      <Text style={styles.itemTitle}>
                        {item.vitalSigns && item.vitalSigns.temperature ? `${((item.vitalSigns.temperature * 9) / 5+32).toFixed(1)} °F ` : '-'}
                      </Text>
                    </View>
                    <View style={styles.titleContainer}>
                      <Text style={styles.title}>Height</Text>
                      <Text style={styles.colon}>: </Text>
                      <Text style={styles.itemTitle}>
                        {item.vitalSigns && item.vitalSigns.heightCm ? convertCmToFeetInches(item.vitalSigns.heightCm) : '-'}
                      </Text>
                    </View>
                    <View style={styles.titleContainer}>
                      <Text style={styles.title}>Weight</Text>
                      <Text style={styles.colon}>: </Text>
                      <Text style={styles.itemTitle}>
                        {item.vitalSigns && item.vitalSigns.weightKg ? `${item.vitalSigns.weightKg} kg` : '-'}
                      </Text>
                    </View>
                    <View style={styles.titleContainer}>
                      <Text style={styles.title}>BMI</Text>
                      <Text style={styles.colon}>: </Text>
                      <Text style={styles.itemTitle}>
                        {item.vitalSigns && item.vitalSigns.bodyMassIndex ? `${item.vitalSigns.bodyMassIndex} ` : '-'}
                      </Text>
                    </View>
                    <View style={styles.titleContainer}>
                      <Text style={styles.title}>SPO2 Percentage</Text>
                      <Text style={styles.colon}>: </Text>
                    <Text style={styles.itemTitle}>
                       {item.vitalSigns && item.vitalSigns.spo2Percentage ? `${item.vitalSigns.spo2Percentage}%` : '-'}
                      </Text>
                    </View>


                    <View style={styles.titleContainer}>
                      <Text style={styles.title}>Glucose</Text>
                      <Text style={styles.colon}>: </Text>
                      <Text style={styles.itemTitle}>
                        {item.vitalSigns && item.vitalSigns.randomBloodSugar ? `${item.vitalSigns.randomBloodSugar}mg/dL` : '-'}
                      </Text>
                    </View>
                    <Text style={styles.healthDetailsTitle}>Preliminary Health Details</Text>

                    <View style={styles.titleContainer}>
                       <Text style={styles.title2}>Pregnant</Text>
                      <Text style={styles.colon2}>: </Text>
                      <Text style={styles.itemTitle2}>{item.healthProfile && item.healthProfile.pregnant ? item.healthProfile.pregnant : '-'}</Text>
                      <Text style={styles.title2}>Smoking</Text>
                      <Text style={styles.colon2}>: </Text>
                      <Text style={styles.itemTitle2}>{item.healthProfile && item.healthProfile.smoking ? item.healthProfile.smoking : '-'}</Text>
                    </View>

                    <View style={styles.titleContainer}>
                      <Text style={styles.title2}>Drinking Alcohol</Text>
                      <Text style={styles.colon2}>: </Text>
                      <Text style={styles.itemTitle2}>{item.healthProfile && item.healthProfile.drinkingAlcohol ? item.healthProfile.drinkingAlcohol : '-'}</Text>
                      <Text style={styles.title2}>Taking Medications</Text>
                      <Text style={styles.colon2}>: </Text>
                      <Text style={styles.itemTitle2}>{item.healthProfile && item.healthProfile.takingMedications ? item.healthProfile.takingMedications : '-'}</Text>

                    </View>

                    <View style={styles.titleContainer}>
                      <Text style={styles.title2}>Allergies</Text>
                      <Text style={styles.colon2}>: </Text>
                      <Text style={styles.itemTitle2}>{item.healthProfile && item.healthProfile.allergies ? item.healthProfile.allergies : '-'}</Text>
                    </View>

                    <View style={styles.titleContainer}>
                      <Text style={styles.title2}>Having Surgery</Text>
                      <Text style={styles.colon2}>: </Text>
                      <Text style={styles.itemTitle2}>{item.healthProfile && item.healthProfile.havingSurgery ? item.healthProfile.havingSurgery : '-'}</Text>
                    </View>

                    <Text style={styles.healthDetailsTitle}>Emergency Contact Details:</Text>
                    <View style={styles.titleContainer}>
                      <Text style={styles.title}>First Name </Text>
                      <Text style={styles.colon}>: </Text>
                      <Text style={styles.itemTitle}>
                        {reConsultation.emergencyFirstName  ? `${reConsultation.emergencyFirstName} ` : '-'}
                      </Text>
                    </View>
                    <View style={styles.titleContainer}>
                      <Text style={styles.title}>Last Name</Text>
                      <Text style={styles.colon}>: </Text>
                      <Text style={styles.itemTitle}>
                      {reConsultation.emergencyLastName  ? `${reConsultation.emergencyLastName} ` : '-'}
                      </Text>
                    </View>

                    <View style={styles.titleContainer}>
                      <Text style={styles.title}>Mobile Number</Text>
                      <Text style={styles.colon}>: </Text>
                      <Text style={styles.itemTitle}>
                      {reConsultation.emergencyContactNumber  ? `${reConsultation.emergencyContactNumber} ` : '-'}
                      </Text>
                    </View>
                    <View style={styles.titleContainer}>
                      <Text style={styles.title}>Relation</Text>
                      <Text style={styles.colon}>: </Text>
                      <Text style={styles.itemTitle}>
                      {reConsultation.emergencyRelation  ? `${reConsultation.emergencyRelation} ` : '-'}
                      </Text>
                    </View>

                  </View>
                </View>
              </View>
            )}
            keyExtractor={(item) => (item.id ? item.id.toString() : null)}
          />

        </View>
      ) : (
        <Text>No data available</Text>
      )}


    </View>

  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
    justifyContent:'center',
    alignItems:'center'
  },
  search: {
    borderRadius: 10,
    borderWidth: 1.5,
    width: Dimensions.get('window').width - 50,
    height: 50,
    alignItems: 'center',
    borderColor: appColor,
    flexDirection: 'row',
    marginTop: 20,

  },
  searchIcon: {
    borderRadius: 10,
    width: '20%',
    height: 50,
    backgroundColor: appColor,
    alignItems: 'center',
    justifyContent: 'center',

  },
  input: {
    flex: 1,
    paddingHorizontal: 10,
    fontSize: 16,
    color: 'black'
  },
  listContainer: {
    flex: 1,
    marginTop: 20,
    width: '100%',
  },
  card: {
    borderRadius: 8,
    borderColor: appColor,
    borderWidth: 2,
    elevation: 3,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 1, height: 1 },
    shadowColor: 'black',
    shadowOpacity: 0.3,
    width: Dimensions.get('window').width - 50,
    backgroundColor: appColor,
    marginTop: '5%'
  },
  innerCard: {
    margin: '2%',
    backgroundColor: 'white',
    borderTopLeftRadius: 30,
    borderBottomRightRadius: 30,
    padding: 10
  },

  titleContainer: {
    flexDirection: 'row',
    marginBottom: 6,
    width: '100%'
  },
  title: {
    fontSize: 15,
    fontWeight: 'bold',
    width: '40%',
    color: 'black',
    marginStart: '2%'

  },
  colon: {
    width: '8%',
    color: 'black'
  },
  itemTitle: {
    fontSize: 13,
    marginLeft: 4,
    width: '50%',
    color: 'black'
  },
  scannerContainer: {
    backgroundColor: appColor,
    borderRadius: 25,
    height: '9%',
    padding: '2%',
    width: '50%',
    marginBottom: '5%',

  },
  arrowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  arrow: {
    fontSize: 20,
    color: 'white',
  },
  bloodGlucoseContainer: {
    borderRadius: 5, // Add this line to give radius to the Blood Glucose section
    overflow: 'hidden', // Use overflow: 'hidden' to clip the border-radius
    backgroundColor: appColor, // Optional background color for the content area
    padding: 8,
    marginTop: 5,
    width: '100%'
  },
  title2: {
    fontSize: 15,
    fontWeight: 'bold',
    width: '30%',
    marginStart: '2%',
    color: 'black'
  },
  colon2: {
    width: '5%',
    color: 'black',
  },
  itemTitle2: {
    fontSize: 13,
    width: '10%',
    color: 'black'
  },
  vitalBox: {
    fontSize: 13,
    width: '15%',
    color: 'black'
  },
  preliminaryHealthContainer: {
    marginTop: '2%',
    padding: 3,
    backgroundColor: 'white',
    borderRadius: 8,
    borderColor: appColor,
    borderWidth: 2,
    elevation: 3,
    shadowOffset: { width: 1, height: 1 },
    shadowColor: 'black',
    shadowOpacity: 0.3,

  },
  inputTitleContainer: {
    flexDirection: 'row',
    height: 50,
    marginTop: '3%'
  },
  formTitleIcon: {
    width: '10%',
    height: '70%',
    marginRight: '3%'
  },
  healthDetailsTitle: {
    alignSelf: 'center',
    color: appColor,
    fontWeight: 'bold',
    fontSize: 16,
    margin: '2%',
    marginBottom: '5%',
    textDecorationLine: 'underline'
  },
  reconsultBtn :
  { backgroundColor: appColor,
    borderRadius: 20,
    alignSelf: 'center',
    justifyContent:'center',
    height: '5%',
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 3,
    elevation: 5,
     }
})
export default PatientView;
