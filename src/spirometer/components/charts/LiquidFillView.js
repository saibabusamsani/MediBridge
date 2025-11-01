import React, {useEffect, useRef} from 'react';
import {View, Animated, Dimensions} from 'react-native';

const {width, height} = Dimensions.get('window');

const LiquidFillView = ({
  progress = 0,
  predictedFVC = 4.5,
  currentVolume = 0,
}) => {
  const liquidAnimation = useRef(new Animated.Value(0)).current;
  const waveAnimation = useRef(new Animated.Value(0)).current;

  const containerWidth = width * 0.7;
  const containerHeight = width * 0.7;

  useEffect(() => {
    // Update liquid level based on progress
    const fillPercentage = Math.min(1, currentVolume / predictedFVC);

    Animated.timing(liquidAnimation, {
      toValue: fillPercentage,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [currentVolume, predictedFVC, liquidAnimation]);

  useEffect(() => {
    // Continuous wave animation
    const waveLoop = Animated.loop(
      Animated.timing(waveAnimation, {
        toValue: 1,
        duration: 2500,
        useNativeDriver: false,
      }),
    );
    waveLoop.start();
    return () => waveLoop.stop();
  }, [waveAnimation]);

  const liquidHeight = liquidAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, containerHeight * 0.8],
  });

  const waveOffset = waveAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, width * 2],
  });

  return (
    <View
      style={{
        width: containerWidth,
        height: containerHeight,
        backgroundColor: 'rgba(255,255,255,0.1)',
        overflow: 'hidden',
        justifyContent: 'flex-end',
        alignItems: 'center',
        position: 'relative',
        // U-shape styling (rounded bottom, straight top)
        borderTopLeftRadius: 0,
        borderTopRightRadius: 0,
        borderBottomLeftRadius: containerWidth / 2,
        borderBottomRightRadius: containerWidth / 2,
        borderWidth: 3,
        borderColor: 'rgba(255,255,255,0.4)',
      }}>
      {/* Animated liquid fill */}
      <Animated.View
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: liquidHeight,
          backgroundColor: 'rgba(255, 255, 255, 0.6)',
          borderBottomLeftRadius: containerWidth / 2,
          borderBottomRightRadius: containerWidth / 2,
        }}
      />

      {/* Wave effect */}
      <Animated.View
        style={{
          position: 'absolute',
          top: -20,
          left: waveOffset.interpolate({
            inputRange: [0, width],
            outputRange: [-width, 0],
          }),
          width: width * 2,
          height: 40,
          backgroundColor: 'rgba(255, 255, 255, 0.3)',
          borderRadius: 20,
        }}
      />
    </View>
  );
};

export default LiquidFillView;
