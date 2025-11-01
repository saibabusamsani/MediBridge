import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  isForConnectToDoctor: false,
  isForReConnectToDoctor: false,
  isOnscreen: false,

  isForCampConnectToDoctor: false,
  isForCampReConnectToDoctor: false,
  isCampOnscreen: false,
  isCampWaitingNotify:false,

  isNotificationReceived: true,
  isWaitingNotify : false,
  isOnSpecialDoctorCallScreen:false,
  isForConnectToSpecialDoctor: false,
  isForReConnectToSpecialDoctor: false,
  data: {},
};

export const firebaseSlice = createSlice({
  name: 'fireBase',
  initialState,
  reducers: {
    connectToDoctor: (state, action) => {
      console.log('connectToDoctor', state.isForConnectToDoctor, state.isForReConnectToDoctor);
      if (state.isOnscreen) {
        state.isForConnectToDoctor = true;
        state.data = action.payload.data;
        console.log('dconnect:-',action.payload.data);
      }
    },
    reConnectToDoctor: (state, action) => {
      console.log('reConnectToDoctor', state.isForConnectToDoctor, state.isForReConnectToDoctor);
      if (state.isOnscreen) {
        state.isForReConnectToDoctor = true;
        state.data = action.payload.data;
      }
    },

    //for Waiting Queue list which is showing before connecting the call when doctor is busy.
    waitingPatientNotify: (state, action) => {
      console.log('waitingPatientNotify', state.isWaitingNotify);
      if (state.isOnscreen) {
        state.isWaitingNotify = true;
        state.data = action.payload.data;
        console.log('waitingPatientNotify after', state.isWaitingNotify, state.data);

      }
    },
    connectToDoctorFalse: (state) => {
      console.log('connectToDoctorFalse', state.isForConnectToDoctor, state.isForReConnectToDoctor);
      state.isForConnectToDoctor = false;
      state.isOnscreen = false;
      state.isNotificationReceived = true;
      state.data = {};
    },
    reConnectToDoctorFalse: (state) => {
      console.log('reConnectToDoctorFalse', state.isForConnectToDoctor, state.isForReConnectToDoctor);
      state.isForReConnectToDoctor = false;
      // state.isNotificationReceived = true;
    },
    isOnscreen: (state) => {
      console.log('isOnscreen', state.isForConnectToDoctor, state.isForReConnectToDoctor);
      state.isOnscreen = true;
    },
    //This is for if doctor remove the tab without receiveing the call then we are not getting the firebase notification. And in this scenario isForConnectToDoctor and isForReConnectToDoctor false
    // isNotification: (state) => {
    //   console.log('isNotification called', state.isForConnectToDoctor, state.isForReConnectToDoctor);
    //   if (!state.isForConnectToDoctor && !state.isForReConnectToDoctor) {
    //     console.log('isNotification before update', state.isNotificationReceived);
    //     state.isNotificationReceived = false;
    //     console.log('isNotification after update', state.isNotificationReceived);
    //   } else {
    //     state.isNotificationReceived = true;
    //   }
    // },
    //For clearing all the data if we clear the onScreen then in connectToDoctor its coming false thats why no need to clear
    clearFirebaseData: (state) => {
      console.log('clearFirebaseData');
      state.isForConnectToDoctor = false;
      state.isForReConnectToDoctor = false;
      state.isForConnectToSpecialDoctor=false;
      state.isForReConnectToSpecialDoctor=false;
       state.isForCampConnectToDoctor = false;
       state.isForCampReConnectToDoctor = false;
      // state.isCampOnscreen = false;

      // state.isNotificationReceived = true;
      state.isWaitingNotify = false;
      state.isCampWaitingNotify=false;
    

      state.data = {};
    },
    
   //for special doctor things
    isOnSpecialDoctorCallScreen: (state) => {
      state.isOnSpecialDoctorCallScreen = true;
    },
    connectToSpecialDoctor: (state, action) => {
      console.log('connectToSpecialDoctor', state.isForConnectToSpecialDoctor);
      if (state.isOnSpecialDoctorCallScreen) {
        state.isForConnectToSpecialDoctor = true;
        state.data = action.payload.data;
        console.log('dsconnect:-',action.payload.data);
      }
    },
    connectToSpecialDoctorFalse: (state) => {
      console.log('connectToDoctorFalse', state.isForConnectToDoctor, state.isForReConnectToDoctor);
      state.isForConnectToSpecialDoctor = false;
      state.isOnSpecialDoctorCallScreen = false;
      state.data = {};
    },
    reConnectToSpecialDoctor: (state, action) => {
      console.log('reConnectToDoctor', state.isForConnectToDoctor, state.isForReConnectToDoctor);
      if (state.isOnSpecialDoctorCallScreen) {
        state.isForReConnectToSpecialDoctor = true;
        state.data = action.payload.data;
      }
    },

    campConnectToDoctor: (state, action) => {
      if (state.isCampOnscreen) {
        state.isForCampConnectToDoctor = true;
        state.data = action.payload.data;
        console.log('dconnect:-',action.payload.data);
      }
    },
    campConnectToDoctorFalse: (state) => {
      console.log('campConnectToDoctorFalse', state.isForCampConnectToDoctor, state.isForCampReConnectToDoctor);
      state.isForCampConnectToDoctor = false;
      state.isCampOnscreen = false;
      state.isNotificationReceived = true;
      state.data = {};
    },
    campReConnectToDoctor: (state, action) => {
      if (state.isCampOnscreen) {
        state.isForCampReConnectToDoctor = true;
        state.data = action.payload.data;
      }
    },
 
    //for Waiting Queue list which is showing before connecting the call when doctor is busy.
    campWaitingPatientNotify: (state, action) => {
      if (state.isCampOnscreen) {
        state.isCampWaitingNotify = true;
        state.data = action.payload.data;
 
      }
    },
    isOnCampDoctorCallScreen: (state) => {
      state.isCampOnscreen = true;8
    },

    connectToSpecialDoctorFalse: (state) => {
      console.log('connectToDoctorFalse', state.isForConnectToDoctor, state.isForReConnectToDoctor);
      state.isForConnectToSpecialDoctor = false;
      state.isOnSpecialDoctorCallScreen = false;
      state.data = {};
    },
  },
});

export const {
  connectToDoctor,
  reConnectToDoctor,
  connectToDoctorFalse,
  waitingPatientNotify,
  reConnectToDoctorFalse,
  connectToSpecialDoctor,
  reConnectToSpecialDoctor,
  isOnscreen,
  isOnSpecialDoctorCallScreen,
  isNotification,
  connectToSpecialDoctorFalse,
  clearFirebaseData,
  campConnectToDoctor,
  campReConnectToDoctor,
  campWaitingPatientNotify,
  isCampWaitingNotify,
  isOnCampDoctorCallScreen,
  campConnectToDoctorFalse
} = firebaseSlice.actions;

export const { reducer: fireBaseReducer } = firebaseSlice;
