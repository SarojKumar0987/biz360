import { authApi } from "@/utility/axiosConfig";
import siteConfig, { BASE_URL } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

/* -------------------------------------------------------------------------- */
/*                               TYPES                                         */
/* -------------------------------------------------------------------------- */

export interface SendNotificationPayload {
  // entity_type: "PURCHASE_INVOICE" | "SALES_INVOICE";
  invoice_id: string;
}

export interface ApiSuccessResponse<T = any> {
  status: boolean;
  message: string;
  data?: T;
}

export interface ApiErrorResponse {
  status: boolean;
  message: string;
}

type ThunkConfig = {
  rejectValue: ApiErrorResponse;
};

/* -------------------------------------------------------------------------- */
/*                           SEND NOTIFICATION THUNK                          */
/* -------------------------------------------------------------------------- */

export const sendInvoiceNotification = createAsyncThunk<
  ApiSuccessResponse,
  SendNotificationPayload,
  ThunkConfig
>(
  "notification/sendInvoiceNotification",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await authApi.post(
        `${BASE_URL}${siteConfig.SEND_NOTIFICATION}`,
        payload,
      );

      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data || {
          status: false,
          message: error?.message,
        },
      );
    }
  },
);

/* -------------------------------------------------------------------------- */
/*                                   SLICE                                    */
/* -------------------------------------------------------------------------- */

interface NotificationState {
  loading: boolean;
  data: ApiSuccessResponse | null;
  error: ApiErrorResponse | null;
}

const initialState: NotificationState = {
  loading: false,
  data: null,
  error: null,
};

const notificationSlice = createSlice({
  name: "notification",
  initialState,
  reducers: {
    resetNotificationState: (state) => {
      state.loading = false;
      state.data = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendInvoiceNotification.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(sendInvoiceNotification.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(sendInvoiceNotification.rejected, (state, action) => {
        state.loading = false;
        if (action.payload) {
          state.error = action.payload;
        }
      });
  },
});

/* -------------------------------------------------------------------------- */
/*                                   EXPORTS                                  */
/* -------------------------------------------------------------------------- */

export const { resetNotificationState } = notificationSlice.actions;
export default notificationSlice.reducer;
