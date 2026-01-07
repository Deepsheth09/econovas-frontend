import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  status: false,
  userData: null,
  accessToken: null, // now only token we store
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    login: (state, action) => {
      const { userData, accessToken } = action.payload;
      state.status = true;
      state.userData = userData;
      state.accessToken = accessToken;
    },
    setAccessToken: (state, action) => {
      state.accessToken = action.payload;
    },
    logout: (state) => {
      state.status = false;
      state.userData = null;
      state.accessToken = null;
    },
  },
});

export const { login, logout, setAccessToken } = authSlice.actions;
export default authSlice.reducer;
