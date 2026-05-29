import { authApi } from "@/utility/axiosConfig";
import siteConfig, { BASE_URL } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosError } from "axios";

// ---------------------- Types ----------------------
interface AaGeneratePayload {
  business_id: string;
  aa_name: string;
  phone: string;
  institution_id: string | any;
  return_url: string;
}

interface AaGenerateResponse {
  status: boolean;
  message: string;
  data: any;
}

interface AaGenerateState {
  loading: boolean;
  data: any | null;
  error: string | null;
}

// ---------------------- Initial State ----------------------
const initialState: AaGenerateState = {
  loading: false,
  data: null,
  error: null,
};

// ---------------------- Async Thunk ----------------------
export const aaGenerateUrl = createAsyncThunk<
  AaGenerateResponse,
  AaGeneratePayload,
  { rejectValue: string }
>("aa/generateUrl", async (payload, { rejectWithValue }) => {
  try {
    const response = await authApi.post(
      `${BASE_URL}${siteConfig.AA_GENERATE_URL}/${payload.business_id}`,
      payload,
    );

    if (response.status === 200 || response.status === 201) {
      return response.data as AaGenerateResponse;
    } else {
      return rejectWithValue(
        response.data?.message || "Failed to generate AA URL",
      );
    }
  } catch (err: unknown) {
    const axiosError = err as AxiosError<{ message: string }>;
    return rejectWithValue(
      axiosError.response?.data?.message || "Something went wrong",
    );
  }
});

// ---------------------- Slice ----------------------
const aaGenerateUrlSlice = createSlice({
  name: "aaGenerateUrl",
  initialState,
  reducers: {
    clearAaData: (state) => {
      state.data = null;
    },
    clearAaError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(aaGenerateUrl.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(aaGenerateUrl.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload.data;
      })
      .addCase(aaGenerateUrl.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Something went wrong";
      });
  },
});

export const { clearAaData, clearAaError } = aaGenerateUrlSlice.actions;
export default aaGenerateUrlSlice.reducer;
