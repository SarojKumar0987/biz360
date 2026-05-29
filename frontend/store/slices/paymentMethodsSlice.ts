import { authApi } from "@/utility/axiosConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

interface PaymentMethodsState {
  loading: boolean;
  paymentMethods: any[];
  error: string | null;
}

const initialState: PaymentMethodsState = {
  loading: false,
  paymentMethods: [],
  error: null,
};

export const fetchPaymentMethods = createAsyncThunk(
  "paymentMethods/fetchPaymentMethods",
  async (_, { rejectWithValue }) => {
    try {
      const response = await authApi.get(
        "/user/payment/easebuzz/paymentmethods",
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch payment methods",
      );
    }
  },
);

const paymentMethodsSlice = createSlice({
  name: "paymentMethods",
  initialState,
  reducers: {},

  extraReducers: (builder) => {
    builder
      .addCase(fetchPaymentMethods.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchPaymentMethods.fulfilled, (state, action) => {
        state.loading = false;
        state.paymentMethods = action.payload?.data || action.payload;
      })

      .addCase(fetchPaymentMethods.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export default paymentMethodsSlice.reducer;
