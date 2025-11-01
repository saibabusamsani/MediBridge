// useZoomAnimation.js
import { useEffect, useRef } from 'react';
import { Animated } from 'react-native';

const useZoomAnimation = (duration = 2000) => {
  const scaleAnim = useRef(new Animated.Value(1)).current; // Initial scale is 1 (normal size)

  useEffect(() => {
    // Define the zoom-in and zoom-out animation
    const zoomEffect = () => {
      Animated.loop(
        Animated.sequence([
          // Zoom-in effect (scale up)
          Animated.timing(scaleAnim, {
            toValue: 1.1,  // Increase size to 1.1 times
            duration: duration,
            useNativeDriver: true,
          }),
          // Zoom-out effect (scale back to original)
          Animated.timing(scaleAnim, {
            toValue: 1,  // Reset to original size
            duration: duration,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };

    zoomEffect();
  }, [scaleAnim, duration]);

  return scaleAnim;
};

export default useZoomAnimation;
