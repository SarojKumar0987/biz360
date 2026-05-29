import { authApi } from "@/utility/axiosConfig";
import siteConfig, { BASE_URL } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosError } from "axios";

interface VerifyAccountPayload {
  business_id: string;
  account_no_full: string;
}

interface VerifyAccountResponse {
  status: boolean;
  message: string;
  data: any;
}

interface VerifyAccountState {
  loading: boolean;
  verifyData: any | null;
  error: string | null;
}

const initialState: VerifyAccountState = {
  loading: false,
  verifyData: null,
  error: null,
};

export const verifyAccount: any = createAsyncThunk<
  VerifyAccountResponse,
  VerifyAccountPayload,
  { rejectValue: string }
>("business/verifyAccount", async (payload, { rejectWithValue }) => {
  try {
    const response = await authApi.post(
      `${BASE_URL}${siteConfig.VERIFY_ACCOUNT}/${payload.business_id}`,
      payload,
    );

    if (response.status === 200 || response.status === 201) {
      return response.data;
    } else {
      return rejectWithValue(
        response.data?.message || "Account Verification Failed",
      );
    }
  } catch (err: unknown) {
    const axiosError = err as AxiosError<{ message: string }>;
    return rejectWithValue(
      axiosError.response?.data?.message ||
        "Something went wrong during verification",
    );
  }
});

const verifyAccountSlice = createSlice({
  name: "verifyAccount",
  initialState,
  reducers: {
    clearVerifyData: (state) => {
      state.verifyData = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(verifyAccount.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(verifyAccount.fulfilled, (state, action) => {
        console.log("Verify Account Response:", action);
        state.loading = false;
        state.verifyData = action.payload.data;
      })

      .addCase(verifyAccount.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Account Verification Failed";
      });
  },
});

export const { clearVerifyData } = verifyAccountSlice.actions;
export default verifyAccountSlice.reducer;
