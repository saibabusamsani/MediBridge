import React, { useEffect, useState } from "react";
import { StyleSheet, View, FlatList, Text, ActivityIndicator, Alert, TouchableOpacity, ToastAndroid } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { refundProcessData } from './store/slices/RefundProcessSlice';
import { clearWaitingListData, waitingList } from "./store/slices/WaitingQueueSlice";
import { appColor } from "./assets/colors";
import { getRemovePatientFromQueue } from "./ApiService";
import { useNavigation } from "@react-navigation/native";
import SuccessScreen from "./SuccessScreen";

const PatientWaitingList = ({ patientId, visitId }) => {

    const navigation = useNavigation();
    const [refreshing, setRefreshing] = useState(false);
    const [isRefundApplicable, setIsRefundApplicable] = useState(false);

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

    const fetchCancelAPI = async () => {
        try {
            const response = await getRemovePatientFromQueue(patientId);
            if(response.status === 200)
            {
                ToastAndroid.show('Your consultation has been cancelled successfully', ToastAndroid.SHORT);
                navigation.replace('HomePage2');
            }

        } catch (error) {
            console.error(error);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        if (waitingPatientList.length > 0) {
            setIsRefundApplicable(waitingPatientList[0].refundApplicable);
        }
    }, [waitingPatientList]);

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
                    // Optionally, show an error message or handle the error appropriately
                  }
                }
            
        );
    };

    if (isLoadingWaiting) {
        return (
            <View style={styles.loader}>
                <ActivityIndicator size="large" color="#0000ff" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {isLoadingWaiting ? (
                <View style={styles.loader}>
                    <ActivityIndicator size="large" color="#0000ff" />
                </View>
            ) : isSuccessRefund ? (
                <SuccessScreen
                    label1="Congratulations"
                    label2="Refund Request Initiated"
                    onNavigate={() => {
                        // Navigate to another screen
                        navigation.replace('HomePage2');
                    }}
                />
            ) : null}
            <View style={styles.semiCircle}>
                <Text style={{ color: 'white', textAlign: 'center', fontWeight: 'bold', fontSize: 20, marginTop: 10 }}>
                    {patientId}
                </Text>
                {isRefundApplicable ? (
                    <TouchableOpacity style={styles.button} onPress={handleRefund}>
                        <Text style={styles.buttonText}>Refund</Text>
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity style={styles.button} onPress={handleCancel}>
                        <Text style={styles.buttonText}>Cancel</Text>
                    </TouchableOpacity>
                )}
            </View>
            <Text style={styles.title}>Patient Waiting List</Text>
            <View style={[styles.column, { paddingHorizontal: 16, backgroundColor: '#e0e0e0', borderRadius: 8, paddingVertical: 6 }]}>
                <View style={styles.splite}>
                    <Text style={styles.label}>Token ID</Text>
                </View>
                <View style={styles.splite}>
                    <Text style={styles.label}>Patient ID</Text>
                </View>
            </View>
            <FlatList
                data={waitingPatientList}
                keyExtractor={(item) => item.patientId.toString()}
                renderItem={({ item }) => (
                    <View style={styles.item}>
                        <View style={styles.column}>
                            <View style={styles.splite}>
                                <Text style={styles.value}>{item.positionInQueue}</Text>
                            </View>
                            <View style={styles.splite}>
                                <Text style={[styles.value, item.priorityPatient && styles.priorityPatient]}>{item.patientId}</Text>
                            </View>
                        </View>
                    </View>
                )}
                refreshing={refreshing}
                onRefresh={() => {
                    setRefreshing(true);
                    fetchPatients();
                }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
    },
    loader: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    item: {
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#ccc',
    },
    semiCircle: {
        width: '100%',
        height: 110,
        backgroundColor: appColor,
        borderBottomLeftRadius: 100,
        borderBottomRightRadius: 100,
        marginBottom: 25,
        alignItems: 'center'
    },
    column: {
        flexDirection: "row",
        marginTop: 20
    },
    label: {
        fontSize: 18,
        fontWeight: 'bold',
        color:'black'
    },
    value: {
        fontSize: 14,
        color: '#555',
    },
    splite: {
        width: '50%',
        alignItems: 'center',
        justifyContent: 'center'
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginTop: 20,
        textAlign: 'center'
    },
    button: {
        backgroundColor: '#fff',
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 5,
        marginTop: 10,
        alignItems: 'center',
        width: '40%',
        justifyContent: 'center'
    },
    buttonText: {
        color: appColor,
        fontSize: 20,
        fontWeight: 'bold',
    },
    priorityPatient: {
        color: 'red'
    }
});

export default PatientWaitingList;
