// Sample response for debugging
import React, { useEffect, useRef, useState } from 'react';
import { SafeAreaView, StyleSheet, View, Text, Image, TouchableOpacity, Alert, ToastAndroid, FlatList } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { refundProcessData } from './store/slices/RefundProcessSlice';
import { clearWaitingListData, waitingList } from "./store/slices/WaitingQueueSlice";
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { appColor } from './assets/colors';
import CustomMarker from './CustomMarker';
import { getRemovePatientFromQueue } from './ApiService';
import { convertTo12HourFormat } from './utils/DateUtils';


const PatientMapView = ({ patientId, visitId , enableReconnect}) => {
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);
  const [isRefundApplicable, setIsRefundApplicable] = useState(false);
  const [initialRegion, setInitialRegion] = useState(null);
  const mapViewRef = useRef(null);
  const [imageError, setImageError] = useState(false);

  const dispatch = useDispatch();





  const {
    isLoading: isLoadingRefund,
    isSuccess: isSuccessRefund,
    isError: isErrorRefund,
    refundProcessData: refundProcessResults,
  } = useSelector((state) => state.refundProcessData);

  const {
    isLoading: isLoadingWaiting,
    isSuccess: isSuccessWaiting,
    isError: isErrorWaiting,
    waitingListData: waitingPatientList,
  } = useSelector((state) => state.waitingList);

  const fetchPatients = async () => {
    try {
      await dispatch(clearWaitingListData());
      await dispatch(waitingList());
      setRefreshing(false);
    } catch (error) {
      console.error(error);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setImageError(false);
    setRefreshing(true);
    fetchPatients();

  }

  const handleMapArrowClick = () => {
    if (mapViewRef.current && waitingPatientList.length > 0) {
      const firstMarker = waitingPatientList[0];
      const newRegion = {
        latitude: parseFloat(firstMarker.latitude),
        longitude: parseFloat(firstMarker.longitude),
        latitudeDelta: 0.05,  // Adjust the delta as needed
        longitudeDelta: 0.05, // Adjust the delta as needed
      };
      mapViewRef.current.animateToRegion(newRegion, 1000);
    }
  };

  const fetchCancelAPI = async () => {
    try {
      const response = await getRemovePatientFromQueue(patientId);
      if (response.status === 200) {
        ToastAndroid.show('Your consultation has been cancelled successfully', ToastAndroid.SHORT);
        navigation.navigate('HomePage2');
      }
    } catch (error) {
      console.error(error);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (waitingPatientList.length > 0) {
      setIsRefundApplicable(waitingPatientList[0].refundApplicable);
      const firstMarker = waitingPatientList[0]; // Get the first marker
      const latitude = parseFloat(firstMarker.latitude);
      const longitude = parseFloat(firstMarker.longitude);
      setInitialRegion({
        latitude,
        longitude,
        latitudeDelta: 0.05,  // Adjust the delta as needed
        longitudeDelta: 0.05, // Adjust the delta as needed
      });
    }
  }, [waitingPatientList]);
  useEffect(() => {
    if (waitingPatientList.length > 0) {
      setIsRefundApplicable(waitingPatientList[0].refundApplicable);
      const firstMarker = waitingPatientList[0]; // Get the first marker
      const latitude = parseFloat(firstMarker.latitude);
      const longitude = parseFloat(firstMarker.longitude);
      setInitialRegion({
        latitude,
        longitude,
        latitudeDelta: 0.05,  // Adjust the delta as needed
        longitudeDelta: 0.05, // Adjust the delta as needed
      });
    }
  }, []);

  useEffect(() => {
     fetchPatients();
  }, []);

  const showAlert = (message, action) => {
    Alert.alert(
      "Confirmation",
      message,
      [
        {
          text: "No",
          onPress: () => console.log("Cancel Pressed"),
          style: "cancel"
        },
        {
          text: "Yes",
          onPress: action
        }
      ],
      { cancelable: false }
    );
  };

  const handleCancel = () => {
    showAlert(
      "Are you sure you want to cancel the consultation?",
      async () => {
        await fetchCancelAPI();
      }
    );
  };

  const handleRefund = () => {
    showAlert(
      "Are you sure you want to apply for a refund? The amount will be refunded within 5 to 7 working days.",
      async () => {
        try {
          await dispatch(refundProcessData(visitId));
          ToastAndroid.show('Refund initiated successfully', ToastAndroid.SHORT);
          navigation.replace('HomePage2');
        } catch (error) {
          console.error('Error in refund process:', error);
        }
      }
    );
  };

  const handleImageError = () => {
    setImageError(true);
  };

  const renderItem = ({ item }) => {
    console.log('Rendering item:', item);
    // const imageUrl = `${imageServerUrl}${item.profileImage}`;
    // console.log('Image URL:', imageUrl);
    // console.log('Image URL:', imageError);


    return (
      <View style={styles.row}>
        <Text style={[styles.cell,item.priorityPatient && styles.priorityPatient]}>{item.firstName}</Text>
        <Text style={[styles.cell,item.priorityPatient && styles.priorityPatient]}>{item.patientId}</Text>

        {/* <Text style={styles.cell}>{item.positionInQueue}</Text> */}
        <Text style={styles.cell}>{item.positionInQueue}</Text>
        <Text style={styles.cell}>{item.location}</Text>
        <Text style={styles.cell}>{convertTo12HourFormat(item.waitingStartTime)}</Text>
      </View>
    );
  };


  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', width: '100%' }}>
      <SafeAreaView style={{ width: '100%', height: '50%' }}>
        <MapView
          ref={mapViewRef}
          style={styles.mapStyle}

          initialRegion={initialRegion} // Set initialRegion dynamically
          customMapStyle={mapStyle}>

          {waitingPatientList.map((marker, index) => {
            console.log('Marker data:', marker);
            const latitude = parseFloat(marker.latitude);
            const longitude = parseFloat(marker.longitude);
            if (!isNaN(latitude) && !isNaN(longitude)) {
              return (
                <Marker
                  key={index}
                  draggable
                  coordinate={{
                    latitude,
                    longitude,
                  }}
                  onDragEnd={(e) => Alert.alert(JSON.stringify(e.nativeEvent.coordinate))}
                  title={`Token ID: ${marker.positionInQueue}`}
                  description={`Patient ID: ${marker.patientId}`}
                >
                  <CustomMarker
                    tokenNumber={marker.positionInQueue}
                    patientId={marker.patientId}
                  />
                </Marker>
              );
            } else {
              console.warn('Invalid latitude or longitude:', marker);
              return null;
            }
          })}
        </MapView>
        <View style={styles.markerCountContainer}>
          <View style={{ flexDirection: 'row' }}>
            <Text style={styles.markerCountText}>Total Patients: {waitingPatientList.length}</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.markerCountContainer1} onPress={handleRefresh}>
          <Image source={require('./assets/refresh-button.png')} style={{ width: 30, height: 25 }} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.mapContainer} onPress={handleMapArrowClick}>
          <Image source={require('./assets/map_arrow.png')} style={{ width: 30, height: 25 }} />
        </TouchableOpacity>
      </SafeAreaView>

      <View style={styles.headerRow}>
      <Text style={styles.header}>Name</Text>
        <Text style={styles.header}>Patient ID</Text>
        <Text style={styles.header}>Token</Text>
        <Text style={styles.header}>Location</Text>
        <Text style={styles.header}>Registration Time</Text>
      </View>
      <FlatList
        data={waitingPatientList}
        renderItem={renderItem}
        keyExtractor={(item) => item.patientId}
        style={styles.flatList}
      />

      <View style={styles.semiCircle}>
      <Text style={styles.patientIdText}>Patient ID</Text>

        <Text style={styles.patientIdText}>
          {patientId}
          {/* {"PSTUTAR1997D4"} */}


        </Text>
        {/* {isRefundApplicable ? (
          <TouchableOpacity style={styles.button} onPress={handleRefund}>
            <Text style={styles.buttonText}>Refund</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.button} onPress={handleCancel}>
            <Text style={styles.buttonText}>Cancel</Text>
          </TouchableOpacity>
        )} */}
        {!enableReconnect && (
          <TouchableOpacity style={styles.button} onPress={handleCancel}>
            <Text style={styles.buttonText}>Cancel</Text>
          </TouchableOpacity>
        )
        }

      </View>
    </View>

  );
};

export default PatientMapView;

const mapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#FFFFFF' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#757575' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#FFFFFF' }] },
  {
    featureType: 'administrative.locality',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#2B2B2B' }],
  },
  {
    featureType: 'poi',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#616161' }],
  },
  {
    featureType: 'poi.park',
    elementType: 'geometry',
    stylers: [{ color: '#d0e3b4' }],
  },
  {
    featureType: 'poi.park',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#9E9E9E' }],
  },
  {
    featureType: 'road',
    elementType: 'geometry',
    stylers: [{ color: '#FFFFFF' }],
  },
  {
    featureType: 'road',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#d6d6d6' }],
  },
  {
    featureType: 'road',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#8E8E8E' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry',
    stylers: [{ color: '#FFFFFF' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#bdbdbd' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#8E8E8E' }],
  },
  {
    featureType: 'transit',
    elementType: 'geometry',
    stylers: [{ color: '#bfbfbf' }],
  },
  {
    featureType: 'transit.station',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#9E9E9E' }],
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#aadaff' }],
  },
  {
    featureType: 'water',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#515c6d' }],
  },
  {
    featureType: 'water',
    elementType: 'labels.text.stroke',
    stylers: [{ color: '#aadaff' }],
  },
];



const styles = StyleSheet.create({
  container: {
    height: '50%',
    alignItems: 'center',
  },
  mapStyle: {
    ...StyleSheet.absoluteFillObject,
  },
  markerCountContainer: {
    position: 'absolute',
    top: 30,
    left: 20,
    backgroundColor: appColor,
    padding: 10,
    borderRadius: 5,
  },
  markerCountContainer1: {
    position: 'absolute',
    top: 30,
    right: 20,
    backgroundColor: 'lightgray',
    padding: 10,
    borderRadius: 5,
  },
  mapContainer: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: 'lightgray',
    padding: 10,
    borderRadius: 5,
  },
  markerCountText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  semiCircle: {
    width: '80%',
    height: '10%',
    backgroundColor: appColor,
    // marginBottom: 25,
    marginTop: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderTopEndRadius: 300,
    borderTopLeftRadius: 300,
    borderColor: '#333',
    borderWidth: 0.5,
  },
  patientIdText: {
    color: 'white',
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 20,
    marginTop: 6,
  },
  button: {
    paddingVertical: 7,
    paddingHorizontal: 10,
    backgroundColor: 'lightgrey',
    borderRadius: 15,
    bottom: -5, // Adjust this value as needed to position the button

  },
  buttonText: {
    color: appColor,
    fontWeight: 'bold',
    fontSize: 20,

  },
  flatList: {
    width: '100%', // Ensure the FlatList takes the full width
    paddingHorizontal: 10,
  },
  tokenContainer: {
    marginHorizontal: 10,
  },
  tokenCircle: {
    width: 60,
    height: 60,
    borderRadius: 30, // Half of width/height for a perfect circle
    backgroundColor: appColor,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tokenText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  patientText: {
    marginTop: 5,
    fontSize: 14,
    color: '#333',
  },
  circularImage: {
    width: '100%',
    height: '100%',
    borderRadius: 30,
  },
  headerRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  alignItems:'center',
  margin:7,
  marginBottom:0,
    backgroundColor: appColor,
    borderRadius:20,
    padding:10
  },
  header: {
    flex: 1,
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 16,
    color: '#333',
  },
  row: {
    flexDirection: 'row',
    marginBottom: 5,
    paddingVertical: 5,
    paddingHorizontal: 5,
    backgroundColor: '#fff',
    borderRadius: 5,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    alignItems:'center',
  },
  cell: {
    flex: 1,
    color: 'black',
    padding: 10,
    textAlign: 'center',
    fontSize: 14,
  },
 secondContainer: {
    height: '50%',
    alignItems: 'center',
  },
  priorityPatient: {
    color: 'red'
}
});

