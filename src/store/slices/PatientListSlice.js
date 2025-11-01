import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {  getOldPatientList } from "../../ApiService";

const initialState = {
    patientsList:[],
    isLoading: false,
    isSuccess: false,
    isError: false,
};
export const patientList = createAsyncThunk('patientList', async (params, thunkApi) => {
    try {
        const response = await getOldPatientList(params);
        return response;
    } catch (error) {
        return thunkApi.rejectWithValue(error);
    }
});

export const clearPatientListData = createAction('patientDetailsList/clearData');



export const PatientListSlice = createSlice({
    name: 'patientList',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addCase(patientList.pending, state => {
            state.isLoading = true;
        });
        builder.addCase(patientList.fulfilled, (state, action) => {
            state.isSuccess = true;
            state.isError = false;
            state.patientsList = action.payload;
            state.isLoading = false;

          });
          
        builder.addCase(patientList.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.isSuccess = false;

        });
        builder.addCase(clearPatientListData, (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.patientsList =[];
        });
    },
});


export const { reducer: patientListReducer } = PatientListSlice;
