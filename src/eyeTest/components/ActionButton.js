// EyeTestKiosk/components/ActionButton.js
import React from 'react';
import { TouchableOpacity, Text } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { styles } from '../styles';

const ActionButton = ({ label, onPress, icon, bg = '#2563eb' }) => (
  <TouchableOpacity onPress={onPress} style={[styles.actionBtn, { backgroundColor: bg }]}>
    <Icon name={icon} size={18} color="#fff" style={{ marginRight: 6 }} />
    <Text style={styles.actionBtnText}>{label}</Text>
  </TouchableOpacity>
);

export default ActionButton;