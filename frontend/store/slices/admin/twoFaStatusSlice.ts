import { authApi } from "@/utility/axiosConfig";
import siteConfig from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import AsyncStorage from "@react-native-async-storage/async-storage";

/* -------------------- THUNK -------------------- */

export const updateTwoFaStatus = createAsyncThunk(
  "twoFa/updateStatus",
  async (
    payload: {
      admin_id: string;
      is_enabled_2fa: boolean;
      pin?: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const body: any = {
        is_enabled_2fa: payload.is_enabled_2fa,
      };

      // pin required ONLY when enabling 2FA
      if (payload.is_enabled_2fa && payload.pin) {
        body.pin = payload.pin;
      }

      const res = await authApi.put(
        `${siteConfig.IS_2FA_ENABLED_STATUS}/${payload.admin_id}`,
        body
      );

      const isEnabled =
        res?.data?.data?.is_enabled_2fa?.toString() ?? "";

      // persist value in AsyncStorage
      await AsyncStorage.multiSet([
        ["is_enabled_2fa", isEnabled],
      ]);

      return res.data;
    } catch (err: any) {
      return rejectWithValue(
        err?.response?.data?.message ||
          "Failed to update 2FA status"
      );
    }
  }
);

/* -------------------- INITIAL STATE -------------------- */

const initialState = {
  loading: false,
  success: false,
  error: null as string | null,
  isEnabled2fa: null as string | null,
};

/* -------------------- SLICE -------------------- */

const twoFaStatusSlice = createSlice({
  name: "twoFaStatus",
  initialState,
  reducers: {
    resetTwoFaState: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(updateTwoFaStatus.pending, (state) => {
        state.loading = true;
        state.success = false;
      })
      .addCase(updateTwoFaStatus.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.isEnabled2fa =
          action.payload?.data?.is_enabled_2fa?.toString() ?? null;
      })
      .addCase(updateTwoFaStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { resetTwoFaState } = twoFaStatusSlice.actions;
export default twoFaStatusSlice.reducer;
