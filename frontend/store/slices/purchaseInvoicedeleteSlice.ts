import { authApi } from "@/utility/axiosConfig";
import { getbusinessId } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

interface PurchaseInvoiceDeleteState {
  deleteItemLoading: boolean;
  deleteInvoiceLoading: boolean;
  deleteItemSuccess: boolean;
  deleteInvoiceSuccess: boolean;
  error: string | null;
}

const initialState: PurchaseInvoiceDeleteState = {
  deleteItemLoading: false,
  deleteInvoiceLoading: false,
  deleteItemSuccess: false,
  deleteInvoiceSuccess: false,
  error: null,
};

export const deletePurchaseItem = createAsyncThunk(
  "purchaseInvoiceDelete/deletePurchaseItem",
  async (id: string, { rejectWithValue }) => {
    try {
      const business_id: any = await getbusinessId();
      const response = await authApi.delete(
        `/user/invoice/delete-purchase-items/${id}`,
        {
          data: { business_id },
        },
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete purchase item",
      );
    }
  },
);

export const deletePurchaseInvoice = createAsyncThunk(
  "purchaseInvoiceDelete/deletePurchaseInvoice",
  async (id: string, { rejectWithValue }) => {
    try {
      const business_id: any = await getbusinessId();
      const response = await authApi.delete(`/user/invoice/delete/${id}`, {
        data: { business_id },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete purchase invoice",
      );
    }
  },
);

const purchaseInvoicedeleteSlice = createSlice({
  name: "purchaseInvoiceDelete",
  initialState,
  reducers: {
    resetDeleteState: (state) => {
      state.deleteItemLoading = false;
      state.deleteInvoiceLoading = false;
      state.deleteItemSuccess = false;
      state.deleteInvoiceSuccess = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder

      // 🔹 Delete Purchase Item
      .addCase(deletePurchaseItem.pending, (state) => {
        state.deleteItemLoading = true;
        state.deleteItemSuccess = false;
        state.error = null;
      })
      .addCase(deletePurchaseItem.fulfilled, (state) => {
        state.deleteItemLoading = false;
        state.deleteItemSuccess = true;
      })
      .addCase(deletePurchaseItem.rejected, (state, action: any) => {
        state.deleteItemLoading = false;
        state.error = action.payload;
      })

      // 🔹 Delete Purchase Invoice
      .addCase(deletePurchaseInvoice.pending, (state) => {
        state.deleteInvoiceLoading = true;
        state.deleteInvoiceSuccess = false;
        state.error = null;
      })
      .addCase(deletePurchaseInvoice.fulfilled, (state) => {
        state.deleteInvoiceLoading = false;
        state.deleteInvoiceSuccess = true;
      })
      .addCase(deletePurchaseInvoice.rejected, (state, action: any) => {
        state.deleteInvoiceLoading = false;
        state.error = action.payload;
      });
  },
});

export const { resetDeleteState } = purchaseInvoicedeleteSlice.actions;
export default purchaseInvoicedeleteSlice.reducer;
