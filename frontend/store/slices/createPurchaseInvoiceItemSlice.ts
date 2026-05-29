import { authApi } from "@/utility/axiosConfig";
import { getbusinessId } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

interface PurchaseInvoiceItemState {
  loading: boolean;
  success: boolean;
  error: string | null;
  data: any;
}
const initialState: PurchaseInvoiceItemState = {
  loading: false,
  success: false,
  error: null,
  data: null,
};

export const createpurchaseInvoiceItem = createAsyncThunk(
  "purchaseInvoice/addItem",
  async (
    { invoiceId, payload }: { invoiceId: string; payload: any },
    { rejectWithValue },
  ) => {
    try {
      const businessId = await getbusinessId();
      const finalpayload = {
        business_id: businessId,
        ...payload,
        purchase_invoice_id: invoiceId,
      };

      const res = await authApi.post(
        `/user/invoice/draft/add-item`,
        finalpayload,
      );
      return res.data;
    } catch (err: any) {
      return rejectWithValue(
        err?.response?.data?.message || "Failed to add invoice item",
      );
    }
  },
);

const createPurchaseInvoiceItemSlice = createSlice({
  name: "createPurchaseInvoiceItem",
  initialState,
  reducers: {
    resetPurchaseInvoiceItemState: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
      state.data = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createpurchaseInvoiceItem.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
      })
      .addCase(createpurchaseInvoiceItem.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.data = action.payload;
      })
      .addCase(createpurchaseInvoiceItem.rejected, (state, action) => {
        state.loading = false;
        state.success = false;
        state.error = action.payload as string;
      });
  },
});
export const { resetPurchaseInvoiceItemState } =
  createPurchaseInvoiceItemSlice.actions;

export default createPurchaseInvoiceItemSlice.reducer;
