import { createSlice } from '@reduxjs/toolkit';

import { fetchMe, loginUser, logoutUser, registerUser, googleLoginUser } from './authThunk';

import type { User } from '../../types/types';

type Status = 'idle' | 'loading' | 'succeeded' | 'failed';

type AuthState = {
  user: User | null;
  status: Status;
  error: string | null;
  initialized: boolean;
};

const initialState: AuthState = {
  user: null,
  status: 'idle',
  error: null,
  initialized: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,

  reducers: {
    clearAuthError(state) {
      state.error = null;
      state.status = 'idle';
    },

    setAuthError(state, action) {
      state.error = action.payload;
      state.status = 'failed';
    },
  },

  extraReducers: (builder) => {
    builder
      // Login
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload.user;
        state.initialized = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? action.error.message ?? 'Login failed';
      })

      // Register
      .addCase(registerUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload.user;
        state.initialized = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? action.error.message ?? 'Registration failed';
      })

      // Google Login
      .addCase(googleLoginUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(googleLoginUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload.user;
        state.initialized = true;
      })
      .addCase(googleLoginUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? action.error.message ?? 'Google login failed';
      })

      // Fetch Current User
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.user = action.payload;
        state.initialized = true;
      })
      .addCase(fetchMe.rejected, (state) => {
        state.user = null;
        state.initialized = true;
      })

      // Logout
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.status = 'idle';
        state.error = null;
      });
  },
});

export const { clearAuthError, setAuthError } = authSlice.actions;

export default authSlice.reducer;
