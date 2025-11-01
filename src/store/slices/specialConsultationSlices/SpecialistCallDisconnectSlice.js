import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getSpecialistDisconnectCallDetails } from "../../../ApiService";

const initialState = {
    specialistDisconnectCallDetailsData:null,
    isLoading: false,
    isSuccess: false,
    isError: false,
};
export const specialistDisconnectCallDetails = createAsyncThunk('SpecialistDisconnectCallDetails', async (params, thunkApi) => {
    try {
        const response = await getSpecialistDisconnectCallDetails(params);
        return response;
    } catch (error) {
        return thunkApi.rejectWithValue(error);
    }
});

export const clearSpecialistDisconnectCallDetails = createAction('SpecialistDisconnectCallDetails/clearData');



export const SpecialistDisconnectCallDetailsSlice = createSlice({
    name: 'specialistDisconnectCallDetails',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addCase(specialistDisconnectCallDetails.pending, state => {
            state.isLoading = true;
        });
        builder.addCase(specialistDisconnectCallDetails.fulfilled, (state, action) => {
            state.isSuccess = true;
            state.isError = false;
            state.specialistDisconnectCallDetailsData = action.payload;
            state.isLoading = false;

          });
          
        builder.addCase(specialistDisconnectCallDetails.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.isSuccess = false;

        });
        builder.addCase(clearSpecialistDisconnectCallDetails, (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.specialistDisconnectCallDetailsData =null;
        });
    },
});


export const { reducer: specialistDisconnectCallDetailsReducer } = SpecialistDisconnectCallDetailsSlice;
