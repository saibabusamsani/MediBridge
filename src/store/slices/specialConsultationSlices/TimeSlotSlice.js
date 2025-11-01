import { createSlice, createAsyncThunk, createAction } from '@reduxjs/toolkit';
import { getAvailableSlots } from "../../../ApiService";
 
 
const initialState = {
    isLoading: false,
    isSuccess: false,
    isError: false,
    timeSlots: [],
    price:null
  };
 
// Thunk to fetch time slots
export const fetchTimeSlots = createAsyncThunk(
  'timeSlot/fetchTimeSlots',
  async ({ doctorId, dateTime, kioskId }) => {
    try {
        const response = await getAvailableSlots(doctorId, dateTime, kioskId);
        return response;
      } catch (error) {
        return thunkApi.rejectWithValue(error);
      }
    }
);
 
// Clear (reset) action
export const clearTimeSlotData = createAction("timeSlot/clearData");
 
const timeSlotSlice = createSlice({
  name: 'timeSlot',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder.addCase(fetchTimeSlots.pending, (state) => {
        state.isLoading = true;
      });
    builder.addCase(fetchTimeSlots.fulfilled, (state, action) => {
        state.isLoading = false;
        const availableSlots = action.payload.response.doctorAvailability.filter(slot => !slot.isSlotBooked);
        console.log("availableSlots",availableSlots);

        state.timeSlots = availableSlots;


        state.price = action.payload.response.employeeSpecializedDTO.price;
        state.isSuccess = true;
        state.isError = false;
      });
    builder.addCase(fetchTimeSlots.rejected, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
       state.isError = false;
      });
    builder.addCase(clearTimeSlotData, (state) => {
      console.log("clearTimeSlots");

        state.timeSlots = [];
        state.isLoading = false;
        state.isSuccess = true;
        state.isError = false;
        state.price=null;

       
      });
  },
});
 
//export const { resetTimeSlotState } = timeSlotSlice.actions;
export const { reducer: timeSlotReducer } = timeSlotSlice;
 
 