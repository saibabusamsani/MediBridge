import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  weightValue:null,
  temperatureValue:null,
  bloodPressure: null,
  spO2Value:null,
  bloodSugarValue:null,
  isKardiaProcess:false,
  ecgType:"6ECG",
};

const VitalsSlice = createSlice({
  name: 'vitals',
  initialState,
  reducers: {
    setVital(state, action) {
      const { key, value } = action.payload;
      state[key] = value;
    },
    resetVitals: () => {
      console.log("vitals values cleared succesfully");
     return initialState
    }
  },
});

export const { setVital, resetVitals } = VitalsSlice.actions;
export const {reducer:vitalsDataReducer} =VitalsSlice;
