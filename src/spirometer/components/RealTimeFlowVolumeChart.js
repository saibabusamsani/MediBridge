import React, {useEffect, useRef, useMemo} from 'react';
import {View, Dimensions, Text} from 'react-native';
import Svg, {
  Path,
  Line,
  Circle,
  G,
  Text as SvgText,
  Defs,
  LinearGradient,
  Stop,
  Rect,
} from 'react-native-svg';

const {width} = Dimensions.get('window');

const CHART_WIDTH = width * 0.92;
const CHART_HEIGHT = 300;
const MARGIN = 20;

// Clinical spirometry ranges (matching Android GraphFragment)
const MAX_FLOW = 16; // ±16 L/s for comprehensive range
const MIN_FLOW = -16;
const MAX_VOLUME = 10; // 0-10L volume range
const MIN_VOLUME = -1; // Allow small negative margin

const RealTimeFlowVolumeChart = ({
  flow = [],
  volume = [],
  isActive = false,
  currentFlow = 0,
  currentVolume = 0,
  testPhase = 'expiration',
  maxDataPoints = 1500,
  showGrid = true,
  showLabels = true,
  showCurrentPoint = true,
}) => {
  const pathRef = useRef('');
  const previousPathRef = useRef('');

  // Convert clinical values to screen coordinates
  const toScreenX = vol => {
    const normalized = (vol - MIN_VOLUME) / (MAX_VOLUME - MIN_VOLUME);
    return MARGIN + normalized * (CHART_WIDTH - 2 * MARGIN);
  };

  const toScreenY = flowVal => {
    const normalized = (flowVal - MIN_FLOW) / (MAX_FLOW - MIN_FLOW);
    return CHART_HEIGHT - MARGIN - normalized * (CHART_HEIGHT - 2 * MARGIN);
  };

  // Process and create flow-volume path
  const {pathData, currentPoint, loopQuality} = useMemo(() => {
    if (!flow.length || !volume.length) {
      return {pathData: '', currentPoint: null, loopQuality: 'insufficient'};
    }

    // Create flow-volume pairs with performance optimization
    const points = [];
    const dataLength = Math.min(flow.length, volume.length);
    const startIndex = Math.max(0, dataLength - maxDataPoints);

    for (let i = startIndex; i < dataLength; i++) {
      if (flow[i] !== undefined && volume[i] !== undefined) {
        const x = toScreenX(volume[i]);
        const y = toScreenY(flow[i]);

        // Clamp to chart bounds
        const clampedX = Math.max(MARGIN, Math.min(CHART_WIDTH - MARGIN, x));
        const clampedY = Math.max(MARGIN, Math.min(CHART_HEIGHT - MARGIN, y));

        points.push({
          x: clampedX,
          y: clampedY,
          originalFlow: flow[i],
          originalVolume: volume[i],
          index: i,
        });
      }
    }

    // Create smooth curve path
    let pathData = '';
    if (points.length > 1) {
      pathData = `M${points[0].x},${points[0].y}`;

      // Use quadratic curves for smooth flow-volume loop
      for (let i = 1; i < points.length; i++) {
        if (i < points.length - 1) {
          const midX = (points[i].x + points[i + 1].x) / 2;
          const midY = (points[i].y + points[i + 1].y) / 2;
          pathData += ` Q${points[i].x},${points[i].y} ${midX},${midY}`;
        } else {
          pathData += ` L${points[i].x},${points[i].y}`;
        }
      }
    }

    // Calculate current point
    const currentPoint =
      points.length > 0
        ? {
            x: toScreenX(currentVolume),
            y: toScreenY(currentFlow),
            phase: testPhase,
          }
        : null;

    // Assess loop quality
    const expiratoryPoints = points.filter(p => p.originalFlow > 0).length;
    const inspiratoryPoints = points.filter(p => p.originalFlow < 0).length;
    const totalRange =
      Math.max(...points.map(p => p.originalVolume)) -
      Math.min(...points.map(p => p.originalVolume));

    let quality = 'poor';
    if (expiratoryPoints > 50 && inspiratoryPoints > 30 && totalRange > 2) {
      quality = 'excellent';
    } else if (
      expiratoryPoints > 30 &&
      inspiratoryPoints > 20 &&
      totalRange > 1.5
    ) {
      quality = 'good';
    } else if (expiratoryPoints > 20 && totalRange > 1) {
      quality = 'fair';
    }

    return {pathData, currentPoint, loopQuality: quality};
  }, [flow, volume, currentFlow, currentVolume, testPhase, maxDataPoints]);

  // Grid lines for clinical reference
  const gridLines = useMemo(() => {
    if (!showGrid) return null;

    const lines = [];

    // Vertical volume lines (every 2L)
    for (let vol = 0; vol <= MAX_VOLUME; vol += 2) {
      const x = toScreenX(vol);
      lines.push(
        <Line
          key={`vol-${vol}`}
          x1={x}
          y1={MARGIN}
          x2={x}
          y2={CHART_HEIGHT - MARGIN}
          stroke="rgba(255, 255, 255, 0.2)"
          strokeWidth="1"
          strokeDasharray="3,3"
        />,
      );
    }

    // Horizontal flow lines (every 4 L/s)
    for (let flowVal = MIN_FLOW; flowVal <= MAX_FLOW; flowVal += 4) {
      const y = toScreenY(flowVal);
      lines.push(
        <Line
          key={`flow-${flowVal}`}
          x1={MARGIN}
          y1={y}
          x2={CHART_WIDTH - MARGIN}
          y2={y}
          stroke="rgba(255, 255, 255, 0.2)"
          strokeWidth="1"
          strokeDasharray="3,3"
        />,
      );
    }

    // Zero lines (more prominent)
    const zeroFlowY = toScreenY(0);
    const zeroVolumeX = toScreenX(0);

    lines.push(
      <Line
        key="zero-flow"
        x1={MARGIN}
        y1={zeroFlowY}
        x2={CHART_WIDTH - MARGIN}
        y2={zeroFlowY}
        stroke="rgba(255, 255, 255, 0.5)"
        strokeWidth="2"
      />,
    );

    lines.push(
      <Line
        key="zero-volume"
        x1={zeroVolumeX}
        y1={MARGIN}
        x2={zeroVolumeX}
        y2={CHART_HEIGHT - MARGIN}
        stroke="rgba(255, 255, 255, 0.5)"
        strokeWidth="2"
      />,
    );

    return <G>{lines}</G>;
  }, [showGrid]);

  // Axis labels
  const axisLabels = useMemo(() => {
    if (!showLabels) return null;

    const labels = [];

    // Volume labels (bottom axis)
    for (let vol = 0; vol <= MAX_VOLUME; vol += 2) {
      const x = toScreenX(vol);
      labels.push(
        <SvgText
          key={`vol-label-${vol}`}
          x={x}
          y={CHART_HEIGHT - 5}
          fontSize="10"
          fill="rgba(255, 255, 255, 0.8)"
          textAnchor="middle">
          {vol}
        </SvgText>,
      );
    }

    // Flow labels (left axis)
    for (let flowVal = MIN_FLOW; flowVal <= MAX_FLOW; flowVal += 8) {
      const y = toScreenY(flowVal);
      labels.push(
        <SvgText
          key={`flow-label-${flowVal}`}
          x={10}
          y={y + 3}
          fontSize="10"
          fill="rgba(255, 255, 255, 0.8)"
          textAnchor="middle">
          {flowVal > 0 ? `+${flowVal}` : flowVal}
        </SvgText>,
      );
    }

    return <G>{labels}</G>;
  }, [showLabels]);

  // Get quality color
  const getQualityColor = quality => {
    switch (quality) {
      case 'excellent':
        return '#4CAF50';
      case 'good':
        return '#8BC34A';
      case 'fair':
        return '#FFC107';
      case 'poor':
        return '#F44336';
      default:
        return '#9E9E9E';
    }
  };

  return (
    <View style={{alignItems: 'center', marginVertical: 10}}>
      {/* Chart Title */}
      <Text
        style={{
          color: 'white',
          fontSize: 16,
          fontWeight: 'bold',
          marginBottom: 8,
        }}>
        Flow-Volume Loop ({loopQuality} quality)
      </Text>

      {/* SVG Chart */}
      <Svg width={CHART_WIDTH} height={CHART_HEIGHT}>
        <Defs>
          <LinearGradient id="loopGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
            <Stop offset="50%" stopColor="#ffffff" stopOpacity="0.7" />
            <Stop offset="100%" stopColor="#ffffff" stopOpacity="0.5" />
          </LinearGradient>

          <LinearGradient
            id="currentPointGradient"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%">
            <Stop
              offset="0%"
              stopColor={testPhase === 'expiration' ? '#2196F3' : '#4CAF50'}
              stopOpacity="1"
            />
            <Stop
              offset="100%"
              stopColor={testPhase === 'expiration' ? '#1976D2' : '#388E3C'}
              stopOpacity="0.8"
            />
          </LinearGradient>
        </Defs>

        {/* Background */}
        <Rect
          x={0}
          y={0}
          width={CHART_WIDTH}
          height={CHART_HEIGHT}
          fill="rgba(255, 255, 255, 0.05)"
        />

        {/* Grid */}
        {gridLines}

        {/* Flow-Volume Loop Path */}
        {pathData && (
          <Path
            d={pathData}
            stroke="url(#loopGradient)"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Current Point Indicator */}
        {showCurrentPoint && currentPoint && isActive && (
          <G>
            {/* Outer ring */}
            <Circle
              cx={currentPoint.x}
              cy={currentPoint.y}
              r="8"
              fill="none"
              stroke="url(#currentPointGradient)"
              strokeWidth="2"
              opacity="0.6"
            />
            {/* Inner point */}
            <Circle
              cx={currentPoint.x}
              cy={currentPoint.y}
              r="4"
              fill="url(#currentPointGradient)"
            />
          </G>
        )}

        {/* Axis Labels */}
        {axisLabels}

        {/* Axis Titles */}
        <SvgText
          x={CHART_WIDTH / 2}
          y={CHART_HEIGHT - 2}
          fontSize="12"
          fill="rgba(255, 255, 255, 0.9)"
          textAnchor="middle"
          fontWeight="bold">
          Volume (L)
        </SvgText>

        <SvgText
          x={8}
          y={CHART_HEIGHT / 2}
          fontSize="12"
          fill="rgba(255, 255, 255, 0.9)"
          textAnchor="middle"
          fontWeight="bold"
          transform={`rotate(-90, 8, ${CHART_HEIGHT / 2})`}>
          Flow (L/s)
        </SvgText>
      </Svg>

      {/* Real-time Info */}
      {isActive && (
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-around',
            width: '100%',
            marginTop: 8,
            paddingHorizontal: 20,
          }}>
          <View style={{alignItems: 'center'}}>
            <Text style={{color: 'white', fontSize: 12, opacity: 0.8}}>
              Current Flow
            </Text>
            <Text
              style={{
                color: testPhase === 'expiration' ? '#2196F3' : '#4CAF50',
                fontSize: 14,
                fontWeight: 'bold',
              }}>
              {currentFlow.toFixed(2)} L/s
            </Text>
          </View>

          <View style={{alignItems: 'center'}}>
            <Text style={{color: 'white', fontSize: 12, opacity: 0.8}}>
              Current Volume
            </Text>
            <Text style={{color: 'white', fontSize: 14, fontWeight: 'bold'}}>
              {Math.abs(currentVolume).toFixed(2)} L
            </Text>
          </View>

          <View style={{alignItems: 'center'}}>
            <Text style={{color: 'white', fontSize: 12, opacity: 0.8}}>
              Phase
            </Text>
            <Text
              style={{
                color: testPhase === 'expiration' ? '#2196F3' : '#4CAF50',
                fontSize: 14,
                fontWeight: 'bold',
              }}>
              {testPhase === 'expiration' ? 'Exhale ↑' : 'Inhale ↓'}
            </Text>
          </View>
        </View>
      )}

      {/* Quality Indicator */}
      <View
        style={{
          marginTop: 8,
          paddingHorizontal: 12,
          paddingVertical: 4,
          backgroundColor: getQualityColor(loopQuality),
          borderRadius: 12,
        }}>
        <Text
          style={{
            color: 'white',
            fontSize: 12,
            fontWeight: 'bold',
          }}>
          Loop Quality:{' '}
          {loopQuality.charAt(0).toUpperCase() + loopQuality.slice(1)}
        </Text>
      </View>
    </View>
  );
};

export default RealTimeFlowVolumeChart;
