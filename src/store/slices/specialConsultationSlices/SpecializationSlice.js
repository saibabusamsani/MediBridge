import { createSlice, createAsyncThunk, createAction } from '@reduxjs/toolkit';
import { getSpecializations } from "../../../ApiService";
 
 
const initialState = {
    specializations: [],
    isLoading: false,
    isSuccess: false,
    isError: false,

  };
 
// Thunk for fetching doctor specializations
export const fetchSpecializations = createAsyncThunk(
  'specialization/fetchSpecializations',
  async (dateTime, thunkApi) => {
    try{
        const response = await getSpecializations(dateTime);
    return response;
    } catch (error){
    return thunkApi.rejectWithValue(error);
    }
  });
 
// Clear (reset) action
export const clearSpecializationData = createAction("specializationData/clearData");
 
export const specializationSlice = createSlice({
  name: 'specialization',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder.addCase(fetchSpecializations.pending, (state) => {
        state.isLoading = true;
      });
      builder.addCase(fetchSpecializations.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.isError = false;
        state.specializations = action.payload;
      });
      builder.addCase(fetchSpecializations.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;

      });
      builder.addCase(clearSpecializationData, (state) => {
        console.log("clearSpecializationData");
        state.specializations = [];
        state.isLoading = false;
        state.isSuccess = false;
        state.isError = false;
       
      });
  },
});
 
//export const { resetSpecializationState } = specializationSlice.actions;
export const { reducer: specializationReducer } = specializationSlice;
 
 
 
 