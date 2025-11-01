import i18n from 'i18next';
import { calculateAge, formatTotalTimeDate } from '../Utils';
import {imageServerUrl} from "../assets/constants";
import prescriptionI18Next from "../locals/prescriptionI18Next";
 
const convertCmToFeetInches = (cm) => {
  if (!cm || cm === 0) return '--';
  const totalInches = cm * 0.393701;
  const feet = Math.floor(totalInches / 12);
  const inches = Math.round(totalInches % 12);
  return  `
    <span style="font-size: 15px; font-weight: bold;">${feet}' ${inches}"  feets</span>
    <span style="font-size: 10px; color: #555;"> (${cm} cm)</span>
  `;
};
const convertCmToFeetInches2 = (cm) => {
  if (!cm || cm === 0) return '--';
  const totalInches = cm * 0.393701;
  const feet = Math.floor(totalInches / 12);
  const inches = Math.round(totalInches % 12);
  return  `${feet}' ${inches}'' feets/(${cm} cm)`;
};
 
const getHTMLPrescription = (response,language,loincTestDetails=[] ) => {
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
            top: 1px;  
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
   <h2>${t("vitals")}</h2>
    <table>
      <thead>
        <tr>
          <th>${t("blood_pressure")}</th>
          <th>${t("heartRate")}</th>
          <th>${t("temperature_title")}</th>
          <th>${t("height_title")}</th>
          <th>${t("weight_title")}</th>
          <th>${t("bmi_title")}</th>
          <th>${t("random_blood_sugar")}</th>
          <th>${t("spo2_title")}</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>${formatValue(response.vitalSigns.bloodPressure, "mmHg")}</td>
          <td>${formatValue(response.vitalSigns.heartRate, "bpm")}</td>
          <td>${formatTemperatureValue(response.vitalSigns.temperature, "°C  |")}    ${response.vitalSigns.temperature  === 0 ? "-" :formatValue(convertCelsiusToFahrenheit(response.vitalSigns.temperature), "°F")}</td>
          <td>${convertCmToFeetInches(response.vitalSigns.heightCm)}</td>
          <td>${formatValue(response.vitalSigns.weightKg, "kg")}</td>
          <td>${formatValue(response.vitalSigns.bodyMassIndex, "kg/m²")}</td>
          <td>${formatValue(response.vitalSigns.randomBloodSugar, "mg/dL")}</td>
          <td>${formatValue(response.vitalSigns.spo2Percentage, "%")}</td>
        </tr>
      </tbody>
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
 
 
const getVitalReport = (response,language,ecgPdfUri,mediBuddyDependentId="") => {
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
  return `
   <!DOCTYPE html>
<html lang="en">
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
              #qrImage {
            position: absolute;
            right: 0;
            top: 1px;  
            width: 130px;
            height: 130px;
            margin-right: 30px;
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
 
      <div class="header">
        <img src="${imageServerUrl}/mainlogo.png" alt="not working" style="height: 100px;width: 170px;"/>
  </div>
   <div style="">
      <img id="qrImage" src="${imageServerUrl}${response.patientEntity.qrCodeImage}" alt="QR Scan Image">
    </div>
    
    <div class="container">
 
 
   <div>
 
        <div>
             <div style="display:flex; flex-direction:row; justify-content:space-between;">
             ${mediBuddyDependentId?`<h3>Dependent Id : ${mediBuddyDependentId}</h3>`:""}
              <h3>Date & Time : ${formatTotalTimeDate(response.visitedAt)}</h3>
              </div>
            <div class="top">
                <div class="top-left">
                    <h3 class="title">Patient Info</h3>
                    <div style="line-height: .1px;padding-left: 30px;padding-bottom: 20px;">
                    ${
                      mediBuddyDependentId?
                                          `
                                             <div class="section">
                                            <p class="label">Patient Name </p>
                                            <p style="width: 5%;">:</p>
                                            <p class="info">${response.patientEntity.firstName+" "+response.patientEntity.lastName}</p>
                                             </div>
                                          `
                                          :
                                          `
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
                                          `
                    }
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
                    <tr>
                        <th>Height</th>
                        <td> ${convertCmToFeetInches(response.vitalSigns.heightCm)}</td>
                    </tr>
                    <tr>
                        <th>Weight</th>
                        <td>${formatValue(response.vitalSigns.weightKg, 'kg')}</td>
                    </tr>
                    <tr>
                        <th>BMI</th>
                        <td>${formatValue(response.vitalSigns.bodyMassIndex, 'kg/m²')}</td>
                    </tr>
                    <tr>
                        <th>Temperature</th>
                        <td>${formatTemperatureValue(response.vitalSigns.temperature, "°C  |")}
  ${response.vitalSigns.temperature  === 0 ? "-" :formatValue(convertCelsiusToFahrenheit(response.vitalSigns.temperature), "°F")}</td>
                    </tr>
                    <tr>
                        <th>Blood Pressure</th>
                        <td>${formatValue(response.vitalSigns.bloodPressure, 'mmHg')}</td>
                    </tr>
                     <tr>
                          <th>Heart Rate</th>
                          <td>${formatValue(response.vitalSigns.heartRate, 'bpm')}</td>
                      </tr>
                    ${

                      !mediBuddyDependentId?
                      `
                      <tr>
                          <th>Random Blood Sugar</th>
                          <td>${formatValue(response.vitalSigns.randomBloodSugar, 'mg/dL')}</td>
                      </tr>
                      `
                      :``
                   
                    }
                    <tr>
                        <th>SpO2</th>
                        <td>${formatValue(response.vitalSigns.spo2Percentage, "%")}</td>
                    </tr>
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
 
        <h3 style="margin-top: 30px; text-align:center">*** END REPORT ***</h3>
        <div style="padding:40px;letter-spacing: 2px;position: absolute;bottom: 15px;line-height:20px">
            <h3 >Note : </h3>
            <b style="width: 100%;">"If Your Vitals Show Abnormal varaitions.Please Consult A Doctor For Further Evaluation"</b>
        </div>
 
 
        </div>
 
   
      </body>
    </html>
  `;
};
const getVitalReportText = (response,ecgPdfUri,mediBuddyDependentId="",medibuddyPatientBarcode="") => {
  
  
    const formatValue = (value, unit) => (value && value !== 0 ? `${value} ${unit}` : '--');
    const formatTemperature = (celsius) => {
      if (celsius && celsius !== 0) {
        const fahrenheit = ((celsius * 9) / 5 + 32).toFixed(1);
        return `${celsius.toFixed(1)} °C / ${fahrenheit} °F`;
      }
      return '--';
    };
  
    const ecgDateTime = new Date().toLocaleString(); 
    console.log('formatTotalTimeDate: ',formatTotalTimeDate(response.visitedAt));
  
    return `
               Reach Life 24
              LeadWinner Corp
  ========================================
  Date & Time:${formatTotalTimeDate(response.visitedAt)}
  ----------------------------------------

  DependentId : ${mediBuddyDependentId}
  
  Barcode     : ${medibuddyPatientBarcode}
  
  PATIENT INFO
  ----------------------------------------
  Patient Name : ${response.patientEntity.firstName+" "+response.patientEntity.lastName}
  Age          : ${calculateAge(response.patientEntity.dateOfBirth)}
  Gender       : ${response.patientEntity.gender}
  ---------------------------------------- 
  
  BODY VITALS
  ----------------------------------------
  Height     :  ${convertCmToFeetInches2(response.vitalSigns.heightCm)}
  Weight     : ${formatValue(response.vitalSigns.weightKg, 'kg')}
  BMI        : ${formatValue(response.vitalSigns.bodyMassIndex, 'kg/m²')}
  Temp       : ${formatTemperature(response.vitalSigns.temperature)}
  BP         : ${formatValue(response.vitalSigns.bloodPressure, 'mmHg')}
  Heart Rate : ${formatValue(response.vitalSigns.heartRate, 'bpm')}
  SpO2       : ${formatValue(response.vitalSigns.spo2Percentage, '%')}
  ----------------------------------------
  
  Note:
  "If your vitals show abnormal variations,
  please consult a doctor immediately".
  ========================================
               ** END REPORT **
  `;
  };
  const getThermalPrescriptionText = (response,ecgPdfUri, loincTestDetails=[] ) => {
 
 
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
  Blood Pressure : ${formatValue(response.vitalSigns.bloodPressure, 'mmHg')}
  Heart Rate     : ${formatValue(response.vitalSigns.heartRate, 'bpm')}
  Temperature    : ${formatTemp(response.vitalSigns.temperature)}
  Height         : ${convertCmToFeetInches2(response.vitalSigns.heightCm)}
  Weight         : ${formatValue(response.vitalSigns.weightKg, 'kg')}
  BMI            : ${formatValue(response.vitalSigns.bodyMassIndex, 'kg/m²')}
  Blood Sugar    : ${formatValue(response.vitalSigns.randomBloodSugar, 'mg/dL')}
  SpO2           : ${formatValue(response.vitalSigns.spo2Percentage, '%')}
 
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
 
 