import { createSlice, createAsyncThunk, createAction } from '@reduxjs/toolkit';
import { get12EcgPdf } from '../../ApiService';
import { imageServerUrl } from '../../assets/constants';


const getTwelveLeadEcgPdf = createAsyncThunk('getTwelveLeadEcgPdf', async (params={},thunkApi) => {
    try {
        const response = await get12EcgPdf(params);
        return response.data?.[0]||null;
    } catch (error) {
        return thunkApi.rejectWithValue(error);
    }
});

const cleargetTwelveLeadEcgPdf = createAction('getTwelveLeadEcgPdf/clearData');
const initialState = {
  is12EcgPdfNotificationTriggered: false,
  patientId:"",
  isLoading: false,
  isSuccess:false,
  isError: false,
  _12EcgPdfPath: "",
  isViewed:false,
  ecgFileName:"",
};

const TwelveLeadEcgSlice = createSlice({
  name: 'getTwelveLeadEcgPdf',
  initialState,
  reducers: {
    triggerEcgNotification: (state,action) => {
      state.is12EcgPdfNotificationTriggered = true;
      state.patientId=action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getTwelveLeadEcgPdf.pending, (state) => {
        state.isLoading = true;
        state.isSuccess = false;
        state.isError = false;
      })
      .addCase(getTwelveLeadEcgPdf.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        console.log("slice 12 : ",action.payload);
        if(!action.payload){
            state._12EcgPdfPath="";
            return "";
        }
        state._12EcgPdfPath = imageServerUrl+action.payload.ecgFile;
        state.isViewed=action.payload.isViewed;
        state.ecgFileName=action.payload.ecgFile;
      })
      .addCase(getTwelveLeadEcgPdf.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
      })
      .addCase(cleargetTwelveLeadEcgPdf, (state) => {
        state.is12EcgPdfNotificationTriggered = false;
        state.isLoading = false;
        state.isSuccess = false;
        state.isError = false;
        state._12EcgPdfPath = "";
      });
  },
});

export const { triggerEcgNotification } = TwelveLeadEcgSlice.actions;
export const { reducer: twelveEcgPdfReducer } = TwelveLeadEcgSlice;
export { cleargetTwelveLeadEcgPdf, getTwelveLeadEcgPdf };

