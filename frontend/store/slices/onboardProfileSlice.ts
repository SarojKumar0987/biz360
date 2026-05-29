import { authApi } from "@/utility/axiosConfig";
import siteConfig, { BASE_URL } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosError } from "axios";

export const getOnboardProfileDetails = createAsyncThunk<
  any,
  string,
  { rejectValue: string }
>("onboard/getProfile", async (id, { rejectWithValue }) => {
  try {
    const URL = `${BASE_URL}${siteConfig.ONBOARD_PROFILE_DETAILS}/${id}`;
    const response = await authApi.get(URL);

    if (response.status === 200 || response.status === 201) {
      return response.data?.data;
    } else {
      return rejectWithValue(response.data?.message || "Failed");
    }
  } catch (err: unknown) {
    const axiosError = err as AxiosError<{ message: string }>;
    return rejectWithValue(
      axiosError.response?.data?.message || "Something went wrong"
    );
  }
});

const onboardProfileSlice = createSlice({
  name: "onboardProfile",
  initialState: {
    loading: false,
    data: null as any | null,
    error: null as any | null,
  },
  reducers: {
    clearGstProfileState: (state) => {
      state.loading = false;
      state.data = null;
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(getOnboardProfileDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getOnboardProfileDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(getOnboardProfileDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as any;
      });
  },
});

export const { clearGstProfileState } = onboardProfileSlice.actions;
export default onboardProfileSlice.reducer;
