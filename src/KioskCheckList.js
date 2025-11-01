import React, {useState} from 'react';
import {
  StyleSheet,
  View,
  Text,
  Image,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {checkList, clearCheckListData} from './store/slices/CheckListSlice'; // Adjust path for your slice
import {useNavigation} from '@react-navigation/native';
import {appColor} from './assets/colors';

const {height: screenHeight} = Dimensions.get('window');

const KioskCheckList = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation();

  const {isLoading} = useSelector(state => state.kioskCheckList);

  const [checklistItems, setChecklistItems] = useState([
    {
      id: 1,
      icon: require('./assets/wifi.png'),
      title: 'Internet',
      status: false,
    },
    {
      id: 2,
      icon: require('./assets/bluetooth.png'),
      title: 'Bluetooth',
      status: false,
    },
    {
      id: 3,
      icon: require('./assets/camera.png'),
      title: 'Camera',
      status: false,
    },
    {id: 4, icon: require('./assets/sound.png'), title: 'Sound', status: false},
    {
      id: 5,
      icon: require('./assets/notification.png'),
      title: 'Notifications',
      status: false,
    },
    {
      id: 6,
      icon: require('./assets/blood-pressure.png'),
      title: 'Blood Pressure Connected',
      status: false,
    },
    {
      id: 7,
      icon: require('./assets/blood-glucose.png'),
      title: 'Blood Glucose Connected',
      status: false,
    }


  ]);

  const [disclaimerAccepted, setDisclaimerAccepted] = useState(false);

  const toggleStatus = (id, status) => {
    setChecklistItems(prevState =>
      prevState.map(item => (item.id === id ? {...item, status} : item)),
    );
  };

  const showAlert = () => {
    Alert.alert('Success', 'Checklist submitted successfully!', [
      {
        text: 'OK',
        onPress: () => navigation.goBack(),
      },
    ]);
  };

  const handleSubmit = async () => {
    if (!disclaimerAccepted) {
      Alert.alert('Error', 'Please accept the disclaimer before submitting.');
      return;
    }

    Alert.alert(
      'Confirmation',
      'Are you sure you want to submit?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Submit',
          onPress: () => {
            const filteredChecklist = checklistItems.map(
              ({id, ...rest}) => rest,
            );
            dispatch(checkList(filteredChecklist)).then(action => {
              if (action.type.endsWith('fulfilled')) {
                showAlert();
              } else if (action.type.endsWith('rejected')) {
                Alert.alert(
                  'Error',
                  'Failed to submit the checklist. Please try again.',
                );
              }
            });
          },
        },
      ],
      {cancelable: true},
    );
  };

  const handleClear = () => {
    dispatch(clearCheckListData());
    setChecklistItems(prevState =>
      prevState.map(item => ({...item, status: false})),
    );
    setDisclaimerAccepted(false); // Reset the disclaimer
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerSpacing}>
        <Text style={styles.header}>CHECK LIST</Text>
        <TouchableOpacity style={styles.clearButton} onPress={handleClear}>
          <Text style={styles.clearButtonText}>Clear All</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContentContainer}
        showsVerticalScrollIndicator={false}>
        {checklistItems.map(item => (
          <View key={item.id} style={styles.row}>
            <Image source={item.icon} style={styles.icon} />
            <Text style={styles.title}>{item.title}</Text>
            <View style={styles.statusContainer}>
              <TouchableOpacity onPress={() => toggleStatus(item.id, false)}>
                <Image
                  source={require('./assets/red-cross.png')}
                  style={[
                    styles.statusIcon,
                    item.status === false
                      ? styles.activeIcon
                      : styles.inactiveIcon,
                  ]}
                />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => toggleStatus(item.id, true)}>
                <Image
                  source={require('./assets/green-tick.png')}
                  style={[
                    styles.statusIcon,
                    item.status === true
                      ? styles.activeIcon
                      : styles.inactiveIcon,
                  ]}
                />
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {/* Disclaimer Checkbox */}
        <View style={styles.disclaimerContainer}>
          <TouchableOpacity
            onPress={() => setDisclaimerAccepted(!disclaimerAccepted)}
            style={styles.checkbox}>
            {disclaimerAccepted && <Text style={styles.checkMark}>✔</Text>}
          </TouchableOpacity>
          <Text
            style={[
              styles.disclaimerText,
              !disclaimerAccepted && styles.disclaimerTextError,
            ]}>
            I confirm all the listed components are checked and working.
            </Text>
        </View>
      </ScrollView>

      {/* Submit Button */}
      <TouchableOpacity
        style={[styles.submitButton, isLoading && styles.disabledButton]}
        onPress={handleSubmit}
        disabled={isLoading}>
        <Text style={styles.submitButtonText}>Submit</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 10,
    paddingBottom: 30,
  },
  headerSpacing: {
    marginTop: 100,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    height: 60,
  },
  header: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    textAlign: 'left',
    marginHorizontal: 10,
    borderBottomWidth: 2,
    borderBottomColor: appColor,
    paddingBottom: 5,
  },
  scrollContentContainer: {
    paddingBottom: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: appColor,
    borderRadius: 10,
    padding: 10,
    marginVertical: 5,
    marginHorizontal: 10,
  },
  icon: {
    width: 30,
    height: 30,
    resizeMode: 'contain',
  },
  title: {
    flex: 1,
    marginHorizontal: 10,
    fontSize: 16,
    color: '#000',
    fontWeight: 'bold',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIcon: {
    width: 25,
    height: 25,
    marginHorizontal: 5,
    resizeMode: 'contain',
  },
  activeIcon: {
    opacity: 1,
  },
  inactiveIcon: {
    opacity: 0.2,
  },
  clearButton: {
    backgroundColor: '#FF0000',
    borderRadius: 5,
    paddingVertical: 5,
    paddingHorizontal: 10,
    marginEnd: 10,
  },
  clearButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  submitButton: {
    backgroundColor: appColor,
    paddingVertical: 15,
    marginHorizontal: 20,
    marginVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  submitButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  disabledButton: {
    backgroundColor: '#ccc',
    shadowOpacity: 0,
  },
 disclaimerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 40,
    marginVertical: 30,
  },
  checkbox: {
    width: 30,
    height: 30,
    borderWidth: 1,
    borderColor: "#000",
    borderRadius: 4,
    marginRight: 10,
    backgroundColor: "#FFF",
    alignItems:"center",
    justifyContent:"center"
  },
  //checkboxChecked: {
    //backgroundColor: appColor,
  //},
  checkMark: {
    fontSize: 20,
    color: "#000", // Customize the color of the check mark here
    lineHeight: 20, // Helps vertically center the check mark

  },
  disclaimerText: {
    fontSize: 20,
    color: "#000",
  },
  disclaimerTextError: {
    color: "red",
  },
});

export default KioskCheckList;
