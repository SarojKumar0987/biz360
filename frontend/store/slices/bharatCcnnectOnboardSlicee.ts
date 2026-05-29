import { authApi } from "@/utility/axiosConfig";
import siteConfig from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

// ---------------------- POST Thunk ----------------------
export const postBharatConnectOnboard = createAsyncThunk(
  "bharatConnectOnboard/postBharatConnectOnboard",
  async (business_id: string, { rejectWithValue }) => {
    try {
      const response = await authApi.post(
        siteConfig.BHARAT_CONNECT_ONBOARD,
        { business_id }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data || "Bharat Connect for business Onboard API error"
      );
    }
  }
);

// ---------------------- GET Thunk ----------------------
export const getBCOnboardURL = createAsyncThunk(
  "bharatConnectOnboard/getBCOnboardURL",
  async (business_id: string, { rejectWithValue }) => {
    try {
      const response = await authApi.get(
        `${siteConfig.BHARAT_CONNECT_ONBOARD_URL}/${business_id}`
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data ||
          "Get Bharat Connect for business Onboard URL API error"
      );
    }
  }
);

// ---------------------- Slice ----------------------
const bharatConnectOnboardSlice = createSlice({
  name: "bharatConnectOnboard",
  initialState: {
    loading: false,
    data: null as any,
    onboardURL: null as any, // 👈 separate state for GET
    error: null as any,
  },
  reducers: {
    clearBharatConnectState: (state) => {
      state.loading = false;
      state.data = null;
      state.onboardURL = null;
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // ---------------- POST ----------------
      .addCase(postBharatConnectOnboard.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(postBharatConnectOnboard.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(postBharatConnectOnboard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as any;
      })

      // ---------------- GET ----------------
      .addCase(getBCOnboardURL.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getBCOnboardURL.fulfilled, (state, action) => {
        state.loading = false;
        state.onboardURL = action.payload;
      })
      .addCase(getBCOnboardURL.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as any;
      });
  },
});

export const { clearBharatConnectState } =
  bharatConnectOnboardSlice.actions;

export default bharatConnectOnboardSlice.reducer;