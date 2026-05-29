import { authApi } from "@/utility/axiosConfig";
import siteConfig from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

interface GSTStoreProfilePayload {
  gstin: string;
}

// ---------------------- Thunk ----------------------
export const getGSTStoreProfile = createAsyncThunk<
  any,
  GSTStoreProfilePayload,
  { rejectValue: any }
>(
  "gstStoreProfile/getGSTStoreProfile",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await authApi.post(
        `${siteConfig.GST_STORE_PROFILE}`,
        payload
      );

      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data || "GST Store Profile API error"
      );
    }
  }
);

// ---------------------- Slice ----------------------
const gstStoreProfileSlice = createSlice({
  name: "gstStoreProfile",
  initialState: {
    loading: false,
    data: null as any,
    error: null as any,
  },
  reducers: {},

  extraReducers: (builder) => {
    builder
      .addCase(getGSTStoreProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getGSTStoreProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(getGSTStoreProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as any;
      });
  },
});

export default gstStoreProfileSlice.reducer;
