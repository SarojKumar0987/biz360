import { authApi } from "@/utility/axiosConfig";
import { getLoginSource } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

export interface Lender {
  id: string;
  lender_name: string;
  lender_code: string;
  status: string;
}

interface LenderState {
  list: Lender[];
  loading: boolean;
  error: string | null;
}

const initialState: LenderState = {
  list: [],
  loading: false,
  error: null,
};

export const getAllLenders: any = createAsyncThunk(
  "lenders/getAllLenders",
  async (_, { rejectWithValue }) => {
    try {
      const loginSource = await getLoginSource();
      const endpoint = loginSource === "user_login" ? "user" : "admin";
      const res = await authApi.get(`/${endpoint}/lenders/list`);
      return res.data?.data || [];
    } catch (err: any) {
      return rejectWithValue(
        err?.response?.data?.message || "Failed to fetch lenders",
      );
    }
  },
);

const lenderSlice = createSlice({
  name: "lenders",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getAllLenders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllLenders.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(getAllLenders.rejected, (state, action: any) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default lenderSlice.reducer;
