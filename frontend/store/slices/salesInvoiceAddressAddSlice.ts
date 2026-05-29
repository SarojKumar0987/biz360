import { authApi } from "@/utility/axiosConfig";
import siteConfig from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

interface SalesInvoiceAddressAddParams {
  business_id: string;
  address_line_1: string;
  address_line_2?: string;
  address_line_3?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  customer_id: string;
  address_type: "billing" | "shipping" | "both";
}

// ---------------- THUNK ----------------
export const salesInvoiceAddressAdd = createAsyncThunk(
  "salesInvoice/addressAdd",
  async (payload: SalesInvoiceAddressAddParams, { rejectWithValue }) => {
    try {
      const response = await authApi.post(
        `${siteConfig.ADD_ADDRESS_SALES_INVOICE}/${payload.business_id}/${payload.customer_id}`,
        payload,
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

export const updateCustomerData = createAsyncThunk(
  "invoice/publishDraft",
  async (
    {
      customerId,
      payload,
      businessId,
    }: {
      customerId: string;
      payload: any;
      businessId: string;
    },
    { rejectWithValue },
  ) => {
    try {
      const response = await authApi.put(
        `${siteConfig.UPDATE_CUSTOMER_SALES_INVOICE}/${businessId}/${customerId}`,
        payload,
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error?.message);
    }
  },
);

// ---------------- SLICE ----------------
const salesInvoiceAddressAddSlice = createSlice({
  name: "salesInvoiceAddressAdd",
  initialState: {
    loading: false,
    data: null as any,
    error: null as any,
  },
  reducers: {
    resetSalesInvoiceAddressAddState: (state) => {
      state.loading = false;
      state.data = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(salesInvoiceAddressAdd.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(salesInvoiceAddressAdd.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(salesInvoiceAddressAdd.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // upadte updateCustomerData
      .addCase(updateCustomerData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCustomerData.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(updateCustomerData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetSalesInvoiceAddressAddState } =
  salesInvoiceAddressAddSlice.actions;

export default salesInvoiceAddressAddSlice.reducer;
