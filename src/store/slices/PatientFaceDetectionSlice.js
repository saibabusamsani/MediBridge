import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getPatientFaceList } from "../../ApiService";

const initialState = {
    patientsFaceData:null,
    isLoading: false,
    isSuccess: false,
    isError: false,
};
export const detectedPatientList = createAsyncThunk('patientFaceList', async (params, thunkApi) => {
    try {
        const response = await getPatientFaceList(params);
        return response;
    } catch (error) {
        return thunkApi.rejectWithValue(error);
    }
});

export const clearPatientFaceData = createAction('patientFaceDetailsList/clearData');


export const PatientFaceDetectionSlice = createSlice({
    name: 'patientFaceList',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addCase(detectedPatientList.pending, state => {
            state.isLoading = true;
        });
        builder.addCase(detectedPatientList.fulfilled, (state, action) => {
            state.isSuccess = true;
            state.isError = false;
            state.patientsFaceData = action.payload;
            state.isLoading = false;

          });
          
        builder.addCase(detectedPatientList.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.isSuccess = false;

        });
        builder.addCase(clearPatientFaceData, (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.patientsFaceData =null;
        });
    },
});


export const { reducer: patientFaceDetectionReducer } = PatientFaceDetectionSlice;
