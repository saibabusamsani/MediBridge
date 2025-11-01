import { useNavigation } from "@react-navigation/native";
import React, { useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import PhonePePaymentSDK from 'react-native-phonepe-pg'
import sha256 from 'crypto-js/sha256';
import RazorpayCheckout from 'react-native-razorpay';
import { fromByteArray } from 'base64-js';

const PaymentOptions = () => {
  const navigation = useNavigation();

  const [message, setMessage] = useState('');
  const [merchantId, setMerchantId] = useState('PGTESTPAYUAT115');
  const [appId, setAppId] = useState(null);
  const [environment, setEnvironment] = useState('SANDBOX')
  const [, setPhonePeAppInstalled] = useState();
  const [base64Body, setBase64Body] = useState('');

  const amount = 100;
  const apiEndPoint = '/pg/v1/pay';
  const callbackURL = "https://webhook.site/#!/view/1e566173-8990-40b5-9a58-53dce890813c";



  const encodeBase64 = (jsonData) => {
    const jsonString = JSON.stringify(jsonData);
    const bytes = [];

    // Convert each character in the JSON string to its UTF-8 code units
    for (let i = 0; i < jsonString.length; i++) {
      bytes.push(jsonString.charCodeAt(i));
    }

    // Combine the UTF-8 code units into a single byte array
    const byteArr = new Uint8Array(bytes);
    console.log('byteArr:-', byteArr);
    // Use the built-in btoa function to convert the byte array to base64
    //  let base64String = btoa(String.fromCharCode.apply(null, byteArr));
    const uint8Array = new Uint8Array(byteArr);
    const base64String = fromByteArray(uint8Array);

    return base64String;
  };

  const initPhonePeSDK = () => {
    PhonePePaymentSDK.init(
      environment,
      merchantId,
      appId,
      true
    ).then(result => {
      setMessage("Message: SDK Initialisation ->" + JSON.stringify(result));
      handleStartTransaction();
    }).catch(error => {
      setMessage("error:" + error.message);
      console.log('error:', error.message);
    })
  };

  const initData = {
    // "merchantId": merchantId,
    // "merchantTransactionId": "transaction_123",
    // "merchantUserId": "90223250",
    // "amount": 1000,
    // "mobileNumber": "9999999999",
    //   "callbackUrl": callbackURL,
    //   "mobileNumber": "9999999999",
    //   // "paymentInstrument": {
    //   //   "type": "UPI_INTENT",
    //   //   "targetApp": "com.phonepe.app"
    //   // },
    //   "deviceContext": {
    //     "deviceOS": "ANDROID"
    //   }

    "merchantId": merchantId,
    "merchantTransactionId": "MT7850590068188104",
    "merchantUserId": "MUID123",
    "amount": 10000,
    "callbackUrl": "https://webhook.site/callback-url",
    "mobileNumber": "9999999999",
    "paymentInstrument": {
      "type": "PAY_PAGE"
    }
  };


  const options = {
    description: 'Sample Description',
    image: 'https://example.com/your-image.png',
    currency: 'INR',
    key: 'rzp_test_mOJg85Bqe2Ojsq',
    amount: '5000', // amount in the smallest currency unit (e.g., cents for INR)
    name: 'Leadwinner Corp',
    order_id: 'order_DBJOWzybf0sJbb',
    prefill: {
      email: 'customer@example.com',
      contact: '9999999999',
      name: 'Customer Name',
    },
    theme: { color: '#3399cc' },
  };

  const RazorpayPayment = async () => {
    try {
      const paymentResponse = await RazorpayCheckout.open(options);
      console.log('Payment response:', paymentResponse);
      alert(`Payment Successful: ${data.razorpay_payment_id}`);

      // ToastAndroid.show('Payment Successful', ToastAndroid.LONG);
    } catch (error) {
      console.error('Payment error:', error);
      //alert(`Error: ${error.code} | ${error.description}`);
      // ToastAndroid.show('Payment Failed', ToastAndroid.LONG);
    }
  };


  const handleStartTransaction = () => {
    const salt = "f94f0bb9-bcfb-4077-adc0-3f8408a17bf7";
    console.log("initData:-", initData);

    // const jsonString = JSON.stringify(initData);
    const encodedData = encodeBase64(initData);
    setBase64Body(encodedData);

    console.log('base64', encodedData);
    const checksum = sha256(encodedData + apiEndPoint + salt).toString() + "###" + 1;
    console.log("checksum:-", checksum);
    const packageName = ""; // Provide your package name

    PhonePePaymentSDK.startTransaction(
      encodedData,
      checksum,
      packageName,
      callbackURL
    ).then(a => {
      setMessage(JSON.stringify(a));
    }).catch(error => {
      setMessage("error:" + error.message);
      console.log('error:', error.message);
    });
  };


  const handlePhonePayPayment = () => {
  }

  const handleRazorPayPayment = () => {
    navigation.navigate('PhonePayQRGeneration')

  }

  return (
    <View style={styles.container}>
      <View style={{ marginTop: 50, alignItems: 'center', }}>
        <Text style={styles.textStyle}>Select the Payment method:</Text>
      </View>

      <View style={{ flexDirection: 'row', marginTop: 50, alignItems: 'center', justifyContent: 'center', width: '100%' }}>

        <TouchableOpacity onPress={initPhonePeSDK}>
          <Image source={require('../assets/PhonePay.png')} style={styles.img} />
        </TouchableOpacity>
        <TouchableOpacity onPress={handleRazorPayPayment}>
          <Image source={require('../assets/razorpay.png')} style={styles.img} />
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: 40,
    width: '100%',
    height: '100%'
  },
  img: {
    width: 130,
    height: 130,
    marginHorizontal: 10
  },
  textStyle: {
    fontSize: 20,
    color: 'black',
  }
})
export default PaymentOptions;