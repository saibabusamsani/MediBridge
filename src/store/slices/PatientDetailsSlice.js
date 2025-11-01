import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { sendReconsultPatientDetailsList } from "../../ApiService";

const initialState = {
  isLoading: false,
  isSuccess: false,
  isError: false,
  response:null,
  // ... initial state properties
};

export const patientDetailsList = createAsyncThunk('patientDetails', async (params, thunkApi) => {
  try {
    // if (params.isFirstConsult) {
    //   // If it's the first consultation, call sendPatientDetailsList
    //   const response = await sendPatientDetailsList(params.combinedAllData);
    //   return response;
    // } else {
    //   // If it's not the first consultation, call sendReconsultPatientDetailsList
    //   const response = await sendReconsultPatientDetailsList(params.combinedAllData);
    //   return response;
    // }
    const response = await sendReconsultPatientDetailsList(params.combinedAllData);
    return response;
  } catch (error) {
    // If an error occurs during the asynchronous operation, reject with the error
    return thunkApi.rejectWithValue(error);
  }
});

export const clearPatientDetailsData = createAction('patientDetails/clearData');



export const PatientDetailsSlice = createSlice({
  name: 'patientDetails',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder.addCase(patientDetailsList.pending, state => {
      state.isLoading = true;
    });
    builder.addCase(patientDetailsList.fulfilled, (state, action) => {
      state.response=action.payload.response;
      state.isLoading = false;
      state.isSuccess = true;
      state.isError = false;

    });
    builder.addCase(patientDetailsList.rejected, (state, action) => {
      state.isLoading = false;
      state.isError = true;
      state.isSuccess=false;
    
    });
    builder.addCase(clearPatientDetailsData, (state) => {
      state.isLoading = false;
      state.isSuccess = false;
      state.isError = false;
      state.response=null;
    });
  },
});


export const { reducer: patientDetailsReducer } = PatientDetailsSlice;
