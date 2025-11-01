// EyeTestKiosk/components/ChipButton.js

import React from 'react';
import {TouchableOpacity, Text, View, Animated} from 'react-native';
import {styles} from '../styles';
import {medicalColors} from '../../assets/colors';

const ChipButton = ({
  label, 
  active, 
  onPress, 
  icon,
  variant = 'default', // 'default', 'outlined', 'filled'
  disabled = false
}) => {
  const scaleValue = React.useRef(new Animated.Value(1)).current;
  const opacityValue = React.useRef(new Animated.Value(active ? 1 : 0.7)).current;

  React.useEffect(() => {
    Animated.timing(opacityValue, {
      toValue: active ? 1 : 0.7,
      duration: 150,
      useNativeDriver: true,
    }).start();
  }, [active, opacityValue]);

  const handlePressIn = () => {
    Animated.spring(scaleValue, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleValue, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const getChipStyle = () => {
    const baseStyle = [styles.professionalChip];
    
    if (variant === 'outlined') {
      baseStyle.push(styles.professionalChipOutlined);
    } else if (variant === 'filled') {
      baseStyle.push(styles.professionalChipFilled);
    }
    
    if (active) {
      baseStyle.push(styles.professionalChipActive);
    }
    
    if (disabled) {
      baseStyle.push(styles.professionalChipDisabled);
    }
    
    return baseStyle;
  };

  return (
    <Animated.View 
      style={[
        {transform: [{scale: scaleValue}], opacity: opacityValue}
      ]}
    >
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        activeOpacity={0.9}
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel={`${label} ${active ? 'selected' : 'not selected'}`}
        accessibilityState={{selected: active, disabled}}
        style={getChipStyle()}
      >
        <View style={styles.professionalChipContent}>
          {icon && (
            <View style={styles.professionalChipIcon}>
              {icon}
            </View>
          )}
          <Text 
            style={[
              styles.professionalChipText,
              active && styles.professionalChipTextActive,
              disabled && styles.professionalChipTextDisabled,
            ]}
          >
            {label}
          </Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default ChipButton;
