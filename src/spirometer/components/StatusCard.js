import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
// import { MEDICAL_COLORS } from '../../utils/constants';
import {MEDICAL_COLORS} from '../utils/Constants';

const StatusCard = ({title, children, style}) => {
  return (
    <View style={[styles.card, style]}>
      <Text style={styles.title}>{title}</Text>
      {children}
    </View>
  );
};

const StatusRow = ({label, value, valueColor}) => (
  <View style={styles.row}>
    <Text style={styles.label}>{label}</Text>
    <Text style={[styles.value, {color: valueColor || MEDICAL_COLORS.text}]}>
      {value}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: MEDICAL_COLORS.background,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: MEDICAL_COLORS.chartPrimary,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    color: MEDICAL_COLORS.mediumGray,
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
  },
});

StatusCard.Row = StatusRow;

export default StatusCard;
