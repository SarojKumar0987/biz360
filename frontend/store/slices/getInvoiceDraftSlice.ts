import { authApi } from "@/utility/axiosConfig";
import {
  InvoiceDraft,
  InvoiceDraftState
} from "@/utility/invoiceInterface";
import siteConfig, { BASE_URL, getbusinessId } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosError } from "axios";

// ---------------------- Types -------------------------

interface InvoiceDraftResponse {
  status: boolean;
  message: string;
  data: {
    invoice: InvoiceDraft;
  };
}
// ---------------------- Initial State ------------------

const initialState: InvoiceDraftState = {
  loading: false,
  status: null,
  message: null,
  invoice: null,
  error: null,
};

// ---------------------- Async Thunk ---------------------

export const getInvoiceDraft = createAsyncThunk<
  InvoiceDraftResponse,
  { businessId: string; invoiceId: string },
  { rejectValue: string }
>(
  "invoiceDraft/get",
  async ({ businessId, invoiceId }, { rejectWithValue }) => {
    try {
      const response = await authApi.get(
        `${BASE_URL}${siteConfig.GET_INVOICE_DRAFT}/${businessId}/${invoiceId}`,
      );

      if (response.status === 200 || response.status === 201) {
        return response.data;
      }

      return rejectWithValue(
        response.data?.message || "Failed to fetch invoice draft",
      );
    } catch (err) {
      const axiosError = err as AxiosError<{ message: string }>;
      return rejectWithValue(
        axiosError.response?.data?.message || "Something went wrong",
      );
    }
  },
);

export const getPurchaseInvoiceDraft = createAsyncThunk<
  InvoiceDraftResponse,
  string,
  { rejectValue: string }
>("invoiceDraft/getPurchase", async (invoiceId, { rejectWithValue }) => {
  try {
    const businessId = await getbusinessId();
    const response = await authApi.get(
      `${BASE_URL}/user/invoice/get_invoices/${invoiceId}`,
      {
        params: {
          business_id: businessId,
        },
      },
    );

    if (response.status === 200 || response.status === 201) {
      return response?.data?.data;
    }

    return rejectWithValue(
      response.data?.message || "Failed to fetch purchase invoice draft",
    );
  } catch (err) {
    const axiosError = err as AxiosError<{ message: string }>;
    return rejectWithValue(
      axiosError.response?.data?.message ||
      "Something went wrong while fetching purchase invoice",
    );
  }
});

// ---------------------- Quotation Draft By ID ---------------------------

export const getQuotationInvoiceDraftById = createAsyncThunk<
  InvoiceDraftResponse,
  string,
  { rejectValue: string }
>(
  "invoiceDraft/getQuotationInvoice",
  async (quotationId, { rejectWithValue }) => {
    try {
      const businessId = await getbusinessId();

      const response = await authApi.post(
        `${siteConfig.GET_QUOTATION_DRAFT_BY_ID}/${quotationId}`,
        { business_id: businessId },
      );

      if (response.status === 200 || response.status === 201) {
        const res = response.data;
        const q = res?.data?.quotation;

        return {
          status: res.status,
          message: res.message,
          data: {
            invoice: {
              ...q,

              // normalize fields (VERY IMPORTANT)
              invoice_id: q?.quotation_id,
              invoice_number: q?.quotation_number,
              invoice_date: q?.quotation_date,
              due_date: q?.valid_until,
              invoice_source: q?.quotation_source,
              invoice_locked: q?.quotation_locked,

              // ensure arrays exist
              items: q?.items || [],
              payment_terms: q?.payment_terms || [],
              lifecycles: q?.lifecycles || [],
            },
          },
        };
      }

      return rejectWithValue(
        response.data?.message || "Failed to fetch quotation invoice draft",
      );
    } catch (err: any) {
      return rejectWithValue(
        err?.response?.data?.message ||
        "Failed to fetch quotation invoice draft",
      );
    }
  },
);

// ---------------------- Purchase Order By ID Slice ---------------------------

export const getPurchaseOrderById = createAsyncThunk<
  InvoiceDraftResponse,
  string,
  { rejectValue: string }
>(
  "invoiceDraft/getPurchaseOrderById",
  async (purchaseOrderId, { rejectWithValue }) => {
    try {
      const businessId = await getbusinessId();

      const response = await authApi.post(
        `${siteConfig.GET_PURCHASE_ORDER_BY_ID}/${purchaseOrderId}`,
        { business_id: businessId },
      );

      if (response.status === 200 || response.status === 201) {
        const res = response.data;
        const po = res?.data?.purchase_order;

        return {
          status: res.status,
          message: res.message,
          data: {
            invoice: {
              ...po,

              //  Normalize fields (IMPORTANT)
              invoice_id: po?.purchase_order_id,
              invoice_number: po?.purchase_order_number,
              invoice_date: po?.order_date,
              due_date: null, // PO doesn't have due_date
              invoice_source: "PURCHASE_ORDER",
              invoice_locked: po?.po_locked,

              //  Ensure arrays exist
              items: po?.items || [],
              payment_terms: po?.payment_terms || [],
              lifecycles: po?.lifecycles || [],
            },
          },
        };
      }

      return rejectWithValue(
        response.data?.message || "Failed to fetch purchase order",
      );
    } catch (err: any) {
      return rejectWithValue(
        err?.response?.data?.message ||
        "Failed to fetch purchase order",
      );
    }
  },
);

// ---------------------- Slice ---------------------------

const invoiceDraftSlice = createSlice({
  name: "invoiceDraft",
  initialState,
  reducers: {
    clearInvoiceDraft: (state) => {
      state.loading = false;
      state.status = null;
      state.message = null;
      state.invoice = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getInvoiceDraft.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getInvoiceDraft.fulfilled, (state, action) => {
        state.loading = false;
        state.status = action.payload.status;
        state.message = action.payload.message;
        state.invoice = action.payload.data.invoice;
      })
      .addCase(getInvoiceDraft.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Invoice draft fetch failed";
      })

      .addCase(getPurchaseInvoiceDraft.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getPurchaseInvoiceDraft.fulfilled, (state: any, action) => {
        state.loading = false;
        state.status = action.payload.status;
        state.message = action.payload.message;
        state.invoice = action.payload;
      })
      .addCase(getPurchaseInvoiceDraft.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Purchase invoice draft fetch failed";
      })
      .addCase(getQuotationInvoiceDraftById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getQuotationInvoiceDraftById.fulfilled, (state, action) => {
        state.loading = false;
        state.status = action.payload.status;
        state.message = action.payload.message;
        state.invoice = action.payload.data.invoice;
      })
      .addCase(getQuotationInvoiceDraftById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Quotation invoice draft fetch failed";
      })
      .addCase(getPurchaseOrderById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getPurchaseOrderById.fulfilled, (state, action) => {
        state.loading = false;
        state.status = action.payload.status;
        state.message = action.payload.message;
        state.invoice = action.payload.data.invoice;
      })
      .addCase(getPurchaseOrderById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Purchase order fetch failed";
      });
  },
});

// ---------------------- Exports -------------------------

export const { clearInvoiceDraft } = invoiceDraftSlice.actions;

export default invoiceDraftSlice.reducer;
