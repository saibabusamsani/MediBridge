import {useState, useCallback} from 'react';
import {
  calculatePredictedValues,
  generateEnhancedInterpretation,
} from '../utils/medicalCalculations';

export const useSpirometryCalculations = () => {
  const [predictedValues, setPredictedValues] = useState({});

  const calculatePredicted = useCallback(profile => {
    const predicted = calculatePredictedValues(profile);
    setPredictedValues(predicted);
    return predicted;
  }, []);

  const processResults = useCallback((results, predicted) => {
    const interpretation = generateEnhancedInterpretation(results, predicted);
    return interpretation;
  }, []);

  return {
    predictedValues,
    calculatePredicted,
    processResults,
  };
};
