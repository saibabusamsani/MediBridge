// EyeTestKiosk/components/RowTwo.js
import React from 'react';
import {Text} from 'react-native';
import {styles} from '../styles';

const RowTwo = ({left, right}) => (
  <Text style={styles.rowText}>
    <Text style={styles.rowLabel}>{left}: </Text>
    {right || '-'}
  </Text>
);

export default RowTwo;
