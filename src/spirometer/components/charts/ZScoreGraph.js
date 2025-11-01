import React, {useMemo} from 'react';
import {View, Text, Dimensions} from 'react-native';
import Svg, {
  Defs,
  LinearGradient,
  Stop,
  Rect,
  Line,
  Circle,
  Text as SvgText,
} from 'react-native-svg';

const {width: screenWidth} = Dimensions.get('window');

const ZScoreGraph = ({
  zScore = 0,
  paramName = '',
  width = screenWidth * 0.9,
  height = 80,
  showLabels = true,
  showValue = true,
}) => {
  // Constrain Z-Score to display range (-5 to 3) like Android
  const constrainedZScore = useMemo(() => {
    if (zScore < -5) return -5;
    if (zScore > 3) return 3;
    return zScore;
  }, [zScore]);

  // Calculate position of the Z-Score marker
  const markerPosition = useMemo(() => {
    // Map Z-Score from range [-5, 3] to [0, width-40] (with padding)
    const padding = 20;
    const graphWidth = width - padding * 2;
    const normalizedScore = (constrainedZScore + 5) / 8; // Normalize to 0-1
    return padding + normalizedScore * graphWidth;
  }, [constrainedZScore, width]);

  // Get color for Z-Score value
  const getZScoreColor = score => {
    if (score >= -1 && score <= 1) return '#00A86B'; // Normal (green)
    if (score >= -2 && score <= 2) return '#FFD700'; // Borderline (yellow)
    return '#FF4444'; // Abnormal (red)
  };

  // Get interpretation text
  const getInterpretation = score => {
    if (score >= -1 && score <= 1) return 'Normal';
    if (score >= -1.645 && score < -1) return 'Low Normal';
    if (score > 1 && score <= 1.645) return 'High Normal';
    if (score < -1.645) return 'Below LLN';
    return 'Above ULN';
  };

  const scoreColor = getZScoreColor(constrainedZScore);
  const interpretation = getInterpretation(constrainedZScore);

  return (
    <View style={{width, height: height + 40, alignItems: 'center'}}>
      {/* Parameter name and value */}
      {showValue && (
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            width: '100%',
            paddingHorizontal: 20,
            marginBottom: 8,
          }}>
          <Text
            style={{
              fontSize: 14,
              fontWeight: '600',
              color: '#333',
            }}>
            {paramName}
          </Text>
          <Text
            style={{
              fontSize: 14,
              fontWeight: 'bold',
              color: scoreColor,
            }}>
            Z = {zScore.toFixed(2)} ({interpretation})
          </Text>
        </View>
      )}

      {/* SVG Graph */}
      <Svg
        width={width}
        height={height}
        style={{backgroundColor: 'transparent'}}>
        <Defs>
          {/* Gradient for background zones */}
          <LinearGradient id="zScoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            {/* Very Low Zone (< -3) */}
            <Stop offset="0%" stopColor="#FF4444" stopOpacity="0.3" />
            {/* Low Zone (-3 to -1.645) */}
            <Stop offset="25%" stopColor="#FF8C00" stopOpacity="0.3" />
            {/* Normal Zone (-1.645 to 1.645) */}
            <Stop offset="37.5%" stopColor="#00A86B" stopOpacity="0.2" />
            <Stop offset="62.5%" stopColor="#00A86B" stopOpacity="0.2" />
            {/* High Zone (1.645 to 3) */}
            <Stop offset="87.5%" stopColor="#FFD700" stopOpacity="0.3" />
            {/* Very High Zone (> 3) */}
            <Stop offset="100%" stopColor="#FF4444" stopOpacity="0.3" />
          </LinearGradient>
        </Defs>

        {/* Background gradient */}
        <Rect
          x={0}
          y={height * 0.2}
          width={width}
          height={height * 0.6}
          fill="url(#zScoreGradient)"
          rx={4}
        />

        {/* Reference lines */}
        {/* LLN line (-1.645) */}
        <Line
          x1={20 + (3.355 / 8) * (width - 40)} // -1.645 position
          y1={height * 0.15}
          x2={20 + (3.355 / 8) * (width - 40)}
          y2={height * 0.85}
          stroke="#333"
          strokeWidth="1"
          strokeDasharray="2,2"
        />

        {/* Zero line */}
        <Line
          x1={20 + (5 / 8) * (width - 40)} // 0 position
          y1={height * 0.15}
          x2={20 + (5 / 8) * (width - 40)}
          y2={height * 0.85}
          stroke="#333"
          strokeWidth="2"
        />

        {/* ULN line (+1.645) */}
        <Line
          x1={20 + (6.645 / 8) * (width - 40)} // +1.645 position
          y1={height * 0.15}
          x2={20 + (6.645 / 8) * (width - 40)}
          y2={height * 0.85}
          stroke="#333"
          strokeWidth="1"
          strokeDasharray="2,2"
        />

        {/* Z-Score marker */}
        <Circle
          cx={markerPosition}
          cy={height * 0.5}
          r="6"
          fill={scoreColor}
          stroke="#fff"
          strokeWidth="2"
        />

        {/* Labels */}
        {showLabels && (
          <>
            {/* -5 label */}
            <SvgText
              x={20}
              y={height * 0.95}
              fontSize="10"
              fill="#666"
              textAnchor="middle">
              -5
            </SvgText>

            {/* -1.645 (LLN) label */}
            <SvgText
              x={20 + (3.355 / 8) * (width - 40)}
              y={height * 0.95}
              fontSize="10"
              fill="#666"
              textAnchor="middle">
              LLN
            </SvgText>

            {/* 0 label */}
            <SvgText
              x={20 + (5 / 8) * (width - 40)}
              y={height * 0.95}
              fontSize="10"
              fill="#333"
              textAnchor="middle"
              fontWeight="bold">
              0
            </SvgText>

            {/* +1.645 (ULN) label */}
            <SvgText
              x={20 + (6.645 / 8) * (width - 40)}
              y={height * 0.95}
              fontSize="10"
              fill="#666"
              textAnchor="middle">
              ULN
            </SvgText>

            {/* +3 label */}
            <SvgText
              x={width - 20}
              y={height * 0.95}
              fontSize="10"
              fill="#666"
              textAnchor="middle">
              +3
            </SvgText>
          </>
        )}
      </Svg>

      {/* Additional info */}
      {showValue && (
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'center',
            marginTop: 4,
          }}>
          <Text
            style={{
              fontSize: 11,
              color: '#666',
              textAlign: 'center',
            }}>
            LLN = Lower Limit of Normal | ULN = Upper Limit of Normal
          </Text>
        </View>
      )}
    </View>
  );
};

export default ZScoreGraph;
