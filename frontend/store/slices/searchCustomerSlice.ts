import { authApi } from "@/utility/axiosConfig";
import siteConfig, { BASE_URL } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosError } from "axios";

/* =====================================================
   TYPES (RAW BACKEND RESPONSE)
===================================================== */

export interface CustomerResponse {
  status: boolean;
  message: string;
  data: {
    gst?: {
      gst_id?: string;
      gstin?: string;
      legal_name?: string;
      email?: string;
      mobile?: string;
      registered_address?: {
        address_line_1?: string;
        address_line_2?: string;
        address_line_3?: string;
        state?: string | null;
        city?: string | null;
        pin_code?: string | null;
      };
    };
  } | null;
}

export type CustomerGSTWithUI = {
  gst_id?: string;
  gstin?: string;
  legal_name?: string;
  email?: string;
  mobile?: string;
  registered_address?: {
    address_line_1?: string;
    address_line_2?: string;
    address_line_3?: string;
    city?: string | null;
    state?: string | null;
    pin_code?: string | null;
  };

  // UI-only fields
  label: string;
  value: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
};

/* =====================================================
   STATE
===================================================== */

interface CustomerSearchState {
  loading: boolean;
  customerSearchList: any[]; //  RAW + UI fields
  error: string | null;
}

const initialState: CustomerSearchState = {
  loading: false,
  customerSearchList: [],
  error: null,
};

/* =====================================================
   HELPER → ADD label/value ONLY
===================================================== */

const normalizeCustomerResponse = (data: any): CustomerGSTWithUI[] => {
  if (!data?.customers?.length) return [];

  return data.customers.map((item: any) => {
    const addr = item.addresses?.[0] || {};

    return {
      ...item,

      // UI fields
      label: `${item.customer_name} (${item.gstin})`,
      value: item.gstin,

      address: [
        addr.address_line_1,
        addr.address_line_2,
        addr.address_line_3,
      ]
        .filter(Boolean)
        .join(" "),

      city: addr.city || "",
      state: addr.state || "",
      pinCode: addr.pincode || "",
    };
  });
};

/* =====================================================
   THUNKS
===================================================== */

export const searchExistingCustomer = createAsyncThunk<
  CustomerResponse,
  Record<string, string>,
  { rejectValue: string }
>("customer/searchExisting", async (payload, { rejectWithValue }) => {
  try {
    const response = await authApi.post(
      `${BASE_URL}${siteConfig.SEARCH_EXISTING_CUSTOMER}`,
      payload
    );

    if (response.status === 200) return response.data;

    return rejectWithValue(
      response.data?.message || "Failed to search existing customer"
    );
  } catch (err) {
    const axiosError = err as AxiosError<{ message: string }>;
    return rejectWithValue(
      axiosError.response?.data?.message || "Something went wrong"
    );
  }
});

export const searchCustomer = createAsyncThunk<
  CustomerResponse,
  Record<string, string>,
  { rejectValue: string }
>("customer/search", async (payload, { rejectWithValue }) => {
  try {
    const response = await authApi.post(
      `${BASE_URL}${siteConfig.SEARCH_CUSTOMER}`,
      payload
    );

    if (response.status === 200) return response.data;

    return rejectWithValue(
      response.data?.message || "Failed to search customer"
    );
  } catch (err) {
    const axiosError = err as AxiosError<{ message: string }>;
    return rejectWithValue(
      axiosError.response?.data?.message || "Something went wrong"
    );
  }
});

/* =====================================================
   SLICE
===================================================== */

const customerSearchSlice = createSlice({
  name: "customerSearch",
  initialState,
  reducers: {
    clearCustomerData: (state) => {
      state.customerSearchList = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder

      // -------- EXISTING CUSTOMER --------
      .addCase(searchExistingCustomer.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchExistingCustomer.fulfilled, (state, action) => {
        state.loading = false;
        state.customerSearchList = normalizeCustomerResponse(
          action.payload.data
        );
      })
      .addCase(searchExistingCustomer.rejected, (state, action) => {
        state.loading = false;
        state.customerSearchList = [];
        state.error = action.payload ?? "Existing customer search failed";
      })

      // -------- NEW CUSTOMER --------
      .addCase(searchCustomer.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchCustomer.fulfilled, (state, action) => {
        state.loading = false;
        state.customerSearchList = normalizeCustomerResponse(
          action.payload.data
        );
      })
      .addCase(searchCustomer.rejected, (state, action) => {
        state.loading = false;
        state.customerSearchList = [];
        state.error = action.payload ?? "Customer search failed";
      });
  },
});

/* =====================================================
   EXPORTS
===================================================== */

export const { clearCustomerData } = customerSearchSlice.actions;
export default customerSearchSlice.reducer;
