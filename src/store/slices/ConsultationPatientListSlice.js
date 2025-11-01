import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {  getConsultationPatientList, getOldPatientList } from "../../ApiService";

const initialState = {
    patientsList:[],
    isLoading: false,
    isSuccess: false,
    isError: false,
};
export const consultationPatientList = createAsyncThunk('consultationPatientList', async (params, thunkApi) => {
    try {
        const response = await getConsultationPatientList(params);
        return response;
    } catch (error) {
        return thunkApi.rejectWithValue(error);
    }
});

export const clearConsultationPatientListData = createAction('patientDetailsList/clearData');



export const ConsultationPatientListSlice = createSlice({
    name: 'consultationPatientListData',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addCase(consultationPatientList.pending, state => {
            state.isLoading = true;
        });
        builder.addCase(consultationPatientList.fulfilled, (state, action) => {
            state.isSuccess = true;
            state.isError = false;
            state.patientsList = action.payload;
            state.isLoading = false;

          });
          
        builder.addCase(consultationPatientList.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.isSuccess = false;

        });
        builder.addCase(clearConsultationPatientListData, (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.patientsList =[];
        });
    },
});


export const { reducer: consultationPatientListReducer } = ConsultationPatientListSlice;
