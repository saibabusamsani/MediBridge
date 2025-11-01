// EyeTestKiosk/components/Header.js
import React from 'react';
import {View, Text, TouchableOpacity} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import {styles} from '../styles';

export const BackButton = ({onBack}) => (
  <TouchableOpacity onPress={onBack} style={styles.iconBtn}>
    <Icon name="chevron-left" size={22} color="#374151" />
  </TouchableOpacity>
);

const Header = ({title, onBack, icon, iconColor = '#111827'}) => (
  <View style={styles.headerRow}>
    {onBack ? <BackButton onBack={onBack} /> : null}
    {icon ? (
      <Icon name={icon} size={28} color={iconColor} style={{marginRight: 8}} />
    ) : null}
    <Text style={styles.headerTitle}>{title}</Text>
  </View>
);

export default Header;
