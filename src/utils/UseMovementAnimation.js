// useMovementAnimation.js
import { useEffect, useRef } from 'react';
import { Animated } from 'react-native';

const useMovementAnimation = (duration = 2000, moveDistance = 100) => {
  const animation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Define the animation to move the icon forward and backward
    const moveIcon = () => {
      Animated.loop(
        Animated.sequence([
          // Move forward (to the right)
          Animated.timing(animation, {
            toValue: moveDistance,
            duration: duration,
            useNativeDriver: true,
          }),
          // Move backward (to the left)
          Animated.timing(animation, {
            toValue: 0,
            duration: duration,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };

    moveIcon();
  }, [animation, duration, moveDistance]);

  // Return the animated value so it can be used in the component
  return animation;
};

export default useMovementAnimation;
