import { authApi } from "@/utility/axiosConfig";
import siteConfig, { BASE_URL } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosError } from "axios";

// ---------------------- Types -------------------------
interface BusinessProfile {
  business_logo_url: string | null;
  business_id: string;
  b2b_id: string | null;
  user_id: string;
  business_name: string;
  trade_name: string;
  business_logo: string | null;
  gstin: string;
  sector: string;
  profile_status: string;
  industry_type: string | null;
  product_preference: string | null;
  onboarded_as: string | null;
  primary_address: string;
  primary_email: string;
  bank_linked_mobile: number;
  primary_bank_name: string | null;
  primary_bank_ifsc: string | null;
  primary_bank_account_no: string | null;
  primary_bank_account_type: string | null;
  verified: boolean;
  contact_person: string | null;
  gst_proof: string | null;
  account_proof: string | null;
  remarks: string | null;
  created_at: string;
  updated_at: string;
}

interface BusinessDataResponse {
  status: boolean;
  message: string;
  data: {
    profile: BusinessProfile;
  };
}

interface BusinessDataState {
  loading: boolean;
  status: boolean | null;
  message: string | null;
  profile: BusinessProfile | null;
  error: string | null;
}

// ---------------------- Initial State ------------------
const initialState: BusinessDataState = {
  loading: false,
  status: null,
  message: null,
  profile: null,
  error: null,
};

// ---------------------- Async Thunk ---------------------
export const getBusinessDataByBusinessId: any = createAsyncThunk<
  BusinessDataResponse,
  string,
  { rejectValue: string }
>("business/getDataByBusinessId", async (businessId, { rejectWithValue }) => {
  try {
    const response = await authApi.get(
      `${BASE_URL}${siteConfig.GET_BUSINESS_DATA_BY_BUSINESS_ID}/${businessId}`,
    );

    if (response.status === 200 || response.status === 201) {
      return response.data;
    }

    return rejectWithValue(
      response.data?.message || "Failed to fetch business profile",
    );
  } catch (err: unknown) {
    const axiosError = err as AxiosError<{ message: string }>;
    return rejectWithValue(
      axiosError.response?.data?.message || "Something went wrong",
    );
  }
});

// ---------------------- Slice ---------------------------
const getBusinessDataByBusinessIdSlice = createSlice({
  name: "businessDataByBusinessId",
  initialState,
  reducers: {
    clearBusinessData: (state) => {
      state.loading = false;
      state.status = null;
      state.message = null;
      state.profile = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getBusinessDataByBusinessId.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getBusinessDataByBusinessId.fulfilled, (state, action) => {
        state.loading = false;
        state.status = action.payload.status;
        state.message = action.payload.message;
        state.profile = action.payload.data.profile;
      })
      .addCase(getBusinessDataByBusinessId.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Business data fetch failed";
      });
  },
});

export const { clearBusinessData } = getBusinessDataByBusinessIdSlice.actions;

export default getBusinessDataByBusinessIdSlice.reducer;
