import {useState, useCallback} from 'react';
import {
  calculatePredictedValues,
  calculateZScore,
  calculateLLN,
  calculateULN,
  calculatePercentPredicted,
  generateEnhancedInterpretation,
} from '../utils/medicalCalculations';

export const useMedicalCalculations = () => {
  const [predictedValues, setPredictedValues] = useState({});

  const getEthnicityFactor = ethnicity => {
    const factors = {
      Caucasian: 1.0,
      African_American: 0.88,
      North_East_Asian: 0.94,
      South_East_Asian: 0.93,
      Latin_American: 0.92,
      Other: 1.0,
    };
    return factors[ethnicity] || 1.0;
  };

  // FIXED: Updated to use the enhanced calculations from medicalCalculations.js
  const calculatePredicted = useCallback(profile => {
    const predicted = calculatePredictedValues(profile);
    setPredictedValues(predicted);
    return predicted;
  }, []);

  // FIXED: Updated to match Android TestResultAdapter percentage logic
  const calculatePercentage = useCallback((measured, predicted) => {
    if (!predicted || predicted === 0 || !measured) return 0;

    // Match Android: (measured / predicted) * 100, rounded to 2 decimal places
    const percentage = (measured / predicted) * 100;
    return Math.round(percentage * 100) / 100;
  }, []);

  // FIXED: Updated Z-score calculation with enhanced parameters
  const calculateZScoreForParameter = useCallback(
    (measured, predicted, age = 30, gender = 'male') => {
      return calculateZScore(measured, predicted, age, gender);
    },
    [],
  );

  // FIXED: Generate enhanced interpretation matching clinical standards
  const processResults = useCallback((results, predicted, profile = {}) => {
    const interpretation = generateEnhancedInterpretation(
      results,
      predicted,
      profile,
    );
    return interpretation;
  }, []);

  // FIXED: Format value matching Android Utility.rounded()
  const formatMeasuredValue = useCallback((value, unit = '') => {
    if (value === null || value === undefined || isNaN(value)) return '-';
    const numValue = parseFloat(value);
    if (isNaN(numValue)) return '-';
    return `${numValue.toFixed(2)} ${unit}`.trim();
  }, []);

  // FIXED: Get parameter status matching Android color logic
  const getParameterStatus = useCallback(
    (measured, predicted, isRatio = false) => {
      if (!measured || !predicted) return 'unknown';

      if (isRatio) {
        // For ratios like FEV1/FVC
        if (measured >= 70) return 'normal';
        if (measured >= 60) return 'borderline';
        return 'abnormal';
      } else {
        // For percentage predicted values - match Android logic
        const percentage = calculatePercentage(measured, predicted);

        // Android uses >= 100 for green (normal), otherwise black/red
        if (percentage >= 100) return 'normal';
        if (percentage >= 80) return 'borderline';
        return 'abnormal';
      }
    },
    [calculatePercentage],
  );

  // FIXED: Enhanced parameter processing for Android compatibility
  const processParameterData = useCallback(
    (results, predicted, profile = {}) => {
      if (!results || !predicted) return [];

      const parameters = [
        {key: 'fvc', name: 'FVC', fullName: 'Forced Vital Capacity', unit: 'L'},
        {
          key: 'fev1',
          name: 'FEV₁',
          fullName: 'Forced Expiratory Volume (1s)',
          unit: 'L',
        },
        {
          key: 'fev1FvcRatio',
          name: 'FEV₁/FVC',
          fullName: 'FEV₁/FVC Ratio',
          unit: '%',
        },
        {
          key: 'pef',
          name: 'PEF',
          fullName: 'Peak Expiratory Flow',
          unit: 'L/s',
        },
        {
          key: 'fef25',
          name: 'FEF₂₅',
          fullName: 'Forced Expiratory Flow at 25%',
          unit: 'L/s',
        },
        {
          key: 'fef50',
          name: 'FEF₅₀',
          fullName: 'Forced Expiratory Flow at 50%',
          unit: 'L/s',
        },
        {
          key: 'fef75',
          name: 'FEF₇₅',
          fullName: 'Forced Expiratory Flow at 75%',
          unit: 'L/s',
        },
        {
          key: 'fef2575',
          name: 'FEF₂₅₋₇₅',
          fullName: 'Forced Expiratory Flow 25-75%',
          unit: 'L/s',
        },
        {
          key: 'fivc',
          name: 'FIVC',
          fullName: 'Forced Inspiratory Vital Capacity',
          unit: 'L',
        },
        {
          key: 'fiv1',
          name: 'FIV₁',
          fullName: 'Forced Inspiratory Volume (1s)',
          unit: 'L',
        },
        {
          key: 'pif',
          name: 'PIF',
          fullName: 'Peak Inspiratory Flow',
          unit: 'L/s',
        },
        {
          key: 'fet',
          name: 'FET',
          fullName: 'Forced Expiratory Time',
          unit: 's',
        },
        {key: 'tv', name: 'TV', fullName: 'Tidal Volume', unit: 'L'},
        {
          key: 'erv',
          name: 'ERV',
          fullName: 'Expiratory Reserve Volume',
          unit: 'L',
        },
        {
          key: 'irv',
          name: 'IRV',
          fullName: 'Inspiratory Reserve Volume',
          unit: 'L',
        },
        {key: 'ic', name: 'IC', fullName: 'Inspiratory Capacity', unit: 'L'},
      ];

      return parameters.map(param => {
        const measured = results[param.key] || 0;
        const predictedValue = predicted[param.key] || 0;

        // FIXED: Match Android TestResultAdapter logic exactly
        const percentage = calculatePercentage(measured, predictedValue);
        const lln = predictedValue > 0 ? calculateLLN(predictedValue) : 0;
        const zScore = calculateZScoreForParameter(
          measured,
          predictedValue,
          profile.age,
          profile.gender,
        );
        const status = getParameterStatus(
          measured,
          predictedValue,
          param.key === 'fev1FvcRatio',
        );

        return {
          ...param,
          measured: measured,
          predicted: predictedValue,
          percentage: percentage,
          lln: lln,
          zScore: zScore,
          status: status,
          formattedValue: formatMeasuredValue(measured, param.unit),
          formattedPercentage: `${percentage.toFixed(2)}%`,
          formattedLln: lln > 0 ? lln.toFixed(2) : '-',
          formattedZScore: zScore.toFixed(2),
        };
      });
    },
    [
      calculatePercentage,
      calculateZScoreForParameter,
      getParameterStatus,
      formatMeasuredValue,
    ],
  );

  return {
    // State
    predictedValues,

    // Core calculation functions
    calculatePredictedValues: calculatePredicted,
    calculateZScore: calculateZScoreForParameter,
    calculateLLN,
    calculateULN,
    calculatePercentPredicted: calculatePercentage,

    // Enhanced processing functions
    generateEnhancedInterpretation: processResults,
    processParameterData,
    formatMeasuredValue,
    getParameterStatus,

    // Direct calculation functions for compatibility
    calculatePercentage,
  };
};
