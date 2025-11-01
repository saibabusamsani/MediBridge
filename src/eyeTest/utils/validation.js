const toNum = v => (v === '' || v == null ? null : Number(v));
const inRange = (n, min, max) =>
  typeof n === 'number' && !Number.isNaN(n) && n >= min && n <= max;

const isQuarterStep = (n, step = 0.25) => {
  if (typeof n !== 'number' || Number.isNaN(n)) return false;
  // Check multiples of step with tolerance
  const k = Math.round(n / step);
  return Math.abs(n - k * step) < 1e-6;
};
const hasMoreThan2dp = val => {
  if (val == null || val === '') return false;
  const s = String(val).replace(/^[+\-]/, '');
  const m = s.match(/^\d+(?:\.(\d+))?$/);
  return !!m && (m[1]?.length || 0) > 2;
};

const limitDecimals = (s, maxDp = 2) => {
  if (!s) return '';
  const [i, f = ''] = s.split('.');
  return f.length > maxDp ? `${i}.${f.slice(0, maxDp)}` : s;
};

/* ---------- VA format helpers ---------- */
// Snellen: 6/6, 6/9, 6/12, 6/18, 6/24, 6/36, 6/60
const SNELLEN_DENOMS = new Set(['6', '9', '12', '18', '24', '36', '60']);
const isSnellen = s => {
  const m = String(s || '')
    .trim()
    .match(/^(\d{1,2})\/(\d{1,2})$/);
  if (!m) return false;
  const num = m[1],
    den = m[2];
  return num === '6' && SNELLEN_DENOMS.has(den);
};

// Decimal: 1.0 … 0.1
const isDecimalVA = s => {
  const m = String(s || '')
    .trim()
    .match(/^(1(\.0+)?|0\.[1-9])$/);
  if (!m) return false;
  const n = Number(m[0]);
  return inRange(n, 0.1, 1.0);
};

// logMAR: 0 to -0.3
const isLogMAR = s => {
  const v = String(s || '').trim();
  if (v === '0' || v === '0.0') return true;
  const m = v.match(/^-\d(\.\d+)?$/); // negative only
  if (!m) return false;
  const n = Number(v);
  return inRange(n, -0.3, 0);
};

// Near vision format: N5, N6, N8, etc.
const isNearVision = s => {
  const upper = String(s || '')
    .trim()
    .toUpperCase();
  const m = upper.match(/^N(\d+)$/);
  if (!m) return false;
  const num = parseInt(m[1], 10);
  return [5, 6, 8, 10, 12, 18, 24, 36, 60].includes(num);
};

/* ---------- Enhanced field validators ---------- */

// Enhanced VA validation with type checking
export const validateVA = (label, val) => {
  if (!val || val.trim() === '') return null; // optional

  const v = String(val).trim().toUpperCase();

  // Check for invalid characters first
  if (!/^[0-9N\/\.\-\s]*$/.test(v)) {
    return `${label} contains invalid characters. Use only numbers, letters N, forward slash, decimal point.`;
  }

  // Check for power-like patterns (signed decimals)
  if (/^[+\-]?\d*\.?\d+$/.test(v.replace(/\s/g, ''))) {
    return `${label} appears to be a power value. Use vision acuity format (6/6, N6, etc.).`;
  }

  if (isSnellen(v) || isDecimalVA(v) || isLogMAR(v) || isNearVision(v)) {
    return null;
  }

  return `${label} must be Snellen (6/6, 6/9, etc.), Near (N6, N8, etc.), decimal (1.0–0.1), or logMAR (0 to −0.3).`;
};

// Enhanced SPH validation
export const validateSPH = (val, {min = -20, max = 20, step = 0.25} = {}) => {
  if (val == null || val === '') {return null;} // optional

  const trimmed = String(val).trim();

  // Check for VA-like patterns
  if (/^\d+\/\d+$/.test(trimmed) || /^N\d+$/i.test(trimmed)) {
    return 'This field expects power values (like -2.00, +1.50), not vision acuity values.';
  }

  // Check for non-numeric characters (except +, -, .)
  if (!/^[+\-]?\d*\.?\d*$/.test(trimmed)) {
    return 'SPH must be a valid decimal number with optional + or - sign.';
  }

  if (hasMoreThan2dp(val)){ return 'SPH can have at most 2 decimal places.'};

  const n = toNum(val);
  if (n === null) {return 'SPH must be a valid number.'};
  if (!inRange(n, min, max))
    return `SPH must be between ${min.toFixed(2)} and ${max.toFixed(2)} D.`;
  if (!isQuarterStep(n, step)) return `SPH must be in ${step} D steps.`;
  return null;
};

// Enhanced CYL validation
export const validateCYL = (val, {min = -6, max = 6, step = 0.25} = {}) => {
  if (val == null || val === '') return null; // optional
  const trimmed = String(val).trim();

  // Check for VA-like patterns
  if (/^\d+\/\d+$/.test(trimmed) || /^N\d+$/i.test(trimmed)) {
    return 'This field expects power values (like -1.25, +0.75), not vision acuity values.';
  }
  // Check for non-numeric characters (except +, -, .)
  if (!/^[+\-]?\d*\.?\d*$/.test(trimmed)) {
    return 'CYL must be a valid decimal number with optional + or - sign.';
  }
  if (hasMoreThan2dp(val)) return 'CYL can have at most 2 decimal places.';

  const n = toNum(val);
  if (n === null) return 'CYL must be a valid number.';
  if (!inRange(n, min, max))
    return `CYL must be between ${min.toFixed(2)} and ${max.toFixed(2)} D.`;
  if (!isQuarterStep(n, step)) return `CYL must be in ${step} D steps.`;
  return null;
};

// Enhanced AXIS validation
export const validateAXIS = (cylVal, axisVal) => {
  const cylPresent = !(cylVal == null || cylVal === '' || Number(cylVal) === 0);

  // If no CYL, AXIS can be empty; if provided anyway, still validate
  if (!cylPresent && (axisVal == null || axisVal === '')) return null;

  const trimmed = String(axisVal || '').trim();

  // Check for non-numeric characters
  if (!/^\d*$/.test(trimmed)) {
    return 'AXIS must contain only numbers.';
  }

  const ax = axisVal == null || axisVal === '' ? null : Number(axisVal);

  if (!Number.isInteger(ax)) {return 'AXIS must be a whole number.'};
  if (!inRange(ax, 0, 180)){return 'AXIS must be between 0° and 180°.'};
  return null;
};

// Enhanced ADD validation
export const validateADD = (val, {min = 0.75, max = 4.0, step = 0.25} = {}) => {
  if (val == null || val === '') return null; // optional

  const trimmed = String(val).trim();

  // Check for VA-like patterns
  if (/^\d+\/\d+$/.test(trimmed) || /^N\d+$/i.test(trimmed)) {
    return 'This field expects ADD power values (like +1.00, +2.25), not vision acuity values.';
  }

  // Check for non-numeric characters (except +, -, .)
  if (!/^[+\-]?\d*\.?\d*$/.test(trimmed)) {
    return 'ADD must be a valid decimal number.';
  }

  if (hasMoreThan2dp(val)) return 'ADD can have at most 2 decimal places.';

  const n = toNum(val);
  if (n === null) {return 'ADD must be a valid number.'};

  if (!inRange(n, min, max)){
    return `ADD must be between +${min.toFixed(2)} and +${max.toFixed(2)} D.`;
}
  if (!isQuarterStep(n, step)) {return `ADD must be in ${step} D steps.`};

  return null;
};

/* ---------- Type detection helpers ---------- */

// Check if a value looks like a vision acuity
export const looksLikeVA = val => {
  if (!val) return false;
  const trimmed = String(val).trim().toUpperCase();
  return (
    /^\d+\/\d+$/.test(trimmed) ||
    /^N\d+$/.test(trimmed) ||
    /^[01]\.\d+$/.test(trimmed)
  );
};

// Check if a value looks like a power
export const looksLikePower = val => {
  if (!val) return false;
  const trimmed = String(val).trim();
  return /^[+\-]?\d*\.?\d+$/.test(trimmed) && !looksLikeVA(val);
};

/* ---------- bundle for one eye (optional helper) ---------- */
export const validateSubjectiveSet = (eyeData = {}) => {
  const {uva, sphere, cyl, axis, add, cva} = eyeData;
  return {
    uva: validateVA('UVA', uva),
    sphere: validateSPH(sphere),
    cyl: validateCYL(cyl),
    axis: validateAXIS(cyl, axis),
    add: validateADD(add),
    cva: validateVA('CVA', cva),
  };
};

export const clamp = (num, min, max) => {
  if (typeof num !== 'number' || isNaN(num)) return min;
  return Math.min(Math.max(num, min), max);
};

export const sanitizeName = (s = '') => s.replace(/\s+/g, ' ').trim();
export const sanitizeAge = (s = '') => s.replace(/\D/g, '').slice(0, 3);
export const sanitizePhone = (s = '') => s.replace(/\D/g, '').slice(0, 15);
export const sanitizeAxis = (s = '') => s.replace(/\D/g, '').slice(0, 3);

export const sanitizeSignedDecimal = (s = '') => {
  let str = String(s);

  // Allow transient '+' or '-' while typing
  if (str === '+' || str === '-') return str;

  // Extract and remember leading sign (if any)
  const neg = str.trim().startsWith('-');
  const pos = !neg && str.trim().startsWith('+');

  // Remove all signs
  str = str.replace(/[+\-]/g, '');

  // Keep only digits and dots
  str = str.replace(/[^0-9.]/g, '');

  // Collapse multiple dots
  const parts = str.split('.');
  if (parts.length > 1) {
    str = parts.shift() + '.' + parts.join('');
  }

  // Trim to 2 decimals
  str = limitDecimals(str, 2);

  // Reattach sign
  if (neg) str = '-' + str;
  else if (pos) str = '+' + str;

  return str;
};
export const toInt = s => {
  const n = parseInt(s, 10);
  return Number.isFinite(n) ? n : null;
};

// Allow VA strings like: 6/6, 1.0, 0.2, N6 (cap decimal part to 2 dp)
export const sanitizeVA = (s = '') => {
  let v = String(s)
    .toUpperCase()
    .replace(/[^-0-9N/.\s]/g, '');
  if (v.includes('.')) v = limitDecimals(v, 2);
  return v;
};
