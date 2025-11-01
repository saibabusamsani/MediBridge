import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { w } from './responsive';

const StatusIndicator = ({ source, status = 'pending' }) => {
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const animation = useRef(null);
  const currentRotation = useRef(0); // to store current rotation value

  useEffect(() => {
    if (status === 'loading') {
      rotateAnim.setValue(0);
      animation.current = Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        })
      );
      animation.current.start();
    } else {
      if (animation.current) {
        animation.current.stop();
        animation.current = null;
      }
      // Save current rotation value and keep it fixed
      rotateAnim.stopAnimation((value) => {
        currentRotation.current = value;
        rotateAnim.setValue(value);
      });
    }
  }, [status]);

  // Interpolate rotation with offset from currentRotation ref
  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Animated.Image
      key={status}  // force image update when status changes
      source={source}
      style={[
        styles.image,
        {
          width: w(5),
          height: w(5),
          transform: [{ rotate: spin }],
        },
      ]}
    />
  );
};

const styles = StyleSheet.create({
  image: {
    resizeMode: 'contain',
  },
});

export default StatusIndicator;
