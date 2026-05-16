import { createSlice } from "@reduxjs/toolkit";

// Initial state
const initialState = {
  name: "",
  email: "",
  avatar: null,
  token: "",
  role: "",
  isLoggedIn: false
};

// Slice definition
export const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.name = action.payload.name;
      state.email = action.payload.email;
      state.avatar = action.payload.avatar;
      state.token = action.payload.token;
      state.role = action.payload.role;
      state.isLoggedIn = action.payload.isLoggedIn;
    },
    removeUser: (state) => {
      state.name = "";
      state.email = "";
      state.avatar = null;
      state.token = "";
      state.role = "";
      state.isLoggedIn = false;
    }
  }
});

// Actions
export const { setUser, removeUser } = userSlice.actions;

export default userSlice.reducer;
