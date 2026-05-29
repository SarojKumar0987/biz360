import { authApi } from "@/utility/axiosConfig";
import siteConfig, { prepareFile } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

export const updateIndustryProfile = createAsyncThunk(
  "industryProfile/update",
  async (
    { business_id, industry_type, business_logo }: any,
    { rejectWithValue },
  ) => {
    try {
      const formData = new FormData();

      formData.append("business_id", business_id);
      formData.append("industry_type", industry_type);

      const logoFile = await prepareFile(business_logo);
      if (logoFile) {
        formData.append("business_logo", logoFile as any);
      }

      const response = await authApi.post(
        `${siteConfig.INDUSTRY_PROFILE}/${business_id}`,
        formData,
      );

      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

// ---------------- SLICE ----------------
const industryProfileSlice = createSlice({
  name: "industryProfile",
  initialState: {
    loading: false,
    data: null,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(updateIndustryProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateIndustryProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(updateIndustryProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as any;
      });
  },
});

export default industryProfileSlice.reducer;
