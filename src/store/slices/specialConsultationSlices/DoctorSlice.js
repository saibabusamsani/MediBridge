import { createSlice, createAsyncThunk, createAction } from '@reduxjs/toolkit';
import { getAvailableDoctors } from "../../../ApiService";
 
 
const initialState = {
    doctors: [],
    isLoading: false,
    isSuccess: false,
    isError: false,
  };
 
// Thunk to fetch doctors
export const fetchDoctors = createAsyncThunk(
  'doctor/fetchDoctors',
  async ({ specialization, dateTime }) => {
    try{
    const response = await getAvailableDoctors(specialization, dateTime);
    return response;
} catch (error) {
    // If an error occurs during the asynchronous operation, reject with the error
    return thunkApi.rejectWithValue(error);
  }
  }
);
 
//export const clearPatientRegisterData = createAction('doctor/clearData');
 
export const clearDoctorData = createAction("doctor/clearData");
 
const doctorSlice = createSlice({
  name: 'doctor',
  initialState,
  reducers: {
    resetDoctorState: () => initialState,
  },
  extraReducers: builder=> {
   
    builder.addCase(fetchDoctors.pending, (state) => {
        state.isLoading = true;
      });
      builder.addCase(fetchDoctors.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.isError = false;
        state.doctors = action.payload;
      });
      builder.addCase(fetchDoctors.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
      });
      builder.addCase(clearDoctorData, (state) => {
        console.log("cleardoctorsSlots");

        state.doctors = [];
        state.isLoading = false;
        state.isSuccess = false;
        state.isError = false;
        //state.isError = false;
        //state.response = null;
       
      });
 
  },
});
 
//export const { resetDoctorState } = doctorSlice.actions;
export const { reducer: doctorReducer } = doctorSlice;
 