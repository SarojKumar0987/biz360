import { authApi } from "@/utility/axiosConfig";
import siteConfig from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

interface Enable2FAParams {
  business_id: string;
  is_enabled_2fa: boolean;
  pin_hash: string;
}

export const enableTwoFA = createAsyncThunk(
  "twoFA/enable",
  async (
    { business_id, is_enabled_2fa, pin_hash }: Enable2FAParams,
    { rejectWithValue },
  ) => {
    try {
      const payload = {
        business_id,
        is_enabled_2fa,
        pin_hash,
      };

      const response = await authApi.post(
        `${siteConfig.ENABLED_2FA}/${business_id}`,
        payload,
      );

      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

// ---------------- SLICE ----------------
const twoFaEnableSlice = createSlice({
  name: "twoFA",
  initialState: {
    loading: false,
    data: null as any,
    error: null as any,
  },
  reducers: {
    resetTwoFAState: (state) => {
      state.loading = false;
      state.data = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(enableTwoFA.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(enableTwoFA.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(enableTwoFA.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetTwoFAState } = twoFaEnableSlice.actions;
export default twoFaEnableSlice.reducer;
