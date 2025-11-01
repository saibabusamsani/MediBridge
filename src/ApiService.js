import apiService from './AxiosClient';
import apiServiceForAliveCor from './aliveCorECG/AxisClientForAliveCor'
import axios from 'axios';

const loginUser = async (username,password,regId) => {

  const requestBody = {
    username: username,
    password: password,
    regId:regId,
  };

    const response = await apiService.post('authentication/validatelogin', requestBody);
    return response;

};


const logout = async ( ) => {
  const response2 = await apiService.post('authentication/logout');
  return response2;
};

const sendPatientDetailsList = async (patientDTO) => {
  try {

    const response1 = await apiService.post('api/v1/patient/registration', patientDTO);


    if(response1 != null)
    {
       const responseData = response1.data;
       console.log('registration save :', responseData);

      return responseData;

    }

  } catch (error) {
    console.error('Error fetching patient list:', error);
    throw {error}; // Rethrow the error to handle it in the component
  }
};

const sendReconsultPatientDetailsList = async (patientDTO) => {
  try {
    console.log('patient :', patientDTO);


    const response1 = await apiService.post('api/v1/patient/reconciliation', patientDTO);


    if(response1 != null)
    {
      const responseData = response1.data;
      console.log('path',responseData);
      return responseData;

    }

  } catch (error) {
    console.error('Error fetching patient list:', error);
    throw {error}; // Rethrow the error to handle it in the component
  }
};


const getOldPatientDetailsView = async (patientId) => {
  try {


    const response1 = await apiService.get('api/v1/patient/view', {
      params: {

        patientId :patientId,
      },
    });

    const responseData = response1.data;
    console.log('patient data view:', responseData);

    return responseData;


  } catch (error) {
    console.error('Error fetching case list:', error);
    throw {error}; // Rethrow the error to handle it in the component
  }
};

const getOldPatientList = async (params) => {
  try {
    const patientIds = params.patientIds || [];
    const searchValue=params.searchValue;
console.log("params",params);
    const response1 = await apiService.get('api/v1/patient', {
      params: {
        patientIds:patientIds.join(","),
        searchValue :searchValue
      },
    });

    const responseData =response1.data.response.data;
    console.log('patient list:', responseData);

    return responseData.reverse();


  } catch (error) {
    console.error('Error fetching case list:', error);
    throw {error}; // Rethrow the error to handle it in the component
  }
};
const getVitalPatientList = async (params) => {
  try {
    const patientIds = params.patientIds || [];
    const searchValue=params.searchValue;
    const isCampMode=params.isCampMode;

console.log("params",params);
    const response1 = await apiService.get('api/v1/patient/vitalconsultation', {
      params: {
        patientIds:patientIds.join(","),
        searchValue :searchValue,
        isCampMode : isCampMode,
      },
    });
    console.log('vital patient list:', response1);
    console.log('vital patient list:', response1.data);
    console.log('vital patient list:', response1.data.response);

    const responseData =response1.data.response;
    console.log('Vital patient list:', responseData);

   

   return responseData;
  } catch (error) {
    console.error('Error fetching case list:', error);
    throw {error}; // Rethrow the error to handle it in the component
  }
};
const queApi = async (patientId,visitId,docId,selectedLanguage) => {
  try {
    const SaveQueueRequestDTO={
      patientId:patientId,
      visitId:visitId,
      doctorId:docId,
      patientTranslationLanguage:selectedLanguage
    }
    const response = await apiService.post('api/v1/queue/doctors',SaveQueueRequestDTO);

    const finalResponse=response.data.response;
      console.log('call conenct api:', response.data);
    return finalResponse;
  } catch (error) {
    console.error('Error in queApi:', error);
    throw error; // Re-throw the error for handling at a higher level
  }
};


const getPrescriptionData = async (visitId) => {
  try {


    const response1 = await apiService.get('api/v1/prescription/view', {
      params: {

        visitId :visitId,
      },
    });

    const responseData = response1.data.response;
    console.log('patient list:', responseData);

    return responseData;


  } catch (error) {
    console.error('Error fetching case list:', error);
    throw {error}; // Rethrow the error to handle it in the component
  }
};

const kioskSetupApi = async (kioskId, password, regId) => {
  try {
    const requestBody = {
      kioskId: kioskId,
      // password: password,
      // regId:regId,
    };

    const response = await apiService.post('authentication/kiosksetup', requestBody);
    console.log("kios login " ,response);
    return response.data;
  } catch (error) {
    // Handle the error appropriately
    console.error("An error occurred in kioskSetupApi:", error);
    throw error; // rethrow the error to propagate it further if needed
  }
};

const getLabTestsData = async (visitId) => {
  try {

    const response1 = await apiService.get('api/v1/prescribedtests', {
      params: {

        visitId :visitId,
      },
    });

    const responseData = response1.data.response;
    console.log('Lab List:', responseData);

    return responseData;


  } catch (error) {
    console.error('Error fetching case list\:', error);
    throw {error}; // Rethrow the error to handle it in the component
  }
};
const sendOrderLabTestList = async (LabTestDetailsDTO) => {
  try {
    console.log('LABtEST :', LabTestDetailsDTO);


    const response1 = await apiService.post('api/v1/pathlabPayload', LabTestDetailsDTO);

    if(response1 != null)
    {
      const responseData = response1.data;
      return responseData;

    }

  } catch (error) {
    console.error('Error fetching patient list:', error);
    throw {error}; // Rethrow the error to handle it in the component
  }
};

const getBloodPressureData = async (params) => {
  try {


    const response1 = await apiService.get('api/v1/omron', {
      params: {
        startTime :params.startTime,
        endTime:params.endTime,
      },
    });

    const responseData = response1.data.response;
    console.log('omron:', responseData);

    return responseData;


  } catch (error) {
    console.error('Error fetching case list:', error);
    throw {error}; // Rethrow the error to handle it in the component
  }
};
const sendDoctorFeedBackData = async (EmployeeFeedbackDTO) => {
  try {


    console.log('EmployeeFeedbackDTO:',EmployeeFeedbackDTO);

    const response = await apiService.post('api/v1/employees/feedback',EmployeeFeedbackDTO);

    const finalResponse=response.data.response;
      console.log('rating:', response.data);
    return finalResponse;
  } catch (error) {
    console.error('Error in queApi:', error);
    throw error; // Re-throw the error for handling at a higher level
  }
};

const getAvailableDoctor = async (pageNumber, pageSize) => {
  try {
    const response1 = await apiService.get('api/v1/queue/doctors/available', {
      params: {

        pageNumber :pageNumber,
        pageSize : pageSize,
      },
    });

    const responseData = response1.data.response.data;
    console.log('patient data view:', responseData);

    return responseData;


  } catch (error) {
    console.error('Error fetching case list:', error);
    throw {error}; // Rethrow the error to handle it in the component
  }
};

const getPaymentStatus = async (params) => {
  try {
    const response = await apiService.get('api/v1/payment/razorpay/checkstatus', {
      params : {
        qrId : params.qrId ,
        patientId:params.patientId,
        paymentType:params.paymentType,
        visitId:params?.visitId,
        appointmentId:params?.appointmentId
      }
    });


    const responseData = response.data.response
    console.log('payment status:', responseData);
    return responseData;
  } catch (error) {
    console.error('Error fetching payment status:', error);
    throw error;
  }
};

const getKioskPaymentDetails = async () => {
  try {
    const response = await apiService.get('api/v1/koisk/view');

    const responseData = response.data;
    console.log('kiosk response payment:', responseData);

    return responseData;


  } catch (error) {
    console.error('Error fetching kiosk payment details:', error);
    throw {error}; // Rethrow the error to handle it in the component
  }
};

const getQR = async (params) => {
  console.log('api', params);
  try {
    const response1 = await apiService.get('api/v1/payment/razorpay/QR', {
      params: {
        patientId: params.patientId, // Use extracted patientId
        amount: params.price // Use extracted price
      },
    });

    const responseData = response1.data;
    console.log('qr:-', responseData);
    return responseData;
  } catch (error) {
    console.error('Error fetching case list:', error);
    throw { error }; // Rethrow the error to handle it in the component
  }
};

const getPatientPaymentDetails = async (patientId) => {
  try {

    const response1 = await apiService.get('api/v1/patient/payment/applicable/status', {
      params: {

        patientId :patientId,
      },
    });
    const responseData = response1.data.response;
    console.log('patient payment details', responseData);

    return responseData;


  } catch (error) {
    console.error('Error fetching patient payment details:', error);
    throw {error}; // Rethrow the error to handle it in the component
  }
};

//For ECG
const fetchJWTToken = async (partnerId,teamId,bundleId) => {

  const requestBody = {
    partnerID: partnerId,
    teamID: teamId,
    bundleId:bundleId,
  };

    const response = await apiServiceForAliveCor.post('token', requestBody);
    return response.data;

};

const getWaitingPatientList = async () => {
  try {
    const response = await apiService.get('/api/v1/queue/waitinglist');

    const responseData = response.data;
    console.log('waiting:', responseData);

    return responseData;

  } catch (error) {
    console.error('Error fetching kiosk payment details:', error);
    throw {error}; // Rethrow the error to handle it in the component
  }
};

const getWaitingPatientRelease = async (doctorId, patientId) => {
  try {
    console.log('doctorId patientId', doctorId, patientId);

    const requestBody = {
      doctorId: doctorId,
      patientId: patientId,
    };
    const response1 = await apiService.post('/api/v1/queue/waitinglist/release/doctor',requestBody);
    const responseData = response1;
    console.log('patient release', responseData);

    return responseData;
  } catch (error) {
    console.error('Error fetching doctor release API:', error);
    throw { error }; // Rethrow the error to handle it in the component
  }
};

const getRemovePatientFromQueue = async (patientId) => {
  try {
    console.log(' patientId', patientId);

    const requestBody = {

      patientId: patientId,
    };
    const response1 = await apiService.post('api/v1/queue/waitinglist/removepatient',requestBody);
    const responseData = response1;
    console.log('patient release', responseData);

    return responseData;
  } catch (error) {
    console.error('Error fetching doctor release API:', error);
    throw { error }; // Rethrow the error to handle it in the component
  }
};

const refundProcessApi = async (visitId) => {

  const requestBody = {
    isRefund : true,
    visitId:visitId
  };

  try {
    const response = await apiService.put('/api/v1/payment/update/refund', requestBody);

    const responseData = response.data.message
    console.log('payment status:', response);
    return responseData;
  } catch (error) {
    console.error('Error fetching payment status:', error);
    throw error;
  }
};

const getConsultationPatientList = async (searchValue) => {
  try {

    const response1 = await apiService.get('api/v1/queue/waitinglist/absentpatients', {
      params: {

        searchValue :searchValue,
      },
    });
    console.log('consultation patient list:', response1.data.response);

    const responseData =response1.data.response;
    console.log('consultation patient list:', responseData);

    return responseData;


  } catch (error) {
    console.error('Error fetching case list:', error);
    throw {error}; // Rethrow the error to handle it in the component
  }
};
const getPatientLastVisitId = async (patientId) => {
  try {


    const response1 = await apiService.get('/api/v1/queue/waitinglist/lastvisitId', {
      params: {
        patientId :patientId,
      },
    });
    console.log('patient visit id:', response1.data);

    const responseData =response1.data;
    console.log('patient visit id:', responseData);

    return responseData;


  } catch (error) {
    console.error('Error fetching case list:', error);
    throw {error}; // Rethrow the error to handle it in the component
  }
};

const getDisconnectCallDetails = async (params) => {
  try {
    console.log('disconnect:', params);


    const response1 = await apiService.get('api/v1/patient/isprescribed', {
      params: {
         visitId :params.visitId,
        employeeId :params.docId,

      },
    });

    const responseData = response1.data.response;
    console.log('patient list:', responseData);

    return responseData;


  } catch (error) {
    console.error('Error fetching case list:', error);
    throw {error}; // Rethrow the error to handle it in the component
  }
};

const patientPrescriptionNullApi = async (visitId) => {
  console.log("visittttttt",visitId);

  const updatePrescribedDTO = {
    visitId:visitId.visitId
  };

  try {
    const response = await apiService.post('/api/v1/patient/prescriptionsavednull',updatePrescribedDTO);

    const responseData = response.data.message
    console.log('patientPrescriptionNullApi response:', response);
    return responseData;
  } catch (error) {
    console.error('Error fetching payment status:', error);
    throw error;
  }
};
const getPatientFaceList = async (formData) => {
  try {
  console.log("image",formData);
 
    // const response = await axios.post('https://reachlife24.in/stagingbe/mobile/api/v1/facerecognition', formData, {
      const response = await apiService.post('/api/v1/facerecognition', formData, {

      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    const responseData = response.data;
    console.log('face detected list:- ', responseData);
    return responseData;
  } catch (error) {
    console.error("An error occurred in face detected:", error);
    throw error; // rethrow the error to propagate it further if needed
  }
};

const sendKioskCheckList = async (checkListDTO) => {
  try {
 
   
    const response1 = await apiService.post('api/v1/checklist', checkListDTO);
 
 
    if(response1 != null)
    {
       const responseData = response1.data;
       console.log('registration save :', responseData);
 
      return responseData;
 
    }
 
  } catch (error) {
    console.error('Error fetching patient list:', error);
    throw {error}; // Rethrow the error to handle it in the component
  }
};
const getAiRegisteredPatient = async (params={}) => {
  
  try {
    const response1 = await apiService.get('/api/v1/patient/nonconsulted',{params});
   

    const responseData =response1.data.response;
    

    return responseData;


  } catch (error) {
    console.error('Error fetching case list:', error);
    throw {error}; // Rethrow the error to handle it in the component
  }
};
const fetchRegisteredPatients = async () => {
  try {
    const response = await apiService.get('/api/v1/registered/patients');
    console.log('Fetched registered patients:', response.data.response);
    return response.data.response; // Return the list of registered patient IDs
  } catch (error) {
    console.error('Error fetching registered patients:', error);
    throw error;
  }
};
 
 
// const getSearchPatientList = async (searchValue) => {
//   const response1 = await apiService.get('api/v1/patient', {
//     params: {
 
//       searchValue :searchValue,
//     },
//   });
 
//   const responseData =response1.data.response.data;
//   console.log('patient list:', responseData);
 
//   return responseData.reverse();
// };
 
// const getOldPatientDetailsView1 = async (searchValue) => {
//   try {
//     const response = await apiService.get('api/v1/patient', { params: { searchValue } });
//     console.log('Fetched patient list:', response.data.response.data);
//     return response.data.response.data.reverse();
//   } catch (error) {
//     console.error('Error fetching search patient list:', error);
//     throw error;
//   }
// };
 
const getSpecializations = async (dateTime) => {
  try {
    const response = await apiService.get('/api/v1/doctor/specializations', { params: { dateTime } });
    console.log('Fetched specializations:', response.data.response);
    return response.data.response;
  } catch (error) {
    console.error('Error fetching specializations:', error);
    throw error;
  }
};
 
const getAvailableDoctors = async (specialization, dateTime) => {
  try {
    const response = await apiService.get('/api/v1/available/specialist', { params: { specialization, dateTime } });
    console.log('Fetched available doctors:', response.data.response);
    return response.data.response;
  } catch (error) {
    console.error('Error fetching available doctors:', error);
    throw error;
  }
};
 
const getAvailableSlots = async (doctorId, dateTime) => {
  try {
    const response = await apiService.get('/api/v1/available/slots', { params: { doctorId, dateTime } });
    console.log('Fetched available slots:', response.data.response);
    return response.data;
  } catch (error) {
    console.error('Error fetching available slots:', error);
    throw error;
  }
};
 
const bookAppointmentApi = async (data) => {
  try {
    const response = await apiService.post('/api/v1/appointment/booking', data);
    console.log('Appointment booked:', response.data);
    return response.data.response;
  } catch (error) {
    console.error('Error booking appointment:', error);
    throw error;
  }
};
 
const getBookingPatientSlotList = async (params) => {
  try {

    const patientIds = params.patientIds || [];
    const searchValue=params.searchValue;
    const response1 = await apiService.get('/api/v1/appointment/booking/patient/slots/list', {
      params: {
      patientIds:patientIds.join(","),
        searchValue :searchValue
      },
    });
    console.log('patient booking slots list:', response1.data.response);

    const responseData =response1.data.response;
    console.log('patient booking slots list:', responseData);

    return responseData.reverse();


  } catch (error) {
    console.error('Error fetching case list:', error);
    throw {error}; // Rethrow the error to handle it in the component
  }
};

const specialDoctorCallApi = async (patientId,visitId,appointmentId,selectedLanguage) => {
  try {
    const specializationConnectDTO={
      patientId:patientId,
      visitId:visitId,
      appointmentId:appointmentId,
      patientTranslationLanguage:selectedLanguage
    }
    const response = await apiService.post('api/v1/specialist/consultation',specializationConnectDTO);

    const finalResponse=response.data.response;
      console.log('call conenct api:', response.data);
    return finalResponse;
  } catch (error) {
    console.error('Error in queApi:', error);
    throw error; // Re-throw the error for handling at a higher level
  }
};
const getSpecialistDisconnectCallDetails = async (params) => {
  try {
    console.log('disconnect:', params);


    const response1 = await apiService.get('api/v1/specialist/consultation/sudden/disconnect', {
      params: {
         visitId :params.visitId,
        employeeId :params.docId,

      },
    });

    const responseData = response1.data.response;
    console.log('patient list:', responseData);

    return responseData;


  } catch (error) {
    console.error('Error fetching case list:', error);
    throw {error}; // Rethrow the error to handle it in the component
  }
};
const getPastPatientQR = async (patientId) => {
  try {
    console.log("patiendId:-", patientId);
 
    const response1 = await apiService.get('api/v1/patient/details', {
      params: {
        patientId : patientId,
 
      },
    });
 
    const responseData = response1.data.response;
    console.log('QR data :', responseData);
 
    return responseData;
 
 
  } catch (error) {
    console.error('Error fetching case list:', error);
    throw {error}; // Rethrow the error to handle it in the component
  }
};
const getCampDetails = async () => {
  try {
    const response = await apiService.get("/api/v1/camp/view");
    console.log("Camp details fetched:", response.data);
    
    return response.data; // Return the camp details object

  } catch (error) {
    console.error("Error fetching camp details:", error);
    throw error; // Rethrow the error for handling at a higher level
  }
};
const getCampDisconnectCallDetails = async (params) => {
  try {
    console.log('disconnect:', params);
 
 
    const response1 = await apiService.get('api/v1/camp/consultation/sudden/disconnect', {
      params: {
         visitId :params.visitId,
        employeeId :params.docId,
 
      },
    });
 
    const responseData = response1.data.response;
    console.log('patient list:', responseData);
 
    return responseData;
 
 
  } catch (error) {
    console.error('Error fetching case list:', error);
    throw {error}; // Rethrow the error to handle it in the component
  }
};

const campQueApi = async (patientId,visitId,campId,selectedLanguage) => {

  console.log("selected :", selectedLanguage);
  try {
    const SaveQueueRequestDTO={
      patientId:patientId,
      visitId:visitId,
      // doctorId:docId,
      campId:campId,
      patientTranslationLanguage:selectedLanguage



    }
    const response = await apiService.post('api/v1/camp/queue/doctors',SaveQueueRequestDTO);
 
    const finalResponse=response.data.response;
      console.log('call conenct api:', response.data);
    return finalResponse;
  } catch (error) {
    console.error('Error in queApi:', error);
    throw error; // Re-throw the error for handling at a higher level
  }
};


const sendEcgData = async (visitId) => {
  try {

    const updatePrescribedDTO={
      visitId:visitId,
    }
    const response1 = await apiService.post('api/v1/patient/ecglink',updatePrescribedDTO);

    const responseData = response1.data.response;
    console.log('patient list:', responseData);

    return responseData;


  } catch (error) {
    console.error('Error fetching case list:', error);
    throw {error}; // Rethrow the error to handle it in the component
  }
};

const updateVisitTypeApi = async (params) => {
  try {
 
    const updateVisitTypeDTO={
      visitId:params.visitId,
      visitType:params.visitType
    }
 
    const response = await apiService.post('api/v1/vitalconsultation/status',updateVisitTypeDTO);
 
    const finalResponse=response.data;
      console.log('visitTypeUpdate:', response.data);
    return finalResponse;
  } catch (error) {
    console.error('Error in queApi:', error);
    throw error; // Re-throw the error for handling at a higher level
  }
};
const getLoincTestsByIds =  async (loincTestIds) => { 
  try {
    const response = await apiService.get('api/v1/get/loinctests', {
      params: { loincTestIds: loincTestIds.join(',') }
    });
    console.log('Fetched LOINC tests:', response.data);

    console.log('Fetched LOINC tests:', response.data.response);
    return response.data.response.data; // Return the list of LOINC tests
  } catch (error) {
    console.error('Error fetching LOINC tests:', error);
    throw error;
  }
};

const getVitalsCheckInfo=async ()=>{
  try{
    const resp=await apiService.get("api/v1/vitalsCheck");
    return resp.data.response
  }
  catch(error)
  {
    console.log("ECG TYPE ERROR : ",error)
  }

}
const get12EcgPdf=async (params={})=>{
  try{
    const resp=await apiService.get("api/v1/twelvelead/ecg",{params});
    console.log("pdf data",resp.data.resp);
    return resp.data.response
  }
  catch(error)
  {
    console.log("ECG TYPE ERROR : ",error)
  }

}


export { loginUser,
  sendPatientDetailsList,
  logout,
  getOldPatientDetailsView,
  sendReconsultPatientDetailsList,
  getOldPatientList,
  getVitalPatientList,
  queApi,
  getPrescriptionData,
  kioskSetupApi,
  getBloodPressureData,
  sendDoctorFeedBackData,
  getLabTestsData,
  sendOrderLabTestList,
  getAvailableDoctor,
  getPaymentStatus,
  getKioskPaymentDetails,
  getQR,
  getPatientPaymentDetails,
  fetchJWTToken,
  getWaitingPatientList,
  getWaitingPatientRelease,
  refundProcessApi,
  getConsultationPatientList,
  getPatientLastVisitId,
  getRemovePatientFromQueue,
  getDisconnectCallDetails,
  patientPrescriptionNullApi,
  getPatientFaceList,
  sendKioskCheckList,
  getAiRegisteredPatient,
   
 getSpecializations,
 getAvailableDoctors,
 getAvailableSlots,
 bookAppointmentApi,
 //getSearchPatientList,
 //getRegisteredPatients,
 fetchRegisteredPatients,
 getBookingPatientSlotList,
 specialDoctorCallApi,
 getSpecialistDisconnectCallDetails,
 getPastPatientQR,
 getCampDetails,
 campQueApi,
 getCampDisconnectCallDetails,
 sendEcgData,
 updateVisitTypeApi,
 getLoincTestsByIds,
 getVitalsCheckInfo,
 get12EcgPdf
};
