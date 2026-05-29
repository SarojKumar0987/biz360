// src/store/slices/admin/businessProfileSlice.ts
import { authApi } from "@/utility/axiosConfig";
import { getLoginSource } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

export const fetchBusinessProfiles = createAsyncThunk(
  "businessProfile/fetch",
  async (search: string = "") => {
    const loginSource = await getLoginSource();
    const endpoint = loginSource === "user_login" ? "user" : "admin";

    const res = await authApi.get(
      `/${endpoint}/program/business_profile/?search=${search}`,
    );

    if (res.data?.data) {
      return res.data?.data?.profiles?.map((item: any) => ({
        label: item?.business_name || item?.name,
        value: item?.business_id,
      }));
    }
  },
);

const businessProfileSlice = createSlice({
  name: "businessProfile",
  initialState: {
    loading: false,
    options: [] as { label: string; value: string }[],
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchBusinessProfiles.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchBusinessProfiles.fulfilled, (state, action) => {
        state.loading = false;
        state.options = action.payload || [];
      })
      .addCase(fetchBusinessProfiles.rejected, (state) => {
        state.loading = false;
      });
  },
});

export default businessProfileSlice.reducer;
