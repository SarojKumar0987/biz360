import { authApi } from "@/utility/axiosConfig";
import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";

interface ProgramSchemeState {
  loading: boolean;
  success: boolean;
  error: string | null;
  response: any | null;
}

const initialState: ProgramSchemeState = {
  loading: false,
  success: false,
  error: null,
  response: null,
};
export const createOrUpdateScheme: any = createAsyncThunk<
  any,
  FormData,
  { rejectValue: string }
>("programScheme/createOrUpdateScheme", async (formData, thunkAPI) => {
  try {
    const res = await authApi.post(
      "/admin/program/createschemeupdate",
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

const programSchemeSlice = createSlice({
  name: "programScheme",
  initialState,
  reducers: {
    resetSchemeState: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
      state.response = null;
    },
  },
  extraReducers: (builder) => {
    builder

      /* 🔵 PENDING */
      .addCase(createOrUpdateScheme.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
      })

      /* 🟢 SUCCESS */
      .addCase(
        createOrUpdateScheme.fulfilled,
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.success = true;
          state.response = action.payload;
        },
      )

      /* 🔴 ERROR */
      .addCase(createOrUpdateScheme.rejected, (state, action) => {
        state.loading = false;
        state.success = false;
        state.error = action.payload || "Failed to create/update scheme";
      });
  },
});

export const { resetSchemeState } = programSchemeSlice.actions;
export default programSchemeSlice.reducer;
