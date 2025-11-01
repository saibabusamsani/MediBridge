import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {  getBloodPressureData } from "../../ApiService";

const initialState = {
    bloodPressureData:{},
    isLoading: false,
    isSuccess: false,
    isError: false,
};
export const bloodPressures = createAsyncThunk('bloodPressure', async (params, thunkApi) => {
    try {
        const response = await getBloodPressureData(params);
        return response;
    } catch (error) {
        return thunkApi.rejectWithValue(error);
    }
});

export const clearBloodPressureData = createAction('bloodPressure/clearData');



export const BloodPressureSlice = createSlice({
    name: 'bloodPressure',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addCase(bloodPressures.pending, state => {
            state.isLoading = true;
        });
        builder.addCase(bloodPressures.fulfilled, (state, action) => {
            state.bloodPressureData = action.payload;
            // console.log('kiosk',state.bloodPressureData);
            state.isSuccess = true;
            state.isError = false;
            state.isLoading = false;
          });
          
        builder.addCase(bloodPressures.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.isSuccess = false;

        });
        builder.addCase(clearBloodPressureData, (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.bloodPressureData =null;
        });
    },
});


export const { reducer: bloodPressureReducer } = BloodPressureSlice;
