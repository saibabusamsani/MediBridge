import React, {useEffect, useRef} from 'react';
import {View, Dimensions} from 'react-native';
import Svg, {
  Path,
  Line,
  Circle,
  Text as SvgText,
  G,
  Defs,
  LinearGradient,
  Stop,
} from 'react-native-svg';

const {width} = Dimensions.get('window');
const CHART_WIDTH = width * 0.85;
const CHART_HEIGHT = 250;
const PADDING = 40;

// Clinical axis ranges
const VOLUME_MIN = 0,
  VOLUME_MAX = 10; // L
const FLOW_MIN = -4,
  FLOW_MAX = 6; // L/s
const TIME_MIN = 0,
  TIME_MAX = 16; // seconds

const ClinicalFlowVolumeChart = ({
  flowData = [],
  volumeData = [],
  timeData = [],
  chartType = 'flowVolume', // 'flowVolume' or 'volumeTime'
  lineColor = '#007bff',
  showGrid = true,
  animated = true,
}) => {
  const pathRef = useRef('');
  const pointsRef = useRef([]);

  // Convert clinical values to screen coordinates
  const volumeToX = v =>
    PADDING +
    ((Math.max(0, Math.min(v, VOLUME_MAX)) - VOLUME_MIN) /
      (VOLUME_MAX - VOLUME_MIN)) *
      (CHART_WIDTH - 2 * PADDING);
  const flowToY = f =>
    CHART_HEIGHT -
    PADDING -
    ((Math.max(FLOW_MIN, Math.min(f, FLOW_MAX)) - FLOW_MIN) /
      (FLOW_MAX - FLOW_MIN)) *
      (CHART_HEIGHT - 2 * PADDING);
  const timeToX = t =>
    PADDING +
    ((Math.max(0, Math.min(t, TIME_MAX)) - TIME_MIN) / (TIME_MAX - TIME_MIN)) *
      (CHART_WIDTH - 2 * PADDING);
  const volumeToY = v =>
    CHART_HEIGHT -
    PADDING -
    ((Math.max(0, Math.min(v, VOLUME_MAX)) - VOLUME_MIN) /
      (VOLUME_MAX - VOLUME_MIN)) *
      (CHART_HEIGHT - 2 * PADDING);

  useEffect(() => {
    console.log('📊 Chart Data Received:', {
      chartType,
      flowDataLength: flowData?.length || 0,
      volumeDataLength: volumeData?.length || 0,
      timeDataLength: timeData?.length || 0,
      flowSample: flowData?.slice(0, 3),
      volumeSample: volumeData?.slice(0, 3),
      timeSample: timeData?.slice(0, 3),
    });

    if (chartType === 'flowVolume') {
      // Flow-Volume Loop
      if (!flowData?.length || !volumeData?.length) {
        console.log('⚠️ Missing flow or volume data');
        pathRef.current = '';
        pointsRef.current = [];
        return;
      }

      const maxPoints = Math.min(
        1000,
        Math.min(flowData.length, volumeData.length),
      );
      const points = [];

      for (let i = 0; i < maxPoints; i++) {
        const x = volumeToX(volumeData[i]);
        const y = flowToY(flowData[i]);

        if (!isNaN(x) && !isNaN(y)) {
          points.push({x, y, volume: volumeData[i], flow: flowData[i]});
        }
      }

      if (points.length > 1) {
        // Create smooth curve path
        const pathData = points
          .map((point, index) => {
            if (index === 0) {
              return `M${point.x},${point.y}`;
            } else {
              const prevPoint = points[index - 1];
              const cpx1 = prevPoint.x + (point.x - prevPoint.x) * 0.3;
              const cpy1 = prevPoint.y;
              const cpx2 = point.x - (point.x - prevPoint.x) * 0.3;
              const cpy2 = point.y;
              return `C${cpx1},${cpy1} ${cpx2},${cpy2} ${point.x},${point.y}`;
            }
          })
          .join(' ');

        pathRef.current = pathData;
        pointsRef.current = points;

        console.log(
          '✅ Flow-Volume path created with',
          points.length,
          'points',
        );
      }
    } else if (chartType === 'volumeTime') {
      let actualTimeData = timeData;
      if (!timeData?.length && volumeData?.length) {
        console.log('⚠️ TimeData missing, generating from volumeData length');
        // Generate time data based on typical spirometry duration (5-15 seconds)
        const totalDuration = Math.min(
          15,
          Math.max(5, volumeData.length * 0.02),
        ); // 50Hz sampling = 0.02s per sample
        actualTimeData = volumeData.map(
          (_, index) => (index / volumeData.length) * totalDuration,
        );
        console.log(
          '✅ Generated timeData:',
          actualTimeData.slice(0, 5),
          '... total:',
          actualTimeData.length,
        );
      }

      if (!volumeData?.length || !actualTimeData?.length) {
        console.log('⚠️ Missing volume or time data for Volume-Time curve');
        pathRef.current = '';
        pointsRef.current = [];
        return;
      }

      const maxPoints = Math.min(
        1000,
        Math.min(volumeData.length, actualTimeData.length),
      );
      const points = [];

      console.log('📊 Volume-Time processing:', {
        maxPoints,
        volumeRange: [Math.min(...volumeData), Math.max(...volumeData)],
        timeRange: [Math.min(...actualTimeData), Math.max(...actualTimeData)],
      });

      for (let i = 0; i < maxPoints; i++) {
        const x = timeToX(actualTimeData[i]);
        const y = volumeToY(volumeData[i]);

        if (!isNaN(x) && !isNaN(y) && isFinite(x) && isFinite(y)) {
          points.push({x, y, time: actualTimeData[i], volume: volumeData[i]});
        }
      }

      console.log('📊 Volume-Time points created:', points.length);

      if (points.length > 1) {
        // Create path - start with M, then L for each subsequent point
        const pathData = points
          .map((point, index) => {
            if (index === 0) {
              return `M${point.x.toFixed(2)},${point.y.toFixed(2)}`;
            } else {
              return `L${point.x.toFixed(2)},${point.y.toFixed(2)}`;
            }
          })
          .join(' ');

        pathRef.current = pathData;
        pointsRef.current = points;

        console.log(
          '✅ Volume-Time path created with',
          points.length,
          'points',
        );
        console.log(
          '📊 Volume-Time pathData sample:',
          pathData.substring(0, 100) + '...',
        );
      } else {
        console.log('❌ Not enough valid points for Volume-Time curve');
        pathRef.current = '';
        pointsRef.current = [];
      }
    }
  }, [flowData, volumeData, timeData, chartType]);

  // Grid lines for Flow-Volume
  const renderFlowVolumeGrid = () => (
    <G>
      {/* Volume grid lines (vertical) */}
      {[0, 2, 4, 6, 8, 10].map(vol => {
        const x = volumeToX(vol);
        return (
          <G key={`vol-${vol}`}>
            <Line
              x1={x}
              y1={PADDING}
              x2={x}
              y2={CHART_HEIGHT - PADDING}
              stroke="#e0e0e0"
              strokeWidth="1"
              strokeDasharray="2,2"
            />
            <SvgText
              x={x}
              y={CHART_HEIGHT - PADDING + 15}
              fontSize="10"
              fill="#666"
              textAnchor="middle">
              {vol}
            </SvgText>
          </G>
        );
      })}

      {/* Flow grid lines (horizontal) */}
      {[-2, 0, 2, 4, 6].map(flow => {
        const y = flowToY(flow);
        return (
          <G key={`flow-${flow}`}>
            <Line
              x1={PADDING}
              y1={y}
              x2={CHART_WIDTH - PADDING}
              y2={y}
              stroke="#e0e0e0"
              strokeWidth={flow === 0 ? '2' : '1'}
              strokeDasharray={flow === 0 ? 'none' : '2,2'}
            />
            <SvgText
              x={PADDING - 5}
              y={y + 3}
              fontSize="10"
              fill="#666"
              textAnchor="end">
              {flow}
            </SvgText>
          </G>
        );
      })}
    </G>
  );

  // Grid lines for Volume-Time
  const renderVolumeTimeGrid = () => (
    <G>
      {/* Time grid lines (vertical) */}
      {[0, 2, 4, 6, 8, 10, 12, 14, 16].map(time => {
        const x = timeToX(time);
        return (
          <G key={`time-${time}`}>
            <Line
              x1={x}
              y1={PADDING}
              x2={x}
              y2={CHART_HEIGHT - PADDING}
              stroke="#e0e0e0"
              strokeWidth="1"
              strokeDasharray="2,2"
            />
            <SvgText
              x={x}
              y={CHART_HEIGHT - PADDING + 15}
              fontSize="10"
              fill="#666"
              textAnchor="middle">
              {time}
            </SvgText>
          </G>
        );
      })}

      {/* Volume grid lines (horizontal) */}
      {[0, 1, 2, 3, 4, 5, 6].map(vol => {
        const y = volumeToY(vol);
        return (
          <G key={`vol-${vol}`}>
            <Line
              x1={PADDING}
              y1={y}
              x2={CHART_WIDTH - PADDING}
              y2={y}
              stroke="#e0e0e0"
              strokeWidth="1"
              strokeDasharray="2,2"
            />
            <SvgText
              x={PADDING - 5}
              y={y + 3}
              fontSize="10"
              fill="#666"
              textAnchor="end">
              {vol}
            </SvgText>
          </G>
        );
      })}
    </G>
  );

  return (
    <View style={{alignItems: 'center', justifyContent: 'center'}}>
      <Svg width={CHART_WIDTH} height={CHART_HEIGHT + 30}>
        <Defs>
          <LinearGradient id="chartGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor={lineColor} stopOpacity="0.3" />
            <Stop offset="100%" stopColor={lineColor} stopOpacity="0.1" />
          </LinearGradient>
        </Defs>

        {/* Grid */}
        {showGrid &&
          (chartType === 'flowVolume'
            ? renderFlowVolumeGrid()
            : renderVolumeTimeGrid())}

        {/* Chart Border */}
        <Line
          x1={PADDING}
          y1={PADDING}
          x2={CHART_WIDTH - PADDING}
          y2={PADDING}
          stroke="#333"
          strokeWidth="2"
        />
        <Line
          x1={PADDING}
          y1={PADDING}
          x2={PADDING}
          y2={CHART_HEIGHT - PADDING}
          stroke="#333"
          strokeWidth="2"
        />
        <Line
          x1={PADDING}
          y1={CHART_HEIGHT - PADDING}
          x2={CHART_WIDTH - PADDING}
          y2={CHART_HEIGHT - PADDING}
          stroke="#333"
          strokeWidth="2"
        />
        <Line
          x1={CHART_WIDTH - PADDING}
          y1={PADDING}
          x2={CHART_WIDTH - PADDING}
          y2={CHART_HEIGHT - PADDING}
          stroke="#333"
          strokeWidth="2"
        />

        {/* Data Path */}
        {pathRef.current && (
          <Path
            d={pathRef.current}
            stroke={lineColor}
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Peak point indicator */}
        {pointsRef.current.length > 0 &&
          chartType === 'flowVolume' &&
          (() => {
            const peakPoint = pointsRef.current.reduce(
              (max, point) => (point.flow > max.flow ? point : max),
              pointsRef.current[0],
            );
            return (
              <Circle
                cx={peakPoint.x}
                cy={peakPoint.y}
                r="4"
                fill={lineColor}
                stroke="#fff"
                strokeWidth="2"
              />
            );
          })()}

        {/* Axis Labels */}
        <SvgText
          x={CHART_WIDTH / 2}
          y={CHART_HEIGHT + 25}
          fontSize="12"
          fill="#333"
          textAnchor="middle"
          fontWeight="bold">
          {chartType === 'flowVolume' ? 'Volume (L)' : 'Time (s)'}
        </SvgText>

        <SvgText
          x="15"
          y={CHART_HEIGHT / 2}
          fontSize="12"
          fill="#333"
          textAnchor="middle"
          fontWeight="bold"
          transform={`rotate(-90, 15, ${CHART_HEIGHT / 2})`}>
          {chartType === 'flowVolume' ? 'Flow (L/s)' : 'Volume (L)'}
        </SvgText>
      </Svg>
    </View>
  );
};

export default ClinicalFlowVolumeChart;
