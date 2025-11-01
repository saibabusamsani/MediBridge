import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Dimensions, ActivityIndicator } from 'react-native';
import { appColor } from './assets/colors';
import { Image } from 'react-native-animatable';
import { useDispatch, useSelector } from 'react-redux';
import { clearLabTestOrderData, labTestOrder } from './store/slices/LabTestOrderSlice';
import SuccessScreen from './SuccessScreen';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

const TestOrderSummaryScreen = ({ route }) => {
  const items = route.params.testList || {};
  const LabTestDetailsDTO = route.params.LabTestDetailsDTO || {};
  const labTestOrderData = useSelector(state => state.labTestOrder.labTestOrderData);
  const isLoading = useSelector(state => state.labTestOrder.isLoading);
  const isSuccess = useSelector(state => state.labTestOrder.isSuccess);
  const [totalAmount, setTotalAmount] = useState(0);
  const dispatch=useDispatch();
  const navigation=useNavigation();
  console.log('items', route.params);

  useEffect(() => {
    // Calculate total amount when items change
    calculateTotalAmount();
  }, [items]);

  const calculateTotalAmount = () => {
    let total = 0;
    items.forEach(item => {
        total += parseFloat(item.testAmount) || 0;
      });
    setTotalAmount(total);
  };

  useEffect(() => {
    // Fetch dynamic data when component mounts
  
    // Optional cleanup function
    return () => {
          dispatch(clearLabTestOrderData());

      // Cleanup logic, if needed
    };
  }, []);
  
  // Calculate total amount

  // Function to handle payment
  const handlePayment = () => {
    dispatch(labTestOrder(LabTestDetailsDTO));

    // Implement payment logic here
  };
  if (isSuccess && labTestOrderData != null) {
    // alert('Payment successful!');
    // dispatch(clearLabTestOrderData());
  }
  const renderItem = ({ item, index }) => (
    <View style={styles.itemContainer}>
      <View style={styles.itemHeader}>
        <Text style={styles.itemCount}>{index + 1}</Text>
        <Text style={styles.itemText}>{item.testName}</Text>
      </View>
      <Text style={styles.priceText}>Lab Test Price: ₹{item.testAmount}</Text>
    </View>
  );
  

  return (
    // <View style={styles.container}>
      // <View style={styles.container}>
 <View style={styles.container}>
 {isLoading ? (
  <ActivityIndicator />
) : isSuccess ? (
  <SuccessScreen
    label1="Payment Done"
    label2="Your Order Placed Successfully"
    onNavigate={() => {
      // Navigate to another screen
      navigation.replace('PrintOutScreen', { visitId: LabTestDetailsDTO.visitId });
  }} />
) : (
  <View style={styles.container}>
    <Image
      source={require('./assets/bloodTest.png')}
      style={styles.image}
    />
    <Text style={styles.title}>Order Summary</Text>
    <FlatList
      data={items}
      renderItem={renderItem}
      keyExtractor={item => item.testID.toString()}
    />
    <Text style={styles.totalText}>Total Amount: ₹{totalAmount}</Text>
    <TouchableOpacity style={styles.button} onPress={handlePayment}>
      <Text style={styles.buttonText}>Pay</Text>
    </TouchableOpacity>
  </View>
)}
 </View>

// </View>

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
    padding: 5,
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
    width: width * 0.8, // Set width to 70% of screen width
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
//   itemText: {
//     marginLeft: 10,
//     color: 'white',
//     fontWeight: 'bold',
//   },
//   priceText: {
//     marginLeft: 10,
//     color: 'white',
//   },
  itemText: {
    flex: 1,
    marginLeft: 10,
    color: 'white',
    fontWeight: 'bold',
  },
  priceText: {
    marginLeft: 30,
    color: 'white',
  },
  totalText: {
    marginTop: 10,
    fontSize: 16,
    marginStart:25,
    fontWeight: 'bold',
    alignSelf:'flex-start'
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
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  itemCount: {
    marginRight: 10,
    color: 'white',
    fontWeight: 'bold',
  },
});

export default TestOrderSummaryScreen;
