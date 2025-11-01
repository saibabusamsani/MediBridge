import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { sendKioskCheckList } from "../../ApiService";
 
const initialState = {
  isLoading: false,
  isSuccess: false,
  isError: false,
  response:null,
  // ... initial state properties
};
 
export const checkList = createAsyncThunk('checkList', async (params, thunkApi) => {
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
    const response = await sendKioskCheckList(params);
    return response;
  } catch (error) {
    // If an error occurs during the asynchronous operation, reject with the error
    return thunkApi.rejectWithValue(error);
  }
});
 
export const clearCheckListData = createAction('checkList/clearData');
 
 
 
export const checkListSlice = createSlice({
  name: 'checkList',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder.addCase(checkList.pending, state => {
      state.isLoading = true;
      state.isSuccess = false;
        state.isError = false;
        state.response = null;
    });
    builder.addCase(checkList.fulfilled, (state, action) => {
      state.response=action.payload.response;
      state.isLoading = false;
      state.isSuccess = true;
      state.isError = false;
      state.response = action.payload;
 
    });
    builder.addCase(checkList.rejected, (state, action) => {
      state.isLoading = false;
      state.isError = true;
      state.isSuccess=false;
      state.response = null;
      state.response = action.payload;
   
    });
    builder.addCase(clearCheckListData, (state) => {
      state.isLoading = false;
      state.isSuccess = false;
      state.isError = false;
      state.response=null;
    });
  },
});
 
 
export const { reducer: checkListReducer } = checkListSlice;
 
 