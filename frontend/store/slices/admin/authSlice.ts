import siteConfig, { BASE_URL } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios, { AxiosError } from "axios";

// ---------------------- Types ----------------------
interface SendOtpPayload {
  mobile: string;
  source?: string;
}

interface SendOtpResponse {
  status: boolean;
  message: string;
  data: {
    otp_id: string;
    mobile: string;
  };
}

interface VerifyOtpPayload {
  otp_id: string;
  otp_code: string;
}

interface VerifyOtpResponse {
  status: boolean;
  message: string;
  data: {
    otp_id: string;
    user_id: string;
    gst_id: string;
    business_id: string;
    entity_type: string;
    access_token: string;
    refresh_token: string;
    onboarding_status: string;
  };
}

interface AuthState {
  loading: boolean;
  isAuthenticated: boolean;
  token: string | null;
  refreshToken: string | null;
  user: { mobile: string } | null;
  otpId: string | null;
  userId: string | null;
  error: string | null;
}

// ---------------------- Initial State ----------------------
const initialState: AuthState = {
  loading: false,
  isAuthenticated: false,
  token: null,
  refreshToken: null,
  user: null,
  otpId: null,
  userId: null,
  error: null,
};

// ---------------------- Async Thunks ----------------------

// 🔹 Send OTP
export const sendOtpForAdmin: any = createAsyncThunk<
  SendOtpResponse,
  SendOtpPayload,
  { rejectValue: string }
>("auth/sendOtp", async (payload, { rejectWithValue }) => {
  try {
    const response = await axios.post(
      `${BASE_URL}${siteConfig.ADMIN_SEND_OTP}`,
      payload
    );
    if (response.status === 200 || response.status === 201) {
      return response.data as SendOtpResponse;
    } else {
      return rejectWithValue(response.data?.message || "Failed to send OTP");
    }
  } catch (err: unknown) {
    const axiosError = err as AxiosError<{ message: string }>;
    return rejectWithValue(
      axiosError.response?.data?.message || "Something went wrong"
    );
  }
});

// 🔹 Verify OTP
export const verifyOtpForAdmin = createAsyncThunk<
  VerifyOtpResponse,
  VerifyOtpPayload,
  { rejectValue: string }
>("auth/verifyOtp", async (payload, { rejectWithValue }) => {
  try {
    const response = await axios.post(
      `${BASE_URL}${siteConfig.ADMIN_VERIFY_OTP}`,
      payload
    );
    if (response.status === 200 || response.status === 201) {
      return response.data as VerifyOtpResponse;
    } else {
      return rejectWithValue(response.data?.message || "Failed to verify OTP");
    }
  } catch (err: unknown) {
    const axiosError = err as AxiosError<{ message: string }>;
    return rejectWithValue(
      axiosError.response?.data?.message || "Something went wrong"
    );
  }
});

// ---------------------- Slice ----------------------
const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.isAuthenticated = false;
      state.token = null;
      state.refreshToken = null;
      state.user = null;
      state.otpId = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // ---- SEND OTP ----
    builder
      .addCase(sendOtpForAdmin.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(sendOtpForAdmin.fulfilled, (state, action) => {
        state.loading = false;
        state.otpId = action.payload.data.otp_id;
        state.user = { mobile: action.payload.data.mobile };
      })
      .addCase(sendOtpForAdmin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Something went wrong";
      });

    // ---- VERIFY OTP ----
    builder
      .addCase(verifyOtpForAdmin.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyOtpForAdmin.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.token = action.payload.data.access_token;
        state.refreshToken = action.payload.data.refresh_token;
      })
      .addCase(verifyOtpForAdmin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Something went wrong";
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
