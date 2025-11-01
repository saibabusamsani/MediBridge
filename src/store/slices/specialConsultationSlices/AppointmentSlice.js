import { createSlice, createAsyncThunk, createAction } from '@reduxjs/toolkit';
import { bookAppointmentApi } from "../../../ApiService";
 
 
const initialState = {
    isLoading: false,
    isSuccess: false,
    isError: false,
    status:null,
    appointmentId:null,
    successMessage: null,
  };
 
 
// Thunk to book an appointment
export const bookAppointment = createAsyncThunk(
  'appointment/bookAppointment',
  async (data, thunkApi) => {
    try {
    const response = await bookAppointmentApi(data);
    console.log("Server response:", response);
    return response;
  }
  catch (error) {
    console.error("Error submitting appointment:", error);
    return thunkApi.rejectWithValue(error.response?.data || error.message);
  }
}
);
 
// Clear (reset) action
export const clearAppointmentData = createAction("appointment/clearData");
 
const appointmentSlice = createSlice({
  name: 'appointment',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder.addCase(bookAppointment.pending, (state) => {
        state.isLoading = true;
      });
    builder.addCase(bookAppointment.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.isError = false;
        state.status=action.payload.status;
        state.appointmentId=action.payload.appointmentId;

        // console.log("response",state.response);
      });
    builder.addCase(bookAppointment.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
      });
    builder.addCase(clearAppointmentData, (state) => {
      console.log("clearAppointmentData");
        state.isLoading = false;
        state.isSuccess = false;
        state.isError = false;
        state.status=null;
        state.appointmentId=null;
      });
  },
});
 
//export const { resetAppointmentState } = appointmentSlice.actions;
export const { reducer: appointmentReducer } = appointmentSlice;
 
 