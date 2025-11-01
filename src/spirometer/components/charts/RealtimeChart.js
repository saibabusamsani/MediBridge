import React, {useMemo, useRef, useEffect} from 'react';
import {View, Dimensions} from 'react-native';
import Svg, {
  G,
  Path,
  Line,
  Text as SvgText,
  Defs,
  LinearGradient,
  Stop,
  Rect,
} from 'react-native-svg';

const {width: screenWidth} = Dimensions.get('window');

const RealtimeChart = ({
  data = [],
  chartType = 'flow-volume', // 'flow-volume' or 'volume-time'
  width = screenWidth * 0.9,
  height = 280,
  backgroundColor = '#1565C0',
  lineColor = '#ffffff',
  gridColor = 'rgba(255,255,255,0.3)',
  showGrid = true,
  showAxes = true,
  isRealtime = false,
  maxDataPoints = 2000,
  animationDuration = 100,
}) => {
  const pathRef = useRef(null);

  // Process and limit data points
  const processedData = useMemo(() => {
    if (!data || data.length === 0) return [];

    // Limit data points for performance
    const limitedData =
      data.length > maxDataPoints ? data.slice(-maxDataPoints) : data;

    return limitedData;
  }, [data, maxDataPoints]);

  // Calculate data bounds
  const bounds = useMemo(() => {
    if (processedData.length === 0) {
      return chartType === 'flow-volume'
        ? {minX: 0, maxX: 8, minY: -15, maxY: 15}
        : {minX: 0, maxX: 15, minY: 0, maxY: 8};
    }

    const xValues = processedData.map(point => point.x);
    const yValues = processedData.map(point => point.y);

    let minX = Math.min(...xValues);
    let maxX = Math.max(...xValues);
    let minY = Math.min(...yValues);
    let maxY = Math.max(...yValues);

    // Add padding and ensure sensible ranges
    if (chartType === 'flow-volume') {
      minX = Math.min(minX, 0);
      maxX = Math.max(maxX, 8);
      minY = Math.min(minY, -15);
      maxY = Math.max(maxY, 15);

      // Add 10% padding
      const xRange = maxX - minX;
      const yRange = maxY - minY;
      minX -= xRange * 0.1;
      maxX += xRange * 0.1;
      minY -= yRange * 0.1;
      maxY += yRange * 0.1;
    } else {
      minX = Math.min(minX, 0);
      maxX = Math.max(maxX, 15);
      minY = Math.min(minY, 0);
      maxY = Math.max(maxY, 8);

      // Add 5% padding
      const xRange = maxX - minX;
      const yRange = maxY - minY;
      minX -= xRange * 0.05;
      maxX += xRange * 0.05;
      minY -= yRange * 0.05;
      maxY += yRange * 0.05;
    }

    return {minX, maxX, minY, maxY};
  }, [processedData, chartType]);

  // Transform data coordinates to SVG coordinates
  const transformPoint = point => {
    const padding = 40;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    const x =
      padding +
      ((point.x - bounds.minX) / (bounds.maxX - bounds.minX)) * chartWidth;
    const y =
      padding +
      chartHeight -
      ((point.y - bounds.minY) / (bounds.maxY - bounds.minY)) * chartHeight;

    return {x, y};
  };

  // Generate SVG path from data points
  const generatePath = () => {
    if (processedData.length < 2) return '';

    const transformedPoints = processedData.map(transformPoint);

    let path = `M ${transformedPoints[0].x} ${transformedPoints[0].y}`;

    for (let i = 1; i < transformedPoints.length; i++) {
      path += ` L ${transformedPoints[i].x} ${transformedPoints[i].y}`;
    }

    return path;
  };

  // Generate grid lines
  const generateGridLines = () => {
    if (!showGrid) return [];

    const padding = 40;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;
    const lines = [];

    // Vertical grid lines
    const xSteps = 8;
    for (let i = 0; i <= xSteps; i++) {
      const x = padding + (i / xSteps) * chartWidth;
      lines.push(
        <Line
          key={`v-${i}`}
          x1={x}
          y1={padding}
          x2={x}
          y2={padding + chartHeight}
          stroke={gridColor}
          strokeWidth="1"
          strokeDasharray="2,2"
        />,
      );
    }

    // Horizontal grid lines
    const ySteps = chartType === 'flow-volume' ? 10 : 8;
    for (let i = 0; i <= ySteps; i++) {
      const y = padding + (i / ySteps) * chartHeight;
      lines.push(
        <Line
          key={`h-${i}`}
          x1={padding}
          y1={y}
          x2={padding + chartWidth}
          y2={y}
          stroke={gridColor}
          strokeWidth="1"
          strokeDasharray="2,2"
        />,
      );
    }

    return lines;
  };

  // Generate axis labels
  const generateAxisLabels = () => {
    if (!showAxes) return [];

    const padding = 40;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;
    const labels = [];

    // X-axis labels
    const xSteps = 4;
    for (let i = 0; i <= xSteps; i++) {
      const value = bounds.minX + (i / xSteps) * (bounds.maxX - bounds.minX);
      const x = padding + (i / xSteps) * chartWidth;

      labels.push(
        <SvgText
          key={`x-label-${i}`}
          x={x}
          y={padding + chartHeight + 20}
          fontSize="10"
          fill="#ffffff"
          textAnchor="middle"
          opacity="0.8">
          {value.toFixed(1)}
        </SvgText>,
      );
    }

    // Y-axis labels
    const ySteps = chartType === 'flow-volume' ? 6 : 4;
    for (let i = 0; i <= ySteps; i++) {
      const value = bounds.minY + (i / ySteps) * (bounds.maxY - bounds.minY);
      const y = padding + chartHeight - (i / ySteps) * chartHeight;

      labels.push(
        <SvgText
          key={`y-label-${i}`}
          x={padding - 10}
          y={y + 3}
          fontSize="10"
          fill="#ffffff"
          textAnchor="end"
          opacity="0.8">
          {value.toFixed(1)}
        </SvgText>,
      );
    }

    return labels;
  };

  // Generate zero line for flow-volume charts
  const generateZeroLine = () => {
    if (chartType !== 'flow-volume') return null;

    const padding = 40;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    // Find y position of zero line
    const zeroY =
      padding +
      chartHeight -
      ((0 - bounds.minY) / (bounds.maxY - bounds.minY)) * chartHeight;

    return (
      <Line
        x1={padding}
        y1={zeroY}
        x2={padding + chartWidth}
        y2={zeroY}
        stroke="#ffffff"
        strokeWidth="2"
        opacity="0.6"
      />
    );
  };

  const svgPath = generatePath();

  return (
    <View
      style={{
        backgroundColor,
        borderRadius: 8,
        overflow: 'hidden',
      }}>
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient
            id="backgroundGradient"
            x1="0%"
            y1="0%"
            x2="0%"
            y2="100%">
            <Stop offset="0%" stopColor={backgroundColor} stopOpacity="1" />
            <Stop offset="100%" stopColor={backgroundColor} stopOpacity="0.8" />
          </LinearGradient>
        </Defs>

        {/* Background */}
        <Rect width={width} height={height} fill="url(#backgroundGradient)" />

        {/* Grid lines */}
        <G>{generateGridLines()}</G>

        {/* Zero line for flow-volume charts */}
        {generateZeroLine()}

        {/* Data path */}
        {svgPath && (
          <Path
            ref={pathRef}
            d={svgPath}
            stroke={lineColor}
            strokeWidth="2.8"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.9"
          />
        )}

        {/* Axis labels */}
        <G>{generateAxisLabels()}</G>

        {/* Chart title indicators */}
        {chartType === 'flow-volume' && (
          <>
            <SvgText
              x={width - 20}
              y={height - 10}
              fontSize="12"
              fill="#ffffff"
              textAnchor="end"
              opacity="0.7">
              Volume (L)
            </SvgText>
            <SvgText
              x={20}
              y={20}
              fontSize="12"
              fill="#ffffff"
              textAnchor="start"
              opacity="0.7">
              Flow (L/s)
            </SvgText>
          </>
        )}

        {chartType === 'volume-time' && (
          <>
            <SvgText
              x={width - 20}
              y={height - 10}
              fontSize="12"
              fill="#ffffff"
              textAnchor="end"
              opacity="0.7">
              Time (s)
            </SvgText>
            <SvgText
              x={20}
              y={20}
              fontSize="12"
              fill="#ffffff"
              textAnchor="start"
              opacity="0.7">
              Volume (L)
            </SvgText>
          </>
        )}
      </Svg>
    </View>
  );
};

export default RealtimeChart;
