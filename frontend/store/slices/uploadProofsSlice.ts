import { authApi } from "@/utility/axiosConfig";
import siteConfig, { prepareFile } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

// ------------------ API ------------------
export const uploadProofs = createAsyncThunk(
  "uploadProofs",
  async (
    { business_id, gst_proof, account_proof, remarks }: any,
    { rejectWithValue },
  ) => {
    try {
      const formData = new FormData();

      formData.append("business_id", business_id);
      formData.append("remarks", remarks || "");

      const gstFile = await prepareFile(gst_proof);
      const bankFile = await prepareFile(account_proof);

      if (gstFile) {
        formData.append("gst_proof", gstFile as any);
      }

      if (bankFile) {
        formData.append("account_proof", bankFile as any);
      }

      // ❗ DO NOT set Content-Type manually
      const response = await authApi.post(
        `${siteConfig.UPLOAD_DOCUMENT_MANUALLY}/${business_id}`,
        formData,
      );

      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

// ------------------ SLICE ------------------
const uploadProofsSlice = createSlice({
  name: "uploadProofs",
  initialState: {
    loading: false,
    data: null,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(uploadProofs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(uploadProofs.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(uploadProofs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as any;
      });
  },
});

export default uploadProofsSlice.reducer;
