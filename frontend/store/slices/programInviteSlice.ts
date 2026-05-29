import { authApi } from "@/utility/axiosConfig";
import { getbusinessId, getLoginSource } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

/* ================= TYPES ================= */

export interface InviteProgramPayload {
  program_id: string;
  email: string;
  phone: string;
  created_by: string;
  expiry_date: string;
  max_usage: number;
  auto_approve: boolean;
  status: string;
}

interface Pagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

interface InviteState {
  loading: boolean;
  listLoading: boolean;
  error: string | null;
  successMessage: string | null;
  inviteList: any[];
  pagination: Pagination | null;
}

const initialState: InviteState = {
  loading: false,
  listLoading: false,
  error: null,
  successMessage: null,
  inviteList: [],
  pagination: null,
};

/* ================= API CALLS ================= */

/* 🔹 POST : Invite Program */
export const inviteUsearInProgram = createAsyncThunk(
  "programInvite/inviteProgram",
  async (payload: InviteProgramPayload, { rejectWithValue }) => {
    try {
      const loginSource = await getLoginSource();
      const endpoint =
        loginSource === "user_login"
          ? `/user/program/invite_user`
          : `/admin/program/invite_user`;
      const response = await authApi.post(endpoint, payload);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data?.message || "Invite failed");
    }
  },
);

/* 🔹 GET : Invite List */
export const fetchInviteList = createAsyncThunk(
  "programInvite/fetchInviteList",
  async (
    {
      program_id,
      params,
    }: {
      program_id: string;
      params?: any;
    },
    thunkAPI,
  ) => {
    try {
      const loginSource = await getLoginSource();
      const businessId = await getbusinessId();
      const endpoint =
        loginSource === "user_login"
          ? `/user/program/invite_list/${businessId}`
          : `/admin/program/invite_list/${program_id}`;
      const response = await authApi.get(endpoint, { params });

      return response.data;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error?.response?.data);
    }
  },
);

/* ================= SLICE ================= */

const programInviteSlice = createSlice({
  name: "programInvite",
  initialState,
  reducers: {
    clearInviteState: (state) => {
      state.error = null;
      state.successMessage = null;
    },
  },
  extraReducers: (builder) => {
    builder

      /* Invite Program */
      .addCase(inviteUsearInProgram.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(inviteUsearInProgram.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage =
          action.payload?.message || "Invite sent successfully";
      })
      .addCase(inviteUsearInProgram.rejected, (state, action: any) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* Invite List */
      .addCase(fetchInviteList.pending, (state) => {
        state.listLoading = true;
        state.error = null;
      })
      .addCase(fetchInviteList.fulfilled, (state, action) => {
        state.listLoading = false;

        state.inviteList = action.payload?.data?.list || [];
        state.pagination = action.payload?.data?.pagination || null;
      })
      .addCase(fetchInviteList.rejected, (state, action: any) => {
        state.listLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearInviteState } = programInviteSlice.actions;
export default programInviteSlice.reducer;
