import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Image, ActivityIndicator, Alert } from 'react-native';
import CheckBox from '@react-native-community/checkbox';
import { appColor } from './assets/colors';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';

const LabTestOrder = ({ route }) => {
  const [items, setItems] = useState([]);
  const dispatch = useDispatch();
  const pathLabTestData = route.params.pathLabTestData || {};
  const tests = pathLabTestData.pathLabTests || [];
  const navigation=useNavigation();
  // const labTestOrderData = useSelector(state => state.labTestOrder.labTestOrderData);
  // const isLoading = useSelector(state => state.labTestOrder.isLoading);
  // const isSuccess = useSelector(state => state.labTestOrder.isSuccess);

  useEffect(() => {
    fetchDynamicData();
    return
  }, []);

  const fetchDynamicData = () => {
    const mappedTests = tests.map(item => ({
      testID: item.testID,
      testCode: item.testCode,
      testName: item.testName,
      label: item.testName,
      testAmount: item.testAmount,

      checked: false
    }));
    setItems(mappedTests);
  };

  const toggleItem = index => {
    setItems(prevItems => {
      const updatedItems = [...prevItems];
      updatedItems[index].checked = !updatedItems[index].checked;
      return updatedItems;
    });
  };

 
  const handleSubmit = () => {
    const testList = items.filter(item => item.checked).map(item => ({
      testID: item.testID,
      testCode: item.testCode,
      testName: item.testName,
      testAmount: item.testAmount
    }));
    const LabTestDetailsDTO = {
      patientId: pathLabTestData.patientId,
      visitId: pathLabTestData.visitId,
      testList: testList,
    };
    navigation.navigate('TestOrderSummaryScreen', { testList: testList,LabTestDetailsDTO:LabTestDetailsDTO});

    // dispatch(labTestOrder(LabTestDetailsDTO));
    console.log("Checked Items:", testList);
  };

  // if (isSuccess && labTestOrderData != null) {
  //   showAlert();
  //   dispatch(clearLabTestOrderData());
  // }
  const navigateToAnotherScreen = () => {
    // Navigate to another screen
    navigation.replace('PrintOutScreen', { visitId: pathLabTestData.visitId });
  };

  const showAlert = () => {
    Alert.alert(
      "Order Placed Successfully",
      "Your order has been placed successfully!",
      [
        { text: "OK", onPress: () => navigateToAnotherScreen() }
      ]
    );
  };

  const renderItem = ({ item, index }) => (
    <View style={styles.itemContainer}>
      <View style={styles.testContainer}>
        <CheckBox
          value={item.checked}
          onValueChange={() => toggleItem(index)}
          tintColors={{ true: 'white', false: 'white' }}
          boxType="circle"
        />
        <Text style={styles.itemText}>{item.label}</Text>
      </View>
      <Text style={styles.priceText}>Lab Test Price: ₹{item.testAmount}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* {isLoading ? (
        <ActivityIndicator /> 
      ) : ( */}
        {/* <View style={styles.container}> */}
          <Image
            source={require('./assets/bloodTest.png')}
            style={styles.image}
          />
          <Text style={styles.title}>Recommended Medical Tests</Text>
          <FlatList
            data={items}
            renderItem={renderItem}
            keyExtractor={item => item.testID.toString()}
          />
          <TouchableOpacity style={styles.button} onPress={handleSubmit}>
            <Text style={styles.buttonText}>Order</Text>
          </TouchableOpacity>
        </View>
    //  )}
    // </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: '100%',
    padding:5,
  },
  image: {
    width: '70%',
    height: '30%',
    marginTop: '5%',
  },
  title: {
    fontSize: 20,
    margin: 10,
    color: appColor,
    fontWeight: 'bold',
    textDecorationLine: 'underline',
    textAlign: 'center',
  },
  itemContainer: {
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    backgroundColor: appColor,
    borderRadius: 10,
    padding: 10,
  },
  testContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemText: {
    marginLeft: 10,
    color: 'white',
    fontWeight: 'bold',
  },
  priceText: {
    marginStart: 40,
    marginBottom: 5,
    color: 'white',
  },
  button: {
    backgroundColor: appColor,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 50,
    marginTop: 20,
    width: '60%',
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    alignSelf: 'center',
    fontWeight: 'bold',
  },
});

export default LabTestOrder;
