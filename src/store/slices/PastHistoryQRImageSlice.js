import React from "react";
 
import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {  getPastPatientQR } from "../../ApiService";
 
const initialState = {
    pastQRData:null,
    isLoading: false,
    isSuccess: false,
    isError: false,
};
export const pastHistoryQR = createAsyncThunk('pastHistoryQR', async (params, thunkApi) => {
    try {
        const response = await getPastPatientQR(params);
        return response;
    } catch (error) {
        return thunkApi.rejectWithValue(error);
    }
});
 
export const clearPastHistoryQR = createAction('pastHistoryQR/clearData');
 
 
 
export const PastHistoryQRImageSlice = createSlice({
    name: 'pastHistoryQR',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addCase(pastHistoryQR.pending, state => {
            state.isLoading = true;
        });
        builder.addCase(pastHistoryQR.fulfilled, (state, action) => {
            state.isSuccess = true;
            state.isError = false;
            state.pastQRData = action.payload;
            state.isLoading = false;
 
          });
         
        builder.addCase(pastHistoryQR.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.isSuccess = false;
 
        });
        builder.addCase(clearPastHistoryQR, (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.pastQRData =null;
        });
    },
});
 
 
export const { reducer: pastHistoryQRReducer } = PastHistoryQRImageSlice;
 
 