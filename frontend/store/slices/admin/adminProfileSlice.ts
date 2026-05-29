import { authApi } from "@/utility/axiosConfig";
import siteConfig from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

export const getAdminProfile = createAsyncThunk(
  "adminProfile/get",
  async (id: string, { rejectWithValue }) => {
    try {
      const res = await authApi.get(`${siteConfig.GET_ADMIN_PROFILE}/${id}`);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(
        err?.response?.data?.message || "Failed to fetch admin profile"
      );
    }
  }
);

/* ================= UPDATE ADMIN PROFILE ================= */
export const updateAdminProfile = createAsyncThunk(
  "adminProfile/update",
  async (
    { id, payload }: { id: string; payload: any },
    { rejectWithValue }
  ) => {
    try {
      const res = await authApi.put(
        `${siteConfig.UPDATE_ADMIN_DETAILS}/${id}`,
        payload
      );
      return res.data;
    } catch (err: any) {
      return rejectWithValue(
        err?.response?.data?.message || "Failed to update admin profile"
      );
    }
  }
);

/* ================= STATE ================= */
interface AdminProfileState {
  data: any | null;
  loading: boolean;
  success: boolean;
  error: string | null;
}

const initialState: AdminProfileState = {
  data: null,
  loading: false,
  success: false,
  error: null,
};

/* ================= SLICE ================= */
const adminProfileSlice = createSlice({
  name: "adminProfile",
  initialState,
  reducers: {
    resetAdminProfileState: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
    },
    clearAdminProfile: (state) => {
      state.data = null;
    },
  },
  extraReducers: (builder) => {
    builder

      /* ===== GET PROFILE ===== */
      .addCase(getAdminProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAdminProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload?.data || null;
      })
      .addCase(getAdminProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      /* ===== UPDATE PROFILE ===== */
      .addCase(updateAdminProfile.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
      })
      .addCase(updateAdminProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.data = action.payload?.data || state.data;
      })
      .addCase(updateAdminProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { resetAdminProfileState, clearAdminProfile } =
  adminProfileSlice.actions;

export default adminProfileSlice.reducer;
