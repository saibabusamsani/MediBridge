import {useState, useCallback} from 'react';

export const useChartData = () => {
  const [flowVolumeData, setFlowVolumeData] = useState([]);
  const [volumeTimeData, setVolumeTimeData] = useState([]);
  const [chartData, setChartData] = useState({
    labels: [],
    datasets: [{data: [0], color: () => '#fff', strokeWidth: 2.8}],
  });

  const updateChartData = useCallback((trialData, testType) => {
    const {flow, volume, time} = trialData;

    if (!flow || !volume || flow.length === 0) return;

    if (testType === 'FVL') {
      // Flow-Volume Loop processing
      const flowVolumePoints = [];
      const maxPoints = Math.min(flow.length, 1000);

      for (let i = 0; i < maxPoints; i++) {
        if (volume[i] !== undefined && flow[i] !== undefined) {
          flowVolumePoints.push({
            x: volume[i],
            y: flow[i],
          });
        }
      }

      setFlowVolumeData(flowVolumePoints);

      const chartFlowData = flowVolumePoints.slice(-200).map(point => point.y);

      setChartData({
        labels: [],
        datasets: [
          {
            data: chartFlowData.length > 0 ? chartFlowData : [0],
            color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
            strokeWidth: 2.8,
          },
        ],
      });
    } else if (testType === 'FEVC') {
      // Volume-Time processing
      const volumeTimePoints = [];
      const maxPoints = Math.min(volume.length, 1000);

      for (let i = 0; i < maxPoints; i++) {
        if (time && time[i] !== undefined && volume[i] !== undefined) {
          volumeTimePoints.push({
            x: time[i],
            y: volume[i],
          });
        }
      }

      setVolumeTimeData(volumeTimePoints);
    }
  }, []);

  const resetChartData = useCallback(() => {
    setFlowVolumeData([]);
    setVolumeTimeData([]);
    setChartData({
      labels: [],
      datasets: [{data: [0], color: () => '#fff', strokeWidth: 2.8}],
    });
  }, []);

  return {
    flowVolumeData,
    volumeTimeData,
    chartData,
    updateChartData,
    resetChartData,
  };
};
