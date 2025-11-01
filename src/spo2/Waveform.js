import React, { useEffect, useRef, useState } from 'react';
import { Dimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const Waveform = ({ amplitude, containerWidth = 700, containerHeight = 500 }) => {
  const [pathData, setPathData] = useState();
  const amplitudeQueue = useRef([]);
  const X_STEP = 2;
  const MAX_POINTS = Math.floor(containerWidth / X_STEP);
  const preValueRef = useRef(0);

  useEffect(() => {
    if (amplitude !== null) {
      amplitudeQueue.current.push(amplitude);

      // Limit the size of the amplitude queue to fit the container width
      if (amplitudeQueue.current.length > MAX_POINTS) {
        amplitudeQueue.current.shift();
      }

      // Start creating the path for waveform with the initial move to start point
      let newPathData = `M0 ${containerHeight / 2}`;
      let curValue;
      let preValue = preValueRef.current;

      amplitudeQueue.current.forEach((amp, i) => {
        const x = i * X_STEP;
        curValue = (amp * containerHeight) / 150; // Scale amplitude for container height

        // Add a quadratic curve for smooth waveform transition
        newPathData += ` Q${x - X_STEP / 2},${containerHeight / 2 - (preValue + curValue) / 2} ${x},${containerHeight / 2 - curValue}`;
        
        // Update previous value
        preValue = curValue;
      });

      setPathData(newPathData);
      preValueRef.current = curValue;
    }
  }, [amplitude]);

  return (
    <View style={{ width: containerWidth, height: containerHeight, backgroundColor: '#E6E6E6' }}>
      <Svg height={containerHeight} width={containerWidth}>
        <Path
          d={pathData}
          fill="none"
          stroke="#C44383"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  );
};

export default Waveform;
