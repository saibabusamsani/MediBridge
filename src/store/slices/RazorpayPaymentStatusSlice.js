import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getPaymentStatus } from "../../ApiService";

const initialState = {
    paymentStatusData:null,
    isLoading: false,
    isSuccess: false,
    isError: false,
};
export const paymentStatusList = createAsyncThunk('paymentStatus', async (params, thunkApi) => {
    try {
        const response = await getPaymentStatus(params);
        console.log('payment status:-', response);
        return response;
    } catch (error) {
        return thunkApi.rejectWithValue(error);
    }
});

export const clearPaymentStatusData = createAction('paymentStatus/clearData');



export const RazorpayPaymentStatusSlice = createSlice({
    name: 'paymentStatus',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addCase(paymentStatusList.pending, state => {
            state.isLoading = true;
        });
        builder.addCase(paymentStatusList.fulfilled, (state, action) => {
            state.isSuccess = true;
            state.isError = false;
            state.paymentStatusData = action.payload;
            state.isLoading = false;

          });
          
        builder.addCase(paymentStatusList.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.isSuccess = false;

        });
        builder.addCase(clearPaymentStatusData, (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.paymentStatusData =null;
        });
    },
});


export const { reducer: paymentStatusReducer } = RazorpayPaymentStatusSlice;
