import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {  getKioskPaymentDetails } from "../../ApiService";

const initialState = {
    kioskPaymentDetailsData:{},
    isLoading: false,
    isSuccess: false,
    isError: false,
    
};
export const KioskPaymentDetails = createAsyncThunk('kioskPaymentDetails', async (thunkApi) => {
    try {
        const response = await getKioskPaymentDetails();
        return response;
    } catch (error) {
        return thunkApi.rejectWithValue(error);
    }
});

export const clearKioskPaymentDetailsData = createAction('kioskPaymentDetails/clearData');



export const paymentSelectionSlice = createSlice({
    name: 'paymentSelection',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addCase(KioskPaymentDetails.pending, state => {
            state.isLoading = true;
        });
        builder.addCase(KioskPaymentDetails.fulfilled, (state, action) => {
            state.kioskPaymentDetailsData = action.payload;
            console.log('payment',state.kioskPaymentDetailsData);
            state.isSuccess = true;
            state.isError = false;
            state.isLoading = false;
          });
          
        builder.addCase(KioskPaymentDetails.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.isSuccess = false;

        });
        builder.addCase(clearKioskPaymentDetailsData, (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.kioskPaymentDetailsData =null;
        });
    },
});


export const { reducer: paymentSelectionReducer } = paymentSelectionSlice;
