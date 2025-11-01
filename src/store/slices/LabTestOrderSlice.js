import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {  sendOrderLabTestList } from "../../ApiService";

const initialState = {
    labTestOrderData:{},
    isLoading: false,
    isSuccess: false,
    isError: false,
};
export const labTestOrder = createAsyncThunk('labTestOrder', async (params, thunkApi) => {
    try {
        const response = await sendOrderLabTestList(params);
        return response;
    } catch (error) {
        return thunkApi.rejectWithValue(error);
    }
});

export const clearLabTestOrderData = createAction('labTestOrder/clearData');



export const LabTestOrderSlice = createSlice({
    name: 'labTestOrder',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addCase(labTestOrder.pending, state => {
            state.isLoading = true;
        });
        builder.addCase(labTestOrder.fulfilled, (state, action) => {
            state.labTestOrderData = action.payload;
            // console.log('kiosk',state.labTestOrderData);
            state.isSuccess = true;
            state.isError = false;
            state.isLoading = false;
          });
          
        builder.addCase(labTestOrder.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.isSuccess = false;

        });
        builder.addCase(clearLabTestOrderData, (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.labTestOrderData =null;
        });
    },
});


export const { reducer: labTestOrderReducer } = LabTestOrderSlice;
