import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {  getLabTestsData, kioskSetupApi } from "../../ApiService";

const initialState = {
    pathLabTestData:{},
    isLoading: false,
    isSuccess: false,
    isError: false,
};
export const pathLabTest = createAsyncThunk('pathLabTest', async (params, thunkApi) => {
    try {
        const response = await getLabTestsData(params);
        return response;
    } catch (error) {
        return thunkApi.rejectWithValue(error);
    }
});

export const clearPathLabTestData = createAction('pathLabTest/clearData');



export const PathLabTestSlice = createSlice({
    name: 'pathLabTest',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addCase(pathLabTest.pending, state => {
            state.isLoading = true;
        });
        builder.addCase(pathLabTest.fulfilled, (state, action) => {
            state.pathLabTestData = action.payload;
            // console.log('kiosk',state.pathLabTestData);
            state.isSuccess = true;
            state.isError = false;
            state.isLoading = false;
          });
          
        builder.addCase(pathLabTest.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.isSuccess = false;

        });
        builder.addCase(clearPathLabTestData, (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.pathLabTestData =null;
        });
    },
});


export const { reducer: pathLabTestReducer } = PathLabTestSlice;
