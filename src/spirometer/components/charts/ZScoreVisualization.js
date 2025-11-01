import React from 'react';
import {View, Dimensions} from 'react-native';
import Svg, {Rect, Line, Circle} from 'react-native-svg';

const {width} = Dimensions.get('window');

const ZScoreVisualization = ({zScore = 0, parameterName = '', style}) => {
  const chartWidth = width * 0.6;
  const chartHeight = 40;

  // Z-Score range: -5 to +3 (matching Android ZScoreGraph)
  const minZ = -5;
  const maxZ = 3;

  // Clamp z-score to valid range
  const clampedZScore = Math.max(minZ, Math.min(maxZ, zScore));

  // Calculate position
  const zPosition = ((clampedZScore - minZ) / (maxZ - minZ)) * chartWidth;

  // Color zones matching Android gradient
  const getZoneColor = z => {
    if (z < -1.625) return '#FFB600'; // Orange
    if (z < 0) return '#E8FFBF'; // Light green
    if (z < 1.625) return '#E8FFBF'; // Light green
    return '#FF324B'; // Red
  };

  return (
    <View style={[{width: chartWidth, height: chartHeight}, style]}>
      <Svg width={chartWidth} height={chartHeight}>
        {/* Background gradient zones */}
        <Rect
          x={0}
          y={0}
          width={chartWidth * 0.2}
          height={chartHeight}
          fill="#FFB600"
          opacity={0.3}
        />
        <Rect
          x={chartWidth * 0.2}
          y={0}
          width={chartWidth * 0.6}
          height={chartHeight}
          fill="#E8FFBF"
          opacity={0.3}
        />
        <Rect
          x={chartWidth * 0.8}
          y={0}
          width={chartWidth * 0.2}
          height={chartHeight}
          fill="#FF324B"
          opacity={0.3}
        />

        {/* Reference lines */}
        <Line
          x1={chartWidth * 0.2}
          y1={0}
          x2={chartWidth * 0.2}
          y2={chartHeight}
          stroke="#000"
          strokeWidth={1}
        />
        <Line
          x1={chartWidth * 0.5}
          y1={0}
          x2={chartWidth * 0.5}
          y2={chartHeight}
          stroke="#000"
          strokeWidth={1}
        />
        <Line
          x1={chartWidth * 0.8}
          y1={0}
          x2={chartWidth * 0.8}
          y2={chartHeight}
          stroke="#000"
          strokeWidth={1}
        />

        {/* Z-Score indicator */}
        <Circle
          cx={zPosition}
          cy={chartHeight / 2}
          r={6}
          fill="#000"
          stroke="#fff"
          strokeWidth={2}
        />
      </Svg>
    </View>
  );
};

export default ZScoreVisualization;
