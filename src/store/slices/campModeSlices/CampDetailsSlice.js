import { createSlice, createAsyncThunk, createAction } from "@reduxjs/toolkit";
import { getCampDetails } from "../../../ApiService";
import AsyncStorage from "@react-native-async-storage/async-storage";

const initialState = {
  campDetails: {}, // Stores fetched camp details
  isLoading: false,
  isSuccess: false,
  isError: false,
};

// Thunk to fetch camp details
export const fetchCampDetails = createAsyncThunk(
  "campDetails/fetchCampDetails",
  async (_, thunkApi) => {
    try {
      const response = await getCampDetails(); // Fetch camp details from API
      
      return response; // Return API response
    } catch (error) {
      return thunkApi.rejectWithValue(error); // Handle API failure
    }
  }
);

// Clear (reset) action
export const clearCampDetails = createAction("campDetails/clearData");

// Create the Redux slice
const campDetailsSlice = createSlice({
  name: "campDetails",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchCampDetails.pending, (state) => {
      state.isLoading = true;
    });
    builder.addCase(fetchCampDetails.fulfilled, (state, action) => {
      state.campDetails = action.payload; // Store fetched details
      state.isSuccess = true;
      state.isError = false;
      state.isLoading = false;
    });
    builder.addCase(fetchCampDetails.rejected, (state) => {
      state.isLoading = false;
      state.isError = true;
      state.isSuccess = false;
    });
    builder.addCase(clearCampDetails, (state) => {
      state.isLoading = false;
      state.isSuccess = false;
      state.isError = false;
      state.campDetails = {}; // Reset camp details
    });
  },
});

// Export the reducer
export const { reducer: campDetailsReducer } = campDetailsSlice;
