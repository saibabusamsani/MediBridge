import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getQR } from "../../ApiService";

const initialState = {
    qrGenerationData:null,
    isLoading: false,
    isSuccess: false,
    isError: false,
};
export const qrGenerationList = createAsyncThunk(
    'qrGenerate',
    async (params, thunkApi) => {
        try {
            console.log('params', params);
            const response = await getQR(params);
            console.log('qr:-', response);
            return response;
        } catch (error) {
            return thunkApi.rejectWithValue(error);
        }
    }
);

export const clearQRGenerateData = createAction('qrGenerate/clearData');



export const QRGenerationSlice = createSlice({
    name: 'qrGenerate',
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder.addCase(qrGenerationList.pending, state => {
            state.isLoading = true;
        });
        builder.addCase(qrGenerationList.fulfilled, (state, action) => {
            state.isSuccess = true;
            state.isError = false;
            state.qrGenerationData = action.payload.response;
            state.isLoading = false;

          });
          
        builder.addCase(qrGenerationList.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.isSuccess = false;

        });
        builder.addCase(clearQRGenerateData, (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.qrGenerationData =null;
        });
    },
});


export const { reducer: qrGenerationReducer } = QRGenerationSlice;
