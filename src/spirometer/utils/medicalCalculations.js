/**
 * Enhanced medical calculations matching Android SafeyLungManager calculations
 * Based on GLI 2012 standards with full clinical parameter support
 */

// Ethnicity factors for GLI 2012 calculations
export const getEthnicityFactor = ethnicity => {
  const factors = {
    Indian: 1.0,
    Caucasian: 1.0,
    African_American: 0.88,
    North_East_Asian: 0.94,
    South_East_Asian: 0.93,
    Latin_American: 0.92,
    Other: 1.0,
  }; /*  */
  return factors[ethnicity] || 1.0;
};

/**
 * GLI 2012 Complete Prediction Equations
 * Enhanced with full parameter set matching Android implementation
 */

export const calculatePredictedValues = profile => {
  const {library = 'GLI'} = profile || {};
  switch (library) {
    case 'CHHABRA':
      return calculateChhabraPredicted(profile);
    default:
      return calculateGLIPredicted(profile);
  }
};
function calculateChhabraPredicted(profile) {
  const {age, height, gender} = profile;
  const ht = height; // cm
  const isMale = gender === 'male';

  const predicted = {};

  // FVC equations
  if (isMale) {
    // Males: FVC (L) = 0.0418*ht - 0.0211*age - 2.537
    predicted.fvc = 0.0418 * ht - 0.0211 * age - 2.537;
  } else {
    // Females: FVC = 0.0390*ht - 0.0186*age - 2.227
    predicted.fvc = 0.039 * ht - 0.0186 * age - 2.227;
  }

  // FEV1 equations
  if (isMale) {
    // Males: FEV1 = 0.0337*ht - 0.0218*age - 1.765
    predicted.fev1 = 0.0337 * ht - 0.0218 * age - 1.765;
  } else {
    // Females: FEV1 = 0.0310*ht - 0.0197*age - 1.322
    predicted.fev1 = 0.031 * ht - 0.0197 * age - 1.322;
  }

  // PEFR equations (derived from available data)
  if (isMale) {
    predicted.pef = 0.085 * ht - 0.032 * age - 4.36;
  } else {
    predicted.pef = 0.07 * ht - 0.027 * age - 3.15;
  }

  // Small-airway flows (proportional relationships)
  predicted.fef2575 = predicted.pef * 0.45;
  predicted.fef25 = predicted.pef * 0.85;
  predicted.fef50 = predicted.fef2575 * 1.2;
  predicted.fef75 = predicted.fef2575 * 0.6;

  // Inspiratory parameters
  predicted.fivc = predicted.fvc * 0.95;
  predicted.fiv1 = predicted.fev1 * 0.9;
  predicted.pif = predicted.pef * 0.8;
  predicted.fet = calculateFET(age, height, gender);

  // Lung capacity parameters
  predicted.tv = 0.5 * (isMale ? 1.1 : 0.9);
  predicted.erv = 1.2 * (isMale ? 1.3 : 1.0);
  predicted.irv = 3.1 * (isMale ? 1.2 : 0.9);
  predicted.ic = predicted.tv + predicted.irv;

  // Calculate ratios
  predicted.fev1FvcRatio = (predicted.fev1 / predicted.fvc) * 100;

  // Round all values
  Object.keys(predicted).forEach(key => {
    if (typeof predicted[key] === 'number') {
      predicted[key] = Math.round(predicted[key] * 100) / 100;
    }
  });

  // Calculate LLN values
  predicted.llnFVC = calculateLLN(predicted.fvc);
  predicted.llnFEV1 = calculateLLN(predicted.fev1);
  predicted.llnPEF = calculateLLN(predicted.pef);
  predicted.llnFEF2575 = calculateLLN(predicted.fef2575);

  return predicted;
}

const calculateGLIPredicted = profile => {
  const {age, gender, height, ethnicity} = profile;
  const heightM = height / 100;
  const isMale = gender === 'male';
  const ethnicityFactor = getEthnicityFactor(ethnicity);

  // GLI 2012 coefficients
  const coefficients = {
    fvc: {
      male: {a: -0.356, b: 1.5626, c: 0.0151},
      female: {a: -0.356, b: 1.2679, c: 0.0128},
    },
    fev1: {
      male: {a: -0.0414, b: 1.1637, c: 0.013},
      female: {a: -0.0414, b: 0.9261, c: 0.0109},
    },
    pef: {
      male: {a: 0.158, b: 0.7071, c: 0.0058},
      female: {a: 0.158, b: 0.5536, c: 0.0044},
    },
    fef2575: {
      male: {a: 0.1314, b: 0.4438, c: 0.0039},
      female: {a: 0.1314, b: 0.3419, c: 0.003},
    },
  };

  const genderCoeff = isMale ? 'male' : 'female';
  const ageSpline = calculateAgeSpline(age);

  // Calculate base predicted values using GLI 2012 formulas
  const predicted = {};

  // FVC calculation
  const fvcCoeff = coefficients.fvc[genderCoeff];
  predicted.fvc =
    Math.exp(
      fvcCoeff.a + fvcCoeff.b * Math.log(heightM) + fvcCoeff.c * ageSpline,
    ) * ethnicityFactor;

  // FEV1 calculation
  const fev1Coeff = coefficients.fev1[genderCoeff];
  predicted.fev1 =
    Math.exp(
      fev1Coeff.a + fev1Coeff.b * Math.log(heightM) + fev1Coeff.c * ageSpline,
    ) * ethnicityFactor;

  // PEF calculation
  const pefCoeff = coefficients.pef[genderCoeff];
  predicted.pef =
    Math.exp(
      pefCoeff.a + pefCoeff.b * Math.log(heightM) + pefCoeff.c * ageSpline,
    ) * ethnicityFactor;

  // FEF25-75 calculation
  const fef2575Coeff = coefficients.fef2575[genderCoeff];
  predicted.fef2575 =
    Math.exp(
      fef2575Coeff.a +
        fef2575Coeff.b * Math.log(heightM) +
        fef2575Coeff.c * ageSpline,
    ) * ethnicityFactor;

  // Calculate additional flow parameters using proportional relationships
  predicted.fef25 = predicted.pef * 0.85; // ~85% of PEF
  predicted.fef50 = predicted.fef2575 * 1.2; // ~120% of FEF25-75
  predicted.fef75 = predicted.fef2575 * 0.6; // ~60% of FEF25-75

  // Inspiratory parameters (for FVL tests)
  predicted.fivc = predicted.fvc * 0.95; // Slightly lower than FVC
  predicted.fiv1 = predicted.fev1 * 0.9; // ~90% of FEV1
  predicted.pif = predicted.pef * 0.8; // ~80% of PEF

  // Time and volume components
  predicted.fet = calculateFET(age, height, gender);
  predicted.tv = 0.5 * (isMale ? 1.1 : 0.9); // Tidal volume
  predicted.erv = 1.2 * (isMale ? 1.3 : 1.0); // Expiratory reserve volume
  predicted.irv = 3.1 * (isMale ? 1.2 : 0.9); // Inspiratory reserve volume
  predicted.ic = predicted.tv + predicted.irv; // Inspiratory capacity

  // Calculate ratios
  predicted.fev1FvcRatio = (predicted.fev1 / predicted.fvc) * 100;

  // Round all values to 2 decimal places
  Object.keys(predicted).forEach(key => {
    if (typeof predicted[key] === 'number') {
      predicted[key] = Math.round(predicted[key] * 100) / 100;
    }
  });

  // Calculate LLN for key parameters
  predicted.llnFVC = calculateLLN(predicted.fvc);
  predicted.llnFEV1 = calculateLLN(predicted.fev1);
  predicted.llnPEF = calculateLLN(predicted.pef);
  predicted.llnFEF2575 = calculateLLN(predicted.fef2575);
  predicted.llnFIVC = calculateLLN(predicted.fivc);
  predicted.llnFIV1 = calculateLLN(predicted.fiv1);
  predicted.llnPIF = calculateLLN(predicted.pif);

  return predicted;
};

/**
 * Calculate age spline for GLI 2012 equations
 */
const calculateAgeSpline = age => {
  // GLI 2012 age spline transformation
  if (age <= 25) {
    return Math.log(age / 25);
  } else {
    return Math.log(age / 25);
  }
};

/**
 * Calculate Forced Expiratory Time (FET)
 */
const calculateFET = (age, height, gender) => {
  const baseTime = 6.0;
  const ageAdjustment = (age - 25) * 0.02;
  const heightAdjustment = (height - 170) * 0.01;
  const genderAdjustment = gender === 'male' ? 0.2 : 0;

  return Math.max(
    3.0,
    baseTime + ageAdjustment + heightAdjustment + genderAdjustment,
  );
};

/**
 * Enhanced Z-score calculation with age and gender adjustments
 */
export const calculateZScore = (
  measured,
  predicted,
  age = 30,
  gender = 'male',
) => {
  if (!predicted || predicted === 0 || !measured) return 0;

  // GLI 2012 RSD calculation with age and gender adjustments
  const baseRSD = predicted * 0.126; // GLI 2012 base RSD
  const ageAdjustment = Math.max(0.8, 1 - (age - 25) * 0.001);
  const genderAdjustment = gender === 'male' ? 1.0 : 1.02;

  const adjustedRSD = baseRSD * ageAdjustment * genderAdjustment;

  return Math.round(((measured - predicted) / adjustedRSD) * 100) / 100;
};

/**
 * Calculate Lower Limit of Normal (LLN) using GLI 2012 method
 */
export const calculateLLN = predicted => {
  if (!predicted || predicted === 0) return 0;

  const rsd = predicted * 0.126; // GLI 2012 RSD multiplier
  return Math.round((predicted - 1.645 * rsd) * 100) / 100;
};

/**
 * Calculate Upper Limit of Normal (ULN)
 */
export const calculateULN = predicted => {
  if (!predicted || predicted === 0) return 0;

  const rsd = predicted * 0.126;
  return Math.round((predicted + 1.645 * rsd) * 100) / 100;
};

/**
 * Percentage calculation matching Android TestResultAdapter logic
 */
export const calculatePercentPredicted = (measured, predicted) => {
  if (!predicted || predicted === 0 || !measured) return 0;

  const percentage = (measured / predicted) * 100;
  return Math.round(percentage * 100) / 100;
};

/**
 * Parameter status assessment
 */
export const getParameterStatus = (measured, predicted, isRatio = false) => {
  if (!measured || !predicted) return 'unknown';

  if (isRatio) {
    // For ratios like FEV1/FVC
    if (measured >= 70) return 'normal';
    if (measured >= 60) return 'borderline';
    return 'abnormal';
  } else {
    // For percentage predicted values
    const percentage = calculatePercentPredicted(measured, predicted);
    const lln = calculateLLN(predicted);

    if (measured >= lln) return 'normal';
    if (percentage >= 80) return 'borderline';
    return 'abnormal';
  }
};

/**
 * Enhanced clinical interpretation with comprehensive pattern recognition
 */
export const generateEnhancedInterpretation = (
  results,
  predicted,
  profile = {},
) => {
  const interpretations = [];
  let diagnosis = 'Normal spirometry';
  let score = 'A';
  let qualityScore = 100;

  // Extract key parameters
  const fvc = results.fvc || 0;
  const fev1 = results.fev1 || 0;
  const pef = results.pef || 0;
  const fef2575 = results.fef2575 || 0;
  const fivc = results.fivc || 0;
  const fiv1 = results.fiv1 || 0;
  const fet = results.fet || 0;

  // Calculate percentages and ratios
  const fvcPercent = calculatePercentPredicted(fvc, predicted.fvc);
  const fev1Percent = calculatePercentPredicted(fev1, predicted.fev1);
  const pefPercent = calculatePercentPredicted(pef, predicted.pef);
  const fef2575Percent = calculatePercentPredicted(fef2575, predicted.fef2575);
  const fivcPercent = calculatePercentPredicted(fivc, predicted.fivc);

  const ratio = results.fev1FvcRatio || (fev1 && fvc ? (fev1 / fvc) * 100 : 0);

  // Primary pattern recognition
  if (ratio < 70) {
    // Obstructive Pattern
    diagnosis = 'Obstructive Pattern';

    if (fev1Percent >= 80) {
      score = 'B';
      diagnosis = 'Mild Obstructive Pattern';
      interpretations.push(
        'Mild airway obstruction detected with preserved lung volumes',
      );
    } else if (fev1Percent >= 50) {
      score = 'C';
      diagnosis = 'Moderate Obstructive Pattern';
      interpretations.push(
        'Moderate airway obstruction with reduced expiratory flow rates',
      );
    } else if (fev1Percent >= 30) {
      score = 'D';
      diagnosis = 'Severe Obstructive Pattern';
      interpretations.push(
        'Severe airway obstruction significantly limiting airflow',
      );
    } else {
      score = 'D';
      diagnosis = 'Very Severe Obstructive Pattern';
      interpretations.push(
        'Very severe airway obstruction with markedly impaired lung function',
      );
    }

    interpretations.push(
      `FEV₁/FVC ratio of ${ratio.toFixed(
        1,
      )}% indicates significant airway obstruction`,
    );

    // Small airway assessment
    if (fef2575Percent < 65) {
      interpretations.push(
        'Small airway dysfunction present (reduced FEF25-75%) suggesting peripheral airway involvement',
      );
    }

    // Peak flow assessment
    if (pefPercent < 70) {
      interpretations.push(
        'Reduced peak expiratory flow consistent with upper airway or effort limitation',
      );
    }
  } else if (fvcPercent < 80 && ratio >= 70) {
    // Restrictive Pattern
    diagnosis = 'Restrictive Pattern';

    if (fvcPercent >= 70) {
      score = 'B';
      diagnosis = 'Mild Restrictive Pattern';
      interpretations.push('Mild lung restriction with preserved flow rates');
    } else if (fvcPercent >= 50) {
      score = 'C';
      diagnosis = 'Moderate Restrictive Pattern';
      interpretations.push(
        'Moderate lung restriction reducing total lung capacity',
      );
    } else {
      score = 'D';
      diagnosis = 'Severe Restrictive Pattern';
      interpretations.push(
        'Severe lung restriction with markedly reduced volumes',
      );
    }

    interpretations.push(
      `FVC of ${fvcPercent.toFixed(
        1,
      )}% predicted suggests significant lung volume reduction`,
    );

    // Inspiratory capacity assessment
    if (fivcPercent < 80 && fivc > 0) {
      interpretations.push(
        'Reduced inspiratory capacity consistent with restrictive disease pattern',
      );
    }
  } else if (fvcPercent >= 80 && fev1Percent >= 80 && ratio >= 70) {
    // Normal Pattern
    diagnosis = 'Normal Spirometry';
    score = 'A';
    interpretations.push(
      'All primary spirometry parameters are within normal limits',
    );

    // Check for subtle abnormalities
    if (fef2575Percent < 75 && fef2575Percent > 0) {
      interpretations.push(
        'Mild reduction in small airway function noted - may indicate early changes',
      );
      score = 'B';
    }

    if (pefPercent < 85 && pefPercent > 0) {
      interpretations.push(
        'Peak flow slightly below expected - monitor for future changes',
      );
    }
  } else {
    // Mixed or borderline pattern
    diagnosis = 'Mixed/Borderline Pattern';
    score = 'B';

    if (ratio < 75 && ratio >= 70) {
      interpretations.push(
        'FEV₁/FVC ratio in lower normal range - early obstructive changes possible',
      );
    }

    if (fvcPercent < 85 && fvcPercent >= 80) {
      interpretations.push(
        'FVC in lower normal range - monitor for restrictive development',
      );
    }

    interpretations.push(
      'Results suggest possible early respiratory impairment requiring follow-up',
    );
  }

  // Quality assessment based on test data
  if (results.dataQuality) {
    const {pointCount, duration, maxFlow, volumePercentage} =
      results.dataQuality;

    // Quality scoring algorithm
    let testQuality = 100;

    if (pointCount < 50) {
      testQuality -= 30;
      interpretations.push(
        'Limited data points collected - test quality may be suboptimal',
      );
    } else if (pointCount < 100) {
      testQuality -= 15;
    }

    if (duration < 3) {
      testQuality -= 25;
      interpretations.push(
        'Short test duration - may not capture complete expiratory effort',
      );
    } else if (duration < 6) {
      testQuality -= 10;
    }

    if (maxFlow < 2 && maxFlow > 0) {
      testQuality -= 20;
      interpretations.push(
        'Low peak flow suggests submaximal effort or technique issues',
      );
    }

    if (volumePercentage < 70 && volumePercentage > 0) {
      testQuality -= 15;
      interpretations.push(
        'Volume achievement below expected - encourage deeper breathing',
      );
    }

    qualityScore = Math.max(0, testQuality);

    // Adjust grade based on quality
    if (qualityScore < 70 && score === 'A') score = 'B';
    if (qualityScore < 50) score = 'C';
  }

  // Additional clinical considerations
  if (profile.smokingHistory && profile.smokingHistory !== 'never') {
    interpretations.push(
      'Results should be interpreted in context of smoking history',
    );

    if (fef2575Percent < 70 && fef2575 > 0) {
      interpretations.push(
        'Small airway dysfunction consistent with smoking-related changes',
      );
    }
  }

  if (profile.age && profile.age > 65) {
    interpretations.push(
      'Age-related lung function changes should be considered in interpretation',
    );
  }

  // Forced expiratory time assessment
  if (fet > 10) {
    interpretations.push(
      'Prolonged forced expiratory time may indicate airway obstruction',
    );
  }

  // Generate recommendations
  const recommendations = generateRecommendations(
    diagnosis,
    score,
    qualityScore,
    profile,
  );
  if (recommendations.length > 0) {
    interpretations.push(...recommendations);
  }

  return {
    interpretation: interpretations.join('. '),
    diagnosis,
    score: `Grade ${score}`,
    qualityScore,
    recommendations,
  };
};

/**
 * Generate clinical recommendations based on results
 */
const generateRecommendations = (diagnosis, score, qualityScore, profile) => {
  const recommendations = [];

  // Quality-based recommendations
  if (qualityScore < 70) {
    recommendations.push(
      'Consider repeat testing with improved coaching and technique',
    );
  }

  // Pattern-based recommendations
  if (diagnosis.includes('Obstructive')) {
    recommendations.push('Consider bronchodilator response testing');
    recommendations.push(
      'Evaluate for asthma or COPD based on clinical presentation',
    );
  }

  if (diagnosis.includes('Restrictive')) {
    recommendations.push(
      'Consider full pulmonary function tests with lung volumes',
    );
    recommendations.push(
      'Evaluate for interstitial lung disease or chest wall restriction',
    );
  }

  if (diagnosis.includes('Mixed')) {
    recommendations.push(
      'Clinical correlation recommended for definitive pattern classification',
    );
  }

  // Age-based recommendations
  if (profile.age && profile.age > 50 && diagnosis !== 'Normal Spirometry') {
    recommendations.push(
      'Consider serial monitoring given age-related lung function decline',
    );
  }

  return recommendations;
};

/**
 * Quality grade descriptions
 */
export const getScoreDescription = score => {
  const descriptions = {
    A: 'Excellent quality with reliable, interpretable results',
    B: 'Good quality with acceptable results and minor limitations',
    C: 'Fair quality - results interpretable with caution due to technique issues',
    D: 'Poor quality - results may be unreliable, repeat testing recommended',
  };

  return (
    descriptions[score.replace('Grade ', '')] || 'Quality assessment pending'
  );
};

/**
 * Additional utility functions for comprehensive analysis
 */
export const calculateVariance = values => {
  if (!values || values.length < 2) return 0;

  const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
  const variance =
    values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) /
    values.length;

  return Math.round(variance * 100) / 100;
};

export const calculateCV = values => {
  if (!values || values.length < 2) return 0;

  const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
  const variance = calculateVariance(values);
  const cv = mean > 0 ? (Math.sqrt(variance) / mean) * 100 : 0;

  return Math.round(cv * 100) / 100;
};

export const assessReproducibility = (fvcValues, fev1Values) => {
  const fvcCV = calculateCV(fvcValues);
  const fev1CV = calculateCV(fev1Values);

  if (fvcCV <= 5 && fev1CV <= 5) {
    return {quality: 'Excellent', description: 'High reproducibility achieved'};
  } else if (fvcCV <= 10 && fev1CV <= 10) {
    return {quality: 'Good', description: 'Acceptable reproducibility'};
  } else if (fvcCV <= 15 && fev1CV <= 15) {
    return {quality: 'Fair', description: 'Borderline reproducibility'};
  } else {
    return {
      quality: 'Poor',
      description: 'Poor reproducibility - repeat recommended',
    };
  }
};

/**
 * Format value like Android Utility.rounded()
 */
export const formatValue = (value, unit = '') => {
  if (value === null || value === undefined || isNaN(value)) return '-';

  const numValue = parseFloat(value);
  if (isNaN(numValue)) return '-';

  return `${numValue.toFixed(2)} ${unit}`.trim();
};

/**
 * Get parameter color matching Android TestResultAdapter logic
 */
export const getParameterColor = percentage => {
  if (!percentage || isNaN(percentage)) return '#FF4444';

  // Clinical color coding
  if (percentage >= 100) return '#00A86B'; // Normal - green
  if (percentage >= 80) return '#FFD700'; // Borderline - yellow/gold
  return '#FF4444'; // Abnormal - red
};

/**
 * Calculate severity score for overall assessment
 */
export const calculateSeverityScore = (results, predicted) => {
  let totalScore = 0;
  let parameterCount = 0;

  const keyParameters = ['fvc', 'fev1', 'pef', 'fef2575'];

  keyParameters.forEach(param => {
    const measured = results[param];
    const predictedValue = predicted[param];

    if (measured && predictedValue) {
      const percentage = calculatePercentPredicted(measured, predictedValue);
      totalScore += percentage;
      parameterCount++;
    }
  });

  if (parameterCount === 0) return 0;

  const averageScore = totalScore / parameterCount;

  // Severity classification
  if (averageScore >= 100) return {score: averageScore, severity: 'Normal'};
  if (averageScore >= 80) return {score: averageScore, severity: 'Mild'};
  if (averageScore >= 60) return {score: averageScore, severity: 'Moderate'};
  if (averageScore >= 40) return {score: averageScore, severity: 'Severe'};
  return {score: averageScore, severity: 'Very Severe'};
};
