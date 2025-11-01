import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {   getWaitingPatientList } from "../../ApiService";

const initialState = {
    waitingListData:[],
    isLoading: false,
    isSuccess: false,
    isError: false,
};
export const waitingList = createAsyncThunk('waitingList', async (params, thunkApi) => {
    try {
        const response = await getWaitingPatientList();
        return response.response;
    } catch (error) {
        return thunkApi.rejectWithValue(error);
    }
});

export const clearWaitingListData = createAction('waitingListData/clearData');



export const WaitingQueueSlice = createSlice({
    name: 'waitingList',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addCase(waitingList.pending, state => {
            state.isLoading = true;
        });
        builder.addCase(waitingList.fulfilled, (state, action) => {
            state.isSuccess = true;
            state.isError = false;
            state.waitingListData = action.payload;
            state.isLoading = false;

          });
          
        builder.addCase(waitingList.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.isSuccess = false;

        });
        builder.addCase(clearWaitingListData, (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.waitingListData =[];
        });
    },
});


export const { reducer: waitingListReducer } = WaitingQueueSlice;
