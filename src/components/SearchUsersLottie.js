// components/SearchUsersLottie.js
import React, { useEffect, useRef } from 'react';
import { Platform, View } from 'react-native';
import LottieView from 'lottie-react-native';

const getLottieSource = (name) => {
  const sources = {
    search: require('../assets/lottie/search.json'),
    doctors: require('../assets/lottie/doctors.json'),
    // success: require('../assets/lottie/success.json'),
    // error: require('../assets/lottie/error.json'),
    // profile: require('../assets/lottie/profile.json'),
    // notification: require('../assets/lottie/notification.json'),
    // heart: require('../assets/lottie/heart.json'),
    // checkmark: require('../assets/lottie/checkmark.json'),
    // Add more animations as needed
  };
  return sources[name] || sources.search; // fallback to search if name not found
};

export default function SearchUsersLottie({
  size = 220,
  autoPlay = true,
  loop = true,
  speed = 1,
  playing = true,
  name = 'search1', 
  onAnimationFinish,
}) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    if (playing) {
      ref.current.play();
    } else {
      ref.current.pause();
    }
  }, [playing]);

  return (
    <View style={{ width: size, height: size }}>
      <LottieView
        ref={ref}
        source={getLottieSource(name)}
        autoPlay={autoPlay}
        loop={loop}
        speed={speed}
        resizeMode="contain"
        renderMode={Platform.OS === 'android' ? 'HARDWARE' : 'AUTOMATIC'}
        enableMergePathsAndroidForKitKatAndAbove
        style={{ width: '100%', height: '100%' }}
      />
    </View>
  );
}
