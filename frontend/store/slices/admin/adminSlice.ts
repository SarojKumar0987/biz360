import { authApi } from "@/utility/axiosConfig";
import siteConfig from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

/* ================= CREATE ADMIN ================= */
export const createAdmin = createAsyncThunk(
  "admin/create",
  async (payload: any, { rejectWithValue }) => {
    try {
      const res = await authApi.post(siteConfig.CREATE_NEW_ADMIN, payload);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(
        err?.response?.data?.message || "Failed to create admin"
      );
    }
  }
);

/* ================= GET ALL ADMINS ================= */
export const getAllAdmins = createAsyncThunk(
  "admin/getAll",
  async (_, { rejectWithValue }) => {
    try {
      const res = await authApi.get(siteConfig.GET_ALL_ADMIN);
      return res?.data;
    } catch (err: any) {
      return rejectWithValue(
        err?.response?.data?.message || "Failed to fetch admin list"
      );
    }
  }
);

/* ================= GET SINGLE ADMIN ================= */
export const getSingleAdmin = createAsyncThunk(
  "admin/getSingle",
  async (id: string, { rejectWithValue }) => {
    try {
      const res = await authApi.get(
        `${siteConfig.GET_SINGLE_SHOW_ADMIN}/${id}`
      );
      return res.data;
    } catch (err: any) {
      return rejectWithValue(
        err?.response?.data?.message || "Failed to fetch admin details"
      );
    }
  }
);

/* ================= UPDATE ADMIN ================= */
export const updateAdmin = createAsyncThunk(
  "admin/update",
  async (
    { id, payload }: { id: string; payload: any },
    { rejectWithValue }
  ) => {
    try {
      const res = await authApi.put(
        `${siteConfig.UPDATE_ADMIN_BY_ADMIN}/${id}`,
        payload
      );
      return res.data;
    } catch (err: any) {
      return rejectWithValue(
        err?.response?.data?.message || "Failed to update admin"
      );
    }
  }
);

/* ================= DELETE ADMIN ================= */
export const deleteAdmin = createAsyncThunk(
  "admin/delete",
  async (id: string, { rejectWithValue }) => {
    try {
      await authApi.delete(`${siteConfig.DELETE_ADMIN_BY_ADMIN}/${id}`);
      return id;
    } catch (err: any) {
      return rejectWithValue(
        err?.response?.data?.message || "Failed to delete admin"
      );
    }
  }
);

/* ================= STATE ================= */
interface AdminState {
  list: any[]; // ✅ ALWAYS ARRAY
  single: any | null;
  loading: boolean;
  success: boolean;
  error: string | null;
}

const initialState: AdminState = {
  list: [],
  single: null,
  loading: false,
  success: false,
  error: null,
};

const adminSlice = createSlice({
  name: "admin",
  initialState,
  reducers: {
    resetAdminState: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
    },
    resetSingleAdmin: (state) => {
      state.single = null;
    },
    resetAdminList: (state) => {
      state.list = [];
    },
  },
  extraReducers: (builder) => {
    builder

      /* CREATE */
      .addCase(createAdmin.pending, (state) => {
        state.loading = true;
        state.success = false;
      })
      .addCase(createAdmin.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })
      .addCase(createAdmin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      /* GET ALL */
      .addCase(getAllAdmins.pending, (state) => {
        state.loading = true;
      })
      .addCase(getAllAdmins.fulfilled, (state, action) => {
        state.loading = false;
        state.list = Array.isArray(action.payload?.data.admins)
          ? action.payload.data.admins
          : [];
      })
      .addCase(getAllAdmins.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      /* GET SINGLE */
      .addCase(getSingleAdmin.pending, (state) => {
        state.loading = true;
      })
      .addCase(getSingleAdmin.fulfilled, (state, action) => {
        state.loading = false;
        state.single = action.payload?.data || null;
      })

      /* UPDATE */
      .addCase(updateAdmin.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
      })

      /* DELETE ✅ */
      .addCase(deleteAdmin.pending, (state) => {
        state.loading = true;
      })
      .addCase(deleteAdmin.fulfilled, (state, action) => {
        state.loading = false;
        state.list = state.list.filter(
          (item: any) => item._id !== action.payload
        );
      })
      .addCase(deleteAdmin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { resetAdminState, resetAdminList, resetSingleAdmin } =
  adminSlice.actions;

export default adminSlice.reducer;
