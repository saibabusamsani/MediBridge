import React, { useEffect, useState } from 'react';
import { View, TouchableOpacity, Image, Text, ImageBackground, StyleSheet, TextInput, ActivityIndicator, Alert } from 'react-native';
import { appColor } from './assets/colors';
import { useDispatch, useSelector } from 'react-redux';
import { clearDoctorFeedBackData, doctorFeedBack } from './store/slices/DoctorFeedBackSlice';
import { useNavigation } from '@react-navigation/native';
import {t} from "i18next";

const DoctorFeedBackScreen = ({ route }) => {
    const [selectedRating, setSelectedRating] = useState(0);
    const [feedback, setFeedback] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    console.log('doctorId', route);

    const docId = route.params;
    const selectedStarImage = require('./assets/selected-start.png');
    const deselectedStarImage = require('./assets/deselected-star.png');
    const isSuccess = useSelector((state) => state.doctorFeedBack.isSuccess);

    const dispatch = useDispatch();
    const navigation = useNavigation();

    useEffect(() => {
        if (isSuccess) {
            setIsLoading(false);
            Alert.alert(
                t("feedback_title"),
                     t("feedback_message"),
                [
                    {
                        text: t("OK"),
                        onPress: () => {
                            dispatch(clearDoctorFeedBackData());
                            navigation.replace('HomePage2');
                        }
                    }
                ]
            );
        }
    }, [isSuccess]);

    const handlePress = (position) => {
        if (position === selectedRating) {
            setSelectedRating(0);
        } else {
            setSelectedRating(position);
        }
    };

    const renderStar = (position) => {
        const imageSource = selectedRating >= position ? selectedStarImage : deselectedStarImage;
        return (
            <TouchableOpacity onPress={() => handlePress(position)} key={position}>
                <Image source={imageSource} style={styles.starImage} />
            </TouchableOpacity>
        );
    };

    const handleSubmit = () => {
        const EmployeeFeedbackDTO = {
            doctorId: docId,
            feedBack: feedback,
            rating: selectedRating,
        };
        setIsLoading(true);
        dispatch(doctorFeedBack(EmployeeFeedbackDTO));
    };

    return (
        <ImageBackground source={require('../src/assets/vitalBack.jpg')} style={styles.container} opacity={0.5}>
            <View style={styles.bottomContainer}>
                <Text style={styles.ratingText}>
                    Please Rate your doctor consultation
                </Text>
                <View style={styles.starContainer}>
                    {[1, 2, 3, 4, 5].map((position) => renderStar(position))}
                </View>
                <TextInput
                    style={styles.feedbackInput}
                    placeholder={t("feedback_write")}
                    placeholderTextColor={'black'}
                    color='black'
                    value={feedback}
                    onChangeText={setFeedback}
                />
                <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={isLoading}>
                    {isLoading ? (
                        <ActivityIndicator size="small" color="#fff" />
                    ) : (
                        <Text style={styles.submitText}>{t("submit")}</Text>
                    )}
                </TouchableOpacity>
            </View>
        </ImageBackground>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    bottomContainer: {
        marginTop: '40%',
        height: '50%',
        width: '100%',
        alignItems: 'center',
    },
    ratingText: {
        fontWeight: 'bold',
        fontSize: 20,
        alignSelf: 'center',
        color: appColor,
        marginTop: '10%',
    },
    starContainer: {
        flexDirection: 'row',
        marginTop: '10%',
        alignSelf: 'center',
    },
    starImage: {
        width: 50,
        height: 50,
        marginLeft: 10,
    },
    feedbackInput: {
        width: '70%',
        height: 100,
        borderWidth: 1,
        borderColor: 'gray',
        borderRadius: 5,
        marginTop: '10%',
        padding: 10,
    },
    submitButton: {
        backgroundColor: appColor,
        paddingVertical: 10,
        paddingHorizontal: 30,
        borderRadius: 30,
        width: '40%',
        marginTop: 20,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
        overflow: 'hidden',
        position: 'relative',
        justifyContent: 'center',
        alignItems: 'center',
    },
    submitText: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
        textAlign: 'center',
    },
});

export default DoctorFeedBackScreen;
