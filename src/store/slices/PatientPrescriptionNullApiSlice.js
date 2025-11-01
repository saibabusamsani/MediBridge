
//this slice using to call the patient prescription null api
import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { patientPrescriptionNullApi, refundProcessApi } from "../../ApiService";

const initialState = {
    response:null,
    isLoading: false,
    isSuccess: false,
    isError: false,
};

// PatientPrescriptionNullApiSliceApiSlice
export const PatientPrescriptionNullApi = createAsyncThunk('patientPrescriptionNullProcess', async (params, thunkApi) => {
    try {
        console.log("visittttttt",params);

        const response = await patientPrescriptionNullApi(params);
        console.log("dfghnm",response);
        return response;
    } catch (error) {
        return thunkApi.rejectWithValue(error);
    }
});

export const clearPatientPrescriptionNullApi = createAction('clearPatientPrescriptionNullApi/clearData');



export const patientPrescriptionNullApiSlice = createSlice({
    name: 'PatientPrescriptionNullApi',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addCase(PatientPrescriptionNullApi.pending, state => {
            state.isLoading = true;
        });
        builder.addCase(PatientPrescriptionNullApi.fulfilled, (state, action) => {
            state.isSuccess = true;
            state.isError = false;
            state.response = action.payload.message;
            state.isLoading = false;

          });
          
        builder.addCase(PatientPrescriptionNullApi.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.isSuccess = false;

        });
        builder.addCase(clearPatientPrescriptionNullApi, (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.response =null;
        });
    },
});


export const { reducer: patientPrescriptionNullApiReducer } = patientPrescriptionNullApiSlice;
