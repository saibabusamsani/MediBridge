// Frozen objects act like enums in JS
export const EcgMode = Object.freeze({
  SIX_LEAD: '6LEAD',
  TWELVE_LEAD: '12LEAD',
  BOTH: 'both',
});

export const EcgType = Object.freeze({
  SIX_LEAD: '6LEAD',
  TWELVE_LEAD: '12LEAD',
});

export const ServerEnv = Object.freeze({
  PROD: 'PROD',
  STAGING: 'STAGING',
});
