import React, {useMemo, useCallback} from 'react';
import {View, Dimensions, Text} from 'react-native';
import Svg, {
  Path,
  Circle,
  Line,
  G,
  Text as SvgText,
  Defs,
  LinearGradient,
  Stop,
  Rect,
} from 'react-native-svg';

const {width} = Dimensions.get('window');

const CHART_WIDTH = width * 0.9;
const CHART_HEIGHT = 180;
const MARGIN = 25;

// Clinical ranges
const MAX_VOLUME = 8; // 0-8 L volume range
const MIN_VOLUME = 0;
const MAX_TIME = 15; // 0-15 seconds
const MIN_TIME = 0;

const RealTimeVolumeTimeChart = ({
  time = [],
  volume = [],
  currentVolume = 0,
  currentTime = 0,
  predictedFVC = 0,
  isActive = false,
  showPredictedLine = true,
  maxDataPoints = 1000,
  showGrid = true,
  showLabels = true,
  showFEV1Marker = true,
}) => {
  // Scale functions
  const scaleTime = useCallback(t => {
    const normalized = Math.max(
      0,
      Math.min(1, (t - MIN_TIME) / (MAX_TIME - MIN_TIME)),
    );
    return MARGIN + normalized * (CHART_WIDTH - 2 * MARGIN);
  }, []);

  const scaleVolume = useCallback(v => {
    const normalized = Math.max(
      0,
      Math.min(1, (v - MIN_VOLUME) / (MAX_VOLUME - MIN_VOLUME)),
    );
    return CHART_HEIGHT - MARGIN - normalized * (CHART_HEIGHT - 2 * MARGIN);
  }, []);

  // Process volume-time data
  const {pathData, processedData, quality} = useMemo(() => {
    if (!time.length || !volume.length) {
      return {pathData: '', processedData: [], quality: 'insufficient'};
    }

    const minLength = Math.min(time.length, volume.length);
    let startIndex = 0;

    if (minLength > maxDataPoints) {
      startIndex = minLength - maxDataPoints;
    }

    const processed = [];
    for (let i = startIndex; i < minLength; i++) {
      const t = time[i] || 0;
      const v = Math.abs(volume[i]) || 0; // Use absolute value for display

      const clampedTime = Math.max(MIN_TIME, Math.min(MAX_TIME, t));
      const clampedVolume = Math.max(MIN_VOLUME, Math.min(MAX_VOLUME, v));

      processed.push({
        x: scaleTime(clampedTime),
        y: scaleVolume(clampedVolume),
        time: clampedTime,
        volume: clampedVolume,
        originalVolume: volume[i],
      });
    }

    // Create smooth path
    let pathData = '';
    if (processed.length > 1) {
      pathData = `M${processed[0].x},${processed[0].y}`;

      for (let i = 1; i < processed.length; i++) {
        const prevPoint = processed[i - 1];
        const currPoint = processed[i];

        // Use smooth curves for volume progression
        const cpx1 = prevPoint.x + (currPoint.x - prevPoint.x) * 0.4;
        const cpy1 = prevPoint.y;
        const cpx2 = currPoint.x - (currPoint.x - prevPoint.x) * 0.4;
        const cpy2 = currPoint.y;

        if (i === 1) {
          pathData += ` Q${cpx1},${cpy1} ${currPoint.x},${currPoint.y}`;
        } else {
          pathData += ` S${cpx2},${cpy2} ${currPoint.x},${currPoint.y}`;
        }
      }
    }

    // Assess quality
    let quality = 'poor';
    if (processed.length > 100) {
      const volumeRange =
        Math.max(...processed.map(p => p.volume)) -
        Math.min(...processed.map(p => p.volume));
      const timeRange =
        Math.max(...processed.map(p => p.time)) -
        Math.min(...processed.map(p => p.time));

      if (volumeRange > 3 && timeRange > 6) {
        quality = 'excellent';
      } else if (volumeRange > 2 && timeRange > 4) {
        quality = 'good';
      } else if (volumeRange > 1 && timeRange > 2) {
        quality = 'fair';
      }
    }

    return {pathData, processedData: processed, quality};
  }, [time, volume, scaleTime, scaleVolume, maxDataPoints]);

  // Grid lines
  const gridLines = useMemo(() => {
    if (!showGrid) return null;

    const lines = [];

    // Vertical time lines (every 3 seconds)
    for (let t = 0; t <= MAX_TIME; t += 3) {
      const x = scaleTime(t);
      lines.push(
        <Line
          key={`time-${t}`}
          x1={x}
          y1={MARGIN}
          x2={x}
          y2={CHART_HEIGHT - MARGIN}
          stroke="rgba(255, 255, 255, 0.2)"
          strokeWidth="1"
          strokeDasharray="2,2"
        />,
      );
    }

    // Horizontal volume lines (every 2L)
    for (let v = 0; v <= MAX_VOLUME; v += 2) {
      const y = scaleVolume(v);
      lines.push(
        <Line
          key={`vol-${v}`}
          x1={MARGIN}
          y1={y}
          x2={CHART_WIDTH - MARGIN}
          y2={y}
          stroke="rgba(255, 255, 255, 0.2)"
          strokeWidth="1"
          strokeDasharray="2,2"
        />,
      );
    }

    return <G>{lines}</G>;
  }, [showGrid, scaleTime, scaleVolume]);

  // Predicted FVC line
  const predictedLine = useMemo(() => {
    if (!showPredictedLine || !predictedFVC || predictedFVC <= 0) return null;

    const y = scaleVolume(predictedFVC);

    if (y < MARGIN || y > CHART_HEIGHT - MARGIN) return null;

    return (
      <G>
        <Line
          x1={MARGIN}
          y1={y}
          x2={CHART_WIDTH - MARGIN}
          y2={y}
          stroke="#FFD54F"
          strokeWidth="2"
          strokeDasharray="8,4"
        />
        <SvgText
          x={CHART_WIDTH - MARGIN - 10}
          y={y - 5}
          fontSize="10"
          fill="#FFD54F"
          textAnchor="end"
          fontWeight="bold">
          Predicted FVC: {predictedFVC.toFixed(1)}L
        </SvgText>
      </G>
    );
  }, [showPredictedLine, predictedFVC, scaleVolume]);

  // FEV1 reference line and value
  const fev1Marker = useMemo(() => {
    if (!showFEV1Marker || processedData.length === 0) return null;

    const oneSecondX = scaleTime(1);

    // Find volume at 1 second
    const oneSecondPoint = processedData.find(p => p.time >= 1);
    if (!oneSecondPoint) return null;

    return (
      <G>
        {/* Vertical line at 1 second */}
        <Line
          x1={oneSecondX}
          y1={MARGIN}
          x2={oneSecondX}
          y2={CHART_HEIGHT - MARGIN}
          stroke="#FF9800"
          strokeWidth="2"
          strokeDasharray="6,3"
        />

        {/* FEV1 value marker */}
        <Circle
          cx={oneSecondX}
          cy={oneSecondPoint.y}
          r="4"
          fill="#FF9800"
          stroke="white"
          strokeWidth="1"
        />

        <SvgText
          x={oneSecondX + 5}
          y={oneSecondPoint.y - 5}
          fontSize="10"
          fill="#FF9800"
          fontWeight="bold">
          FEV₁: {oneSecondPoint.volume.toFixed(2)}L
        </SvgText>
      </G>
    );
  }, [showFEV1Marker, processedData, scaleTime]);

  // Current point indicator
  const currentPoint = useMemo(() => {
    if (!isActive || processedData.length === 0) return null;

    const currentX = scaleTime(currentTime);
    const currentY = scaleVolume(currentVolume);

    return (
      <G>
        {/* Pulsing outer ring */}
        <Circle
          cx={currentX}
          cy={currentY}
          r="8"
          fill="none"
          stroke="#2196F3"
          strokeWidth="2"
          opacity="0.6"
        />
        {/* Inner point */}
        <Circle cx={currentX} cy={currentY} r="4" fill="#2196F3" />

        {/* Current value label */}
        <SvgText
          x={currentX}
          y={currentY - 12}
          fontSize="10"
          fill="white"
          textAnchor="middle"
          fontWeight="bold">
          {currentVolume.toFixed(2)}L
        </SvgText>
      </G>
    );
  }, [
    isActive,
    processedData.length,
    currentTime,
    currentVolume,
    scaleTime,
    scaleVolume,
  ]);

  // Axis labels
  const axisLabels = useMemo(() => {
    if (!showLabels) return null;

    const labels = [];

    // Time labels (bottom)
    for (let t = 0; t <= MAX_TIME; t += 3) {
      const x = scaleTime(t);
      labels.push(
        <SvgText
          key={`time-label-${t}`}
          x={x}
          y={CHART_HEIGHT - 8}
          fontSize="10"
          fill="rgba(255, 255, 255, 0.8)"
          textAnchor="middle">
          {t}s
        </SvgText>,
      );
    }

    // Volume labels (left side)
    for (let v = 0; v <= MAX_VOLUME; v += 2) {
      const y = scaleVolume(v);
      labels.push(
        <SvgText
          key={`vol-label-${v}`}
          x={15}
          y={y + 3}
          fontSize="10"
          fill="rgba(255, 255, 255, 0.8)"
          textAnchor="middle">
          {v}L
        </SvgText>,
      );
    }

    return <G>{labels}</G>;
  }, [showLabels, scaleTime, scaleVolume]);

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
          fontSize: 14,
          fontWeight: 'bold',
          marginBottom: 8,
        }}>
        Volume vs Time ({quality} progression)
      </Text>

      {/* SVG Chart */}
      <Svg width={CHART_WIDTH} height={CHART_HEIGHT}>
        <Defs>
          <LinearGradient id="volumeGradient" x1="0%" y1="100%" x2="0%" y2="0%">
            <Stop offset="0%" stopColor="#2196F3" stopOpacity="0.3" />
            <Stop offset="100%" stopColor="#2196F3" stopOpacity="0.8" />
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

        {/* Predicted FVC line */}
        {predictedLine}

        {/* FEV1 reference line */}
        {fev1Marker}

        {/* Volume-time curve */}
        {pathData && (
          <Path
            d={pathData}
            stroke="url(#volumeGradient)"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Current point indicator */}
        {currentPoint}

        {/* Axis labels */}
        {axisLabels}

        {/* Axis titles */}
        <SvgText
          x={CHART_WIDTH / 2}
          y={CHART_HEIGHT - 2}
          fontSize="12"
          fill="rgba(255, 255, 255, 0.9)"
          textAnchor="middle"
          fontWeight="bold">
          Time (s)
        </SvgText>

        <SvgText
          x={8}
          y={CHART_HEIGHT / 2}
          fontSize="12"
          fill="rgba(255, 255, 255, 0.9)"
          textAnchor="middle"
          fontWeight="bold"
          transform={`rotate(-90, 8, ${CHART_HEIGHT / 2})`}>
          Volume (L)
        </SvgText>
      </Svg>

      {/* Real-time stats */}
      {isActive && (
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-around',
            width: '100%',
            marginTop: 8,
            paddingHorizontal: 10,
          }}>
          <View style={{alignItems: 'center', flex: 1}}>
            <Text style={{color: 'white', fontSize: 10, opacity: 0.8}}>
              Time
            </Text>
            <Text style={{color: 'white', fontSize: 12, fontWeight: 'bold'}}>
              {currentTime.toFixed(1)}s
            </Text>
          </View>

          <View style={{alignItems: 'center', flex: 1}}>
            <Text style={{color: 'white', fontSize: 10, opacity: 0.8}}>
              Volume
            </Text>
            <Text style={{color: '#2196F3', fontSize: 12, fontWeight: 'bold'}}>
              {currentVolume.toFixed(2)}L
            </Text>
          </View>

          {predictedFVC > 0 && (
            <View style={{alignItems: 'center', flex: 1}}>
              <Text style={{color: 'white', fontSize: 10, opacity: 0.8}}>
                % Target
              </Text>
              <Text
                style={{
                  color: getQualityColor(quality),
                  fontSize: 12,
                  fontWeight: 'bold',
                }}>
                {Math.round((currentVolume / predictedFVC) * 100)}%
              </Text>
            </View>
          )}

          <View style={{alignItems: 'center', flex: 1}}>
            <Text style={{color: 'white', fontSize: 10, opacity: 0.8}}>
              Points
            </Text>
            <Text style={{color: 'white', fontSize: 12, fontWeight: 'bold'}}>
              {processedData.length}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
};

export default RealTimeVolumeTimeChart;
