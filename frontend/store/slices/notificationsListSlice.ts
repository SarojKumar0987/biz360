import { authApi } from "@/utility/axiosConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

interface NotificationsState {
  loading: boolean;
  notifications: any[];
  error: string | null;
}

const initialState: NotificationsState = {
  loading: false,
  notifications: [],
  error: null,
};

export const getNotifications = createAsyncThunk(
  "notifications/getNotifications",
  async (business_id: string, { rejectWithValue }) => {
    try {
      const response = await authApi.get(
        `/user/notifications/get_notifications/${business_id}`,
      );

      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch notifications",
      );
    }
  },
);

const notificationsListSlice = createSlice({
  name: "notificationsList",
  initialState,
  reducers: {},

  extraReducers: (builder) => {
    builder

      .addCase(getNotifications.pending, (state) => {
        state.loading = true;
      })

      .addCase(getNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.notifications = action.payload?.notifications || [];
      })

      .addCase(getNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export default notificationsListSlice.reducer;
