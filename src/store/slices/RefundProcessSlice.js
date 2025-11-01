import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { refundProcessApi } from "../../ApiService";

const initialState = {
    refundProcessData:null,
    isLoading: false,
    isSuccess: false,
    isError: false,
};
export const refundProcessData = createAsyncThunk('refundProcess', async (params, thunkApi) => {
    try {
        const response = await refundProcessApi(params);
        console.log("dfghnm",response);
        return response;
    } catch (error) {
        return thunkApi.rejectWithValue(error);
    }
});

export const clearRefundProcessDetails = createAction('clearRefundProcessDetails/clearData');



export const refundProcessSlice = createSlice({
    name: 'refundProcessData',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addCase(refundProcessData.pending, state => {
            state.isLoading = true;
        });
        builder.addCase(refundProcessData.fulfilled, (state, action) => {
            state.isSuccess = true;
            state.isError = false;
            state.refundProcessData = action.payload.message;
            state.isLoading = false;

          });
          
        builder.addCase(refundProcessData.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.isSuccess = false;

        });
        builder.addCase(clearRefundProcessDetails, (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.refundProcessData =null;
        });
    },
});


export const { reducer: refundProcessReducer } = refundProcessSlice;
