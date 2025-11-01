import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {  getPrescriptionData } from "../../ApiService";

const initialState = {
    prescriptionData:null,
    isLoading: false,
    isSuccess: false,
    isError: false,
};
export const prescriptionDetailsList = createAsyncThunk('prescription', async (params, thunkApi) => {
    try {
        const response = await getPrescriptionData(params);
        return response;
    } catch (error) {
        return thunkApi.rejectWithValue(error);
    }
});

export const clearPrescriptionDetailsData = createAction('prescription/clearData');



export const PrescriptionSlice = createSlice({
    name: 'prescription',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addCase(prescriptionDetailsList.pending, state => {
            state.isLoading = true;
        });
        builder.addCase(prescriptionDetailsList.fulfilled, (state, action) => {
            state.isSuccess = true;
            state.isError = false;
            state.prescriptionData = action.payload;
            state.isLoading = false;

          });
          
        builder.addCase(prescriptionDetailsList.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.isSuccess = false;

        });
        builder.addCase(clearPrescriptionDetailsData, (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.prescriptionData =null;
        });
    },
});


export const { reducer: prescriptionReducer } = PrescriptionSlice;
