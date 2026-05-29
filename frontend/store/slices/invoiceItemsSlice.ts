import { authApi } from "@/utility/axiosConfig";
import siteConfig, { BASE_URL, getbusinessId } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosError } from "axios";

/* ---------------------- Types ---------------------- */

export interface InvoiceItemPayload {
  item_name: string;
  hsn_code: string;
  unit_price: number;
  quantity: number;
  unit_of_measure?: string;
  igst_rate?: number;
  cgst_rate?: number;
  sgst_rate?: number;
  tax_type?: "IGST" | "CGST_SGST";
  igst_amount?: number;
  cgst_amount?: number;
  sgst_amount?: number;
  discount_type?: "Percentage" | "Amount";
  discount_amount?: number;
  total_amount: number;
}

interface InvoiceItemResponse {
  status: boolean;
  message: string;
  data: any;
}

interface InvoiceItemsState {
  loading: boolean;
  items: any[];
  error: string | null;
}

/* ---------------------- Initial State ---------------------- */

const initialState: InvoiceItemsState = {
  loading: false,
  items: [],
  error: null,
};

/* ---------------------- CREATE ITEM ---------------------- */

export const createInvoiceItem = createAsyncThunk<
  InvoiceItemResponse,
  { invoiceId: string; business_id: string; payload: InvoiceItemPayload },
  { rejectValue: string }
>(
  "invoiceItems/create",
  async ({ invoiceId, business_id, payload }, { rejectWithValue }) => {
    try {
      const response = await authApi.post(
        `${BASE_URL}${siteConfig.CREATE_ITEMS}/${business_id}/${invoiceId}`,
        payload,
      );

      return response.data;
    } catch (err) {
      const axiosError = err as AxiosError<{ message: string }>;
      return rejectWithValue(
        axiosError.response?.data?.message || "Failed to create item",
      );
    }
  },
);

/* ---------------------- GET ITEMS ---------------------- */

export const getInvoiceItems = createAsyncThunk<
  InvoiceItemResponse,
  { invoiceId: string; type?: any; businessId: string },
  { rejectValue: string }
>(
  "invoiceItems/get",
  async ({ invoiceId, type, businessId }, { rejectWithValue }) => {
    try {
      const normalizedType = type.trim().toLowerCase();
      const businessId = await getbusinessId();
      const endpoint =
        normalizedType === "purchase"
          ? "/user/invoice/get_items"
          : `${siteConfig.GET_ITEMS}`;

      const config: any = {
        ...(normalizedType === "purchase" && {
          params: { business_id: businessId },
        }),
      };

      const response = await authApi.get(
        `${BASE_URL}${endpoint}/${businessId}/${invoiceId}`,
        config,
      );

      return response.data;
    } catch (err) {
      const axiosError = err as AxiosError<{ message: string }>;
      return rejectWithValue(
        axiosError.response?.data?.message || "Failed to fetch items",
      );
    }
  },
);

/* ---------------------- UPDATE ITEM ---------------------- */

export const updateInvoiceItem = createAsyncThunk<
  InvoiceItemResponse,
  { invoiceItemId: string; payload: Partial<InvoiceItemPayload> },
  { rejectValue: string }
>(
  "invoiceItems/update",
  async ({ invoiceItemId, payload }, { rejectWithValue }) => {
    try {
      const response = await authApi.put(
        `${BASE_URL}${siteConfig.UPDATE_ITEMS}/${invoiceItemId}`,
        payload,
      );

      return response.data;
    } catch (err) {
      const axiosError = err as AxiosError<{ message: string }>;
      return rejectWithValue(
        axiosError.response?.data?.message || "Failed to update item",
      );
    }
  },
);

/* ---------------------- DELETE ITEM ---------------------- */

export const deleteInvoiceItem = createAsyncThunk<
  InvoiceItemResponse,
  { invoiceItemId: string },
  { rejectValue: string }
>("invoiceItems/delete", async ({ invoiceItemId }, { rejectWithValue }) => {
  try {
    const response = await authApi.delete(
      `${BASE_URL}${siteConfig.DELETE_ITEMS}/${invoiceItemId}`,
    );

    return response.data;
  } catch (err) {
    const axiosError = err as AxiosError<{ message: string }>;
    return rejectWithValue(
      axiosError.response?.data?.message || "Failed to delete item",
    );
  }
});

/* ---------------------- Slice ---------------------- */

const invoiceItemsSlice = createSlice({
  name: "invoiceItems",
  initialState,
  reducers: {
    clearInvoiceItems: (state) => {
      state.items = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      /* CREATE */
      .addCase(createInvoiceItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createInvoiceItem.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(createInvoiceItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Create item failed";
      })

      /* GET */
      .addCase(getInvoiceItems.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getInvoiceItems.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.data || [];
      })
      .addCase(getInvoiceItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Fetch items failed";
      })

      /* UPDATE */
      .addCase(updateInvoiceItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateInvoiceItem.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(updateInvoiceItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Update item failed";
      })

      /* DELETE */
      .addCase(deleteInvoiceItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteInvoiceItem.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(deleteInvoiceItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Delete item failed";
      });
  },
});

export const { clearInvoiceItems } = invoiceItemsSlice.actions;
export default invoiceItemsSlice.reducer;
