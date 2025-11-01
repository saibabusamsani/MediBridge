import React, { useCallback, useEffect,useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    StyleSheet,
    TextInput,
    View,
    TouchableOpacity,
    Image,
    Alert,
    FlatList,
    StatusBar,
} from 'react-native';
import { appColor } from '../assets/colors';
import FailureScreen from '../FailureScreen';
import { useNavigation } from '@react-navigation/native';
import NoDataFound from '../NoDataFound';
import checkNetworkConnectivity from '../utils/NetworkUtils';
import { t } from 'i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { h, mt,pl,s, w } from '../checkList/responsive';
import BackgroundImage from './BackgroundImage';
import LoadingScreen from '../Loading';
import { aiRegisteredPatient, clearAiRegisteredPatientData } from '../store/slices/AiPatientRegisteredSlice';
import Patientcard from './Patientcard';
import { isForMobile } from '../assets/constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

const MedibuddyScreen = () => {

  const navigation = useNavigation();
  const dispatch = useDispatch();
  const [searchValue, setSearchValue] = useState("");
  const [isBackground, setIsBackground] = useState(true);
  const [editingCardId, setEditingCardId] = useState(null);
  const [barCodeMap, setBarCodeMap] = useState({});

  const { isLoading, isError, isSuccess, aiRegisteredPatientData: patientsList } = useSelector(state => state.aiRegisteredPatient);
  const isMedibuddyClient = useSelector(state => state.permission.medibuddyEnabled);


  console.log("medibuddy patient list :",patientsList);
 const handleSearch = async () => {
    const isConnected = await checkNetworkConnectivity();
    if (!isConnected) {
      Alert.alert(t('no_internet'), t('check_internet'));
      return;
    }
    if (searchValue) {
      await dispatch(clearAiRegisteredPatientData());
      setIsBackground(false);
      await dispatch(aiRegisteredPatient({searchValue,isMedibuddyClient}));
    } else {
      Alert.alert(t('input_required'), t('input_info'), [{text: t('OK')}], {
        cancelable: false,
      });
    }
  };
   
    useEffect(() => {
      return () => {
        dispatch(clearAiRegisteredPatientData());
      };
    }, []);

  const handleReconsultView = useCallback(async (patient) => {
  
    if(!barCodeMap[patient.id])
    {
       Alert.alert(t('data_missing'),t("barcode_alert"), [{text: t('OK')}], {
            cancelable: false,
          });
      return "";
    }
    console.log("patient barcode : ",barCodeMap[patient.id])
    navigation.navigate("BasicHealthCheckup",{medibuddyOrderId:patient.mediBuddyOrderId,medibuddyPatientBarcode:barCodeMap[patient.id]})

  }, [navigation,barCodeMap]);


    useEffect(() => {
      const fetchData = async () => {
          try {
              const bloodPressure = await AsyncStorage.getItem('modelName');
              const spO2DeviceId = await AsyncStorage.getItem('spO2DeviceId');
              const weightScaleDeviceId = await AsyncStorage.getItem('weightScaleDeviceId');
              const temperatureDeviceId = await AsyncStorage.getItem('temperatureDeviceId');
  

              if (!bloodPressure || !spO2DeviceId || !weightScaleDeviceId  || !temperatureDeviceId) {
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
        fetchData();
  
       }
    }, [navigation]);

    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar backgroundColor={"red"} barStyle="dark-content" translucent={false}/>
       
        <View style={styles.search}>
          <TextInput
            style={styles.input}
            placeholder={t('search_orderid')}
            value={searchValue}
            placeholderTextColor={appColor}
            onChangeText={text => setSearchValue(text.trim())}
          />
          <TouchableOpacity style={styles.searchBtn} onPress={handleSearch}>
              <Image style={styles.searchBtn.icon} source={require('../assets/search.png')}
            />
           
          </TouchableOpacity>
        </View>

        {isBackground && <BackgroundImage/>}

        {
          isLoading? <LoadingScreen text="loading"/>
                  :isError ? <FailureScreen onTryAgain={() => {navigation.goBack();}}/>
                            :
                            patientsList.length!==0?
                                                      (
                                                        <FlatList
                                                          data={patientsList}
                                                          keyExtractor={item => item.id
                                                          }
                                                          ListHeaderComponent={() => <View style={{ height: 1 }} />}
                                                          renderItem={({ item }) => (
                                                            <Patientcard
                                                              key={item.id}
                                                              item={item}
                                                              onReconsult={handleReconsultView}
                                                              editingCardId={editingCardId}
                                                              setEditingCardId={setEditingCardId}
                                                              barCodeMap={barCodeMap}
                                                              setBarCodeMap={setBarCodeMap}
                                                            />
                                                          )}
                                                        />
                                                      )
                                                    :!isBackground&&((patientsList.length === 0 && isSuccess)) ?<NoDataFound /> :null

                              
        }
      
      </SafeAreaView>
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
        width: w(95),
        height:h(4.5),
        alignItems: 'center',
        borderColor: appColor,
        flexDirection: 'row',
       ...mt(5)
    },
    searchBtn: {
        borderRadius: 10,
        width: '15%',
        height: h(4.5),
        backgroundColor: appColor,
        alignItems: 'center',
        justifyContent: 'center',
        icon:{
          height:w(5),
          width:w(5)
        }
    },
    input: {
        flex: 1,
        ...pl(2),
        fontSize:s(1.2)
    },
   
  
   

});
export default MedibuddyScreen;
