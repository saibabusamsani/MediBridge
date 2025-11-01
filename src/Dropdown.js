import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import SelectDropdown from 'react-native-select-dropdown'; // Import your dropdown library
import { useTranslation } from 'react-i18next';

const CustomDropdown = ({ data, onSelect, buttonTextAfterSelection, defaultButtonText,rowTextForSelection, selectedLanguage }) => {
  const { t} = useTranslation(selectedLanguage);

  return (
    <SelectDropdown
    data={data.map(item => ({ ...item, label: t(item.labelKey) }))}
    onSelect={onSelect}
      buttonTextAfterSelection={buttonTextAfterSelection}
      rowTextForSelection={rowTextForSelection}
      defaultButtonText={defaultButtonText}
      dropdownStyle={{
        backgroundColor: 'lightgray',
        borderWidth: 5,
        borderColor: 'black',
        borderRadius: 8,
        // Customize default dropdownStyle here
      }}
      buttonStyle={{
        backgroundColor: 'white',
        borderRadius: 8,
        width:'100%',
        height:41,
        borderColor:'black',
        borderWidth: 0.5,
        // Customize default buttonStyle here
      }}
      textStyle={{
        color: 'grey',
        textAlign: 'left',
      
        // Customize default textStyle here
      }}
     
    />
  );
};

export default CustomDropdown;