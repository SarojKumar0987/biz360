import { authApi } from "@/utility/axiosConfig";
import siteConfig, { BASE_URL, getBusiness, getbusinessId } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosError } from "axios";

// ---------------------- Types -------------------------
export interface InvoicePreferencePayload {
  [key: string]: any; // FormData ya normal object dono allow
}

interface InvoicePreferenceResponse {
  status: boolean;
  message: string;
  data: any;
}

interface InvoicePreferenceState {
  loading: boolean;
  status: boolean | null;
  message: string | null;
  data: any | null;
  error: string | null;
}

// ---------------------- Initial State ------------------
const initialState: InvoicePreferenceState = {
  loading: false,
  status: null,
  message: null,
  data: null,
  error: null,
};

// ---------------------- Create Thunk -------------------
export const createInvoicePreference = createAsyncThunk<
  InvoicePreferenceResponse,
  InvoicePreferencePayload,
  { rejectValue: string }
>("invoicePreference/create", async (payload, { rejectWithValue }) => {
  try {
    const businessId = await getbusinessId() as any;
    const response = await authApi.post(
      `${BASE_URL}${siteConfig.CREATE_INVOICE_PREFERANCE}/${businessId}`,
      payload,
    );

    return response.data;
  } catch (err) {
    const error = err as AxiosError<{ message: string }>;
    return rejectWithValue(
      error.response?.data?.message || "Failed to create invoice preference",
    );
  }
});

// ---------------------- Update Thunk -------------------
export const updateInvoicePreference = createAsyncThunk<
  InvoicePreferenceResponse,
  InvoicePreferencePayload,
  { rejectValue: string }
>("invoicePreference/update", async (payload, { rejectWithValue }) => {
  const businessId = payload.get("business_id");

  if (!businessId) {
    return rejectWithValue("business_id is missing");
  }
  try {
    const response = await authApi.put(
      `${BASE_URL}${siteConfig.UPDATE_INVOICE_PREFERANCE}/${businessId}`,
      payload,
    );

    return response.data;
  } catch (err) {
    const error = err as AxiosError<{ message: string }>;
    return rejectWithValue(
      error.response?.data?.message || "Failed to update invoice preference",
    );
  }
});

// ---------------------- Slice ---------------------------
const invoicePreferenceSlice = createSlice({
  name: "invoicePreference",
  initialState,
  reducers: {
    clearInvoicePreferenceState: () => initialState,
  },
  extraReducers: (builder) => {
    builder

      // -------- CREATE --------
      .addCase(createInvoicePreference.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createInvoicePreference.fulfilled, (state, action) => {
        state.loading = false;
        state.status = action.payload.status;
        state.message = action.payload.message;
        state.data = action.payload.data;
      })
      .addCase(createInvoicePreference.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Create invoice preference failed";
      })

      // -------- UPDATE --------
      .addCase(updateInvoicePreference.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateInvoicePreference.fulfilled, (state, action) => {
        state.loading = false;
        state.status = action.payload.status;
        state.message = action.payload.message;
        state.data = action.payload.data;
      })
      .addCase(updateInvoicePreference.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Update invoice preference failed";
      });
  },
});

// ---------------------- Exports ------------------------
export const { clearInvoicePreferenceState } = invoicePreferenceSlice.actions;

export default invoicePreferenceSlice.reducer;
