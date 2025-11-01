import {imageServerUrl} from '../../assets/constants';

// safe getters/escapers
const val = (x, fallback = '-') =>
  x === undefined || x === null || x === '' ? fallback : String(x);

const esc = (s = '') =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** Rotated (vertical) table:
 * headers[0] = row label (e.g., ""), headers[1..] = parameter columns
 * rows = [ [ "Right (OD)", v1, v2, ... ], [ "Left (OS)", v1, v2, ... ] ]
 */
const eyeByParams = (headers = [], rows = []) => {
  const paramCount = Math.max(0, headers.length - 1); // exclude first (row label)
  return `
    <table class="tbl horz w100 m8 cols-${paramCount}" cellspacing="0" cellpadding="0">
      <thead>
        <tr>
          ${headers
            .map(
              (h, i) =>
                `<th class="th h ${i === 0 ? 'rowhead' : 'colhead'}">${esc(
                  h,
                )}</th>`,
            )
            .join('')}
        </tr>
      </thead>
      <tbody>
        ${rows
          .map(
            cells => `
          <tr>
            ${cells
              .map(
                (cell, idx) =>
                  `<td class="td ${idx === 0 ? 'l' : 'c'}">${esc(
                    val(cell),
                  )}</td>`,
              )
              .join('')}
          </tr>`,
          )
          .join('')}
      </tbody>
    </table>
  `;
};

// Simple Parameter vs Single Value
const oneCol = (rows = []) => `
  <table class="tbl one w100 m8" cellspacing="0" cellpadding="0">
    <thead>
      <tr>
        <th class="th h param">Parameter</th>
        <th class="th h val">Result</th>
      </tr>
    </thead>
    <tbody>
      ${rows
        .map(
          ([label, value]) => `
        <tr>
          <td class="td l">${esc(label)}</td>
          <td class="td l">${esc(val(value))}</td>
        </tr>`,
        )
        .join('')}
    </tbody>
  </table>
`;

// “chip” list (for symptoms)
const chips = (title, items = []) => {
  const valid = (items || []).filter(Boolean);
  if (!valid.length) return '';
  return `
    <div class="section">
      <div class="sectitle" style="border-left-color:#0ea5e9">${esc(
        title,
      )}</div>
      <div class="chips">
        ${valid.map(v => `<span class="chip">${esc(v)}</span>`).join('')}
      </div>
    </div>
  `;
};

// note block (for diagnosis / advice)
const noteBlock = (title, text, color = '#334155') => {
  if (!text) return '';
  return `
    <div class="section">
      <div class="sectitle" style="border-left-color:${color}">${esc(
    title,
  )}</div>
      <div class="note">${esc(text)}</div>
    </div>
  `;
};

export const buildReportHTML = patientData => {
  const todayStr = new Date().toLocaleDateString();
  const patientId =
    patientData.patientId || `EYE${Date.now().toString().slice(-6)}`;

  // shorthands
  const pgR = patientData.presentGlasses?.right || {};
  const pgL = patientData.presentGlasses?.left || {};
  const scR = patientData.subjectiveCorrection?.right || {};
  const scL = patientData.subjectiveCorrection?.left || {};
  const iopR = patientData.iop?.right || {};
  const iopL = patientData.iop?.left || {};
  // ==== NEW: UVA/CVA from ExaminationScreen ====
  const vwo = patientData.visionWithout || {}; // { distance: {right,left}, near: {right,left} }
  const vwoDist = vwo.distance || {};
  const vwoNear = vwo.near || {};
  const vw = patientData.visionWith || {}; // { distance: {right,left,rPower,lPower}, near: {...} }
  const vwDist = vw.distance || {};
  const vwNear = vw.near || {};

  const uvaSection = `
    <div class="section">
      <div class="sectitle" style="border-left-color:#7c3aed">Vision Without Glasses and Phoropter (UVA)</div>
      ${eyeByParams(
        ['', 'Distant VA (UVA)', 'Near VA (UVA)'],
        [
          ['Right (OD)', vwoDist.right, vwoNear.right],
          ['Left (OS)', vwoDist.left, vwoNear.left],
        ],
      )}
    </div>
  `;

  const cvaSection = `
    <div class="section">
      <div class="sectitle" style="border-left-color:#16a34a">Vision With Phoropter (CVA)</div>
      ${eyeByParams(
        ['', 'Distance CVA', 'Power (Distance)'],
        [
          ['Right (OD)', vwDist.right, vwDist.rPower],
          ['Left (OS)', vwDist.left, vwDist.lPower],
        ],
      )}
      ${eyeByParams(
        ['', 'Near CVA', 'Power (Near)'],
        [
          ['Right (OD)', vwNear.right, vwNear.rPower],
          ['Left (OS)', vwNear.left, vwNear.lPower],
        ],
      )}
    </div>
  `;

  // PATIENT INFO
  const patientInfo = `
    <table class="tbl w100 compact" cellspacing="0" cellpadding="0">
      <tbody>
        <tr>
          <td class="td l"><b>Name:</b> ${esc(val(patientData.name))}</td>
          <td class="td l"><b>Age:</b> ${esc(val(patientData.age))}</td>
        </tr>
        <tr>
          <td class="td l"><b>Patient ID:</b> ${esc(patientId)}</td>
          <td class="td l"><b>Phone:</b> ${esc(val(patientData.phone))}</td>
        </tr>
      </tbody>
    </table>
  `;

  // PRESENT GLASSES – vertical
  const presentGlasses = `
    ${eyeByParams(
      ['', 'SPHERE', 'CYL', 'AXIS', 'ADD', 'CVA'],
      [
        ['Right (OD)', pgR.sphere, pgR.cyl, pgR.axis, pgR.add, pgR.cva],
        ['Left (OS)', pgL.sphere, pgL.cyl, pgL.axis, pgL.add, pgL.cva],
      ],
    )}
    ${
      patientData.presentGlasses?.durationNotes
        ? `<div class="notes">Notes / Duration: ${esc(
            val(patientData.presentGlasses.durationNotes),
          )}</div>`
        : ''
    }
  `;

  // SUBJECTIVE CORRECTION – vertical
  // const subjective = eyeByParams(
  //   ['', 'UVA', 'SPHERE', 'CYL', 'AXIS', 'ADD', 'CVA'],
  //   [
  //     ['Right (OD)', scR.uva, scR.sphere, scR.cyl, scR.axis, scR.add, scR.cva],
  //     ['Left (OS)', scL.uva, scL.sphere, scL.cyl, scL.axis, scL.add, scL.cva],
  //   ],
  // );

  // IOP – vertical
  const iop = eyeByParams(
    ['', 'NCT', 'AT'],
    [
      ['Right (OD)', iopR.nct, iopR.at],
      ['Left (OS)', iopL.nct, iopL.at],
    ],
  );

  // COLOR VISION & CONTRAST SENSITIVITY – single-value table
  const colorContrast = oneCol([
    ['Color Vision', patientData.colorVisionTest],
    ['Contrast Sensitivity', patientData.contrastSensitivity],
  ]);

  const otherSymptomsTxt = (patientData.otherSymptoms || '').trim();

  // SYMPTOMS (chips)
  const symptomsSection =
    chips('Symptoms', patientData.symptoms) +
    (otherSymptomsTxt
      ? `
        <div class="section">
          <div class="sectitle" style="border-left-color:#0ea5e9">Other Symptoms</div>
          <div class="note">${esc(otherSymptomsTxt)}</div>
        </div>
      `
      : '');

  // OBSERVATIONS
  const abnormalLabel =
    patientData.abnormalityDetected === true
      ? 'Yes'
      : patientData.abnormalityDetected === false
      ? 'No'
      : '-';

  const observationsSection = `
    <div class="section">
      <div class="sectitle" style="border-left-color:#0d9488">Observations</div>
      <table class="tbl w100 compact" cellspacing="0" cellpadding="0">
        <tbody>
          <tr>
            <td class="td l w30"><b>Clinical Remarks</b></td>
            <td class="td l">${esc(val(patientData.doctorRemarks))}</td>
          </tr>
          <tr>
            <td class="td l"><b>Abnormality Detected</b></td>
            <td class="td l">${esc(abnormalLabel)}</td>
          </tr>
         
        </tbody>
      </table>
    </div>
  `;

  // DIAGNOSIS & ADVICE (notes)
  const diagnosisAdviceSection = `
    ${noteBlock('Diagnosis', patientData.diagnosis, '#1d4ed8')}
    ${noteBlock('Advice / Plan', patientData.advice, '#16a34a')}
  `;

  // FINAL HTML
  return `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>Eye Examination Report</title>
<style>
  /* A4, compact clinic layout */
  @page { size: A4; margin: 12mm 12mm 14mm; }
  html, body { margin:0; padding:0; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, "Helvetica Neue", "Noto Sans", sans-serif;
    color:#111827;
    font-size: 10.5px;
    line-height: 1.38;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  .header { text-align:center; margin-bottom:20px; margin-top:25px }
  .clinic { font-size:16px; font-weight:800; letter-spacing:.2px; }
  .sub { color:#6b7280; font-size:10px; }
  .divider { height:1px; background:#e5e7eb; margin:8px 0 10px; }

  .section {
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    padding: 8px 10px 10px;
    margin-bottom: 10px;
  }
  .sectitle {
    font-weight: 800;
    font-size: 11px;
    letter-spacing: .6px;
    text-transform: uppercase;
    margin: -8px -10px 6px;
    padding: 6px 10px;
    background: #f8fafc;
    border-bottom: 1px solid #cbd5e1;
    border-left: 4px solid #1f2937; /* overridden inline */
  }
  .notes  { margin-top:6px; font-size: 10.5px; color:#374151; }

  .tbl { width:100%; border-collapse: collapse; table-layout: fixed; }
  .th, .td {
    border: 0.8px solid #cbd5e1;
    padding: 5px 6px;
    height: 22px;
    vertical-align: middle;
    word-wrap: break-word;
  }
  .th.h { background:#f1f5f9; color:#0f172a; font-weight:800; }
  .l { text-align:left; } .c { text-align:center; }

  /* Rotated tables (rows=OD/OS, columns=params) */
  .tbl.horz thead th.rowhead { width: 18%; }
  /* dynamic width for param columns: rowhead takes 18%, remaining 82% split evenly */
  .tbl.horz.cols-2 thead th.colhead{ width: calc(82%/2); }
  .tbl.horz.cols-3 thead th.colhead{ width: calc(82%/3); }
  .tbl.horz.cols-4 thead th.colhead{ width: calc(82%/4); }
  .tbl.horz.cols-5 thead th.colhead{ width: calc(82%/5); }
  .tbl.horz.cols-6 thead th.colhead{ width: calc(82%/6); }
  .tbl.horz.cols-7 thead th.colhead{ width: calc(82%/7); }

  /* 1-column parameter/value table */
  .tbl.one thead th.param { width: 40%; }
  .tbl.one thead th.val   { width: 60%; }

  /* chips */
  .chips { display:flex; flex-wrap:wrap; gap:6px; margin-top:6px; }
  .chip {
    border:1px solid #cbd5e1; padding:3px 8px; border-radius:999px;
    font-size:10.5px; background:#f8fafc;
  }
     #logo {
            position: absolute;
            right: 0;
            top: 0px;  
            width: 140px;
            height: 80px;
            margin-right: 20px;
        }

  /* utility */
  .w100 { width:100%; }
  .m8 { margin-top:6px; }
  .tbl.compact .td { height: 20px; }
  .w30 { width:30%; }
  .note { white-space:pre-wrap; }
  td, th { overflow-wrap:anywhere; }
</style>
</head>
<body>
<div style="">
             <img id="logo" src="${imageServerUrl}/mainlogo.png" alt="not working" />

       </div>
  <div class="header">
  
    <div class="clinic">Eye Examination Report</div>
    <div class="sub">Generated on ${esc(todayStr)}</div>
  </div>
   

  <div class="divider"></div>

  <div class="section">
    <div class="sectitle" style="border-left-color:#1d4ed8">Patient Information</div>
    ${patientInfo}
  </div>

  <div class="section">
    <div class="sectitle" style="border-left-color:#c2410c">Present Glasses Power & Duration</div>
    ${presentGlasses}
  </div>  
  ${uvaSection}
  ${cvaSection}


  <div class="section">
    <div class="sectitle" style="border-left-color:#0369a1">Color Vision & Contrast Sensitivity</div>
    ${colorContrast}
  </div>

  ${symptomsSection}
  ${observationsSection}
  ${diagnosisAdviceSection}
</body>
</html>
  `;
};
