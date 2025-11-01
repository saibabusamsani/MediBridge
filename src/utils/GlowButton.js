import React, { useRef } from 'react';
import { Animated, Text, TouchableWithoutFeedback, StyleSheet } from 'react-native';
import { LinearGradient } from 'react-native-linear-gradient';

// Custom Hook to create the glow animation logic
export const useGlowAnimation = () => {
  const scale = useRef(new Animated.Value(1)).current;
  const glowOpacity = useRef(new Animated.Value(0)).current;

  const handlePress = (callback) => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(scale, {
          toValue: 1.1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(glowOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(scale, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(glowOpacity, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => {
      if (callback) callback();
    });
  };

  return {
    scale,
    glowOpacity,
    handlePress,
  };
};

// Reusable Animated Button component
export const GlowButton = ({ text, animation, callback }) => (
  <TouchableWithoutFeedback onPress={() => animation.handlePress(callback)}>
    <Animated.View
      style={[
        styles.buttonContainer,
        {
          transform: [{ scale: animation.scale }],
        },
      ]}
    >
      {/* Circular Glow */}
      <Animated.View
        style={[
          styles.circularGlow,
          {
            opacity: animation.glowOpacity,
          },
        ]}
      />
      {/* Button */}
      <LinearGradient
        colors={["#449BB9", "#1F4653"]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.button}
      >
        <Text style={styles.buttonText}>{text}</Text>
      </LinearGradient>
    </Animated.View>
  </TouchableWithoutFeedback>
);

const styles = StyleSheet.create({
  buttonContainer: {
    marginBottom: 35,
    alignItems: "center",
    justifyContent: "center",
    width: "48%",
  },
  button: {
    width: 350,
    height: 350,
    borderRadius: 175,
    borderWidth: 10,
    borderColor: "white",
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: "#fff",
    fontSize: 40,
    fontWeight: "bold",
    textAlign: "center",
  },
  circularGlow: {
    position: "absolute",
    width: 400,
    height: 400,
    borderRadius: 200,
    backgroundColor: "rgba(34, 239, 187, 0.4)",
    zIndex: -1,
  },
});

