// components/VisionInputWithScan.js
import React from 'react';
import {View, Text, TextInput} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import {styles} from '../styles';

const VisionInputWithScan = ({
  label,
  value,
  placeholder,
  onChangeText,
  onScanPress,
  onCommit,
  borderStyle,
  onFocus,
  errorMsg, // new prop for error message
}) => {
  return (
    <View style={{flex: 1}}>
      <Text style={styles.label}>{label}</Text>
      <View style={{flexDirection: 'row', alignItems: 'center'}}>
        <TextInput
          value={value ?? ''}
          onChangeText={onChangeText}
          onSubmitEditing={({nativeEvent}) => onCommit?.(nativeEvent.text)}
          onEndEditing={({nativeEvent}) => onCommit?.(nativeEvent.text)}
          onFocus={onFocus}
          blurOnSubmit
          returnKeyType="done"
          placeholder={placeholder}
          placeholderTextColor="#9ca3af"
          style={[styles.input, borderStyle, {flex: 1, marginRight: 8}]}
          autoCapitalize="characters"
          keyboardType="default"
          maxLength={12}
        />
        <Icon
          name="camera"
          size={24}
          color="#7c3aed"
          onPress={onScanPress}
          accessibilityLabel={`${label} - Scan`}
        />
      </View>
      {borderStyle && borderStyle.borderColor === '#ef4444' && errorMsg ? (
        <Text style={{color: '#ef4444', fontSize: 13, marginTop: 2}}>
          {errorMsg}
        </Text>
      ) : null}
    </View>
  );
};

export default VisionInputWithScan;
