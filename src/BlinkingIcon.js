import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';

export const BlinkingIcon = () => {
  const fadeAnimation = new Animated.Value(0);

  const startBlinking = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(fadeAnimation, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnimation, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  useEffect(() => {
    startBlinking();
  }, []);

  return (
    <Animated.View style={{ opacity: fadeAnimation }}>
      {/* Your blinking icon component goes here */}
      <Text style={{ color: 'green', fontSize: 18}}>●</Text>
    </Animated.View>
  );
};
