// EyeTestKiosk/components/PickerLike.js
import React from 'react';
import {View, TouchableOpacity, Text} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import {styles} from '../styles';

const PickerLike = ({value, onChange, options}) => (
  <View style={{gap: 8}}>
    {options.map(opt => (
      <TouchableOpacity
        key={opt}
        onPress={() => onChange(opt)}
        style={[
          styles.pickerRow,
          value === opt
            ? {borderColor: '#22c55e', backgroundColor: '#ecfdf5'}
            : null,
        ]}>
        <Text style={styles.pickerText}>{opt}</Text>
        {value === opt ? <Icon name="check" size={18} color="#16a34a" /> : null}
      </TouchableOpacity>
    ))}
  </View>
);

export default PickerLike;
