import { authApi } from "@/utility/axiosConfig";
import siteConfig, { BASE_URL } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosError } from "axios";

// ---------------------- Types -------------------------
interface GstOnboardPayload {
  gstin: string;
  user_id?: string;
}

interface GstOnboardResponse {
  status: boolean;
  message: string;
  data: any;
}

interface GstOnboardState {
  loading: boolean;
  gstData: any | null;
  error: string | null;
}

// ---------------------- Initial State ------------------
const initialState: GstOnboardState = {
  loading: false,
  gstData: null,
  error: null,
};

// ---------------------- Async Thunk ---------------------
export const gstOnboard: any = createAsyncThunk<
  GstOnboardResponse,
  GstOnboardPayload,
  { rejectValue: string }
>("gst/onboard", async (payload, { rejectWithValue }) => {
  try {
    const response = await authApi.post(
      `${BASE_URL}${siteConfig.USER_ID_GST_ONBOARD}`,
      payload
    );

    if (response.status === 200 || response.status === 201) {
      return response.data;
    } else {
      return rejectWithValue(response.data?.message || "GST Onboarding Failed");
    }
  } catch (err: unknown) {
    const axiosError = err as AxiosError<{ message: string }>;
    return rejectWithValue(
      axiosError.response?.data?.message || "Something went wrong"
    );
  }
});

const gstOnboardSlice = createSlice({
  name: "gstOnboard",
  initialState,
  reducers: {
    clearGstData: (state) => {
      state.gstData = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(gstOnboard.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(gstOnboard.fulfilled, (state, action) => {
        state.loading = false;
        state.gstData = action.payload.data;
      })
      .addCase(gstOnboard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "GST Onboard failed";
      });
  },
});

export const { clearGstData } = gstOnboardSlice.actions;
export default gstOnboardSlice.reducer;
