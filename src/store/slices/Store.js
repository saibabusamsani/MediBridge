// store.js
import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { patientDetailsReducer } from './PatientDetailsSlice';
import { reconsultationReducer } from './ReConsultationSlice';
import { patientListReducer } from './PatientListSlice';
import { queResponseReducer } from './QueResponseSlice';
import { fireBaseReducer } from './FireBaseUpdateSlice';
import { prescriptionReducer } from './PrescriptionSlice';
import { kioskSetupReducer } from './KioskSetupSlice';
import { bloodPressureReducer } from './BloodPressureSlice';
import { sensorsScreensStateReducer } from './SensorsScreensStateSlice';
import { pathLabTestReducer } from './PathLabTestSlice';
import { labTestOrderReducer } from './LabTestOrderSlice';
import { doctorFeedBackReducer } from './DoctorFeedBackSlice';
import { patientRegisterReducer } from './PatientRegistrationSlice';
import { paymentSelectionReducer } from './PaymentSelectionSlice';
import { qrGenerationReducer } from './QRGenerationSlice';
import { availableDoctorReducer } from './AvailableDoctorSlice';
import { paymentStatusReducer } from './RazorpayPaymentStatusSlice';
import { patientPaymentDetailsReducer } from './PatientPaymentDetailsSlice';
import { refundProcessReducer } from './RefundProcessSlice';
import {  consultationPatientListReducer } from './ConsultationPatientListSlice';
import { patientLastVisitIdReducer } from './PatientLastVisitId';
import { waitingListReducer } from './WaitingQueueSlice';
import { disconnectCallDetailsReducer } from './DisconnectCallDetailsSlice';
import { patientPrescriptionNullApiReducer } from './PatientPrescriptionNullApiSlice';
import {vitalsReducer} from "./VitalsPrintSlice";
import { patientFaceDetectionReducer } from './PatientFaceDetectionSlice';
 
import { checkListReducer } from './CheckListSlice';
import { aiRegisteredPatientReducer } from './AiPatientRegisteredSlice';
import { specializationReducer } from './specialConsultationSlices/SpecializationSlice';
import { doctorReducer } from './specialConsultationSlices/DoctorSlice';
import { timeSlotReducer } from './specialConsultationSlices/TimeSlotSlice';
import { appointmentReducer } from './specialConsultationSlices/AppointmentSlice';
import { registeredPatientsReducer } from './RegisteredPatientsSlice';
import { bookingPatientSlotListReducer } from './specialConsultationSlices/BookingPatientSlotsListSlice';
import { specialistDisconnectCallDetailsReducer } from './specialConsultationSlices/SpecialistCallDisconnectSlice';
import { pastHistoryQRReducer } from './PastHistoryQRImageSlice';
import { campDetailsReducer } from './campModeSlices/CampDetailsSlice';
import { campDisconnectCallDetailsReducer } from './campModeSlices/CampCallDisconnectSlice';
import { updateVisitTypeReducer } from './UpdateVistitTypeSlice';
import { vitalPatientListReducer } from './VitalPatientListSlice';
import {loincTestsReducer} from './LoincTestsSlice'
import { permissionReducer } from './PermissionSlice';
import { twelveEcgPdfReducer } from './TwelveLeadEcgSlice';
import { vitalsDataReducer } from './VitalSlice';





// Combine reducers
const rootReducer = combineReducers({
  reconsultationDetails:reconsultationReducer,
  patientDetails: patientDetailsReducer,
  patientList:patientListReducer,
  queResponseData:queResponseReducer,
  fireBase:fireBaseReducer,
  prescription : prescriptionReducer,
  kioskSetup:kioskSetupReducer,
  bloodPressure:bloodPressureReducer,
  sensorsScreensState:sensorsScreensStateReducer,
  pathLabTest:pathLabTestReducer,
  labTestOrder:labTestOrderReducer,
  doctorFeedBack:doctorFeedBackReducer,
  register : patientRegisterReducer,
  paymentSelection:paymentSelectionReducer,
  qrGenerate:qrGenerationReducer,
  availDoctor : availableDoctorReducer,
  paymentStatus : paymentStatusReducer,
  patientPaymentDetails:patientPaymentDetailsReducer,
  refundProcessData:refundProcessReducer,
  consultationPatientList:consultationPatientListReducer,
  patientLastVisitIdData:patientLastVisitIdReducer,
  waitingList:waitingListReducer,
  disconnectCallDetails:disconnectCallDetailsReducer,
  patientPrescriptionNullApi:patientPrescriptionNullApiReducer,
  vitals : vitalsReducer,
  patientFaceList : patientFaceDetectionReducer,
  kioskCheckList : checkListReducer,
  aiRegisteredPatient:aiRegisteredPatientReducer,
  specialization: specializationReducer,
  doctor: doctorReducer,
  timeSlot: timeSlotReducer,
  appointment: appointmentReducer,
  registeredPatients: registeredPatientsReducer,
  bookingPatientSlotList:bookingPatientSlotListReducer,
  specialistDisconnectCallDetails:specialistDisconnectCallDetailsReducer,
  pastHistoryQR:pastHistoryQRReducer,
  campDetails: campDetailsReducer,
  campDisconnectCallDetails: campDisconnectCallDetailsReducer,
  updateVisitType:updateVisitTypeReducer,
  vitalPatientsList: vitalPatientListReducer,
  loincTestsList: loincTestsReducer,

  permission:permissionReducer,
  twelveEcgPdf:twelveEcgPdfReducer,
  vitalsDataInfo:vitalsDataReducer
 

  // Add other modules if needed
});

const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export default store;
