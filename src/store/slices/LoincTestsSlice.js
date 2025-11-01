import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getLoincTestsByIds } from "../../ApiService";
// import { getLoincTestsByIds } from "../../ApiService/ApiService";  // adjust path

// Initial State
const initialState = {
  loincTestsData: [],
  isLoading: false,
  isSuccess: false,
  isError: false,
  errorMessage: '',
};

// Async Thunk
export const loincTestsList = createAsyncThunk('loincTestsList', async (loincTestIds, thunkApi) => {
  try {
    const response = await getLoincTestsByIds(loincTestIds);
    return response;   // API response (array of loinc tests)
  } catch (error) {
    return thunkApi.rejectWithValue(error);
  }
});

// Action to clear data
export const clearLoincTestsData = createAction('loincTestsList/clearData');

// Slice
export const LoincTestsSlice = createSlice({
  name: 'loincTestsList',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder.addCase(loincTestsList.pending, state => {
      state.isLoading = true;
    });
    builder.addCase(loincTestsList.fulfilled, (state, action) => {
      state.isSuccess = true;
      state.isError = false;
      state.loincTestsData = action.payload;
      state.isLoading = false;
    });
    builder.addCase(loincTestsList.rejected, (state, action) => {
      state.isLoading = false;
      state.isError = true;
      state.isSuccess = false;
      state.errorMessage = action?.payload || 'Something went wrong';
    });
    builder.addCase(clearLoincTestsData, (state) => {
      state.isLoading = false;
      state.isSuccess = false;
      state.isError = false;
      state.loincTestsData = [];
      state.errorMessage = '';
    });
  },
});

// Export reducer
export const { reducer: loincTestsReducer } = LoincTestsSlice;


