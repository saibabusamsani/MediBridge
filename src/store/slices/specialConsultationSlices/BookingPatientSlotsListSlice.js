import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getBookingPatientSlotList } from "../../../ApiService";

const initialState = {
    bookingPatientsSlotList:[],
    isLoading: false,
    isSuccess: false,
    isError: false,
};
export const bookingPatientSlotList = createAsyncThunk('bookingPatientSlotList', async (params, thunkApi) => {
    try {
        const response = await getBookingPatientSlotList(params);
        return response;
    } catch (error) {
        return thunkApi.rejectWithValue(error);
    }
});

export const clearBookingPatientSlotListData = createAction('bookingPatientDetailsList/clearData');



export const BookingPatientSlotListSlice = createSlice({
    name: 'bookingPatientSlotList',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addCase(bookingPatientSlotList.pending, state => {
            state.isLoading = true;
        });
        builder.addCase(bookingPatientSlotList.fulfilled, (state, action) => {
            state.isSuccess = true;
            state.isError = false;
            state.bookingPatientsSlotList = action.payload;
            state.isLoading = false;

          });
          
        builder.addCase(bookingPatientSlotList.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.isSuccess = false;

        });
        builder.addCase(clearBookingPatientSlotListData, (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.bookingPatientsSlotList =[];
        });
    },
});


export const { reducer: bookingPatientSlotListReducer } = BookingPatientSlotListSlice;
