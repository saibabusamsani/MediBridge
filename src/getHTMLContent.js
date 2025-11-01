import i18n from 'i18next';
import { calculateAge, formatTotalTimeDate } from './Utils';
import {imageServerUrl} from "./assets/constants";
import prescriptionI18Next from "./locals/prescriptionI18Next";
import Glucose from './Glucose';

const convertCmToFeetInches = (cm) => {
  if (!cm || cm === 0) return '--';
  const totalInches = cm * 0.393701;
  const feet = Math.floor(totalInches / 12);
  const inches = Math.round(totalInches % 12);
  return  `
    <span style="font-size: 15px; font-weight: bold;">${feet}' ${inches}"</span>
    <span style="font-size: 10px; color: #555;"> (${feet} feet ${inches} inches)</span>
  `;
};
const convertCmToFeetInches2 = (cm) => {
  if (!cm || cm === 0) return '--';
  const totalInches = cm * 0.393701;
  const feet = Math.floor(totalInches / 12);
  const inches = Math.round(totalInches % 12);
  return  `${feet}' ${inches}'' feets||(${cm} cm)`;
};
 
// ---- Dynamic vitals helpers ----
export function vitalKeysFromModules(mods = []) {
  const S = new Set((mods || []).map(s => String(s || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase()));
  console.log("mods:", S);
  const keys = [];

  if (S.has('HEIGHT')) keys.push('height');
  if (S.has('WEIGHT')) keys.push('weight');
  if (S.has('TEMPERATURE')) keys.push('temperature');
  if (S.has('BLOOD_PRESSURE') || S.has('BLOODPRESSURE')) keys.push('bp');
  if (S.has('SPO2')) keys.push('spo2');
  if (S.has('GLUCOSE') || S.has('BLOODSUGAR') || S.has('BLOOD_SUGAR') || S.has('BLOODGLUCOSE') || S.has('RBS')) keys.push('rbs'); // Random Blood Sugar
  if (S.has('ECGSIXLEAD') || S.has('ECGTWELVELEAD')) keys.push('heartRate');

  // BMI only when height & weight exist
  if (keys.includes('height') && keys.includes('weight')) keys.push('bmi');

  return keys;
}

function buildVitalRegistry(t, vs, fmt, fmtTemp, cToF, cmToFtIn) {
  return {
    height:     { header: 'Height',               value: cmToFtIn(vs.heightCm) },
    weight:     { header: 'Weight',               value: fmt(vs.weightKg, 'kg') },
    bmi:        { header: 'BMI',                  value: fmt(vs.bodyMassIndex, 'kg/m²') },
    temperature:{ header: 'Temperature',
                  value: `${fmtTemp(vs.temperature, '°C  |')} ${
                    vs.temperature === 0 ? '-' : fmt(cToF(vs.temperature), '°F')
                  }` },
    bp:         { header: 'Blood Pressure',       value: fmt(vs.bloodPressure, 'mmHg') },
    rbs:        { header: 'Random Blood Sugar',   value: fmt(vs.randomBloodSugar, 'mg/dL') },
    heartRate:  { header: 'Heart Rate',           value: fmt(vs.heartRate, 'bpm') },
    spo2:       { header: 'SpO₂',                 value: fmt(vs.spo2Percentage, '%') },
  };
}

function resolveVitalsToRender(t, vs, keys, fmt, fmtTemp, cToF, cmToFtIn) {
  const REG = buildVitalRegistry(t, vs, fmt, fmtTemp, cToF, cmToFtIn);
  const order = Array.isArray(keys) && keys.length ? keys : Object.keys(REG);
  return order.filter(k => REG[k]).map(k => REG[k]); // [{header, value}]
}



const getHTMLPrescription = (response,language,loincTestDetails=[], enabledVitalKeys ) => {
   prescriptionI18Next.changeLanguage(language);

  // Retrieve translations for the current language
  const t = prescriptionI18Next.getFixedT(language);
// Conversion function
const convertCelsiusToFahrenheit = (celsius) => {
  return ((celsius * 9/5) + 32).toFixed(1);
};

const formatValue = (value, unit) => (value && value !== 0 ? `${value} ${unit}` : '--');

const formatTemperatureValue = (value, unit) => {
  if (value && value !== 0) {
      return `${value.toFixed(1)} ${unit}`;  // Limit the value to 2 decimal places
  } 
  

  return '--';
};
const mergedTests = [
    ...(response.prescription.testName?.map(name => ({ testName: name, loincCode: "" })) || []),
    ...(loincTestDetails || [])
  ];
   const vitalsList = resolveVitalsToRender(
    t,
    response.vitalSigns || {},
    enabledVitalKeys,
    formatValue,
    formatTemperatureValue,
    convertCelsiusToFahrenheit,
    convertCmToFeetInches
  ); 
    const vitalsHead = vitalsList.map(v => `<th>${v.header}</th>`).join('');
    const vitalsRow  = vitalsList.map(v => `<td>${v.value}</td>`).join('');


  return `
<html>
<head>
  <style>
    body {
      font-family: Arial, sans-serif;
      margin-left: 30px;
      margin-right: 30px;      
      color: black;
    }
 
    .header {
      text-align: center;
    }
 
   
    .section {
      display: flex;
      justify-content: space-between;
      margin-bottom: 5px;
    }
 
    .box {
      border: 1px solid #000;

      display: block;
      width: 48%;
     box-sizing: border-box;
    }
 
    .box h3 {
  margin: 0;
  padding: 8px;
  font-size: 16px;
  border-bottom: 1px solid #000;
  width: 100%;
  box-sizing: border-box;
  display: block;
}
   .box p {
  margin: 0;
  padding: 8px;
  
}
 
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 10px;
    }
 
    th, td {
      border: 1px solid #000;
      padding: 5px;
      text-align: center;
    }
 
    .vitals {
      margin-top: 20px;
    }
 
    .prescription {
      margin-top: 20px;
    }
 
    .prescription h3, .tests h3 {
      margin-bottom: 10px;
    }
 
   
       ul {
            list-style-type: none;
            padding: 0;
        }
 
        ul li {
            margin-bottom: 5px;
        }
 
       
 
        #qrImage {
            position: absolute;
            right: 0;
            top: 15px;  
            width: 130px;
            height: 130px;
            margin-right: 30px;
        }
 
         p {
             margin-right: 10px;
             color: black;
         }
        .prescription-footer {
      bottom: 0;
      width: 100%;
      text-align: left;
            
        }
 
  </style>
</head>
<body>
  <div class="header">
        <img src="${imageServerUrl}/mainlogo.png" alt="not working" style="height: 160px;width: 170px;"/>
  </div>
   <div style="">
      <img id="qrImage" src="${imageServerUrl}${response.patientEntity.qrCodeImage}" alt="QR Scan Image">
    </div>


   <div>
    <p><strong>Date & Time:</strong> ${formatTotalTimeDate(response.visitedAt)}</p>
  </div>
 
  <div class="section">
    <div class="box">
      <h3>Patient Info</h3>
        <p><strong>${t('patientName')}:</strong> ${response.patientEntity.firstName} ${response.patientEntity.lastName}</p>
        <p><strong>${t('age')}</strong> ${calculateAge(response.patientEntity.dateOfBirth)}</p>
        <p><strong>Gender :</strong> ${response.patientEntity.gender}</p>
     
    </div>
    <div class="box">
      <h3>Doctor Info</h3>
      <p><strong>Name:</strong> Dr ${response.doctorName}</p>
      <p><strong>Specialisation:</strong> ${response.specializations.join(", ")}</p>
    </div>
  </div>
 
 
 
 <div class="vitals">
    <h2>${t('vitals')}</h2>
    <table>
      <thead><tr>${vitalsHead}</tr></thead>
      <tbody><tr>${vitalsRow}</tr></tbody>
    </table>
  </div>
 
  <div class="prescription">
   <h2>${t('prescription_details')}</h2>      
    <h3>${t('medication')}</h3>
    <table>
      <thead>
        <tr>
          <th>${t('Name')}</th>
          <th>${t('dosage')}</th>
          <th>${t('duration')}</th>
          <th>${t('timing')}</th>
          <th>${t('medicineFrequency')}</th>
          <th>${t('medicalNotes')}</th>
        </tr>
      </thead>
      <tbody>
         ${response.prescription.medicineDTOs.map((medicine) =>`
          <tr>
            <td>${medicine.name}</td>
            <td>${medicine.dosage}</td>
            <td>${medicine.duration}</td>
            <td>${medicine.medicineWhen}</td>
            <td>${medicine.medicineFrequency}</td>
            <td>${medicine.medicalNotes}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  </div>

  <h3>${t('Tests')}</h3>
  <table>
    <thead>
      <tr><th>${t('Test Name')}</th><th>${t('Loinc Code')}</th></tr>
    </thead>
    <tbody>
      ${mergedTests.length > 0 ? mergedTests.map(test => `
        <tr><td>${test.testName}</td><td>${test.loincCode || ''}</td></tr>
      `).join('') : `<tr><td colspan="2">--</td></tr>`}
    </tbody>
  </table>
  


<p><strong>${t('symptoms')}:</strong> ${response.prescription.symptomsContent || '--'}</p>
        <p><strong>${t('diagnosis')}:</strong> ${response.prescription.diagnosis}</p>
         <p><strong>${t('MedicalHistory')}:</strong> ${response.prescription.medicalHistory}</p>
         <p><strong>${t('preferred_advice')}:</strong> ${response.prescription.preferredAdvice}</p>
         <p><strong>${t('suggested_doctor')}:</strong> ${response.prescription.suggestedDoctor || '--'}</p>

    </div>
 
    <div class="prescription-footer">
     <p><strong>${t('note')}</strong></p>
     <p><strong>Contact Number: +91 9133501555</strong></p>
    </div>
</body>
</html>
  `;
};


const getVitalReport = (response,language,ecgPdfUri, enabledVitalKeys) => {
  prescriptionI18Next.changeLanguage(language);

  // Retrieve translations for the current language
  const t = prescriptionI18Next.getFixedT(language);
  const formatValue = (value, unit) => (value && value !== 0 ? `${value} ${unit}` : '--');
  const formatTemperatureValue = (value, unit) => {
    if (value && value !== 0) {
        return `${value.toFixed(1)} ${unit}`;  // Limit the value to 2 decimal places
    } 
  
    return '--';
  };
  const ecgDateTime = new Date().toString();

  // Conversion function
const convertCelsiusToFahrenheit = (celsius) => {
  return ((celsius * 9/5) + 32).toFixed(1);
};
const vitalsList = resolveVitalsToRender(
   t,
   response.vitalSigns || {},
   enabledVitalKeys,
   formatValue,
   formatTemperatureValue,
   convertCelsiusToFahrenheit,
   convertCmToFeetInches
 );
  return `
   <!DOCTYPE html>
<html lang="en">
      <head>
        <style>
        body{
            padding: 0;
            margin: 0;
            height:100%;
            width: 100%;
        }
        .container{
            display: flex;
           
            flex-direction: column;
            align-items: center;
            
        }
        .logo{
            height: 100px;
            width: 300px;
            background-color: rgb(211, 211, 245);
            margin-top:30px
        }
        .top-left,.top-right{
            height: 185px;
            width: 350px;
            border: 1px solid gray;
            border-radius: 5px;
          }
        .top{
            display: flex;
            gap: 20px;
        }
        .section{
            display: flex;
           
        }
        .top-left .title,.top-right .title{
            border-bottom: 1px solid gray;
            text-align: center;
            padding: 10;
          }
        .table-container {
            width: 500px;
            margin: auto;
            border-collapse: collapse;
            margin-top: 20px;
            height: auto;
          }
        table {

            border-collapse: collapse;
          }
          th, td {
            border: 1px solid black;
            padding: 8px;
            text-align: left;
          }
        td{
            width:300px;
            height: auto;
          }
        th {
            background-color: #f2f2f2;
          }
        .label{
            width: 30%;
        }
        .label,.info{
            font-size: 15px;
          }

        </style>
    
      </head>
      <body>
    <div class="container">

      <img src="${imageServerUrl}/mainlogo.png" alt="not working" style="height: 160px;width: 170px;margin-top:10px"/>


        <div>
            <h3>Date & Time : ${formatTotalTimeDate(response.visitedAt)}</h3>
            <div class="top">
                <div class="top-left">
                    <h3 class="title">Patient Info</h3>
                    <div style="line-height: .1px;padding-left: 30px;padding-bottom: 20px;">
                        <div class="section">
                            <p class="label">First Name </p>
                            <p style="width: 5%;">:</p>
                            <p class="info">${response.patientEntity.firstName}</p>
                        </div>
                        <div class="section">
                            <p class="label">Last Name </p>
                            <p style="width: 5%;">:</p>
                            <p class="info">${response.patientEntity.lastName}</p>
                        </div>
                        <div class="section">
                            <p class="label">Age</p>
                            <p style="width: 5%;">:</p>
                            <p class="info">${calculateAge(response.patientEntity.dateOfBirth)}</p>
                        </div>
                        <div class="section">
                            <p class="label">Gender</p>
                            <p style="width: 5%;">:</p>
                            <p class="info">${response.patientEntity.gender}</p>
                        </div>
                    </div>
                </div>
                <div class="top-right">
                    <h3 class="title">Organized by</h3>
                    <div style="display: flex;justify-content: center;align-items: center;flex-direction: column;line-height: .5px;">
                        <h2>Reach Life 24</h2>
                        <p>LeadWinner Corp</p>
                    </div>
                </div>
            </div>
        </div>

        <div style="display: flex;flex-direction: column;align-items: center;gap: 0.1px;">
            <h2 style="margin-top: 30px;">Body Vitals</h2>
            <div style="display: flex;gap: 20px;">
                <table class="table-container">
                   ${vitalsList.map(v => `
               <tr>
                 <th>${v.header}</th>
                 <td>${v.value}</td>
               </tr>
             `).join('')}
                    ${ecgPdfUri ? `
                        <tr>
                          <th>ECG</th>
                          <td>
                            <p>Sent via SMS</p>
                            <p>${ecgDateTime}</p>
                          </td>
                        </tr>
                        ` : ''}
                        
                      

                </table>
                 <img src="${imageServerUrl}/bodyVitalsImage.png" alt="not working" style="height: 360px;width: 180px;"/>

            </div>
        </div>

        <h3 style="margin-top: 30px;">** END REPORT ***</h3>
        <div style="padding:40px;letter-spacing: 2px;position: absolute;bottom: 15px;line-height:20px">
            <h3 >Note : </h3>
            <b style="width: 100%;">"If Your Vitals Show Abnormal varaitions.Please Consult A Doctor For Further Evaluation"</b>
        </div>


        </div>

   
      </body>
    </html>
  `;
};
const getVitalReportText = (response,ecgPdfUri, enabledVitalKeys) => {
  
  
    const formatValue = (value, unit) => (value && value !== 0 ? `${value} ${unit}` : '--');
    const formatTemperature = (celsius) => {
      if (celsius && celsius !== 0) {
        const fahrenheit = ((celsius * 9) / 5 + 32).toFixed(1);
        return `${celsius.toFixed(1)} °C / ${fahrenheit} °F`;
      }
      return '--';
    };
    const REG = {
    height:     { header: 'Height',             value: convertCmToFeetInches2(response.vitalSigns?.heightCm) },
    weight:     { header: 'Weight',             value: formatValue(response.vitalSigns?.weightKg, 'kg') },
    bmi:        { header: 'BMI',                value: formatValue(response.vitalSigns?.bodyMassIndex, 'kg/m²') },
    temperature:{ header: 'Temp',               value: formatTemperature(response.vitalSigns?.temperature) },
    bp:         { header: 'BP',                 value: formatValue(response.vitalSigns?.bloodPressure, 'mmHg') },
    rbs:        { header: 'RBS',                value: formatValue(response.vitalSigns?.randomBloodSugar, 'mg/dL') },
    heartRate:  { header: 'Heart Rate',         value: formatValue(response.vitalSigns?.heartRate, 'bpm') },
    spo2:       { header: 'SpO2',               value: formatValue(response.vitalSigns?.spo2Percentage, '%') },
  };

  const order = Array.isArray(enabledVitalKeys) && enabledVitalKeys.length
    ? enabledVitalKeys
    : ['height','weight','bmi','temperature','bp','rbs','heartRate','spo2'];

  const lines = order
    .filter(k => REG[k])
    .map(k => {
      const label = REG[k].header.padEnd(12);   // neat columns on thermal paper
      return `${label}: ${REG[k].value}`;
    });
  
    const ecgDateTime = new Date().toLocaleString(); // or use formatTotalTimeDate(response.visitedAt)
  
    return `
               Reach Life 24
              LeadWinner Corp
  ========================================
  Date & Time: ${formatTotalTimeDate(response.visitedAt)}
  ----------------------------------------
  
  PATIENT INFO
  ----------------------------------------
  First Name : ${response.patientEntity.firstName}
  Last Name  : ${response.patientEntity.lastName}
  Age        : ${calculateAge(response.patientEntity.dateOfBirth)}
  Gender     : ${response.patientEntity.gender}
  ----------------------------------------
  
  BODY VITALS
  ----------------------------------------
  ${lines.join('\n  ')}
  ${ecgPdfUri?`ECG sent to your mobile number via SMS\n  ${ecgDateTime}`:''}
  ----------------------------------------
  
  Note:
  "If your vitals show abnormal variations,
  please consult a doctor immediately. 
  For further assistance,
  please contact our helpline."
  Contact Number: 9133501555
  ========================================
               ** END REPORT **
  `;
  };
  const getThermalPrescriptionText = (response,ecgPdfUri, loincTestDetails=[], enabledVitalKeys) => {
 

    const formatValue = (value, unit) =>
      value && value !== 0 ? `${value} ${unit}` : '--';
    const formatTemp = val => {
      if (!val || val === 0) return '--';
      const f = ((val * 9) / 5 + 32).toFixed(1);
      return `${val.toFixed(1)}°C / ${f}°F`;
    };
    const breakText = (text, len = 40) =>
      text ? text.match(new RegExp(`.{1,${len}}`, 'g')).join('\n') : '--';
    const ecgDateTime = new Date().toLocaleString();
     const REG = {
    height:     { header: 'Height',      value: convertCmToFeetInches2(response.vitalSigns?.heightCm) },
    weight:     { header: 'Weight',      value: formatValue(response.vitalSigns?.weightKg, 'kg') },
    bmi:        { header: 'BMI',         value: formatValue(response.vitalSigns?.bodyMassIndex, 'kg/m²') },
    temperature:{ header: 'Temp',        value: formatTemp(response.vitalSigns?.temperature) },
    bp:         { header: 'BP',          value: formatValue(response.vitalSigns?.bloodPressure, 'mmHg') },
    rbs:        { header: 'RBS',         value: formatValue(response.vitalSigns?.randomBloodSugar, 'mg/dL') },
    heartRate:  { header: 'Heart Rate',  value: formatValue(response.vitalSigns?.heartRate, 'bpm') },
    spo2:       { header: 'SpO2',        value: formatValue(response.vitalSigns?.spo2Percentage, '%') },
  };

  const order = Array.isArray(enabledVitalKeys) && enabledVitalKeys.length
    ? enabledVitalKeys
    : ['height','weight','bmi','temperature','bp','rbs','heartRate','spo2'];

  const vitalLines = order
    .filter(k => REG[k])
    .map(k => `${REG[k].header.padEnd(15)}: ${REG[k].value}`)
    .join('\n  ');

    const medRows = response.prescription.medicineDTOs
      .map(m => {
        const name = (m.name || '--').padEnd(12); // exactly 12 characters wide
        const dosage = `Dosage: ${m.dosage || '--'}`;
        const freq = `Freq  : ${m.medicineFrequency || '--'}`;
        return `${name}: ${dosage}  ${freq}`;
      })
      .join('\n  ');

       const mergedTests = [
    ...(response.prescription.testName?.map(name => ({ testName: name, loincCode: "" })) || []),
    ...(loincTestDetails || [])
  ];

  const testsRows = mergedTests.length > 0
    ? mergedTests.map(test => `• ${test.testName}${test.loincCode ? ` (${test.loincCode})` : ''}`).join('\n  ')
    : '--';

    const formatListAsBullets = (list, maxLineLength = 40) => {
      if (!list || list.length === 0) return '--';
      return list.map((item, idx) => `• ${item}`).join('\n  ');
    };

    return `
              Reach Life 24
             LeadWinner Corp
  ========================================
  
  Date & Time:
  ${formatTotalTimeDate(response.visitedAt)}
  
  ----------------------------------------
  Patient Info
  ----------------------------------------
  Name   : ${response.patientEntity.firstName} ${
      response.patientEntity.lastName
    }
  Age    : ${calculateAge(response.patientEntity.dateOfBirth)}
  Gender : ${response.patientEntity.gender}
  
  Doctor Info
  ----------------------------------------
  Name   : Dr. ${response.doctorName}
  Spec.  : ${response.specializations.join(', ')}
  
  ----------------------------------------
  Vitals
  ----------------------------------------
  ${vitalLines}
  ${ecgPdfUri?`ECG sent to your mobile number via SMS\n  ${ecgDateTime}`:''}
  
  ----------------------------------------
  Prescription
  ----------------------------------------
  Medication:
  ----------------------------------------
  ${medRows || 'No Medicines Prescribed'}
  
  ----------------------------------------
  Tests:
  ----------------------------------------
  ${testsRows}

  Suggested Doctor:
  ${breakText(response.prescription.suggestedDoctor || '--')}
  
  ========================================
  NOTE:
  "Follow the prescription for the
   specified duration. Contact the
   doctor if you experience any
   side effects."

   Contact Number: 9133501555"
  ========================================
         ** END OF REPORT **
  `;
  };
  
  
  

export { getHTMLPrescription, getVitalReport,getVitalReportText,getThermalPrescriptionText };
