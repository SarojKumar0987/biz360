import { authApi } from "@/utility/axiosConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

interface EasebuzzInitiatePayload {
  invoice_id: string;
  payer_business_id: string;
}

interface EasebuzzStatusPayload {
  [key: string]: any;
}
interface EasebuzzState {
  loading: boolean;
  data: any;
  error: string | null;
}

const initialState: EasebuzzState = {
  loading: false,
  data: null,
  error: null,
};

export const initiateEasebuzzPayment = createAsyncThunk(
  "easebuzz/initiatePayment",
  async (payload: EasebuzzInitiatePayload, { rejectWithValue }) => {
    try {
      const response = await authApi.post(
        "user/payment/easebuzz/initiate",
        payload,
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.message || "Something went wrong",
      );
    }
  },
);

export const easebuzzPaymentSuccess = createAsyncThunk(
  "easebuzz/paymentSuccess",
  async (payload: EasebuzzStatusPayload | undefined, { rejectWithValue }) => {
    try {
      const response = await authApi.post(
        "user/payment/easebuzz/success",
        payload,
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.message || "Payment success API failed",
      );
    }
  },
);

export const easebuzzPaymentFailure = createAsyncThunk(
  "easebuzz/paymentFailure",
  async (payload: EasebuzzStatusPayload | undefined, { rejectWithValue }) => {
    try {
      const response = await authApi.post(
        "user/payment//easebuzz/failure",
        payload,
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.message || "Payment failure API failed",
      );
    }
  },
);

const easebuzzInitiateSlice = createSlice({
  name: "easebuzz",
  initialState,
  reducers: {
    resetEasebuzzState: (state) => {
      state.loading = false;
      state.data = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder

      /* INITIATE */
      .addCase(initiateEasebuzzPayment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(initiateEasebuzzPayment.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(initiateEasebuzzPayment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      /* SUCCESS */
      .addCase(easebuzzPaymentSuccess.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(easebuzzPaymentSuccess.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(easebuzzPaymentSuccess.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      /* FAILURE */
      .addCase(easebuzzPaymentFailure.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(easebuzzPaymentFailure.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(easebuzzPaymentFailure.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { resetEasebuzzState } = easebuzzInitiateSlice.actions;

export default easebuzzInitiateSlice.reducer;
