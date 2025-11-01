import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
  FlatList,
} from "react-native";
 
import { appColor } from "../assets/colors";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";
import { useDispatch, useSelector } from "react-redux";
import { clearSpecializationData, fetchSpecializations } from "../store/slices/specialConsultationSlices/SpecializationSlice";
import { clearDoctorData, fetchDoctors } from "../store/slices/specialConsultationSlices/DoctorSlice";
import { clearTimeSlotData, fetchTimeSlots } from "../store/slices/specialConsultationSlices/TimeSlotSlice";
import { clearRegisteredPatientsData, fetchPatients } from "../store/slices/RegisteredPatientsSlice";
import {bookAppointment, clearAppointmentData} from "../store/slices/specialConsultationSlices/AppointmentSlice";
import SuccessScreen from "../SuccessScreen";
import FailureScreen from "../FailureScreen";
import { useNavigation } from "@react-navigation/native";
import LoadingScreen from "../Loading";
 
const BookingScreen = () => {
  const [date, setDate] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [searchPatientText, setSearchPatientText] = useState("");
  const [patientId, setPatientId] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filteredPatients, setFilteredPatients] = useState([]);
  const textInputRef = useRef(null);

  const dispatch = useDispatch();
  
  const patients = useSelector((state) => state.registeredPatients.patients);
    const isPatientsLoading = useSelector((state) => state.registeredPatients.isLoading);
    const isPatientsSuccess = useSelector((state) => state.registeredPatients.isSuccess);
    const isPatientsError = useSelector((state) => state.registeredPatients.isError);


  const specializations = useSelector((state) => state.specialization.specializations);
  const isSpecializationLoading = useSelector((state) => state.specialization.isLoading);
  const isSpecializationSuccess = useSelector((state) => state.specialization.isSuccess);
  const isSpecializationError = useSelector((state) => state.specialization.isError);


  const doctors = useSelector((state) => state.doctor.doctors);
  const isDoctorLoading = useSelector((state) => state.doctor.isLoading);
  const isDoctorSuccess = useSelector((state) => state.doctor.isSuccess);
  const isDoctorError = useSelector((state) => state.doctor.isError);
  
  const timeSlots = useSelector((state) => state.timeSlot.timeSlots);
  const price = useSelector((state) => state.timeSlot.price);

  const loading = useSelector((state) => state.timeSlot.isLoading); // Example loading state
  const isTimeSlotSuccess = useSelector((state) => state.timeSlot.isSuccess);
  const isTimeSlotError = useSelector((state) => state.timeSlot.isError);

  const loadingAppointment = useSelector((state) => state.appointment.isLoading); // Example loading state
  const isAppointmentSuccess = useSelector((state) => state.appointment.isSuccess);
  const isAppointmentError = useSelector((state) => state.appointment.isError);
//   const status=1;
  const  status  = useSelector((state) => state.appointment.status);
  const  appointmentId  = useSelector((state) => state.appointment.appointmentId);


  const navigation=useNavigation();
    useEffect(() => {
      return (() => {
            
      dispatch(clearRegisteredPatientsData());
      dispatch(clearSpecializationData());
      dispatch(clearDoctorData());
      dispatch(clearTimeSlotData());
      dispatch(clearAppointmentData());
      })
    }, []);


  useEffect(() => {
    // Check if any error state is true
    if (
      isPatientsError ||
      isSpecializationError ||
      isTimeSlotError
    ) {
        showError();
    }
  }, [isPatientsError, isSpecializationError, isDoctorError, isTimeSlotError]);
 
 
 

const fetchSpecializationsData = async (date) => {
    try {
      console.log("Fetching specializations for date:", date.toISOString());
      await dispatch(fetchSpecializations(date.toISOString()));
    } catch (error) {
      console.error("Error fetching specializations:", error);
    }
  };

  const fetchDoctorsData = async (specialization) => {
    setSpecialization(specialization);
    setDoctorId("");
    await dispatch(clearDoctorData());
    await dispatch(clearTimeSlotData());
    try {
      if (specialization) {
        console.log("Fetching doctors for specialization:", specialization, "and date:", date.toISOString());
        await dispatch(fetchDoctors({ specialization, dateTime: date.toISOString() }));
      }
    } catch (error) {
      console.error("Error fetching doctors:", error);
    }
  };

  const fetchTimeSlotsData = async (doctorId) => {
    console.log("doctor slection",doctorId);

    await dispatch(clearTimeSlotData());

    try {
        setDoctorId(doctorId)

      if (doctorId) {
        console.log("Fetching time slots for doctorId:", doctorId, "and date:", date.toISOString());
        await dispatch(fetchTimeSlots({ doctorId, dateTime: date.toISOString() }));
      }
    } catch (error) {
      console.error("Error fetching time slots:", error);
    }
  };

 
  const handleSearchPatients = async (text) => {
    setSearchPatientText(text);
    if (text.length >= 3) {
      try {
        console.log("Searching patients for text:", text);
       await dispatch(fetchPatients(text));
       const matchedPatients = patients.filter((patient) =>
        patient.toLowerCase().includes(text.toLowerCase())
      );
 
      // If no matches, hide suggestions
      if (matchedPatients.length === 0) {
        setShowSuggestions(false);
        setFilteredPatients([]);
      } else {
        // Move exact match to the top if it exists
        const exactMatchIndex = matchedPatients.findIndex((patient) => patient === text);
        if (exactMatchIndex > -1) {
          const [exactMatch] = matchedPatients.splice(exactMatchIndex, 1);
          matchedPatients.unshift(exactMatch);
        }
        setFilteredPatients(matchedPatients);
        setShowSuggestions(true);
      }
      } catch (error) {
        console.error("Error searching patients:", error);
      }
    } else {
      setShowSuggestions(false);
      setFilteredPatients([]);
    }
  };
 
  const showError = () => {
      Alert.alert(
        'Error',
        'Some problem occurred. Please try again.',
        [
          {
            text: 'OK',
          },
        ],
        { cancelable: false }
      );
    
  };
  const handleSelectPatient = (id) => {
    setPatientId(id);
    setSearchPatientText(id);
    setShowSuggestions(false);
  };
 

 
  const handleBookSlot = async () => {
    // if (!patientId || !specialization || !doctorId || !selectedSlot) {
    //   Alert.alert("Error", "Please fill all the fields!");
    //   return;
    // }
    const missingFields = [];

    if (!patientId) missingFields.push("Patient ID");
    if (!specialization) missingFields.push("Specialization");
    if (!doctorId) missingFields.push("Doctor");
    if (!selectedSlot) missingFields.push("Time Slot");
    if (!date) missingFields.push("Date");

    if (missingFields.length > 0) {
      const errorMessage = `Please fill the following fields:\n- ${missingFields.join("\n- ")}`;
      Alert.alert("Error", errorMessage);
      return;
    }
    const payload = {
      date: date.toISOString(),
      doctorId,
      patientId,
      specialization,
      slot: selectedSlot,
    };
 
    try {
      console.log("Booking appointment with payload:", payload);
 await dispatch(bookAppointment(payload)).unwrap(); // Unwrap to get direct response
 

  } catch (error) {
    console.error("Error booking appointment:", error);
    Alert.alert("Error", "An unexpected error occurred while booking.");
  }
};
const handleSearchIconPress = () => {
  if (textInputRef.current) {
    textInputRef.current.focus(); // Focus the TextInput to open the keyboard
  }
};
const handleNewRegistrationPress = () => {
  console.log("registration text pressed");
  navigation.navigate("UserDetailsForm", { isSpecialization: true });
};
const handleDateSelection = async (event,selectedDate) => {
  setSpecialization("");
  setDoctorId("")
  setShowDatePicker(false);

    await dispatch(clearRegisteredPatientsData());
    await dispatch(clearDoctorData());
    await dispatch(clearTimeSlotData());
    await dispatch(clearSpecializationData());
    await  dispatch(clearAppointmentData());  
    
      if (event.type === "set" && selectedDate) {
             setDate(selectedDate); // Update the selected date
             fetchSpecializationsData(selectedDate);

            }
 
  };

const renderItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.slot,
        item.isSlotBooked ? styles.unavailableSlot : styles.availableSlot,
        selectedSlot === item.slot && styles.selectedSlot,
      ]}
      onPress={() => {
        if (item.isSlotBooked) {
          Alert.alert("Slot Unavailable", "This time slot is already booked.");
        } else {
          setSelectedSlot(item.slot);
        }
      }}
      disabled={item.isSlotBooked} // Disable touch if slot is booked
    >
      <Text style={[styles.slotText, selectedSlot === item.slot && styles.selectedSlotText]}>
        {item.slot}
      </Text>
    </TouchableOpacity>
  );
 
  return loadingAppointment ? (
    <LoadingScreen />
  ) : isAppointmentError ? (
    <FailureScreen
      onTryAgain={() => {
        dispatch(clearAppointmentData());
        navigation.replace('BookingScreen');
      }}
    />
  ) : isAppointmentSuccess ? (
    status === 0 ? (
      <SuccessScreen
        label1={'Congratulations'}
        label2={'Doctor booking successful'}
        onNavigate={() => {
          navigation.replace('RazorPayQRGeneration', {
            patientId,
            price,
            isProceedForConsultation: false,
            paymentType: 'SPECIAL_CONSULTATION',
            isFirstConsult: false,
            appointmentId: appointmentId,
          });
        }}
      />
    ) : status === 1 ? (
      Alert.alert('Slot Unavailable', 'This slot has been booked already.')
    ) : status === 2 ? (
      Alert.alert(
        'Slot Conflict',
        'In this Kiosk, the appointment has been booked already in the selected time slot.',
      )
    ) : null
  ) : (
    <FlatList
      data={[{}]} // Add dummy data if needed for FlatList
      renderItem={() => (
        <View style={styles.container}>
          <View style={{marginTop: '15%'}}>
            <Text style={{fontSize: 18, color: 'black'}}>
              If you are new patient,
              <Text
                style={{color: appColor, fontSize: 18}}
                onPress={handleNewRegistrationPress} // Pass the function reference here
              >
                click here to register
              </Text>
            </Text>
          </View>

          {/* Patient Search */}
          <View style={styles.inputContainer}>
            <Text style={{color: appColor, fontSize: 18, margin: 5}}>
              Existing patient :
            </Text>
            <View style={styles.inputWrapper}>
              <TextInput
                ref={textInputRef}
                style={styles.input}
                placeholder="Enter Patient ID"
                placeholderTextColor={appColor}
                value={searchPatientText}
                onChangeText={handleSearchPatients}
              />
              <TouchableOpacity onPress={handleSearchIconPress}>
                <Image
                  source={require('../assets/search.png')} // Replace with your search icon path
                  style={styles.searchIcon}
                />
              </TouchableOpacity>
            </View>
            {showSuggestions && patients.length > 0 && (
              <FlatList
                data={filteredPatients}
                renderItem={({item}) => (
                  <TouchableOpacity
                    style={styles.suggestionItem}
                    onPress={() => handleSelectPatient(item)}>
                    <Text style={styles.suggestionText}>{item}</Text>
                  </TouchableOpacity>
                )}
                keyExtractor={item => item}
              />
            )}
          </View>
          {/* Date Picker with Icon */}
          <TouchableOpacity
            style={styles.datePickerContainer}
            onPress={() => setShowDatePicker(true)}>
            <Text style={styles.dateText}>
              {date ? date.toDateString() : 'Please select the date'}
            </Text>
            <Image
              source={require('../assets/uiw_date.png')} // Add your date picker icon here
              style={styles.dateIcon}
            />
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={date || new Date()} // Default to the current date if no date is selected
              mode="date"
              display="default"
              minimumDate={new Date()} // Disable past dates
              onChange={handleDateSelection} // Correctly handle date selection
            />
          )}

          {/* Specialization Picker */}
          <View style={styles.dropdown}>
            <Picker
              selectedValue={specialization}
              onValueChange={value => fetchDoctorsData(value)}
              style={styles.picker}
              dropdownIconColor={appColor}>
              <Picker.Item
                label="Select Specialization"
                value=""
                style={styles.picker}
              />
              {specializations && specializations.length > 0 ? (
                specializations.map((item, index) => (
                  <Picker.Item key={index} label={item} value={item} />
                ))
              ) : (
                <Picker.Item label="No Specializations Available" value="" />
              )}
            </Picker>
          </View>

          {/* Doctor Picker */}
          <View style={styles.dropdown}>
            <Picker
              selectedValue={doctorId}
              onValueChange={value => fetchTimeSlotsData(value)}
              style={styles.picker}
              dropdownIconColor={appColor}>
              <Picker.Item label="Select Doctor" value="" />
              {doctors && doctors.length > 0 ? (
                doctors.map(item => (
                  <Picker.Item
                    key={item.doctorId}
                    label={item.name}
                    value={item.doctorId}
                  />
                ))
              ) : (
                <Picker.Item label="No doctors available" value="" />
              )}
            </Picker>
          </View>

          {timeSlots && timeSlots.length > 0 ? (
          <View style={styles.timeSlotContainer}>
            <View style={styles.slotContainer}>
              <Text style={styles.slotHeader}>Available Time Slots</Text>
              <FlatList
                data={timeSlots}
                renderItem={renderItem}
                keyExtractor={(item, index) => index.toString()} // Key extractor
                numColumns={3} // Grid with 3 columns
                nestedScrollEnabled={true}
                columnWrapperStyle={styles.columnWrapper} // Optional: Adjust spacing between columns
              />
            </View>
          </View>
          ):(
            <View style={styles.timeSlotContainer}>
            <Text style={styles.slotHeader}>No Time Slots Available</Text>
            </View>

          )}
         
          
          {timeSlots && timeSlots.length > 0 &&(
          <TouchableOpacity onPress={handleBookSlot} style={styles.button}>
            <Text style={styles.buttonText}>Book Slot</Text>
          </TouchableOpacity>
          )}
        </View>
      )}
      keyExtractor={() => 'booking-screen'} // Provide a static key
      ListHeaderComponent={() => <></>} // Optional: Render header only once
    />
  );
};
 
const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    backgroundColor: "#EAF6FF",
    padding: 20,
    //marginTop:100,
  },
  datePickerContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#CCC",
    marginBottom: 15,
  },
  textColor: {
    color: appColor
  },
  dateText: {
    flex: 1,
    fontSize: 16,
    color: appColor,
  },
  dateIcon: {
    width: 24,
    height: 24,
    color: appColor,
  },
  inputContainer: {
    position: "relative",
    marginBottom: 15,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
   
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#CCC",
  },
  input: {
    flex: 1,
    backgroundColor: "#FFF",
    color: appColor,

  },
  suggestionsContainer: {
    position: "absolute",
    top: 60,
    left: 0,
    right: 0,
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#CCC",
    borderRadius: 10,
    zIndex: 10,
    maxHeight: 150,
    overflow: "hidden",
  },
  suggestionItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#EEE",
  },
  suggestionText: {
    fontSize: 16,
    color: "#333",
  },
  dropdown: {
    backgroundColor: "#FFF",
    borderRadius: 10,
    color: appColor,
    borderWidth: 1,
    borderColor: "#CCC",
    marginBottom: 15,
  },
  slotContainer: {
    marginVertical: 20,
  },
  slotHeader: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
    color: appColor,
    paddingBottom: 10,
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap", // Wraps items to the next row
    justifyContent: "space-between",
  },
  slot: {
    flexBasis: "30%",
    padding: 10,
    backgroundColor: "#FFF",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#CCC",
    margin: 5,
    alignItems: "center",
  },
  availableSlot: {
    backgroundColor: "#fff",
    borderColor: "#005BB5",
  },
  unavailableSlot: {
    backgroundColor: "#A9A9A9",
    borderColor: "#CCC",
  },
  selectedSlot: {
    backgroundColor: appColor,
    borderColor: "#005BB5",
  },
  slotText: {
    fontSize: 16,
    color: appColor,
  },
  selectedSlotText: {
    color: "#FFF",
  },
  button: {
    backgroundColor: appColor,
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  picker: {
    color: appColor,
  },
  timeSlotContainer: {
    marginVertical: 20,
    borderWidth: 1,
    borderColor: "#CCC",
    borderRadius: 10,
    padding: 10,
    backgroundColor: "#FFF",
  },
  searchIcon: {
    width: 24,
    height: 24,
    tintColor: appColor, // Apply appColor to the icon
  },
  paymentDetailsContainer: {
  marginVertical: 20,
  padding: 15,
  backgroundColor: "#FFF",
  borderWidth: 1,
  borderColor: "#CCC",
  borderRadius: 10,
},
paymentLabel: {
  fontSize: 18,
  fontWeight: "bold",
  marginBottom: 5,
  color: appColor,
},
paymentText: {
  fontSize: 16,
  color: "#333",
},

});
 
export default BookingScreen;
 