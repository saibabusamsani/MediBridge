import React, {useEffect, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {
  Dimensions,
  StyleSheet,
  TextInput,
  View,
  TouchableOpacity,
  Text,
  Image,
  Alert,
  FlatList,
} from 'react-native';
import {appColor} from './assets/colors';
import FailureScreen from './FailureScreen';
import {useNavigation} from '@react-navigation/native';
import {formatDate} from './Utils';
import FastImage from 'react-native-fast-image';
import NoDataFound from './NoDataFound';
import {imageServerUrl} from './assets/constants';
import checkNetworkConnectivity from './utils/NetworkUtils';
import {t} from 'i18next';
import LoadingScreen from './Loading';
import {
  aiRegisteredPatient,
  clearAiRegisteredPatientData,
} from './store/slices/AiPatientRegisteredSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SearchUsersLottie from './components/SearchUsersLottie';

const AiRegisteredPatientsScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const [searchPatient, setSearchPatient] = useState();
  const [isBackground, setIsBackground] = useState(true);
  const [isFaceNotFound, setIsFaceNotFound] = useState(false);

  const patientsList = useSelector(
    state => state.aiRegisteredPatient.aiRegisteredPatientData,
  );
  const isLoading = useSelector(state => state.aiRegisteredPatient.isLoading);
  const isSuccess = useSelector(state => state.aiRegisteredPatient.isSuccess);
  const isError = useSelector(state => state.aiRegisteredPatient.isError);

  const handleSearch = async () => {
    const isConnected = await checkNetworkConnectivity();
    if (!isConnected) {
      Alert.alert(t('no_internet'), t('check_internet'));
      return;
    }
    if (searchPatient) {  
      await dispatch(clearAiRegisteredPatientData());
      setIsBackground(false);
      await dispatch(aiRegisteredPatient({searchValue:searchPatient}));
    } else {
      Alert.alert(t('input_required'), t('input_info'), [{text: t('OK')}], {
        cancelable: false,
      });
    }
  };
  const handleFaceDetection = () => {
    if (isBackground) {
      setIsBackground(false);
    }
    dispatch(clearAiRegisteredPatientData());
    navigation.navigate('FaceDetectionCamera', {
      onCapture: handleFaceImage,
      targetScreen: 'AiRegisteredPatientsScreen',
    });
  };

  const handleFaceImage = async patientId => {
    if (patientId) {
      await dispatch(aiRegisteredPatient(patientId));
    } else {
      setIsFaceNotFound(true);
    }
  };

  useEffect(() => {
    return () => {
      dispatch(clearAiRegisteredPatientData());
    };
  }, []);

  const handleReconsultView = async response => {
    const dob = response.dateOfBirth;

     console.log("DOB:-", dob);
     const timestamp = Date.parse(dob);
     console.log("timestamp:-", timestamp);
 
   console.log("DOB Timestamp:", timestamp); // Print the timestamp for verification
 
   const formattedData = {
     ...response,
     dateOfBirth: timestamp, // Replace ISO date string with timestamp
   };
     await AsyncStorage.setItem('patientData', JSON.stringify(formattedData));
    // navigation.navigate('PatientView', {patientId: item.patientId});
    navigation.replace('ModeOfService', { isFirstConsult: true, patientId: response.patientId, hasPackage: response.hasPackage });

  };

  return (
    <View style={styles.container}>
      <View style={styles.search}>
        <TextInput
          style={styles.input}
          placeholder={t('search_patient')}
          value={searchPatient}
          placeholderTextColor={appColor}
          onChangeText={text => setSearchPatient(text.trim())}
        />
        <TouchableOpacity style={styles.searchIcon} onPress={handleSearch}>
          <View style={styles.searchButton}>
            <Image
              style={{width: 35, height: 35}}
              source={require('./assets/search.png')}
            />
          </View>
        </TouchableOpacity>
      </View>

      {isBackground ? (
        <View
          style={{
            width: '100%',
            height: '70%',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <View
            style={{
              width: '60%',
              aspectRatio: 1,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            {/* <Image
              style={{width: '100%', height: '100%', resizeMode: 'contain'}}
              source={require('./assets/doctor-visit.png')}
            /> */}
              {/* <Image style={{ width: '100%', height: '100%', resizeMode: 'contain' }} source={require('./assets/doctor-visit.png')} /> */}
            <SearchUsersLottie name='search' size={370} playing={true} />
            <Text
              style={{
                color: appColor,
                fontSize: 25,
                fontWeight: 'bold',
                marginTop: 25,
                textAlign: 'center',
              }}>
              {t('consult-doctor')}
            </Text>
          </View>
        </View>
      ) : null}

      {isLoading ? (
        <LoadingScreen text="loading" />
      ) : isError ? (
        <FailureScreen
          onTryAgain={() => {
            navigation.goBack();
          }}
        />
      ) : patientsList.length !== 0 ? (
        <FlatList
          data={patientsList}
          keyExtractor={item =>
            item.id ? item.id.toString() : Math.random().toString()
          }
          //  onEndReached={handleEndReached}
          //  onEndReachedThreshold={0.2}
          //  onEndReached={handleEndReached}
          //  onEndReachedThreshold={0.2}
          // inverted   // flatList display in reverse order
          ListFooterComponent={() => (isLoading ? <LoadingFooter /> : null)}
          ListHeaderComponent={() => <View style={{height: 1}} />}
          renderItem={({item}) => (
            <TouchableOpacity onPress={() => handleReconsultView(item)}>
              <View style={styles.card} key={item.id}>
                <View style={styles.innerCard}>
                  <View
                    style={{
                      flexDirection: 'row',
                      width: '100%',
                      height: 150,
                      marginBottom: 20,
                    }}>
                    <FastImage
                      source={{uri: `${imageServerUrl}${item.profilePicture}`}}
                      style={{width: 150, height: 150, borderRadius: 55}}
                      placeholder={{uri: './assets/profile.png'}}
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
                    <Text style={styles.itemTitle}>
                      {formatDate(item.dateOfBirth)}
                    </Text>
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
      ) : !isBackground &&
        ((patientsList.length === 0 && isSuccess) || isFaceNotFound) ? (
        <NoDataFound />
      ) : null}

      {/* Only the Face Detection Button remains */}
      <View style={styles.scannerContainer}>
        <TouchableOpacity
          style={{
            flex: 1,
            flexDirection: 'row',
            backgroundColor: appColor,
            height: '100%',
            width: '90%',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '2%',
            borderRadius: 25,
          }}
          onPress={handleFaceDetection}>
          <Image
            style={{width: 30, height: 30}}
            source={require('./assets/camera_icon.png')}
          />
          <Text style={{color: 'white', marginStart: '10%', fontSize: 18}}>
            Face Detection
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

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
    marginTop: 100,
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
    color: 'black',
  },
  card: {
    borderRadius: 8,
    borderColor: appColor,
    borderWidth: 2,
    elevation: 3,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: {width: 1, height: 1},
    shadowColor: 'black',
    shadowOpacity: 0.3,
    width: Dimensions.get('window').width - 50,
    backgroundColor: appColor,
    marginTop: '5%',
  },
  innerCard: {
    margin: '2%',
    backgroundColor: 'white',
    borderTopLeftRadius: 30,
    borderBottomRightRadius: 30,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleContainer: {
    flexDirection: 'row',
    marginBottom: 6,
    width: '100%',
  },
  title: {
    fontSize: 15,
    fontWeight: 'bold',
    width: '40%',
    color: 'black',
    marginStart: '2%',
  },
  colon: {
    width: '8%',
    color: 'black',
  },
  itemTitle: {
    fontSize: 13,
    marginLeft: 4,
    width: '50%',
    color: 'black',
  },
  scannerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    borderRadius: 25,
    height: '10%',
    padding: '2%',
    width: '90%',
    marginBottom: '5%',
    position: 'absolute',
    bottom: 0,
  },
});
export default AiRegisteredPatientsScreen;
