import React from 'react';
import {View, Text} from 'react-native';
import Svg, {Circle, Defs, LinearGradient, Stop} from 'react-native-svg';

const CircularProgress = ({
  progress,
  size = 100,
  strokeWidth = 8,
  progressColor = '#00A86B',
  backgroundColor = '#f0f0f0',
  maxValue = 100,
  showPercentage = true,
  showTitle = false,
  title = '',
  animated = true,
  children,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progressValue = Math.min(Math.max(progress, 0), maxValue);
  const strokeDashoffset =
    circumference - (progressValue / maxValue) * circumference;

  // Dynamic color based on progress
  const getDynamicColor = value => {
    if (value >= 100) return '#4CAF50'; // Green for 100%+
    if (value >= 80) return '#8BC34A'; // Light green for 80-99%
    if (value >= 60) return '#FFC107'; // Yellow for 60-79%
    if (value >= 40) return '#FF9800'; // Orange for 40-59%
    return '#F44336'; // Red for <40%
  };

  const finalColor =
    progressColor === 'dynamic'
      ? getDynamicColor(progressValue)
      : progressColor;

  return (
    <View
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
      }}>
      <Svg width={size} height={size}>
        <Defs>
          <LinearGradient
            id="progressGradient"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%">
            <Stop offset="0%" stopColor={finalColor} stopOpacity="1" />
            <Stop offset="100%" stopColor={finalColor} stopOpacity="0.7" />
          </LinearGradient>
        </Defs>

        {/* Background Circle */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={backgroundColor}
          strokeWidth={strokeWidth}
          fill="transparent"
        />

        {/* Progress Circle */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="url(#progressGradient)"
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={animated ? strokeDashoffset : 0}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>

      {/* Content Overlay */}
      <View
        style={{
          position: 'absolute',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        {showTitle && title && (
          <Text
            style={{
              fontSize: size * 0.08,
              fontWeight: '600',
              color: '#666',
              marginBottom: 2,
            }}>
            {title}
          </Text>
        )}

        {showPercentage && (
          <Text
            style={{
              fontSize: size * 0.18,
              fontWeight: 'bold',
              color: finalColor,
            }}>
            {Math.round(progressValue)}%
          </Text>
        )}

        {children}
      </View>
    </View>
  );
};

export default CircularProgress;
