import { authApi } from "@/utility/axiosConfig";
import siteConfig, { BASE_URL } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosError } from "axios";

// ---------------------- Types -------------------------
interface InvoicePreferenceResponse {
  status: boolean;
  message: string;
  data: InvoicePreferenceData;
}

interface InvoicePreferenceData {
  invoice_preference_id: string;
  business_id: string;
  business_name: string;
  gstin: string;
  place_of_supply: string;
  business_contact: string;
  business_email: string;
  business_address: string;
  business_logo: string;
  invoice_prefix: string;
  invoice_number: number;
  increment_invoice: boolean;
  credit_period: number;
  calculate_due_date: boolean;
  backdated_invoice: boolean;
  invoice_template: number;
  paper_size: string;
  qr_code: boolean;
  eway_bill: boolean;
  e_invoice: boolean;
  tally_sync_enabled: boolean;
  hsn_sac: string[];
  bank_details: {
    ifsc: string | null;
    bank_name: string | null;
    account_number: string | null;
  };
  show_bank_details: boolean;
  payment_label: string;
  terms_conditions: string;
  invoice_notes: string;
  signatory_name: string;
  show_signatory_name: boolean;
  show_signatory_sign: boolean;
  signatory_sign: string;
  created_at: string;
  updated_at: string;
}

interface InvoicePreferenceState {
  loading: boolean;
  status: boolean | null;
  message: string | null;
  data: InvoicePreferenceData | null;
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

// ---------------------- Async Thunk ---------------------
export const getInvoicePreference = createAsyncThunk<
  InvoicePreferenceResponse,
  void,
  { rejectValue: string }
>(
  "invoicePreference/get",
  async (businessId, { rejectWithValue }) => {
    try {
      const response = await authApi.get(
        `${BASE_URL}${siteConfig.GET_INVOICE_PREFERANCE}/${businessId}`
      );
      if (response.status === 200 || response.status === 201) {
        return response.data;
      }

      return rejectWithValue(
        response.data?.message || "Failed to fetch invoice preference"
      );
    } catch (err) {
      const axiosError = err as AxiosError<{ message: string }>;
      return rejectWithValue(
        axiosError.response?.data?.message || "Something went wrong"
      );
    }
  }
);

// ---------------------- Slice ---------------------------
const invoicePreferenceSlice = createSlice({
  name: "invoicePreference",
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
      .addCase(getInvoicePreference.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getInvoicePreference.fulfilled, (state, action) => {
        state.loading = false;
        state.status = action.payload.status;
        state.message = action.payload.message;
        state.data = action.payload.data;
      })
      .addCase(getInvoicePreference.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload ?? "Invoice preference fetch failed";
      });
  },
});

// ---------------------- Exports -------------------------
export const { clearInvoicePreference } =
  invoicePreferenceSlice.actions;

export default invoicePreferenceSlice.reducer;
