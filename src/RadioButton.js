// MaritalStatusRadioButton.js
import React, { useEffect } from 'react';
import { View, Text , StyleSheet, TouchableOpacity} from 'react-native';
import { RadioButton } from 'react-native-paper';
import { useTranslation } from 'react-i18next';


    const MaritalStatusRadioButton = ({ value, onValueChange, selectedLanguage }) => {

        const { t} = useTranslation(selectedLanguage);

       
      
        return (
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <RadioButton.Group
                    onValueChange={onValueChange}
                    value={value}>
                    <View style={{ flexDirection: 'row', marginTop: 10 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <RadioButton value="MARRIED" color='white' uncheckedColor='white'/>
                            <Text style={{ color: 'white', fontSize: 18, marginLeft: 5 }}>{t('married')}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 20 }}>
                            <RadioButton value="UNMARRIED" uncheckedColor='white' color='white' />
                            <Text style={{ color: 'white', fontSize: 18, marginLeft: 5 }}>{t('unmarried')}</Text>
                        </View>
                    </View>
                </RadioButton.Group>
            </View>
        );
    };
    
    const RadioButton1 = ({ value, onValueChange , selectedLanguage}) => {
        const { t} = useTranslation(selectedLanguage);
        return (
          <View style={styles.container}>
            <RadioButton.Group
                    onValueChange={onValueChange}
                    value={value}>
                    <View style={{ flexDirection: 'row', marginTop: 10 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <RadioButton value="YES" color='black' uncheckedColor='black'/>
                            <Text style={{ color: 'black', fontSize: 15, marginLeft: 5 }}>{t('yes')}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 20 }}>
                            <RadioButton value="NO" uncheckedColor='black' color='black' />
                            <Text style={{ color: 'black', fontSize: 15, marginLeft: 5 }}>{t('no')}</Text>
                        </View>
                    </View>
                </RadioButton.Group>
          </View>
        );
      };

      const PriorityPatientButton = ({ value, onValueChange, selectedLanguage }) => {
        const { t } = useTranslation(selectedLanguage);
      
        const handleValueChange = (newValue) => {
          onValueChange(newValue === 'YES');
        };
      
        return (
          <View style={styles.container}>
            <RadioButton.Group
              onValueChange={handleValueChange}
              value={value === true ? 'YES' : value === false ? 'NO' : null}

            >
              <View style={{ flexDirection: 'row', marginTop: 10 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <RadioButton value="YES" color='black' uncheckedColor='black' />
                  <Text style={{ color: 'black', fontSize: 15, marginLeft: 5 }}>{t('yes')}</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 20 }}>
                  <RadioButton value="NO" uncheckedColor='black' color='black' />
                  <Text style={{ color: 'black', fontSize: 15, marginLeft: 5 }}>{t('no')}</Text>
                </View>
              </View>
            </RadioButton.Group>
          </View>
        );
      };
      
     
      const GenderRadioButton = ({ value, onValueChange, selectedLanguage }) => {

        const { t} = useTranslation(selectedLanguage);

        return (
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <RadioButton.Group
                    onValueChange={onValueChange}
                    value={value}>
                    <View style={{ flexDirection: 'row', marginTop: 10 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <RadioButton value="MALE" color='white' uncheckedColor='white'/>
                            <Text style={{ color: 'white', fontSize: 18, marginLeft: 3 }}>{t('male')}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 10 }}>
                            <RadioButton value="FEMALE" uncheckedColor='white' color='white' />
                            <Text style={{ color: 'white', fontSize: 18, marginLeft: 3 }}>{t('female')}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 10 }}>
                            <RadioButton value="OTHER" uncheckedColor='white' color='white' />
                            <Text style={{ color: 'white', fontSize: 18, marginLeft: 3 }}>{t('other')}</Text>
                        </View>
                    </View>
                </RadioButton.Group>
            </View>
        );
    };

   
    

const styles = StyleSheet.create({
    container: {
      alignItems: 'center',
      marginBottom: 10,
    },
    radioButton: {
      width: 20,
      height: 20,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: 'black',
      marginLeft: 10,
      justifyContent: 'center',
      alignItems: 'center',
    },
    radioInnerCircle: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: 'black',
    },
  });
  export  {MaritalStatusRadioButton, RadioButton1, GenderRadioButton, PriorityPatientButton};
