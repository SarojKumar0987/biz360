import { authApi } from "@/utility/axiosConfig";
import siteConfig from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

export const postCallback = createAsyncThunk(
  "callback/postCallback",
  async (
    { id, payload }: { id: string; payload: any; },
    { rejectWithValue }
  ) => {
    try {
      
      const response = await authApi.post(
        `${siteConfig.GET_CALLBACK}/${id}`,
        payload
      );

      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data || "Callback API error"
      );
    }
  }
);

const callbackSlice = createSlice({
  name: "callback",
  initialState: {
    loading: false,
    data: null as any,
    error: null as any,
  },
  reducers: {},

  extraReducers: (builder) => {
    builder
      .addCase(postCallback.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(postCallback.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(postCallback.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as any;
      });
  },
});

export default callbackSlice.reducer;
