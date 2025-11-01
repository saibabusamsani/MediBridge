import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {  getPrescriptionData } from "../../ApiService";

const initialState = {
    vitalsData:null,
    isLoading: false,
    isSuccess: false,
    isError: false,
};
export const vitalsDetailsList = createAsyncThunk('vitals', async (params, thunkApi) => {
    try {
        const response = await getPrescriptionData(params);
        return response;
    } catch (error) {
        return thunkApi.rejectWithValue(error);
    }
});

export const clearVitalsDetailsData = createAction('vitals/clearData');



export const VitalsSlice = createSlice({
    name: 'vitals',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addCase(vitalsDetailsList.pending, state => {
            state.isLoading = true;
        });
        builder.addCase(vitalsDetailsList.fulfilled, (state, action) => {
            state.isSuccess = true;
            state.isError = false;
            state.vitalsData = action.payload;
            state.isLoading = false;

        });

        builder.addCase(vitalsDetailsList.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.isSuccess = false;

        });
        builder.addCase(clearVitalsDetailsData, (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.vitalsData =null;
        });
    },
});


export const { reducer: vitalsReducer } = VitalsSlice;
