import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {  getPatientLastVisitId,  } from "../../ApiService";

const initialState = {
    patientsList:[],
    isLoading: false,
    isSuccess: false,
    isError: false,
};
export const patientLastVisitId = createAsyncThunk('patientLastVisitId', async (params, thunkApi) => {
    try {
        const response = await getPatientLastVisitId(params);
        return response;
    } catch (error) {
        return thunkApi.rejectWithValue(error);
    }
});

export const clearPatientLastVisitIdData = createAction('patientLastVisit/clearData');



export const PatientLastVisitIdSlice = createSlice({
    name: 'patientLastVisitIdData',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addCase(patientLastVisitId.pending, state => {
            state.isLoading = true;
        });
        builder.addCase(patientLastVisitId.fulfilled, (state, action) => {
            state.isSuccess = true;
            state.isError = false;
            state.patientsList = action.payload;
            state.isLoading = false;

          });
          
        builder.addCase(patientLastVisitId.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.isSuccess = false;

        });
        builder.addCase(clearPatientLastVisitIdData, (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.patientsList =[];
        });
    },
});


export const { reducer: patientLastVisitIdReducer } = PatientLastVisitIdSlice;
