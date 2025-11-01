import { createSlice, createAsyncThunk, createAction } from "@reduxjs/toolkit";
import { fetchRegisteredPatients } from "../../ApiService";
 
 
const initialState = {
  patients: [],
  isLoading: false,
  isSuccess: false,
  isError: false,
  response:null,
  loading: false,
  error: null,
};
// Async thunk to fetch registered patients
export const fetchPatients = createAsyncThunk(
  "registeredPatients/fetchPatients",
  async () => {
    try {
      const response = await fetchRegisteredPatients();
      return response; // Assuming `fetchRegisteredPatients` returns a list of patient IDs
    } catch (error) {
      console.error("Error fetching registered patients:", error);
      throw error;
    }
  }
);
//export const clearRegisteredPatientsData = createAction("registeredPatients/clearData");
 
export const clearRegisteredPatientsData = createAction(
  "registeredPatients/clearData"
);
 
export const registeredPatientsSlice = createSlice({
  name: "registeredPatients",
  initialState,
  reducers: {
    resetRegisteredPatientsState: () => initialState,
  },
  extraReducers: builder => {
    builder.addCase(fetchPatients.pending, (state) => {
        state.loading = true;
      });
    builder.addCase(fetchPatients.fulfilled, (state, action) => {
        state.loading = false;
        state.patients = action.payload;
      });
    builder.addCase(fetchPatients.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
    builder.addCase(clearRegisteredPatientsData, (state) => {
        state.isLoading = false;
        state.isSuccess = false;
        state.isError = false;
        state.response = null;
        state.error = null;
        state.patients = [];
      });
     
    },
  });
 
 // export const { resetRegisteredPatientsState } = registeredPatientsSlice.actions;
export const { reducer: registeredPatientsReducer } = registeredPatientsSlice;
 
 
 