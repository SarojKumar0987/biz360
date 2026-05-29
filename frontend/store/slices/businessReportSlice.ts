import { authApi } from "@/utility/axiosConfig";
import siteConfig from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

// ---------------------- ASYNC THUNK ----------------------
export const getBusinessReport = createAsyncThunk(
  "businessReport/postBusinessReport",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await authApi.get(`${siteConfig.BUSINESS_REPORT}/${id}`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data || "Business Report API error"
      );
    }
  }
);

// ---------------------- SLICE ----------------------
const businessReportSlice = createSlice({
  name: "businessReport",
  initialState: {
    loading: false,
    data: null as any,
    error: null as any,
  },
  reducers: {},

  extraReducers: (builder) => {
    builder
      .addCase(getBusinessReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(getBusinessReport.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })

      .addCase(getBusinessReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as any;
      });
  },
});

export default businessReportSlice.reducer;
