import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { queApi } from "../../ApiService";

const initialState = {
    queResponseData:null,
    isLoading: false,
    isSuccess: false,
    isError: false,
};
export const queResponseData = createAsyncThunk('queResponseDataDetails', async (params, thunkApi) => {
    try {
        const response = await queApi(params);
        return response;
    } catch (error) {
        return thunkApi.rejectWithValue(error);
    }
});

export const clearQueResponseDetails = createAction('clearQueResponseDataDetails/clearData');



export const queResponseSlice = createSlice({
    name: 'queResponseData',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addCase(queResponseData.pending, state => {
            state.isLoading = true;
        });
        builder.addCase(queResponseData.fulfilled, (state, action) => {
            state.isSuccess = true;
            state.isError = false;
            state.queResponseData = action.payload.response;
            state.isLoading = false;

          });
          
        builder.addCase(queResponseData.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.isSuccess = false;

        });
        builder.addCase(clearQueResponseDetails, (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.queResponseData =null;
        });
    },
});


export const { reducer: queResponseReducer } = queResponseSlice;
