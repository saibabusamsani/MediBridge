import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getCampDisconnectCallDetails } from "../../../ApiService";
 
const initialState = {
    campDisconnectCallDetailsData:null,
    isLoading: false,
    isSuccess: false,
    isError: false,
};
export const campDisconnectCallDetails = createAsyncThunk('CampDisconnectCallDetails', async (params, thunkApi) => {
    try {
        const response = await getCampDisconnectCallDetails(params);
        return response;
    } catch (error) {
        return thunkApi.rejectWithValue(error);
    }
});
 
export const clearCampDisconnectCallDetails = createAction('CampDisconnectCallDetails/clearData');
 
 
 
export const CampDisconnectCallDetailsSlice = createSlice({
    name: 'campDisconnectCallDetails',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addCase(campDisconnectCallDetails.pending, state => {
            state.isLoading = true;
        });
        builder.addCase(campDisconnectCallDetails.fulfilled, (state, action) => {
            state.isSuccess = true;
            state.isError = false;
            state.campDisconnectCallDetailsData = action.payload;
            console.log("fghjbvbn",action.payload);
            state.isLoading = false;
 
          });
         
        builder.addCase(campDisconnectCallDetails.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.isSuccess = false;
 
        });
        builder.addCase(clearCampDisconnectCallDetails, (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.campDisconnectCallDetailsData =null;
        });
    },
});
 
 
export const { reducer: campDisconnectCallDetailsReducer } = CampDisconnectCallDetailsSlice;
 