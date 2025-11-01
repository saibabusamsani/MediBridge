import React from 'react';
import {TouchableOpacity, Text, Animated, StyleSheet} from 'react-native';
import LinearGradient from 'react-native-linear-gradient'; // or 'expo-linear-gradient'
import {medicalColors, styles} from '../styles';

const PillButton = ({
  label, 
  active, 
  onPress, 
  activeColor = medicalColors.primary,
  disabled = false,
  size = 'medium'
}) => {
  const animatedValue = React.useRef(new Animated.Value(active ? 1 : 0)).current;

  React.useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: active ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [active, animatedValue]);

  // For inactive state - solid color
  const backgroundColor = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [medicalColors.surface, 'transparent'], // transparent when active to show gradient
  });

  const textColor = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [medicalColors.onSurface, medicalColors.onPrimary],
  });

  const scale = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.98],
  });

  const gradientOpacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1], // Show gradient only when active
  });

  return (
    <Animated.View style={[{transform: [{scale}]}]}>
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.8}
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel={`${label} ${active ? 'selected' : 'not selected'}`}
        accessibilityState={{selected: active, disabled}}
        style={[
          styles.professionalPill,
          size === 'large' && styles.professionalPillLarge,
          size === 'small' && styles.professionalPillSmall,
          disabled && styles.professionalPillDisabled,
        ]}
      >
        <Animated.View 
          style={[
            styles.professionalPillInner,
            {backgroundColor},
            active && styles.professionalPillActive,
          ]}
        >
          {/* Gradient overlay for active state */}
          <Animated.View
            style={[
              {
                ...StyleSheet.absoluteFillObject,
                opacity: gradientOpacity,
                borderRadius: styles.professionalPillInner.borderRadius, // Match the pill's border radius
              }
            ]}
          >
            <LinearGradient
              colors={['#1b454eff', '#3EABC3']}
              start={{x: -0.1066, y: 0}}
              end={{x: 1.1479, y: 1}}
              angle={99.79}
              style={[
                StyleSheet.absoluteFill,
                {borderRadius: styles.professionalPillInner.borderRadius}
              ]}
            />
          </Animated.View>

          <Animated.Text 
            style={[
              styles.professionalPillText,
              {color: textColor},
              size === 'large' && styles.professionalPillTextLarge,
              size === 'small' && styles.professionalPillTextSmall,
            ]}
          >
            {label}
          </Animated.Text>
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default PillButton;
