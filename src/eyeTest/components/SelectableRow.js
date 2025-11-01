// EyeTestKiosk/components/SelectableRow.js
import React from 'react';
import {TouchableOpacity, View, Text} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import {styles} from '../styles';

const SelectableRow = ({active, onPress, icon, iconColor, title, subtitle}) => (
  <TouchableOpacity
    onPress={onPress}
    style={[
      styles.selectRow,
      active
        ? {borderColor: '#3b82f6', backgroundColor: '#eff6ff', elevation: 2}
        : null,
    ]}>
    <View style={styles.rowBetween}>
      <View style={styles.rowCenter}>
        <Icon
          name={icon}
          size={28}
          color={iconColor}
          style={{marginRight: 12}}
        />
        <View>
          <Text style={styles.rowTitle}>{title}</Text>
          <Text style={styles.muted}>{subtitle}</Text>
        </View>
      </View>
      <Icon name="chevron-right" size={18} color="#9ca3af" />
    </View>
  </TouchableOpacity>
);

export default SelectableRow;
