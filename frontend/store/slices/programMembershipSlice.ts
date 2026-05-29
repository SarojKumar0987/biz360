import { authApi } from "@/utility/axiosConfig";
import { getbusinessId, getLoginSource } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

/* ================= FETCH MEMBERS ================= */
export const getProgramMembershipDetails = createAsyncThunk(
  "programMembership/getProgramMembershipDetails",
  async (
    {
      program_id,
      page,
      per_page,
    }: { program_id: string; page?: number; per_page?: number },
    thunkAPI,
  ) => {
    try {
      const loginSource = await getLoginSource();
      const businessId = await getbusinessId();
      const endpoint =
        loginSource === "user_login"
          ? `/user/program/membership_details/${businessId}?program_id=${program_id}`
          : `/admin/program/membership_details/${program_id}`;
      const response = await authApi.get(endpoint, {
        params: { page, per_page },
      });
      return response.data;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error?.response?.data);
    }
  },
);

/* ================= SLICE ================= */
const programMembershipSlice = createSlice({
  name: "programMembership",
  initialState: {
    list: [],
    pagination: null,
    loading: false,
    error: null,
  },
  reducers: {},

  extraReducers: (builder) => {
    builder
      .addCase(getProgramMembershipDetails.pending, (state) => {
        state.loading = true;
      })
      .addCase(getProgramMembershipDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload?.data?.list || [];
        state.pagination = action.payload?.data?.pagination || null;
      })
      .addCase(getProgramMembershipDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as any;
      });
  },
});

export default programMembershipSlice.reducer;
