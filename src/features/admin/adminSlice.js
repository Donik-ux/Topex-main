import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchDashboard = createAsyncThunk('admin/fetchDashboard', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/admin/dashboard');
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const fetchAdminUsers = createAsyncThunk('admin/fetchUsers', async (params = {}, { rejectWithValue }) => {
  try {
    const res = await api.get('/users', { params });
    return { users: res.data.data, meta: res.data.meta };
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    dashboard: null,
    users: [],
    usersMeta: null,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboard.pending, (state) => { state.loading = true; })
      .addCase(fetchDashboard.fulfilled, (state, { payload }) => { state.loading = false; state.dashboard = payload; })
      .addCase(fetchDashboard.rejected, (state, { payload }) => { state.loading = false; state.error = payload; })
      .addCase(fetchAdminUsers.fulfilled, (state, { payload }) => {
        state.users = payload.users;
        state.usersMeta = payload.meta;
      });
  },
});

export default adminSlice.reducer;
