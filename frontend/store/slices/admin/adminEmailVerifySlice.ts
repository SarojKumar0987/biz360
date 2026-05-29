import { authApi } from "@/utility/axiosConfig";
import siteConfig, { BASE_URL, getAdminId } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosError } from "axios";

interface AdminSendEmailOtpPayload {
  email: string;
}

interface AdminVerifyEmailOtpPayload {
  otp: string;
}

interface AdminEmailOtpResponse {
  status: boolean;
  message: string;
  data?: any;
}

interface AdminEmailVerifyState {
  loading: boolean;
  sendOtpData: any | null;
  verifyOtpData: any | null;
  error: string | null;
}

const initialState: AdminEmailVerifyState = {
  loading: false,
  sendOtpData: null,
  verifyOtpData: null,
  error: null,
};

export const sendAdminEmailOtp = createAsyncThunk<
  AdminEmailOtpResponse,
  AdminSendEmailOtpPayload,
  { rejectValue: string }
>("adminEmail/sendOtp", async (payload, { rejectWithValue }) => {
  try {
    const ADMIN_ID = await getAdminId();
    const response = await authApi.post(
      `${BASE_URL}${siteConfig.ADMIN_EMAIL_VERIFY_SEND_OTP}/${ADMIN_ID}`,
      payload
    );

    if (response.status === 200 || response.status === 201) {
      return response.data;
    }

    return rejectWithValue(response.data?.message || "Failed to send OTP");
  } catch (err) {
    const axiosError = err as AxiosError<{ message: string }>;
    return rejectWithValue(
      axiosError.response?.data?.message || "Something went wrong"
    );
  }
});

export const verifyAdminEmailOtp = createAsyncThunk<
  AdminEmailOtpResponse,
  AdminVerifyEmailOtpPayload,
  { rejectValue: string }
>("adminEmail/verifyOtp", async (payload, { rejectWithValue }) => {
  try {
    const ADMIN_ID = await getAdminId();
    const response = await authApi.post(
      `${BASE_URL}${siteConfig.ADMIN_VERIFY_EMAIL_OTP}/${ADMIN_ID}`,
      payload
    );

    if (response.status === 200 || response.status === 201) {
      return response.data;
    }

    return rejectWithValue(response.data?.message || "OTP Verification Failed");
  } catch (err) {
    const axiosError = err as AxiosError<{ message: string }>;
    return rejectWithValue(
      axiosError.response?.data?.message || "Something went wrong"
    );
  }
});

const adminEmailVerifySlice = createSlice({
  name: "adminEmailVerify",
  initialState,
  reducers: {
    clearAdminEmailOtpState: (state) => {
      state.sendOtpData = null;
      state.verifyOtpData = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder

      .addCase(sendAdminEmailOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(sendAdminEmailOtp.fulfilled, (state, action) => {
        state.loading = false;
        state.sendOtpData = action.payload.data;
      })
      .addCase(sendAdminEmailOtp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to send OTP";
      })

      .addCase(verifyAdminEmailOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyAdminEmailOtp.fulfilled, (state, action) => {
        state.loading = false;
        state.verifyOtpData = action.payload.data;
      })
      .addCase(verifyAdminEmailOtp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "OTP Verification failed";
      });
  },
});

export const { clearAdminEmailOtpState } = adminEmailVerifySlice.actions;

export default adminEmailVerifySlice.reducer;
