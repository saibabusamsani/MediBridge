import {sanitizeSignedDecimal, sanitizeVA} from './validation';

/** Allowed VA sets (strict) */
export const DISTANCE_VA_SET = new Set([
  '6/5',
  '6/6',
  '6/7.5',
  '6/9',
  '6/12',
  '6/18',
  '6/24',
  '6/30',
  '6/36',
  '6/60',
]);

export const NEAR_VA_SET = new Set([
  'N5',
  'N6',
  'N8',
  'N10',
  'N12',
  'N14',
  'N18',
  'N24',
  'N36',
  'N48',
  'N60',
]);

/** Normalize + accept only allowed VA values */
export const cleanVA = t => {
  const s = String(t ?? '')
    .toUpperCase()
    .trim()
    .replace(/\s+/g, '');
  if (DISTANCE_VA_SET.has(s) || NEAR_VA_SET.has(s)) return s;
  return '';
};

const parseSideAndPayload = (raw, defaultSide) => {
  const text = String(raw ?? '').trim();
  const prefix = text.charAt(0);
  const hasSide = /[RrLl]/.test(prefix);
  const side = hasSide ? (/[Rr]/.test(prefix) ? 'R' : 'L') : defaultSide;
  const payload = hasSide ? text.slice(1).trim() : text;
  return {side, payload};
};

const detectSectionByValue = (va, fallback) => {
  if (NEAR_VA_SET.has(va)) return 'near';
  if (DISTANCE_VA_SET.has(va)) return 'distance';
  return fallback;
};

/** Parse optional section tags for POWER payloads: D|DIST → distance, N|NEAR → near */
const parseSectionTag = payload => {
  const s = String(payload ?? '')
    .toUpperCase()
    .trim();
  if (s.startsWith('DIST'))
    return {section: 'distance', rest: s.slice(4).trim()};
  if (s.startsWith('D')) return {section: 'distance', rest: s.slice(1).trim()};
  if (s.startsWith('NEAR')) return {section: 'near', rest: s.slice(4).trim()};
  if (s.startsWith('N')) return {section: 'near', rest: s.slice(1).trim()};
  return null;
};

// Check if scanned value matches expected field type and section
const validateScannedVA = (va, expectedSection) => {
  const actualSection = detectSectionByValue(va, null);

  if (!actualSection) {
    return 'Invalid VA format. Expected distance (6/6, 6/9, etc.) or near (N6, N8, etc.) vision values.';
  }

  if (expectedSection && actualSection !== expectedSection) {
    if (expectedSection === 'distance' && actualSection === 'near') {
      return 'This is a near vision value. Please scan a distance vision value (like 6/6, 6/9, etc.) for this field.';
    }
    if (expectedSection === 'near' && actualSection === 'distance') {
      return 'This is a distance vision value. Please scan a near vision value (like N6, N8, etc.) for this field.';
    }
  }

  return null; // Valid
};

const validateScannedPower = power => {
  // Check if it looks like a VA value instead of power
  if (/^\d+\/\d+$/.test(power) || /^N\d+$/i.test(power)) {
    return 'This appears to be a vision acuity value. Power fields expect signed decimal values (like -2.00, +1.50).';
  }

  const sanitized = sanitizeSignedDecimal(power);
  if (!sanitized) {
    return 'Invalid power format. Expected signed decimal values like -2.00, +1.50, etc.';
  }

  return null; // Valid
};

/**
 * Modified commitVA to only show validation errors, don't auto-route values
 */
export function commitVA({
  raw,
  withGlasses, // true => CVA (visionWith), false => UVA (visionWithout)
  defaultSection, // field default: 'distance' | 'near'
  defaultSide, // field default: 'R' | 'L'
  fieldSection, // section of the field where user typed: 'distance' | 'near'
  fieldSide, // side of the field where user typed: 'R' | 'L'
  setVisionWith, // (section, key, value) => void
  setVisionWithout, // (section, key, value) => void
  notify,
  markCorrect, // ({section, side, withGlasses}) => void
  markWrongCurrent, // () => void
  bump,
}) {
  const {side, payload} = parseSideAndPayload(raw, defaultSide);
  const pre =
    (typeof sanitizeVA === 'function' ? sanitizeVA(payload) : payload) ??
    payload;
  const va = cleanVA(pre);

  if (!va) {
    notify?.(
      'Invalid VA format. Expected distance (6/6, 6/9, etc.) or near (N6, N8, etc.) vision values.',
    );
    markWrongCurrent?.();
    return;
  }

  // Validate that scanned VA matches the expected field type
  const validationError = validateScannedVA(va, fieldSection);
  if (validationError) {
    notify?.(validationError);
    markWrongCurrent?.();
    return;
  }

  // If validation passes, set the value only in the current field
  const setter = withGlasses ? setVisionWith : setVisionWithout;
  const destKey = fieldSide === 'R' ? 'right' : 'left';

  // Set value only in the current field (no cross-routing)
  setter(fieldSection, destKey, va);
  markCorrect?.({section: fieldSection, side: fieldSide, withGlasses});
  bump?.(); // ensure a repaint

  notify?.(
    `${
      withGlasses ? 'With' : 'Without'
    } ${fieldSection} (${fieldSide}) set to ${va}`,
  );
}

export function commitPower({
  raw,
  section, // field default section: 'distance' | 'near'
  defaultSide, // field default side: 'R' | 'L'
  fieldSection, // section of the field where user typed
  fieldSide, // side of the field where user typed
  setVisionWith, // (section, key, value) => void
  notify,
  markCorrect, // ({section, side}) => void
  markWrongCurrent, // () => void
}) {
  const {side, payload} = parseSideAndPayload(raw, defaultSide);
  // Validate the power value
  const validationError = validateScannedPower(payload);
  if (validationError) {
    notify?.(validationError);
    markWrongCurrent?.();
    return;
  }

  const sanitized = sanitizeSignedDecimal?.(payload);
  if (!sanitized) {
    notify?.(
      'Invalid power format. Expected signed decimal values like -2.00, +1.50, etc.',
    );
    markWrongCurrent?.();
    return;
  }
  // Set value only in the current field (no cross-routing)
  const destKey = fieldSide === 'R' ? 'rPower' : 'lPower';
  setVisionWith(fieldSection, destKey, sanitized);
  markCorrect?.({section: fieldSection, side: fieldSide});

  notify?.(
    `${fieldSection} ${
      fieldSide === 'R' ? 'Right' : 'Left'
    } power set to ${sanitized}`,
  );
}