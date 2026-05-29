import { authApi } from "@/utility/axiosConfig";
import siteConfig, { BASE_URL, getGSTId } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosError } from "axios";

// ---------------------- Types -------------------------

interface GSTDataResponse {
  status: boolean;
  message: string;
  data: {
    gst: {
      "Gst Id": string;
      "Trade name": string;
      "Legal name": string;
      "Business Type": string[];
      "Consitution Type": string;
      Status: string;
      registered_address: string;
      Registration: string;
    };
  };
}

interface GSTProfileState {
  loading: boolean;
  gstProfileData: GSTDataResponse["data"]["gst"] | null;
  error: string | null;
}

// ---------------------- Initial State ------------------

const initialState: GSTProfileState = {
  loading: false,
  gstProfileData: null,
  error: null,
};

// ---------------------- Async Thunk (GET) ---------------------

export const getGSTProfileData = createAsyncThunk<
  GSTDataResponse,
  void,
  { rejectValue: string }
>("gst/profileData", async (_, { rejectWithValue }) => {
  try {
    const gstId = await getGSTId();

    if (!gstId) {
      return rejectWithValue("GST ID not found");
    }

    const response = await authApi.get(
      `${BASE_URL}${siteConfig.GET_GST_PROFILE_DATA}/${gstId}`
    );

    if (response.status === 200 || response.status === 201) {
      return response.data;
    } else {
      return rejectWithValue(response.data?.message || "Failed to load GST data");
    }
  } catch (err: unknown) {
    const axiosError = err as AxiosError<{ message: string }>;
    return rejectWithValue(
      axiosError.response?.data?.message || "Something went wrong"
    );
  }
});

// ---------------------- Slice --------------------------

const gstProfileDataSlice = createSlice({
  name: "gstProfileData",
  initialState,
  reducers: {
    clearGSTProfileData: (state) => {
      state.gstProfileData = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getGSTProfileData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getGSTProfileData.fulfilled, (state, action) => {
        state.loading = false;
        state.gstProfileData = action.payload.data.gst;
      })
      .addCase(getGSTProfileData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to fetch GST profile";
      });
  },
});

export const { clearGSTProfileData } = gstProfileDataSlice.actions;
export default gstProfileDataSlice.reducer;
