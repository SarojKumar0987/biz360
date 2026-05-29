import { authApi } from "@/utility/axiosConfig";
import { BASE_URL } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

/* -------------------------------------------------------------------------- */
/*                               TYPES                                         */
/* -------------------------------------------------------------------------- */

export interface InvoiceActionPayload {
  endpoint: string;
  payload: any;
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
/*                           INVOICE ACTION THUNK                              */
/* -------------------------------------------------------------------------- */

export const invoiceAction = createAsyncThunk<
  ApiSuccessResponse,
  InvoiceActionPayload,
  ThunkConfig
>(
  "invoiceAction/invoiceAction",
  async ({ endpoint, payload }, { rejectWithValue }) => {
    try {
      const response = await authApi.post(`${BASE_URL}${endpoint}`, payload);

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

export const GetInvoicePaymentStatus = createAsyncThunk<
  ApiSuccessResponse,
  InvoiceActionPayload,
  ThunkConfig
>(
  "invoiceAction/GetInvoicePaymentStatus",
  async ({ endpoint, payload }, { rejectWithValue }) => {
    try {
      const response = await authApi.post(`${BASE_URL}${endpoint}`, payload);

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

interface InvoiceActionState {
  loading: boolean;
  data: ApiSuccessResponse | null;
  error: ApiErrorResponse | null;
}

const initialState: InvoiceActionState = {
  loading: false,
  data: null,
  error: null,
};

const invoiceActionSlice = createSlice({
  name: "invoiceAction",
  initialState,
  reducers: {
    resetInvoiceActionState: (state) => {
      state.loading = false;
      state.data = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(invoiceAction.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(invoiceAction.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(invoiceAction.rejected, (state, action) => {
        state.loading = false;
        if (action.payload) {
          state.error = action.payload;
        }
      })

      .addCase(GetInvoicePaymentStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(GetInvoicePaymentStatus.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(GetInvoicePaymentStatus.rejected, (state, action) => {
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

export const { resetInvoiceActionState } = invoiceActionSlice.actions;
export default invoiceActionSlice.reducer;
