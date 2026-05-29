import { authApi } from "@/utility/axiosConfig";
import siteConfig, { BASE_URL } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosError } from "axios";

// ---------------------- Types -------------------------
interface InvoicePreferenceSingleResponse {
  status: boolean;
  message: string;
  data: any[];
}

interface InvoicePreferenceSingleState {
  loading: boolean;
  status: boolean | null;
  message: string | null;
  data: any[] | null;
  error: string | null;
}

// ---------------------- Initial State ------------------
const initialState: InvoicePreferenceSingleState = {
  loading: false,
  status: null,
  message: null,
  data: null,
  error: null,
};

// ---------------------- Async Thunk ---------------------
export const getInvoicePreferenceSingle: any = createAsyncThunk<
  InvoicePreferenceSingleResponse,
  string,
  { rejectValue: string }
>(
  "invoicePreference/getSingle",
  async (businessId, { rejectWithValue }) => {
    try {
      const response = await authApi.get(
        `${BASE_URL}${siteConfig.SALE_INVOICE_PREFERANCE_SINGLE}/${businessId}`
      );

      if (response.status === 200 || response.status === 201) {
        return response.data; // <-- full response
      }

      return rejectWithValue(
        response.data?.message || "Failed to fetch invoice preference"
      );
    } catch (err: unknown) {
      const axiosError = err as AxiosError<{ message: string }>;
      return rejectWithValue(
        axiosError.response?.data?.message || "Something went wrong"
      );
    }
  }
);

// ---------------------- Slice ---------------------------
const invoicePreferenceSingleSlice = createSlice({
  name: "invoicePreferenceSingle",
  initialState,
  reducers: {
    clearInvoicePreference: (state) => {
      state.loading = false;
      state.status = null;
      state.message = null;
      state.data = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getInvoicePreferenceSingle.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getInvoicePreferenceSingle.fulfilled, (state, action) => {
        state.loading = false;
        state.status = action.payload.status;
        state.message = action.payload.message;
        state.data = action.payload.data;
      })
      .addCase(getInvoicePreferenceSingle.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Invoice preference fetch failed";
      });
  },
});

export const { clearInvoicePreference } =
  invoicePreferenceSingleSlice.actions;

export default invoicePreferenceSingleSlice.reducer;
