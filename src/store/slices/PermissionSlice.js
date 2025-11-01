import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  medibuddyEnabled: false,
};

const PermissionSlice = createSlice({
  name: 'permission',
  initialState,
  reducers: {
    setMedibuddyEnabled: (state, action) => {
      state.medibuddyEnabled = action.payload;
    },
  },
});

export const { setMedibuddyEnabled } = PermissionSlice.actions;
export const {reducer:permissionReducer}=PermissionSlice
