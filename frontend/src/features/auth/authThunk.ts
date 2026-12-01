import { createAsyncThunk } from '@reduxjs/toolkit';
import { isAxiosError } from 'axios';

import { getMe, login, logout, register, googleLogin } from '../../services/authService';

import type { AuthResponse, LoginBody, RegisterBody, User } from '../../types/types';

const getErrorMessage = (err: unknown) => {
  if (isAxiosError(err)) {
    return err.response?.data?.error ?? err.message;
  }

  return err instanceof Error ? err.message : 'Something went wrong';
};

export const loginUser = createAsyncThunk<AuthResponse, LoginBody, { rejectValue: string }>(
  'auth/login',
  async (body, { rejectWithValue }) => {
    try {
      return await login(body);
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

export const registerUser = createAsyncThunk<AuthResponse, RegisterBody, { rejectValue: string }>(
  'auth/register',
  async (body, { rejectWithValue }) => {
    try {
      return await register(body);
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

export const googleLoginUser = createAsyncThunk<AuthResponse, string, { rejectValue: string }>(
  'auth/googleLogin',
  async (credential, { rejectWithValue }) => {
    try {
      return await googleLogin(credential);
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

export const fetchMe = createAsyncThunk<User, void, { rejectValue: string }>(
  'auth/me',
  async (_, { rejectWithValue }) => {
    try {
      const { user } = await getMe();
      return user;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

export const logoutUser = createAsyncThunk<void, void, { rejectValue: string }>(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await logout();
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);
