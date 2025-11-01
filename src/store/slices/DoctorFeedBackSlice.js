import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {  sendDoctorFeedBackData } from "../../ApiService";

const initialState = {
    doctorFeedBackData:{},
    isLoading: false,
    isSuccess: false,
    isError: false,
};
export const doctorFeedBack = createAsyncThunk('doctorFeedBack', async (params, thunkApi) => {
    try {
        const response = await sendDoctorFeedBackData(params);
        return response;
    } catch (error) {
        return thunkApi.rejectWithValue(error);
    }
});

export const clearDoctorFeedBackData = createAction('doctorFeedBack/clearData');



export const DoctorFeedBackSlice = createSlice({
    name: 'doctorFeedBack',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addCase(doctorFeedBack.pending, state => {
            state.isLoading = true;
        });
        builder.addCase(doctorFeedBack.fulfilled, (state, action) => {
            state.doctorFeedBackData = action.payload;
            // console.log('kiosk',state.doctorFeedBackData);
            state.isSuccess = true;
            state.isError = false;
            state.isLoading = false;
          });
          
        builder.addCase(doctorFeedBack.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.isSuccess = false;

        });
        builder.addCase(clearDoctorFeedBackData, (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.doctorFeedBackData =null;
        });
    },
});


export const { reducer: doctorFeedBackReducer } = DoctorFeedBackSlice;
