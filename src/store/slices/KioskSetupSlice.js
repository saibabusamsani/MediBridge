import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {  kioskSetupApi } from "../../ApiService";

const initialState = {
    kioskSetupData:{},
    isLoading: false,
    isSuccess: false,
    isError: false,
};
export const kioskSetup = createAsyncThunk('kioskSetup', async (params, thunkApi) => {
    try {
        const response = await kioskSetupApi(params);
        return response;
    } catch (error) {
        return thunkApi.rejectWithValue(error);
    }
});

export const clearKioskSetupData = createAction('kioskSetup/clearData');



export const KioskSetupSlice = createSlice({
    name: 'kioskSetup',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addCase(kioskSetup.pending, state => {
            state.isLoading = true;
        });
        builder.addCase(kioskSetup.fulfilled, (state, action) => {
            state.kioskSetupData = action.payload;
            console.log('kiosk',state.kioskSetupData);
            state.isSuccess = true;
            state.isError = false;
            state.isLoading = false;
          });
          
        builder.addCase(kioskSetup.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.isSuccess = false;

        });
        builder.addCase(clearKioskSetupData, (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.kioskSetupData =null;
        });
    },
});


export const { reducer: kioskSetupReducer } = KioskSetupSlice;
