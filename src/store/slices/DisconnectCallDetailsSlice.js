import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {  getDisconnectCallDetails } from "../../ApiService";

const initialState = {
    disconnectCallDetailsData:null,
    isLoading: false,
    isSuccess: false,
    isError: false,
};
export const disconnectCallDetails = createAsyncThunk('disconnectCallDetails', async (params, thunkApi) => {
    try {
        const response = await getDisconnectCallDetails(params);
        return response;
    } catch (error) {
        return thunkApi.rejectWithValue(error);
    }
});

export const clearDisconnectCallDetails = createAction('disconnectCallDetails/clearData');



export const DisconnectCallDetailsSlice = createSlice({
    name: 'disconnectCallDetails',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addCase(disconnectCallDetails.pending, state => {
            state.isLoading = true;
        });
        builder.addCase(disconnectCallDetails.fulfilled, (state, action) => {
            state.isSuccess = true;
            state.isError = false;
            state.disconnectCallDetailsData = action.payload;
            state.isLoading = false;

          });
          
        builder.addCase(disconnectCallDetails.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.isSuccess = false;

        });
        builder.addCase(clearDisconnectCallDetails, (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.disconnectCallDetailsData =null;
        });
    },
});


export const { reducer: disconnectCallDetailsReducer } = DisconnectCallDetailsSlice;
