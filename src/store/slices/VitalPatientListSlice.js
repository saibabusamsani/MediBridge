import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {  getVitalPatientList } from "../../ApiService";

const initialState = {
    vitalPatientsList:[],
    isLoading: false,
    isSuccess: false,
    isError: false,
};
export const vitalPatientsList = createAsyncThunk('vitalPatientsList', async (params, thunkApi) => {
    try {
        const response = await getVitalPatientList(params);
        console.log('vitalPatientsList', response);
        return response;
    } catch (error) {
        return thunkApi.rejectWithValue(error);
    }
});

export const clearPatientListData = createAction('patientDetailsList/clearData');



export const VitalPatientListSlice = createSlice({
    name: 'VitalPatientList',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addCase(vitalPatientsList.pending, state => {
            state.isLoading = true;
        });
        builder.addCase(vitalPatientsList.fulfilled, (state, action) => {
            state.isSuccess = true;
            state.isError = false;
            console.log("payload",action.payload);
            state.vitalPatientsList = action.payload;
            state.isLoading = false;

          });
          
        builder.addCase(vitalPatientsList.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.isSuccess = false;

        });
        builder.addCase(clearPatientListData, (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.vitalPatientsList =[];
        });
    },
});


export const { reducer: vitalPatientListReducer } = VitalPatientListSlice;
