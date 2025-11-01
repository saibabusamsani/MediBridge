import React, {useEffect, useRef} from 'react';
import {View, Animated, Dimensions} from 'react-native';
import Svg, {
  Defs,
  ClipPath,
  Path,
  LinearGradient,
  Stop,
  Rect,
  Circle,
  Text as SvgText,
} from 'react-native-svg';

const {width: screenWidth} = Dimensions.get('window');

const AnimatedLiquidFill = ({
  progress = 0, // 0-100 percentage
  size = screenWidth * 0.7,
  shape = 'ushape', // 'circle', 'square', 'ushape'
  frontWaveColor = 'rgba(33, 150, 243, 0.8)',
  behindWaveColor = 'rgba(33, 150, 243, 0.4)',
  borderColor = 'rgba(255, 255, 255, 0.4)',
  borderWidth = 3,
  animationSpeed = 2500,
  waveStrength = 20,
  isAnimating = true,
  centerText = '',
  textColor = '#fff',
  textSize = 32,
}) => {
  const waveAnimation1 = useRef(new Animated.Value(0)).current;
  const waveAnimation2 = useRef(new Animated.Value(0)).current;
  const progressAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animate progress
    Animated.timing(progressAnimation, {
      toValue: progress,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [progress, progressAnimation]);

  useEffect(() => {
    if (isAnimating) {
      // Start wave animations
      const wave1Animation = Animated.loop(
        Animated.timing(waveAnimation1, {
          toValue: 1,
          duration: animationSpeed,
          useNativeDriver: false,
        }),
      );

      const wave2Animation = Animated.loop(
        Animated.timing(waveAnimation2, {
          toValue: 1,
          duration: animationSpeed * 1.2, // Slightly different speed
          useNativeDriver: false,
        }),
      );

      wave1Animation.start();
      wave2Animation.start();

      return () => {
        wave1Animation.stop();
        wave2Animation.stop();
      };
    }
  }, [isAnimating, waveAnimation1, waveAnimation2, animationSpeed]);

  // Create U-shape path matching Android SafeyLiquidFillView
  const createUShapePath = (width, height) => {
    const radius = width / 2;
    return `
      M 0,0
      L 0,${height - radius}
      Q 0,${height} ${radius},${height}
      Q ${width},${height} ${width},${height - radius}
      L ${width},0
      Z
    `;
  };

  // Create wave path
  const createWavePath = (width, height, amplitude, offset, phase = 0) => {
    const points = [];
    const numPoints = 50;

    for (let i = 0; i <= numPoints; i++) {
      const x = (i / numPoints) * width;
      const y =
        height -
        offset +
        Math.sin((i / numPoints) * 4 * Math.PI + phase) * amplitude;
      points.push(`${i === 0 ? 'M' : 'L'} ${x},${y}`);
    }

    points.push(`L ${width},${height}`);
    points.push(`L 0,${height}`);
    points.push('Z');

    return points.join(' ');
  };

  // Get the container path based on shape
  const getContainerPath = () => {
    switch (shape) {
      case 'circle':
        return `M ${size / 2},0 A ${size / 2},${size / 2} 0 1,1 ${
          size / 2 - 0.1
        },0 Z`;
      case 'square':
        return `M 0,0 L ${size},0 L ${size},${size} L 0,${size} Z`;
      case 'ushape':
      default:
        return createUShapePath(size, size);
    }
  };

  const containerPath = getContainerPath();

  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Svg width={size} height={size}>
        <Defs>
          {/* Container clip path */}
          <ClipPath id="containerClip">
            <Path d={containerPath} />
          </ClipPath>

          {/* Wave gradients */}
          <LinearGradient
            id="frontWaveGradient"
            x1="0%"
            y1="0%"
            x2="0%"
            y2="100%">
            <Stop offset="0%" stopColor={frontWaveColor} stopOpacity="0.8" />
            <Stop offset="100%" stopColor={frontWaveColor} stopOpacity="1.0" />
          </LinearGradient>

          <LinearGradient
            id="behindWaveGradient"
            x1="0%"
            y1="0%"
            x2="0%"
            y2="100%">
            <Stop offset="0%" stopColor={behindWaveColor} stopOpacity="0.6" />
            <Stop offset="100%" stopColor={behindWaveColor} stopOpacity="0.8" />
          </LinearGradient>
        </Defs>

        {/* Container border */}
        <Path
          d={containerPath}
          fill="none"
          stroke={borderColor}
          strokeWidth={borderWidth}
        />

        {/* Animated liquid fill */}
        <Animated.View>
          <Svg width={size} height={size}>
            {/* Behind wave */}
            <Animated.Path
              clipPath="url(#containerClip)"
              fill="url(#behindWaveGradient)"
              d={waveAnimation2.interpolate({
                inputRange: [0, 1],
                outputRange: [
                  createWavePath(
                    size,
                    size,
                    waveStrength * 0.6,
                    progressAnimation.interpolate({
                      inputRange: [0, 100],
                      outputRange: [0, size],
                    }),
                    0,
                  ),
                  createWavePath(
                    size,
                    size,
                    waveStrength * 0.6,
                    progressAnimation.interpolate({
                      inputRange: [0, 100],
                      outputRange: [0, size],
                    }),
                    2 * Math.PI,
                  ),
                ],
              })}
            />

            {/* Front wave */}
            <Animated.Path
              clipPath="url(#containerClip)"
              fill="url(#frontWaveGradient)"
              d={waveAnimation1.interpolate({
                inputRange: [0, 1],
                outputRange: [
                  createWavePath(
                    size,
                    size,
                    waveStrength,
                    progressAnimation.interpolate({
                      inputRange: [0, 100],
                      outputRange: [0, size],
                    }),
                    Math.PI,
                  ),
                  createWavePath(
                    size,
                    size,
                    waveStrength,
                    progressAnimation.interpolate({
                      inputRange: [0, 100],
                      outputRange: [0, size],
                    }),
                    3 * Math.PI,
                  ),
                ],
              })}
            />
          </Svg>
        </Animated.View>

        {/* Center text */}
        {centerText && (
          <SvgText
            x={size / 2}
            y={size / 2}
            fontSize={textSize}
            fill={textColor}
            textAnchor="middle"
            alignmentBaseline="middle"
            fontWeight="bold">
            {centerText}
          </SvgText>
        )}
      </Svg>
    </View>
  );
};

export default AnimatedLiquidFill;
