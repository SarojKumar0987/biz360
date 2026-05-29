import { authApi } from "@/utility/axiosConfig";
import { CreateInvoicePayload } from "@/utility/payloadTypes";
import siteConfig, { getbusinessId } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

/* -------------------------------------------------------------------------- */
/*                               ASYNC THUNK                                  */
/* -------------------------------------------------------------------------- */

export const createInvoiceDraft = createAsyncThunk(
  "invoice/createDraft",
  async (payload: CreateInvoicePayload, { rejectWithValue }) => {
    try {
      const response = await authApi.post(
        `${siteConfig.CREATE_CUSTOMER}/${payload.business_id}`,
        payload,
      );

      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error?.message);
    }
  },
);
//
export const publishInvoiceDraft = createAsyncThunk(
  "invoice/publishDraft",
  async (
    {
      invoiceId,
      payload,
      businessId,
    }: {
      invoiceId: string;
      payload: any;
      businessId?: string;
    },
    { rejectWithValue },
  ) => {
    try {
      const response = await authApi.post(
        `${siteConfig.PUBLISH_DRAFT}/${businessId}/${invoiceId}`,
        payload,
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error?.message);
    }
  },
);

export const publishInvoiceToDraft = createAsyncThunk(
  "invoice/publishToDraft",
  async (
    {
      invoiceId,
      businessId,
    }: {
      invoiceId: string;
      businessId?: string;
    },
    { rejectWithValue },
  ) => {
    try {
      const response = await authApi.post(
        `${siteConfig.PUBLISH_TO_DRAFT}/${businessId}/${invoiceId}`,
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error?.message);
    }
  },
);

export const getInvoiceLifeCycle = createAsyncThunk(
  "invoice/invoiceLifeCycle",
  async (
    {
      invoiceId,
      type,
    }: {
      invoiceId: string;
      type?: string;
    },
    { rejectWithValue },
  ) => {
    try {
      const businessId = await getbusinessId();
      // const config: any = {
      // ...(type === "purchase" && {
      //   params: { business_id: businessId },
      // }),
      // };
      const endPoint =
        type === "purchase"
          ? `/user/invoice/life_cycle/${invoiceId}?business_id=${businessId}`
          : `${siteConfig.INVOICE_Life_Cycle}/${businessId}/${invoiceId}`;

      const response = await authApi.get(
        endPoint, // config,
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error?.message);
    }
  },
);

export const deleteInvoice = createAsyncThunk(
  "invoice/publishToDraft",
  async (
    {
      invoiceId,
      businessId,
    }: {
      invoiceId: string;
      businessId?: string;
    },
    { rejectWithValue },
  ) => {
    try {
      const response = await authApi.delete(
        `${siteConfig.DELETE_INVOICE}/${businessId}/${invoiceId}`,
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error?.message);
    }
  },
);

export const saveInvoiceToDraft = createAsyncThunk(
  "invoice/saveInvoiceToDraft",
  async (
    {
      invoiceId,
      payload,
      businessId,
    }: {
      invoiceId: string;
      payload: any;
      businessId?: string;
    },
    { rejectWithValue },
  ) => {
    try {
      const response = await authApi.put(
        `${siteConfig.INVOICE_TO_DRAFT}/${businessId}/${invoiceId}`,
        payload,
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || error?.message);
    }
  },
);

/* -------------------------------------------------------------------------- */
/*                                SLICE                                       */
/* -------------------------------------------------------------------------- */

interface CreateInvoiceState {
  loading: boolean;
  data: any | null;
  error: any | null;
  publishLoading: boolean;
  publishData: any | null;
}

const initialState: CreateInvoiceState = {
  loading: false,
  data: null,
  error: null,
  publishLoading: false,
  publishData: null,
};

const createInvoiceSlice = createSlice({
  name: "createInvoice",
  initialState,
  reducers: {
    resetCreateInvoiceState: (state) => {
      state.loading = false;
      state.data = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createInvoiceDraft.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createInvoiceDraft.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
        state.error = null;
      })
      .addCase(createInvoiceDraft.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // publish draft
      .addCase(publishInvoiceDraft.pending, (state) => {
        state.publishLoading = true;
        state.error = null;
      })
      .addCase(publishInvoiceDraft.fulfilled, (state, action) => {
        state.publishLoading = false;
        state.publishData = action.payload;
      })
      .addCase(publishInvoiceDraft.rejected, (state, action) => {
        state.publishLoading = false;
        state.error = action.payload;
      })
      // publish to draft
      .addCase(publishInvoiceToDraft.pending, (state) => {
        state.publishLoading = true;
        state.error = null;
      })
      .addCase(publishInvoiceToDraft.fulfilled, (state, action) => {
        state.publishLoading = false;
        state.publishData = action.payload;
      })
      .addCase(publishInvoiceToDraft.rejected, (state, action) => {
        state.publishLoading = false;
        state.error = action.payload;
      })

      // getInvoiceLifeCycle
      .addCase(getInvoiceLifeCycle.pending, (state) => {
        state.publishLoading = true;
        state.error = null;
      })
      .addCase(getInvoiceLifeCycle.fulfilled, (state, action) => {
        state.publishLoading = false;
        state.data = action.payload;
        state.error = null;
      })
      .addCase(getInvoiceLifeCycle.rejected, (state, action) => {
        state.publishLoading = false;
        state.error = action.payload;
      });
  },
});

/* -------------------------------------------------------------------------- */
/*                               EXPORTS                                      */
/* -------------------------------------------------------------------------- */

export const { resetCreateInvoiceState } = createInvoiceSlice.actions;

export default createInvoiceSlice.reducer;
