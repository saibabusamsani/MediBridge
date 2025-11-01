
// FIXED: Format value matching Android TestResultAdapter display logic
export const formatValue = (value, unit = '') => {
  if (value === null || value === undefined || isNaN(value) || value === 0) {
    return '-'; // Match Android behavior for null/zero values
  }

  if (typeof value === 'number') {
    // Match Android: data.value + " " + data.unit
    return `${value.toFixed(2)} ${unit}`.trim();
  }

  return `${value} ${unit}`.trim();
};

// FIXED: Format percentage matching Android TestResultAdapter
export const formatPercentage = percentage => {
  if (!percentage || isNaN(percentage)) return '0.00%';

  // Match Android: String.format("%.2f", predicatedPer.toDouble()) + "%"
  return `${percentage.toFixed(2)}%`;
};

// FIXED: Format LLN value matching Android Utility.rounded()
export const formatLLN = lln => {
  if (!lln || isNaN(lln) || lln === 0) return '-';

  // Match Android: data.lln.toDouble().let { Utility.rounded(it).toString() }
  return lln.toFixed(2);
};

// FIXED: Format Z-Score matching Android display
export const formatZScore = zScore => {
  if (!zScore || isNaN(zScore)) return '-';

  // Match Android: data.zScore.toDouble().let { Utility.rounded(it).toString() }
  return zScore.toFixed(2);
};

// FIXED: Get diagnosis color matching Android TestResultAdapter
export const getDiagnosisColor = diagnosis => {
  if (diagnosis.includes('Normal')) return '#00A86B'; // Match Android green
  if (diagnosis.includes('Borderline')) return '#FFD700';
  return '#FF4444'; // Match Android red for abnormal
};

// FIXED: Get parameter status color matching Android TestResultAdapter logic
export const getStatusColor = percentage => {
  if (!percentage || isNaN(percentage)) return '#FF4444'; // Red for invalid

  // else setTextColor(Color.parseColor("#000000"))
  return percentage >= 100 ? '#00A86B' : '#333333'; // Green for >=100%, dark gray otherwise
};

// FIXED: Get parameter status based on Android TestResultAdapter logic
export const getParameterStatus = (measured, predicted, isRatio = false) => {
  if (!measured || !predicted) return 'unknown';

  if (isRatio) {
    // For ratios like FEV1/FVC
    if (measured >= 70) return 'normal';
    if (measured >= 60) return 'borderline';
    return 'abnormal';
  } else {
    // Match Android percentage logic
    const percentage = (measured / predicted) * 100;

    // Android considers >=100% as normal (green), otherwise abnormal
    if (percentage >= 100) return 'normal';
    if (percentage >= 80) return 'borderline';
    return 'abnormal';
  }
};

// FIXED: Calculate percentage exactly like Android TestResultAdapter
export const calculatePercentPredicted = (measured, predicted) => {
  if (
    !measured ||
    !predicted ||
    predicted === 0 ||
    isNaN(measured) ||
    isNaN(predicted)
  ) {
    return 0;
  }

  // Match Android: data.predictedPercentage.toDouble()
  // which is (measured / predicted) * 100
  const percentage = (measured / predicted) * 100;

  // Round to 2 decimal places to match Android formatting
  return Math.round(percentage * 100) / 100;
};

// FIXED: Enhanced parameter formatter matching Android row display
export const formatParameterRow = (
  param,
  processedResults,
  predictedValues,
) => {
  const measured = processedResults?.[param.key] || 0;
  const predicted = predictedValues?.[param.key] || 0;

  // Calculate values using Android logic
  const percentage = calculatePercentPredicted(measured, predicted);
  const lln = predicted > 0 ? predicted - 1.645 * predicted * 0.12 : 0;
  const zScore =
    predicted > 0 ? (measured - predicted) / (predicted * 0.15) : 0;

  return {
    name: param.name,
    fullName: param.fullName,
    measuredValue: formatValue(measured, param.unit),
    percentage: formatPercentage(percentage),
    percentageValue: percentage,
    lln: formatLLN(lln),
    zScore: formatZScore(zScore),
    status: getParameterStatus(
      measured,
      predicted,
      param.key === 'fev1FvcRatio',
    ),
    statusColor: getStatusColor(percentage),
    isNormal: percentage >= 100,
  };
};

// Additional utility functions for enhanced compatibility
export const formatDecimal = (value, decimals = 2) => {
  if (value === null || value === undefined || isNaN(value)) return '-';
  return parseFloat(value).toFixed(decimals);
};

export const formatInteger = value => {
  if (value === null || value === undefined || isNaN(value)) return '-';
  return Math.round(parseFloat(value)).toString();
};

// Export all formatters
export default {
  formatValue,
  formatPercentage,
  formatLLN,
  formatZScore,
  getDiagnosisColor,
  getStatusColor,
  getParameterStatus,
  calculatePercentPredicted,
  formatParameterRow,
  formatDecimal,
  formatInteger,
};
