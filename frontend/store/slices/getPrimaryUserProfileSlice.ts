import { authApi } from "@/utility/axiosConfig";
import siteConfig, { BASE_URL, getuserId } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosError } from "axios";

// ---------------------- Types -------------------------
interface UserProfileResponse {
  status: boolean;
  message: string;
  data: any;
}

interface UserProfileState {
  loading: boolean;
  profileData: any | null;
  error: string | null;
}

// ---------------------- Initial State ------------------
const initialState: UserProfileState = {
  loading: false,
  profileData: null,
  error: null,
};

// ---------------------- Async Thunk (GET) ---------------------
export const getUserProfile = createAsyncThunk<
  UserProfileResponse,
  void,
  { rejectValue: string }
>("user/profile", async (userId, { rejectWithValue }) => {
  try {
    const response = await authApi.get(
      `${BASE_URL}${siteConfig.PRIMARY_USER_PROFILE}/${userId}`
    );

    if (response.status === 200 || response.status === 201) {
      return response.data;
    } else {
      return rejectWithValue(response.data?.message || "Failed to load profile");
    }
  } catch (err: unknown) {
    const axiosError = err as AxiosError<{ message: string }>;
    return rejectWithValue(
      axiosError.response?.data?.message || "Something went wrong"
    );
  }
});

// ---------------------- Slice --------------------------
const userProfileSlice = createSlice({
  name: "userProfile",
  initialState,
  reducers: {
    clearUserProfile: (state) => {
      state.profileData = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getUserProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getUserProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.profileData = action.payload.data; // <-- contains user object
      })
      .addCase(getUserProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Profile load failed";
      });
  },
});

export const { clearUserProfile } = userProfileSlice.actions;
export default userProfileSlice.reducer;
