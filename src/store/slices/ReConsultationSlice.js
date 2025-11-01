import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getOldPatientDetailsView } from "../../ApiService";

const initialState = {
    reConsultationData:null,
    isLoading: false,
    isSuccess: false,
    isError: false,
};
export const reConsultationDetailsList = createAsyncThunk('reconsultationDetails', async (params, thunkApi) => {
    try {
        const response = await getOldPatientDetailsView(params);
        return response;
    } catch (error) {
        return thunkApi.rejectWithValue(error);
    }
});

export const clearReConsultationDetailsData = createAction('reconsultationDetails/clearData');



export const ReConsultationSlice = createSlice({
    name: 'reconsultationDetails',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addCase(reConsultationDetailsList.pending, state => {
            state.isLoading = true;
        });
        builder.addCase(reConsultationDetailsList.fulfilled, (state, action) => {
            state.isSuccess = true;
            state.isError = false;
            state.reConsultationData = action.payload.response;
            state.isLoading = false;

          });
          
        builder.addCase(reConsultationDetailsList.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.isSuccess = false;

        });
        builder.addCase(clearReConsultationDetailsData, (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.reConsultationData =null;
        });
    },
});


export const { reducer: reconsultationReducer } = ReConsultationSlice;
