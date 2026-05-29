import { authApi } from "@/utility/axiosConfig";
import siteConfig from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

// ---------------------- Thunk ----------------------
export const postBusinessUserSkip = createAsyncThunk(
  "businessUserSkip/postBusinessUserSkip",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await authApi.post(
        `${siteConfig.BUSINESS_USER_SKIP}/${id}`
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data || "User Skip API error");
    }
  }
);

// ---------------------- Slice ----------------------
const businessUserSkipSlice = createSlice({
  name: "businessUserSkip",
  initialState: {
    loading: false,
    data: null as any,
    error: null as any,
  },
  reducers: {},

  extraReducers: (builder) => {
    builder
      .addCase(postBusinessUserSkip.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(postBusinessUserSkip.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(postBusinessUserSkip.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as any;
      });
  },
});

export default businessUserSkipSlice.reducer;
