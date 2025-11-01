import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getAiRegisteredPatient } from "../../ApiService";

const initialState = {
    aiRegisteredPatientData:[],
    isLoading: false,
    isSuccess: false,
    isError: false,
};
export const aiRegisteredPatient = createAsyncThunk('aiRegisteredPatient', async (params, thunkApi) => {
    console.log("hnbhsbdjh",params);
    try {
        const response = await getAiRegisteredPatient(params);
        return response;
    } catch (error) {
        return thunkApi.rejectWithValue(error);
    }
});

export const clearAiRegisteredPatientData = createAction('aiRegisteredPatient/clearData');



export const AiRegisteredPatientSlice = createSlice({
    name: 'aiRegisteredPatient',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addCase(aiRegisteredPatient.pending, state => {
            state.isLoading = true;
        });
        builder.addCase(aiRegisteredPatient.fulfilled, (state, action) => {
            state.isSuccess = true;
            state.isError = false;
            state.aiRegisteredPatientData = action.payload;
            state.isLoading = false;

          });
          
        builder.addCase(aiRegisteredPatient.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.isSuccess = false;

        });
        builder.addCase(clearAiRegisteredPatientData, (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.aiRegisteredPatientData =[];
        });
    },
});


export const { reducer: aiRegisteredPatientReducer } = AiRegisteredPatientSlice;
