import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Dimensions, StyleSheet, TextInput, View, TouchableOpacity, Text, Image, FlatList, Alert } from "react-native";
import { ActivityIndicator } from "react-native-paper";
import { appColor } from "./assets/colors";
import FailureScreen from "./FailureScreen";
import { useNavigation } from "@react-navigation/native";
//import { clearPatientListData, patientList } from "./store/slices/PatientListSlice";
import { vitalPatientsList, clearPatientListData } from "./store/slices/VitalPatientListSlice";
import { formatDate } from "./Utils";
import FastImage from 'react-native-fast-image';
import NoDataFound from "./NoDataFound";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {imageServerUrl, isForMobile} from "./assets/constants";
import checkNetworkConnectivity from "./utils/NetworkUtils";
import {t} from "i18next";
import LoadingScreen from "./Loading";
import SearchUsersLottie from "./components/SearchUsersLottie";

const VitalPatientComponent = ({ route, item }) => {

  const navigation = useNavigation();
  const dispatch = useDispatch();
  const [searchPatient, setSearchPatient] = useState();
  const [isBackground, setIsBackground] = useState(true);
  const [scannedResult, setScannedResult] = useState(null);
  const [isFaceNotFound, setIsFaceNotFound] = useState(false);


  const patientsList = useSelector((state) => state.vitalPatientsList.vitalPatientsList);
  console.log('patientsList 123', patientsList);
//   const patientsList = useSelector((state) => state.vitalPatientsList.patientsList);
  const isLoading = useSelector((state) => state.vitalPatientsList.isLoading);
  const isSuccess = useSelector((state) => state.vitalPatientsList.isSuccess);
  const isError = useSelector((state) => state.vitalPatientsList.isError);
  const isFirstConsult = false;
  const isCampMode = route.params?.isCampMode || false;



  const handleSearch = async () => {
     console.log('search value',searchPatient);
    const isConnected = await checkNetworkConnectivity();
    if(!isConnected){
      Alert.alert(t("no_internet"), t("check_internet"));
      return;
    }
     if(searchPatient) {
      const searchValue=searchPatient;

      await dispatch(clearPatientListData());
      if (isBackground) {
        setIsBackground(false);
      }
      await dispatch(vitalPatientsList({searchValue, isCampMode}))
      setIsClick(true);
     }else{
      Alert.alert(
        t('input_required'),
          t('input_info'),
        [
          { text: t('OK') },
        ],
        { cancelable: false }
      );
       }


  }
  useEffect(() => {
    const fetchData = async () => {
        try {
            const bloodPressure = await AsyncStorage.getItem('modelName');
            const glucoseDeviceId = await AsyncStorage.getItem('glucoseDeviceId');
            const spO2DeviceId = await AsyncStorage.getItem('spO2DeviceId');
            const weightScaleDeviceId = await AsyncStorage.getItem('weightScaleDeviceId');
            const temperatureDeviceId = await AsyncStorage.getItem('temperatureDeviceId');

          //  console.log('devices',bloodPressure,glucoseDeviceId);
            if (!bloodPressure || !glucoseDeviceId ||!spO2DeviceId ||!weightScaleDeviceId || !temperatureDeviceId) {
                Alert.alert(
                    t('missing_devices'),
                    t('device_add_alert'),
                    [
                        {
                            text: t('OK'),
                            onPress: () => navigation.goBack(),
                        },
                    ],
                    { cancelable: false }
                );
            }
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };
    if(!isForMobile){
     //fetchData();

    }
}, [navigation]);


  useEffect(() => {
    if (route && route.params && route.params.onScanSuccess) {
      const scannedData = route.params.onScanSuccess;
      // Handle the scanned data, for example, dispatch an action
      handleScanSuccess(scannedData);
    }
  }, [route]);

  const handleScanSuccess = async (patientId) => {
    await dispatch(vitalPatientsList(patientId))
    setScannedResult(patientId);
  }

  const handleScan = () => {
    if (isBackground) {
      setIsBackground(false);
    }
    dispatch(clearPatientListData());
    navigation.navigate('Scan', { onScanSuccess: handleScanSuccess })

  }

  const handleFaceDetection = () => {
    if (isBackground) {
      setIsBackground(false);
    }
     dispatch(clearPatientListData());
     navigation.navigate('FaceDetectionCamera',{onCapture : handleFaceImage,
      targetScreen:"VitalPatientComponent"
    })
  }

  const handleFaceImage = async(patientId) =>{
    const searchValue=null;
    const patientIds=patientId;
    if(patientIds){
      await dispatch(vitalPatientsList({patientIds,searchValue}))
    }else{
      setIsFaceNotFound(true);
    }
    // console.log("face detected:", imageUri);

  }


  useEffect(() => {
    return () => {
      // Dispatch clearProjectDetailsData to reset the state when the component is unmounted
      dispatch(clearPatientListData());
    };

  }, []);



  const handleReconsultView = (item) => {
    navigation.navigate('ModeOfService',{isFirstConsult:true ,patientId: item.patientId, visitId: item.visitId, isOnlyConsultation:true, isCampMode, hasPackage: item.hasPackage });


    //navigation.navigate('PatientView', { patientId: item.patientId });
  }
  return (
    <View style={styles.container}>

      <View style={styles.search}>
        <TextInput
          style={styles.input}
          placeholder={t("search_patient")}
          value={searchPatient}
          placeholderTextColor={appColor}
          onChangeText={(text) => setSearchPatient(text.trim())}
        />
          <TouchableOpacity style={styles.searchIcon} onPress={handleSearch}>

        <View style={styles.searchButton}>
            <Image style={{ width: 35, height: 35 }} source={require('./assets/search.png')} />
        </View>
        </TouchableOpacity>
      </View>

      {isBackground ? (
        <View style={{ width: '100%', height: '70%', alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: '60%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center' }}>
            {/* <Image style={{ width: '100%', height: '100%', resizeMode: 'contain' }} source={require('./assets/doctor-visit.png')} /> */}
            <SearchUsersLottie name='search' size={370} playing={true} />
            
            <Text style={{ color: appColor, fontSize: 25, fontWeight: 'bold', marginTop: 25, textAlign:'center' }}>
              {t("reconsult_doctor")}
            </Text>
          </View>
        </View>
      ) : null}


      {isLoading ? (
        <LoadingScreen text="loading" />

      

      ) : isError ? (
        <FailureScreen onTryAgain={() => { navigation.goBack()}} />
      ) :  patientsList.length !== 0 ? (
        <FlatList
          data={patientsList}
          keyExtractor={(item) => (item.id ? item.id.toString() : Math.random().toString())}
          //  onEndReached={handleEndReached}
          //  onEndReachedThreshold={0.2}
          //  onEndReached={handleEndReached}
          //  onEndReachedThreshold={0.2}
          // inverted   // flatList display in reverse order
          ListFooterComponent={() => (isLoading ? <LoadingFooter /> : null)}
          ListHeaderComponent={() => <View style={{ height: 1 }} />}


          renderItem={({ item }) => (

            <TouchableOpacity onPress={() => handleReconsultView(item)} >

              <View style={styles.card} key={item.id}>

                <View style={styles.innerCard}>

                  <View style={{ flexDirection: 'row', width:'100%',height:150, marginBottom:20}}>

                    <FastImage
                      source={{ uri: `${imageServerUrl}${item.profilePicture}` }}
                      style={{ width: 150, height: 150, borderRadius:55 }}
                      placeholder={{uri :'./assets/profile.png'}}
                    />

                  </View>

                  <View style={styles.titleContainer}>
                    <Text style={styles.title}>Patient ID </Text>
                    <Text style={styles.colon}>: </Text>
                    <Text style={styles.itemTitle}>{item.patientId}</Text>
                  </View>
                  <View style={styles.titleContainer}>
                    <Text style={styles.title}>First Name </Text>
                    <Text style={styles.colon}>: </Text>
                    <Text style={styles.itemTitle}>{item.firstName}</Text>
                  </View>
                  <View style={styles.titleContainer}>
                    <Text style={styles.title}>Last Name </Text>
                    <Text style={styles.colon}>: </Text>
                    <Text style={styles.itemTitle}>{item.lastName}</Text>
                  </View>
                  <View style={styles.titleContainer}>
                    <Text style={styles.title}>Date of Birth </Text>
                    <Text style={styles.colon}>: </Text>
                    <Text style={styles.itemTitle}>{formatDate(item.dateOfBirth)}</Text>
                  </View>
                  <View style={styles.titleContainer}>
                    <Text style={styles.title}>Gender </Text>
                    <Text style={styles.colon}>: </Text>
                    <Text style={styles.itemTitle}>{item.gender}</Text>
                  </View>
                  <View style={styles.titleContainer}>
                    <Text style={styles.title}>Contact Number </Text>
                    <Text style={styles.colon}>: </Text>
                    <Text style={styles.itemTitle}>{item.contactNumber}</Text>
                  </View>

                </View>
              </View>
            </TouchableOpacity>
          )}
        />

      ) :(!isBackground && ((patientsList.length === 0 && isSuccess) || isFaceNotFound )? (

        <NoDataFound/>
      ) : null)}

  
    {/* Scanner symbol added below the FlatList */}
     <View style={styles.scannerContainer}>
        <TouchableOpacity style={{ flex: 1, flexDirection: 'row',backgroundColor: appColor, 
           height: '100%',width:"45%",justifyContent:"center",alignItems:"center",padding: '2%',borderRadius:25

}}
          onPress={handleScan}>
          <Image style={{ width: 30, height: 30 }} source={require('./assets/qr-icon.png')} />
          <Text style={{ color: 'white', marginStart: '10%', fontSize: 18 }}>Scan QR </Text>
        </TouchableOpacity>
        <TouchableOpacity style={{flex: 1, flexDirection: 'row',backgroundColor: appColor, 
           height: '100%',width:"45%",justifyContent:"center",alignItems:"center",padding: '2%',borderRadius:25,marginStart:20 }}
          onPress={handleFaceDetection}>
          <Image style={{ width: 30, height: 30 }} source={require('./assets/camera_icon.png')} />
          <Text style={{ color: 'white', marginStart: '10%', fontSize: 18 }}>Camera </Text>
        </TouchableOpacity>
      </View>
      
    </View>

  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
    alignItems: 'center',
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
    padding: 10,
    alignItems:'center',
    justifyContent:'center'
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
    alignItems: 'center',
     justifyContent: 'center',
    flexDirection:"row",
    borderRadius: 25,
    height: '10%',
    padding: '2%',
    width: '90%',
    marginBottom: '5%',
    position: 'absolute',  // This makes it position itself relative to the parent
    bottom: 0,  // Fixes it to the bottom of the screen
    // Centers it horizontally (50% width and left at 25% places it in the center)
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
  },
})
export default VitalPatientComponent;
