import { authApi } from "@/utility/axiosConfig";
import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";

/* ================= STATE ================= */

interface ProgramCampaignState {
  loading: boolean;
  success: boolean;
  error: string | null;
  response: any | null;
}

const initialState: ProgramCampaignState = {
  loading: false,
  success: false,
  error: null,
  response: null,
};

/* ================= API THUNK ================= */

export const createOrUpdateCampaign: any = createAsyncThunk<
  any,
  FormData,
  { rejectValue: string }
>("programCampaign/createOrUpdateCampaign", async (formData, thunkAPI) => {
  try {
    const res = await authApi.post(
      "/admin/program/createcampaignupdate",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );

    return res.data;
  } catch (err: any) {
    const message =
      err?.response?.data?.message ||
      err?.response?.data ||
      err.message ||
      "Something went wrong";

    return thunkAPI.rejectWithValue(message);
  }
});

/* ================= SLICE ================= */

const programCampaignSlice = createSlice({
  name: "programCampaign",
  initialState,
  reducers: {
    resetCampaignState: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
      state.response = null;
    },
  },
  extraReducers: (builder) => {
    builder

      /* 🔵 PENDING */
      .addCase(createOrUpdateCampaign.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
      })

      /* 🟢 SUCCESS */
      .addCase(
        createOrUpdateCampaign.fulfilled,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.success = true;
          state.response = action.payload;
        },
      )

      /* 🔴 ERROR */
      .addCase(createOrUpdateCampaign.rejected, (state, action) => {
        state.loading = false;
        state.success = false;
        state.error = action.payload || "Failed to create/update campaign";
      });
  },
});

export const { resetCampaignState } = programCampaignSlice.actions;
export default programCampaignSlice.reducer;
