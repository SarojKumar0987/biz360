import { authApi } from "@/utility/axiosConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

interface MarkReadPayload {
  purchase_invoice_id: string;
  current_status: "ACCEPTED" | "REJECTED" | "RETURNED";
  rejection_reason?: string;
}

interface NotificationState {
  loading: boolean;
  success: boolean;
  error: string | null;
}

const initialState: NotificationState = {
  loading: false,
  success: false,
  error: null,
};

export const markNotificationRead = createAsyncThunk(
  "notifications/markRead",
  async (payload: MarkReadPayload, { rejectWithValue }) => {
    try {
      const response = await authApi.post(
        "/user/notifications/mark_read",
        payload,
      );

      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Something went wrong",
      );
    }
  },
);

const notificationsSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    resetNotificationState: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder

      // Pending
      .addCase(markNotificationRead.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
      })

      // Success
      .addCase(markNotificationRead.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })

      // Failed
      .addCase(markNotificationRead.rejected, (state, action) => {
        state.loading = false;
        state.success = false;
        state.error = action.payload as string;
      });
  },
});

export const { resetNotificationState } = notificationsSlice.actions;

export default notificationsSlice.reducer;
