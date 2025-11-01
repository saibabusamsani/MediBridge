import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';

const UserDetailsForm = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const nationalCode = '+91';

  const handleSubmit = () => {
    // Handle form submission logic here
    console.log('Form submitted:', { firstName, lastName, email });
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>

        <View style={{ flexDirection: 'row', marginTop: 20 }}>

          <View style={{ width: '40%', marginStart: 20 }}>
            <View style={styles.labelContainer}>
              <Text>First Name</Text>
            </View>
            <View style={styles.inputContainer}>
              <TextInput />
            </View>
          </View>

          <View style={{ width: '40%', marginStart: 10 }}>
            <View style={styles.labelContainer}>
              <Text>Email Address</Text>
            </View>
            <View style={styles.inputContainer}>
              <TextInput />
            </View>
          </View>

        </View>

        <View style={{ width: '90%', margin: 10 }}>

          <View style={styles.inputContainer}>
            <TextInput placeholder='Mobile Number'
              keyboardType="numeric"
          value={ mobileNumber}
              onChangeText={(text) => setMobileNumber(text)} />
          </View>
        </View>

      </View>

    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#52b1c7',
    width: '100%',
    height: '100%',
    alignItems: 'center', // Center horizontally
    justifyContent: 'center', // Center vertically
  },
  card: {
    alignContent: 'center',
    backgroundColor: '#32879B',
    width: '86%',
    height: '80%',
    borderRadius: 10,
  },
  label: {
    fontSize: 16,
    marginBottom: 5,
  },
  input: {
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    marginBottom: 15,
    paddingHorizontal: 10,
  },
  button: {
    backgroundColor: 'blue',
    padding: 10,
    borderRadius: 5,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
  },

  labelContainer: {
    backgroundColor: "none",
    alignSelf: "flex-start",
    paddingHorizontal: 3,
    marginStart: 10,
    zIndex: 1,
    elevation: 1,
    shadowColor: "white",
    position: "absolute",
    top: -12,
  },
  inputContainer: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 2,
    borderColor: 'white',
    backgroundColor: 'white',
    zIndex: 0,
  },
});

export default UserDetailsForm;

