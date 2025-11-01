// EyeTestKiosk/components/Section.js
import React from 'react';
import {View, Text} from 'react-native';
import {styles} from '../styles';

const Section = ({title, children, bg = '#f1f5f9', titleColor = '#111827'}) => (
  <View style={[styles.section, {backgroundColor: bg}]}>
    <Text style={[styles.sectionHeader, {color: titleColor}]}>{title}</Text>
    <View style={{gap: 6}}>{children}</View>
  </View>
);

export default Section;
