/**
 * Enhanced constants for spirometry application
 * Matching Android implementation with comprehensive parameter definitions
 */

export const TEST_TYPES = [
  {
    key: 'FEVC',
    label: 'Forced Expiratory Volume Capacity',
    value: 1,
    description: 'Measures maximum air volume exhaled after deep inspiration',
    duration: '6-15 seconds',
    visualization: 'liquid',
  },
  {
    key: 'FVL',
    label: 'Flow Volume Loop',
    value: 2,
    description: 'Shows flow rates during complete breathing cycle',
    duration: '10-20 seconds',
    visualization: 'graph',
  },
  {
    key: 'SVC',
    label: 'Slow Vital Capacity',
    value: 3,
    description: 'Measures maximum air volume with slow, complete exhalation',
    duration: '20-30 seconds',
    visualization: 'curve',
  },
  {
    key: 'MVV',
    label: 'Maximum Voluntary Ventilation',
    value: 4,
    description: 'Measures maximum breathing capacity over 12 seconds',
    duration: '12 seconds',
    visualization: 'oscillation',
  },
];

export const PREDICTION_LIBRARIES = [
  {
    key: 'CHHABRA',
    label: 'Chhabra (North-Indian Adults 2014)',
    value: 'CHHABRA',
    description:
      'Indian reference set – adults 18-60 y (Chhabra SK et al, 2014)',
    ageRange: '18-60 y',
    recommended: true,
  },
  {
    key: 'GLI',
    label: 'Global Lung Initiative 2012',
    value: 'GLI',
    description: 'Most current international standard',
    ageRange: '3-95 years',
    recommended: true,
  },
  {
    key: 'NHANES',
    label: 'NHANES III',
    value: 'NHANES',
    description: 'US population-based reference',
    ageRange: '8-80 years',
    recommended: false,
  },
  {
    key: 'ERS',
    label: 'European Respiratory Society',
    value: 'ERS',
    description: 'European population reference',
    ageRange: '18-70 years',
    recommended: false,
  },
  {
    key: 'Perez_Padilla_PLATINO',
    label: 'Perez-Padilla PLATINO',
    value: 'PLATINO',
    description: 'Latin American population reference',
    ageRange: '40+ years',
    recommended: false,
  },
];

export const ETHNICITY_OPTIONS = [
  {
    key: 'Indian',
    label: 'Indian',
    value: 'INDIAN',
    factor: 1.0,
    description: 'Indian subcontinent descent',
  },
  {
    key: 'Caucasian',
    label: 'Caucasian',
    value: 'CAUCASIAN',
    factor: 1.0,
    description: 'European, Middle Eastern, North African descent',
  },
  {
    key: 'African_American',
    label: 'African American',
    value: 'AFRICAN_AMERICAN',
    factor: 0.88,
    description: 'Sub-Saharan African descent',
  },
  {
    key: 'North_East_Asian',
    label: 'North East Asian',
    value: 'NORTH_EAST_ASIAN',
    factor: 0.94,
    description: 'Chinese, Japanese, Korean descent',
  },
  {
    key: 'South_East_Asian',
    label: 'South East Asian',
    value: 'SOUTH_EAST_ASIAN',
    factor: 0.93,
    description: 'Thai, Vietnamese, Malaysian, Indonesian descent',
  },
  {
    key: 'Latin_American',
    label: 'Latin American',
    value: 'LATIN_AMERICAN',
    factor: 0.92,
    description: 'Hispanic, Latino descent',
  },
  {
    key: 'Other',
    label: 'Other/Mixed',
    value: 'OTHER',
    factor: 1.0,
    description: 'Mixed ethnicity or other background',
  },
];

// Complete spirometry parameters with clinical details
export const SPIROMETRY_PARAMETERS = [
  {
    key: 'fvc',
    name: 'FVC',
    fullName: 'Forced Vital Capacity',
    unit: 'L',
    normalRange: {min: 3.0, max: 6.0},
    description:
      'Total volume of air forcibly exhaled after maximum inspiration',
    category: 'volume',
    precision: 2,
    clinicalSignificance:
      'Primary indicator of lung capacity and restrictive disease',
    abnormalImplications:
      'Reduced in restrictive lung disease, chest wall abnormalities',
  },
  {
    key: 'fev1',
    name: 'FEV₁',
    fullName: 'Forced Expiratory Volume in 1 second',
    unit: 'L',
    normalRange: {min: 2.5, max: 5.0},
    description: 'Volume of air exhaled in first second of forced expiration',
    category: 'volume',
    precision: 2,
    clinicalSignificance:
      'Key parameter for diagnosing and monitoring obstructive disease',
    abnormalImplications:
      'Reduced in asthma, COPD, and other obstructive conditions',
  },
  {
    key: 'fev1FvcRatio',
    name: 'FEV₁/FVC',
    fullName: 'FEV₁/FVC Ratio',
    unit: '%',
    normalRange: {min: 70, max: 100},
    description: 'Ratio indicating proportion of FVC exhaled in first second',
    isRatio: true,
    category: 'ratio',
    precision: 1,
    clinicalSignificance: 'Primary diagnostic criterion for airway obstruction',
    abnormalImplications:
      'Below 70% indicates airway obstruction (asthma, COPD)',
  },
  {
    key: 'pef',
    name: 'PEF',
    fullName: 'Peak Expiratory Flow',
    unit: 'L/s',
    normalRange: {min: 5, max: 12},
    description: 'Maximum flow rate achieved during forced expiration',
    category: 'flow',
    precision: 1,
    clinicalSignificance:
      'Reflects large airway function and respiratory muscle strength',
    abnormalImplications: 'Reduced in upper airway obstruction, poor effort',
  },
  {
    key: 'fef25',
    name: 'FEF₂₅',
    fullName: 'Forced Expiratory Flow at 25% FVC',
    unit: 'L/s',
    normalRange: {min: 6, max: 11},
    description: 'Flow rate when 25% of FVC has been exhaled',
    category: 'flow',
    precision: 2,
    clinicalSignificance: 'Indicates large airway function early in expiration',
    abnormalImplications: 'Reduced in moderate to severe airway obstruction',
  },
  {
    key: 'fef50',
    name: 'FEF₅₀',
    fullName: 'Forced Expiratory Flow at 50% FVC',
    unit: 'L/s',
    normalRange: {min: 3, max: 6},
    description: 'Flow rate when 50% of FVC has been exhaled',
    category: 'flow',
    precision: 2,
    clinicalSignificance: 'Reflects medium airway function',
    abnormalImplications: 'Sensitive to early airway obstruction',
  },
  {
    key: 'fef75',
    name: 'FEF₇₅',
    fullName: 'Forced Expiratory Flow at 75% FVC',
    unit: 'L/s',
    normalRange: {min: 1, max: 3},
    description: 'Flow rate when 75% of FVC has been exhaled',
    category: 'flow',
    precision: 2,
    clinicalSignificance: 'Indicates small airway function late in expiration',
    abnormalImplications: 'Very sensitive to small airway disease',
  },
  {
    key: 'fef2575',
    name: 'FEF₂₅₋₇₅',
    fullName: 'Forced Expiratory Flow 25-75%',
    unit: 'L/s',
    normalRange: {min: 2, max: 5},
    description: 'Average flow rate during middle portion of expiration',
    category: 'flow',
    precision: 2,
    clinicalSignificance:
      'Most sensitive parameter for small airway dysfunction',
    abnormalImplications:
      'Often first parameter abnormal in early COPD, asthma',
  },
  {
    key: 'fivc',
    name: 'FIVC',
    fullName: 'Forced Inspiratory Vital Capacity',
    unit: 'L',
    normalRange: {min: 3.0, max: 6.0},
    description:
      'Total volume of air forcibly inhaled after maximum expiration',
    category: 'volume',
    precision: 2,
    clinicalSignificance:
      'Assesses inspiratory muscle function and upper airway',
    abnormalImplications:
      'Reduced in inspiratory muscle weakness, upper airway obstruction',
  },
  {
    key: 'fiv1',
    name: 'FIV₁',
    fullName: 'Forced Inspiratory Volume in 1 second',
    unit: 'L',
    normalRange: {min: 2.5, max: 5.0},
    description: 'Volume of air inhaled in first second of forced inspiration',
    category: 'volume',
    precision: 2,
    clinicalSignificance: 'Evaluates inspiratory flow limitation',
    abnormalImplications:
      'Reduced in upper airway obstruction, vocal cord dysfunction',
  },
  {
    key: 'pif',
    name: 'PIF',
    fullName: 'Peak Inspiratory Flow',
    unit: 'L/s',
    normalRange: {min: 4, max: 10},
    description: 'Maximum flow rate achieved during forced inspiration',
    category: 'flow',
    precision: 1,
    clinicalSignificance:
      'Assesses upper airway patency and inspiratory effort',
    abnormalImplications:
      'Reduced in upper airway obstruction, poor inspiratory effort',
  },
  {
    key: 'fet',
    name: 'FET',
    fullName: 'Forced Expiratory Time',
    unit: 's',
    normalRange: {min: 4, max: 12},
    description: 'Time taken to exhale the entire FVC',
    category: 'time',
    precision: 1,
    clinicalSignificance: 'Prolonged in airway obstruction',
    abnormalImplications: 'Extended time suggests airway obstruction',
  },
];

// Clinical color scheme
export const MEDICAL_COLORS = {
  normal: '#00A86B', // Green for normal values
  abnormalHigh: '#FF4444', // Red for high abnormal values
  abnormalLow: '#FF8C00', // Orange for low abnormal values
  borderline: '#FFD700', // Gold for borderline values
  text: '#2C3E50', // Dark blue-gray for text
  lightGray: '#F8F9FA', // Light gray for backgrounds
  mediumGray: '#6C757D', // Medium gray for secondary text
  chartPrimary: '#1565C0', // Primary blue for charts
  chartSecondary: '#43A047', // Green for secondary chart elements
  background: '#FFFFFF', // White background
  warning: '#FFC107', // Amber for warnings
  danger: '#DC3545', // Red for danger/errors
  success: '#28A745', // Green for success
  info: '#17A2B8', // Teal for information
  surface: '#FFFFFF', // White surface color
  primary: '#1565C0', // Primary brand color
  secondary: '#4CAF50', // Secondary brand color
};

// Chart configurations for different test types
export const CHART_CONFIG = {
  FVL: {
    axisRange: {
      flow: {min: -16, max: 16},
      volume: {min: -2, max: 8},
    },
    backgroundColor: '#1565C0',
    gridColor: 'rgba(255, 255, 255, 0.3)',
    curveColor: 'rgba(255, 255, 255, 0.9)',
    chartConfig: {
      backgroundGradientFrom: '#1565C0',
      backgroundGradientTo: '#1976D2',
      color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
      strokeWidth: 3,
      propsForDots: {r: '0'},
      propsForLabels: {fontSize: 10, fontWeight: 'bold'},
    },
  },
  FEVC: {
    backgroundColor: '#1565C0',
    liquidConfig: {
      waveColor: 'rgba(255, 255, 255, 0.6)',
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
      progressColor: '#42A5F5',
    },
    chartConfig: {
      backgroundGradientFrom: '#1565C0',
      backgroundGradientTo: '#1976D2',
      color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
      strokeWidth: 3,
    },
  },
  SVC: {
    backgroundColor: '#4CAF50',
    chartConfig: {
      backgroundGradientFrom: '#4CAF50',
      backgroundGradientTo: '#66BB6A',
      color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
      strokeWidth: 2.5,
    },
  },
  MVV: {
    backgroundColor: '#FF9800',
    chartConfig: {
      backgroundGradientFrom: '#FF9800',
      backgroundGradientTo: '#FFB74D',
      color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
      strokeWidth: 2,
    },
  },
};

// Test execution constants
export const TEST_CONSTANTS = {
  TEST_TIMEOUT: 60000, // 60 seconds maximum test duration
  MIN_TEST_DURATION: 3000, // 3 seconds minimum duration
  DATA_TIMEOUT: 5000, // 5 seconds without data triggers timeout
  MAX_INIT_ATTEMPTS: 5, // Maximum initialization attempts
  INIT_RETRY_DELAYS: [1000, 2000, 3000, 5000, 8000], // Progressive retry delays

  // Data processing limits
  MAX_DATA_POINTS: 2000, // Maximum data points to process
  CHART_UPDATE_INTERVAL: 100, // Chart update interval in ms

  // Quality thresholds
  MIN_FLOW_THRESHOLD: 0.5, // Minimum flow rate (L/s)
  MIN_VOLUME_THRESHOLD: 1.0, // Minimum volume (L)
  MIN_DATA_POINTS_FOR_QUALITY: 50, // Minimum data points for quality assessment

  // Session scoring thresholds
  VARIANCE_THRESHOLDS: {
    EXCELLENT: 0.1, // Grade A - <10% variance
    GOOD: 0.15, // Grade B - <15% variance
    FAIR: 0.25, // Grade C - <25% variance
    POOR: 0.4, // Grade D - ≥40% variance
  },

  // Effort assessment thresholds
  EFFORT_THRESHOLDS: {
    EXCELLENT: {minFlow: 8, minVolume: 90, minDuration: 6},
    GOOD: {minFlow: 6, minVolume: 80, minDuration: 4},
    FAIR: {minFlow: 4, minVolume: 60, minDuration: 3},
    POOR: {minFlow: 0, minVolume: 0, minDuration: 0},
  },
};

// Clinical interpretation patterns
export const INTERPRETATION_PATTERNS = {
  NORMAL: 'Normal Spirometry',
  OBSTRUCTIVE_MILD: 'Mild Obstructive Pattern',
  OBSTRUCTIVE_MODERATE: 'Moderate Obstructive Pattern',
  OBSTRUCTIVE_SEVERE: 'Severe Obstructive Pattern',
  OBSTRUCTIVE_VERY_SEVERE: 'Very Severe Obstructive Pattern',
  RESTRICTIVE_MILD: 'Mild Restrictive Pattern',
  RESTRICTIVE_MODERATE: 'Moderate Restrictive Pattern',
  RESTRICTIVE_SEVERE: 'Severe Restrictive Pattern',
  MIXED: 'Mixed Obstructive-Restrictive Pattern',
  BORDERLINE: 'Borderline Abnormal Pattern',
  POOR_EFFORT: 'Suboptimal Effort Pattern',
};

// Quality grade definitions
export const QUALITY_GRADES = {
  A: {
    label: 'Excellent',
    description: 'Optimal test quality with reliable, reproducible results',
    criteria: 'High data density, good effort, consistent maneuvers',
    color: MEDICAL_COLORS.success,
  },
  B: {
    label: 'Good',
    description: 'Good quality with acceptable results and minor limitations',
    criteria: 'Adequate data, good effort with minor inconsistencies',
    color: MEDICAL_COLORS.info,
  },
  C: {
    label: 'Fair',
    description: 'Fair quality - results interpretable with caution',
    criteria: 'Limited data or effort, technique issues present',
    color: MEDICAL_COLORS.warning,
  },
  D: {
    label: 'Poor',
    description: 'Poor quality - results unreliable, repeat recommended',
    criteria: 'Insufficient data, poor effort, major technique problems',
    color: MEDICAL_COLORS.danger,
  },
};

// Z-Score interpretation ranges (GLI 2012)
export const Z_SCORE_RANGES = {
  VERY_LOW: -3.0, // <5th percentile
  LOW: -1.645, // 5th percentile (LLN)
  NORMAL_LOW: -1.0, // ~16th percentile
  NORMAL_HIGH: 1.0, // ~84th percentile
  HIGH: 1.645, // 95th percentile (ULN)
  VERY_HIGH: 3.0, // >95th percentile
};

// GLI 2012 reference constants
export const GLI_CONSTANTS = {
  RSD_MULTIPLIER: 0.126, // Residual Standard Deviation multiplier
  LLN_Z_SCORE: -1.645, // Lower Limit of Normal Z-score (5th percentile)
  ULN_Z_SCORE: 1.645, // Upper Limit of Normal Z-score (95th percentile)
  AGE_SPLINE_KNOTS: [25], // Age spline knot points for GLI equations

  // Severity classification thresholds (% predicted)
  SEVERITY_THRESHOLDS: {
    NORMAL: 80, // ≥80% predicted
    MILD: 65, // 65-79% predicted
    MODERATE: 50, // 50-64% predicted
    SEVERE: 35, // 35-49% predicted
    VERY_SEVERE: 0, // <35% predicted
  },
};

// Device connection constants
export const DEVICE_CONSTANTS = {
  SCAN_TIMEOUT: 30000, // 30 seconds scan timeout
  CONNECTION_TIMEOUT: 15000, // 15 seconds connection timeout
  MAX_RECONNECT_ATTEMPTS: 3, // Maximum reconnection attempts
  HEARTBEAT_INTERVAL: 30000, // 30 seconds heartbeat
  BATTERY_WARNING_THRESHOLD: 20, // 20% battery warning
  SIGNAL_STRENGTH_THRESHOLDS: {
    EXCELLENT: -50, // >-50 dBm
    GOOD: -60, // -50 to -60 dBm
    FAIR: -70, // -60 to -70 dBm
    POOR: -80, // <-70 dBm
  },
};

// Error codes and messages
export const ERROR_CODES = {
  // Initialization errors
  INIT_FAILED: {code: 'INF_01', message: 'Device initialization failed'},
  BLUETOOTH_UNAVAILABLE: {code: 'INF_02', message: 'Bluetooth not available'},
  PERMISSIONS_DENIED: {code: 'INF_03', message: 'Required permissions denied'},

  // Connection errors
  DEVICE_NOT_FOUND: {code: 'INF_11', message: 'Device not found'},
  CONNECTION_FAILED: {code: 'INF_12', message: 'Connection failed'},
  DEVICE_DISCONNECTED: {
    code: 'INF_13',
    message: 'Device disconnected unexpectedly',
  },

  // Test execution errors
  INSUFFICIENT_DATA: {
    code: 'INF_17',
    message: 'Insufficient breathing data - trial failed',
  },
  TEST_TIMEOUT: {
    code: 'INF_18',
    message: 'Test timeout - maximum duration exceeded',
  },
  POOR_SIGNAL: {code: 'INF_19', message: 'Poor signal quality detected'},

  // Device status warnings
  LOW_BATTERY: {code: 'INF_101', message: 'Low battery warning'},
  CALIBRATION_REQUIRED: {
    code: 'INF_102',
    message: 'Device calibration required',
  },
  SENSOR_MALFUNCTION: {code: 'INF_103', message: 'Sensor malfunction detected'},
  TEMPERATURE_OUT_OF_RANGE: {
    code: 'INF_104',
    message: 'Operating temperature out of range',
  },
  HUMIDITY_OUT_OF_RANGE: {
    code: 'INF_105',
    message: 'Operating humidity out of range',
  },

  // Data validation errors
  DATA_VALIDATION_FAILED: {code: 'INF_201', message: 'Data validation failed'},
  QUALITY_CHECK_FAILED: {code: 'INF_202', message: 'Quality check failed'},
  SESSION_TIMEOUT: {code: 'INF_203', message: 'Session timeout'},
};

// Export all constants as default
export default {
  TEST_TYPES,
  PREDICTION_LIBRARIES,
  ETHNICITY_OPTIONS,
  SPIROMETRY_PARAMETERS,
  MEDICAL_COLORS,
  CHART_CONFIG,
  TEST_CONSTANTS,
  INTERPRETATION_PATTERNS,
  QUALITY_GRADES,
  Z_SCORE_RANGES,
  GLI_CONSTANTS,
  DEVICE_CONSTANTS,
  ERROR_CODES,
};
