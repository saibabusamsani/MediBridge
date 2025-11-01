// sensorsScreensStateSlice.js

import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  heightScreen: false,
  weightScreen: false,
  temperaturScreen: false,
  sensor: null,
  data: {},
};

export const sensorsScreensStateSlice = createSlice({
  name: 'sensorsScreensState',
  initialState,
  reducers: {
    updateSensor: (state, action) => {
      state.sensor = action.payload;
    },
    // other reducers...
  },
});

export const { updateSensor } = sensorsScreensStateSlice.actions;

export const { reducer: sensorsScreensStateReducer } = sensorsScreensStateSlice;
