// TestResultsUtils.js - Utility functions matching Android TestResultAdapter logic

// Utility function to match Android's Utility.rounded() behavior
export const rounded = value => {
  if (value === null || value === undefined || value === '' || isNaN(value)) {
    return value; // Return as-is if invalid
  }
  const num = parseFloat(value);
  if (isNaN(num)) {
    return value;
  }
  return Math.round(num * 100) / 100; // Round to 2 decimal places
};

// Format value exactly like Android adapter: data.value + " " + data.unit
export const formatMeasuredValue = (value, unit) => {
  if (value === null || value === undefined) return '';
  return `${value} ${unit || ''}`.trim();
};

// Format percentage exactly like Android: String.format("%.2f", predicatedPer.toDouble()) + "%"
export const formatPercentage = (predictedPercentage, predicted) => {
  if (!predicted || predicted === '') {
    return ' - ';
  }
  const percentage = parseFloat(predictedPercentage);
  if (isNaN(percentage)) {
    return ' - ';
  }
  return `${percentage.toFixed(2)}%`;
};

// Get percentage color exactly like Android
export const getPercentageColor = (predictedPercentage, predicted) => {
  if (!predicted || predicted === '') {
    return '#000000';
  }
  const percentage = parseFloat(predictedPercentage);
  if (isNaN(percentage)) {
    return '#000000';
  }
  return percentage >= 100 ? '#00D16C' : '#000000';
};

// Format LLN exactly like Android
export const formatLLN = lln => {
  if (!lln || lln === '') {
    return lln; // Display as-is if empty
  }
  const num = parseFloat(lln);
  if (isNaN(num)) {
    return lln;
  }
  return rounded(num).toString();
};

// Format Z-Score exactly like Android
export const formatZScore = zScore => {
  if (!zScore || zScore === '') {
    return zScore; // Display as-is if empty
  }
  const num = parseFloat(zScore);
  if (isNaN(num)) {
    return zScore;
  }
  return rounded(num).toString();
};

// mapParameters function that creates ParametersModel-like objects matching Android adapter
export const mapParameters = (processedResults, predictedValues) => {
  const parameters = [
    {key: 'fvc', name: 'FVC', unit: 'L'},
    {key: 'fev1', name: 'FEV₁', unit: 'L'},
    {key: 'fev1FvcRatio', name: 'FEV₁/FVC', unit: '%'},
    {key: 'pef', name: 'PEF', unit: 'L/s'},
    {key: 'fef25', name: 'FEF₂₅', unit: 'L/s'},
    {key: 'fef50', name: 'FEF₅₀', unit: 'L/s'},
    {key: 'fef75', name: 'FEF₇₅', unit: 'L/s'},
    {key: 'fef2575', name: 'FEF₂₅₋₇₅', unit: 'L/s'},
    {key: 'fivc', name: 'FIVC', unit: 'L'},
    {key: 'fiv1', name: 'FIV₁', unit: 'L'},
    {key: 'pif', name: 'PIF', unit: 'L/s'},
    {key: 'fet', name: 'FET', unit: 's'},
    {key: 'tv', name: 'TV', unit: 'L'},
    {key: 'erv', name: 'ERV', unit: 'L'},
    {key: 'irv', name: 'IRV', unit: 'L'},
    {key: 'ic', name: 'IC', unit: 'L'},
  ];

  return parameters.map(param => {
    // Get values from processedResults and predictedValues
    const measuredValue = processedResults?.[param.key] ?? 0;
    const predictedValue = predictedValues?.[param.key] ?? '';

    // Extract additional fields that might be present in processedResults
    const predictedPercentage =
      processedResults?.[`${param.key}Percent`] ??
      processedResults?.[`${param.key}Percentage`] ??
      (predictedValue && measuredValue
        ? ((measuredValue / predictedValue) * 100).toFixed(2)
        : '');

    const lln =
      processedResults?.[
        `lln${param.key.charAt(0).toUpperCase() + param.key.slice(1)}`
      ] ??
      processedResults?.[`${param.key}LLN`] ??
      processedResults?.[`lln_${param.key}`] ??
      '';

    const zScore =
      processedResults?.[`${param.key}ZScore`] ??
      processedResults?.[`${param.key}Z`] ??
      processedResults?.[`z_${param.key}`] ??
      '';

    // Return ParametersModel-like object matching Android structure
    return {
      name: param.name,
      value: measuredValue.toString(),
      unit: param.unit,
      predicted: predictedValue.toString(),
      predictedPercentage: predictedPercentage.toString(),
      lln: lln.toString(),
      zScore: zScore.toString(),
      // Additional fields for reference
      key: param.key,
      measuredValue: measuredValue,
      predictedValue: predictedValue,
    };
  });
};

// Render functions matching Android adapter behavior
export const renderParameterRow = (parameterData, styles) => {
  const {name, value, unit, predicted, predictedPercentage, lln, zScore} =
    parameterData;

  return {
    measurementText: name,
    measureValueText: formatMeasuredValue(value, unit),
    percentageText: formatPercentage(predictedPercentage, predicted),
    percentageColor: getPercentageColor(predictedPercentage, predicted),
    llnText: formatLLN(lln),
    zScoreText: formatZScore(zScore),
  };
};
