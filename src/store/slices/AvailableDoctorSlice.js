import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {  getAvailableDoctor, getPrescriptionData } from "../../ApiService";

const initialState = {
    availDoctorData:null,
    isLoading: false,
    isSuccess: false,
    isError: false,
};
export const availableDoctorList = createAsyncThunk('availDoctor', async (params, thunkApi) => {
    try {
        const response = await getAvailableDoctor(params);
        return response;
    } catch (error) {
        return thunkApi.rejectWithValue(error);
    }
});

export const clearAvailDoctorData = createAction('availDoctor/clearData');

export const AvailableDoctorSlice = createSlice({
    name: 'availDoctor',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addCase(availableDoctorList.pending, state => {
            state.isLoading = true;
        });
        builder.addCase(availableDoctorList.fulfilled, (state, action) => {
            state.isSuccess = true;
            state.isError = false;
            state.availDoctorData = action.payload;
            state.isLoading = false;

          });
          
        builder.addCase(availableDoctorList.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.isSuccess = false;
        });

        builder.addCase(clearAvailDoctorData, (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.availDoctorData =null;
        });
    },
});


export const { reducer: availableDoctorReducer } = AvailableDoctorSlice;
