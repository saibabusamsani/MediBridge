import React, { useEffect, useState } from "react";
import { View, Text, ActivityIndicator, FlatList, StyleSheet, Image, TouchableOpacity, RefreshControl, ScrollView } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { availableDoctorList, clearAvailDoctorData } from "./store/slices/AvailableDoctorSlice";
import { imageBaseURL } from "./AxiosClient";
import { appColor, appliteColor } from "./assets/colors";
import FastImage from "react-native-fast-image";
import { getDoctorEstimatedTime } from "./ApiService";
import { useNavigation } from "@react-navigation/native";

const AvailableDoctor = ({route}) => {
    const dispatch = useDispatch();
    const availDoctorData = useSelector(state => state.availDoctor.availDoctorData);
    const isLoading = useSelector(state => state.availDoctor.isLoading);
    const isError = useSelector(state => state.availDoctor.isError);
    const [doctorsTime, setDoctorTime] = useState([]);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const navigation=useNavigation();

    useEffect(() => {
        // Fetch initial doctor list and estimated time once on mount
        fetchData();
        return () => {
            dispatch(clearAvailDoctorData());
        };
    }, [dispatch]);

    const fetchData = async () => {
        dispatch(availableDoctorList({}));
        const response = await getDoctorEstimatedTime();
        setDoctorTime(response);
    };


    // useEffect(() => {
    //     console.log('availDoctorData:', availDoctorData);
    //     console.log('isLoading:', isLoading);
    //     console.log('isError:', isError);
    // }, [availDoctorData, isLoading, isError]);

    const onRefresh = async () => {
        dispatch(clearAvailDoctorData());
        setIsRefreshing(true);
        await dispatch(availableDoctorList({}));
        // neeed to create slice for this
        const response = await getDoctorEstimatedTime();
        setDoctorTime(response);
        setIsRefreshing(false);
    };
    const handleNextButtonPress = () => {
      if(route.params.isForFirstConsult){
        navigation.navigate('UserDetailsForm'); // Replace 'UserDetailsForm' with your target screen name

      }else{
        navigation.navigate('PatientComponent'); // Replace 'PatientComponent' with your target screen name
        
      }
        // Navigate to the desired screen or perform an action
    };




    // if (isLoading) {
    //     return (
    //         <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
    //             <ActivityIndicator size="large" color="#0000ff" />
    //         </View>
    //     );
    // }

    // if (isError) {
    //     return (
    //         <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
    //             <Text style={{ color: 'black' }}>Error fetching data</Text>
    //         </View>
    //     );
    // }

    // if (!availDoctorData || availDoctorData.length === 0 && doctorsTime || doctorsTime.length===0) {
    //     return (
    //         <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
    //             <Text style={{ color: 'black' }}>No doctors are available right now</Text>
    //         </View>
    //     );
    // }




    return (
        <View style={{ flex: 1, marginTop: '15%', color: appColor }}>
            {isLoading ? (
                <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                    <ActivityIndicator size="large" color="#0000ff" />
                </View>
            ) : isError ? (
                <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                    <Text style={{ color: 'black' }}>Error fetching data</Text>
                </View>
            ) : (!availDoctorData || availDoctorData.length === 0) && (!doctorsTime || doctorsTime.length === 0) ? (
                <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                    <Text style={{ color: 'black' }}>No doctors are available right now</Text>
                </View>
            )   : (
                <>
                    <Text style={{ fontSize: 20, fontWeight: 'bold', textAlign: 'center', color: appColor }}>Doctors Availability</Text>
                    <View style={styles.line} />
                    <ScrollView
                        refreshControl={
                            <RefreshControl
                                refreshing={isRefreshing}
                                onRefresh={onRefresh}
                            />
                        }
                    >
                        <FlatList
                            data={doctorsTime}
                            keyExtractor={(item, index) => item.employeeId ? item.employeeId.toString() : index.toString()}  // Safe check
                            renderItem={({ item }) => <DoctorCard doctor={item} />}
                            refreshing={isRefreshing}
                            onRefresh={onRefresh}
                            scrollEnabled={false}
                        />
                        <FlatList
                            data={availDoctorData}
                            keyExtractor={(item, index) => item.employeeId ? item.employeeId.toString() : index.toString()}  // Safe check
                            renderItem={({ item }) => <DoctorCard doctor={item} />}
                            refreshing={isRefreshing}
                            onRefresh={onRefresh}
                            scrollEnabled={false}
                        />
                    </ScrollView>
                    <TouchableOpacity style={styles.nextButton} onPress={handleNextButtonPress}>
                        <Text style={styles.nextButtonText}>Next</Text>
                    </TouchableOpacity>
                </>
            )}
        </View>
    );
};

const DoctorCard = ({ doctor }) => {
    const [showAllSpecializations, setShowAllSpecializations] = useState(false);

    const handleToggleSpecializations = () => {
        setShowAllSpecializations(!showAllSpecializations);
    };

    // Join specializations for truncated and full view
    const truncatedSpecializations = doctor.specializations.slice(0, 2).join(', ');
    const allSpecializations = doctor.specializations.join(', ');

    return (
        <View style={styles.card}>
            <View style={styles.cardContent}>


                <View>
                    <Image
                        source={doctor.photoPath ? { uri: `${imageBaseURL}${doctor.photoPath}` } : require('./assets/profile.png')}
                        style={styles.profilePic}
                    />
                </View>


                <View style={styles.detailsContainer}>
                    <Text style={styles.name}>{doctor.name}</Text>
                    <Text style={styles.specialization}>
                        {showAllSpecializations || doctor.specializations.length <= 2 ? allSpecializations : truncatedSpecializations}
                    </Text>
                    {doctor.specializations.length > 2 && (
                        <TouchableOpacity onPress={handleToggleSpecializations}>
                            <Text style={styles.toggleSpecializations}>
                                {showAllSpecializations ? 'less' : 'more...'}
                            </Text>
                        </TouchableOpacity>
                    )}

                </View>
                {doctor.readyToConnect ? (
                    <View>

                        <FastImage
                            style={styles.image}
                            source={require('./assets/available.gif')}
                            resizeMode={FastImage.resizeMode.cover}
                        />
                    </View>
                ) : (
                    <View>
                        <FastImage
                            style={styles.image}
                            source={require('./assets/not_available.gif')}
                            resizeMode={FastImage.resizeMode.cover}
                        />

                    </View>


                )}



            </View>

            <View style={{ alignItems: 'flex-end' }}>
                {!doctor.readyToConnect ? (
                    doctor.doctorConnectionEstimatedTime > 0 ? (
                        <Text style={{ color: 'grey', textAlign: 'center', fontSize: 18 }}>
                            Connection Time:
                            <Text style={styles.connectingText}>
                                {doctor.doctorConnectionEstimatedTime.toFixed(1)} mins
                            </Text>
                        </Text>

                    ) : (
                        <Text style={{ color: 'grey', textAlign: 'center', fontSize: 18 }}>
                            Connection Time :
                            <Text style={styles.connectingText}>
                                {doctor.averageTimeQueue.toFixed(1)} mins

                            </Text>
                        </Text>

                    )
                ) : null}
            </View>

        </View>



    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#fff',
        marginVertical: 5,
        marginHorizontal: 5,
        borderRadius: 10,
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowRadius: 5,
        shadowOffset: { width: 0, height: 2 },
        elevation: 3,
        padding: 10,


    },
    cardContent: {
        flexDirection: 'row',
    },
    profilePic: {
        width: 100,
        height: 100,
        borderRadius: 40,
        marginRight: 20,
    },
    detailsContainer: {
        flex: 1,
        alignSelf: 'center'
    },
    name: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 5,
        color: appColor
    },
    specialization: {
        fontSize: 14,
        color: '#555',
    },
    toggleSpecializations: {
        color: appColor,
        marginTop: 5,
    },
    moreSymbol: {
        fontSize: 16,
        color: appColor,
    },
    lessSymbol: {
        fontSize: 20,
        color: appColor,
        marginTop: 8,
    },
    noSpecializations: {
        fontSize: 18,
        color: 'gray',
        marginBottom: 8,
    },
    line: {
        height: 2,
        backgroundColor: appColor,
        width: '100%',
        marginTop: 10, // Adjust the margin as needed
        marginBottom: 10
    },
    image: {
        width: 50,
        height: 50,
    },
    connectingText: {
        fontSize: 16,
        color: 'black',
        fontWeight: 'bold',
        textAlign: 'center'
    },
    nextButton: {
        backgroundColor: appColor,
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        margin: 20,
        justifyContent: 'flex-end'
    },
    nextButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },

});


export default AvailableDoctor;
