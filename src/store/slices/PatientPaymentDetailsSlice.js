import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {  getKioskPaymentDetails, getPatientPaymentDetails } from "../../ApiService";

const initialState = {
    patientPaymentDetailsData:{},
    isLoading: false,
    isSuccess: false,
    isError: false,
    
};
export const patientPaymentDetails = createAsyncThunk('patientPaymentDetails', async (params,thunkApi) => {
    try {
        console.log('slice');

        const response = await getPatientPaymentDetails(params);
        return response;
    } catch (error) {
        return thunkApi.rejectWithValue(error);
    }
});

export const clearPatientPaymentDetailsData = createAction('patientPaymentDetails/clearData');



export const PatientPaymentDetailsSlice = createSlice({
    name: 'patientPaymentDetails',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addCase(patientPaymentDetails.pending, state => {
            state.isLoading = true;
        });
        builder.addCase(patientPaymentDetails.fulfilled, (state, action) => {
            state.patientPaymentDetailsData = action.payload;
            console.log('payment',state.patientPaymentDetailsData);
            state.isSuccess = true;
            state.isError = false;
            state.isLoading = false;
          });
          
        builder.addCase(patientPaymentDetails.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.isSuccess = false;

        });
        builder.addCase(clearPatientPaymentDetailsData, (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.patientPaymentDetailsData =null;
        });
    },
});


export const { reducer: patientPaymentDetailsReducer } = PatientPaymentDetailsSlice;
