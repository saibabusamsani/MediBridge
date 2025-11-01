import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { sendPatientDetailsList} from "../../ApiService";

const initialState = {
  isLoading: false,
  isSuccess: false,
  isError: false,
  response:null,
  // ... initial state properties
};

export const patientRegisterList = createAsyncThunk('register', async (params, thunkApi) => {
  try {
   
    const response = await sendPatientDetailsList(params.combinedAllData);
    return response;
  } catch (error) {
    // If an error occurs during the asynchronous operation, reject with the error
    return thunkApi.rejectWithValue(error);
  }
});

export const clearPatientRegisterData = createAction('register/clearData');



export const PatientRegistrationSlice = createSlice({
  name: 'register',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder.addCase(patientRegisterList.pending, state => {
      state.isLoading = true;
    });
    builder.addCase(patientRegisterList.fulfilled, (state, action) => {
      state.response=action.payload.response;
      state.isLoading = false;
      state.isSuccess = true;
      state.isError = false;

    });
    builder.addCase(patientRegisterList.rejected, (state, action) => {
      state.isLoading = false;
      state.isError = true;
      state.isSuccess=false;
    
    });
    builder.addCase(clearPatientRegisterData, (state) => {
      state.isLoading = false;
      state.isSuccess = false;
      state.isError = false;
      state.response=null;
    });
  },
});


export const { reducer: patientRegisterReducer } = PatientRegistrationSlice;
