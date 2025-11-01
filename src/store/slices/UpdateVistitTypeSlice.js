import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { updateVisitTypeApi } from "../../ApiService";
 
const initialState = {
  isLoading: false,
  isSuccess: false,
  isError: false,
  response:null,
  // ... initial state properties
};
 
export const updateVisitType = createAsyncThunk('updateVisitType', async (params, thunkApi) => {
  try {

    const response = await updateVisitTypeApi(params);
    return response;
  } catch (error) {
    // If an error occurs during the asynchronous operation, reject with the error
    return thunkApi.rejectWithValue(error);
  }
});
 
export const clearUpdateVisitTypeData = createAction('updateVisitType/clearData');
 
 
 
export const updateVisitTypeSlice = createSlice({
  name: 'updateVisitType',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder.addCase(updateVisitType.pending, state => {
      state.isLoading = true;
      state.isSuccess = false;
        state.isError = false;
        state.response = null;
    });
    builder.addCase(updateVisitType.fulfilled, (state, action) => {
      state.isLoading = false;
      state.isSuccess = true;
      state.isError = false;
      state.response = action.payload;
 
    });
    builder.addCase(updateVisitType.rejected, (state, action) => {
      state.isLoading = false;
      state.isError = true;
      state.isSuccess=false;
      state.response = null;
      state.response = action.payload;
   
    });
    builder.addCase(clearUpdateVisitTypeData, (state) => {
      state.isLoading = false;
      state.isSuccess = false;
      state.isError = false;
      state.response=null;
    });
  },
});
 
 
export const { reducer: updateVisitTypeReducer } = updateVisitTypeSlice;
 
 