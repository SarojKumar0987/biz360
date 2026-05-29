import { authApi } from "@/utility/axiosConfig";
import siteConfig, { BASE_URL, getuserId } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosError } from "axios";

// ---------------------- Types -------------------------
interface SendEmailOtpPayload {
  email: string;
}

interface VerifyEmailOtpPayload {
  otp: string;
}

interface EmailOtpResponse {
  status: boolean;
  message: string;
  data?: any;
}

interface EmailVerifyState {
  loading: boolean;
  sendOtpData: any | null;
  verifyOtpData: any | null;
  error: string | null;
}

// ---------------------- Initial State ------------------
const initialState: EmailVerifyState = {
  loading: false,
  sendOtpData: null,
  verifyOtpData: null,
  error: null,
};

// ---------------------- SEND EMAIL OTP -----------------
export const sendEmailOtp = createAsyncThunk<
  EmailOtpResponse,
  SendEmailOtpPayload,
  { rejectValue: string }
>("email/sendEmailOtp", async (payload, { rejectWithValue }) => {
  try {
    const userId = getuserId();
    const response = await authApi.post(
      `${BASE_URL}${siteConfig.EMAIL_VERIFY_SEND_OTP}/${await userId}`,
      payload
    );

    if (response.status === 200 || response.status === 201) {
      return response.data;
    } else {
      return rejectWithValue(response.data?.message || "OTP Send Failed");
    }
  } catch (err) {
    const axiosError = err as AxiosError<{ message: string }>;
    return rejectWithValue(
      axiosError.response?.data?.message || "Something went wrong"
    );
  }
});

// ---------------------- VERIFY EMAIL OTP -----------------
export const verifyEmailOtp = createAsyncThunk<
  EmailOtpResponse,
  VerifyEmailOtpPayload,
  { rejectValue: string }
>("email/verifyEmailOtp", async (payload, { rejectWithValue }) => {
  try {
    const userId = getuserId();
    const response = await authApi.post(
      `${BASE_URL}${siteConfig.VERIFY_EMAIL_OTP}/${await userId}`,
      payload
    );

    if (response.status === 200 || response.status === 201) {
      return response.data;
    } else {
      return rejectWithValue(
        response.data?.message || "OTP Verification Failed"
      );
    }
  } catch (err) {
    const axiosError = err as AxiosError<{ message: string }>;
    return rejectWithValue(
      axiosError.response?.data?.message || "Something went wrong"
    );
  }
});

// ---------------------- Slice --------------------------
const emailVerifySlice = createSlice({
  name: "emailVerify",
  initialState,
  reducers: {
    clearEmailOtpState: (state) => {
      state.sendOtpData = null;
      state.verifyOtpData = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // ---- SEND OTP ----
      .addCase(sendEmailOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(sendEmailOtp.fulfilled, (state, action) => {
        state.loading = false;
        state.sendOtpData = action.payload.data;
      })
      .addCase(sendEmailOtp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to send OTP";
      })

      // ---- VERIFY OTP ----
      .addCase(verifyEmailOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyEmailOtp.fulfilled, (state, action) => {
        state.loading = false;
        state.verifyOtpData = action.payload.data;
      })
      .addCase(verifyEmailOtp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "OTP Verification failed";
      });
  },
});

export const { clearEmailOtpState } = emailVerifySlice.actions;
export default emailVerifySlice.reducer;
