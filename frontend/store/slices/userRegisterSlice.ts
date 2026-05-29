import { authApi } from "@/utility/axiosConfig";
import siteConfig, { BASE_URL, getuserId } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosError } from "axios";

// ---------------------- Types ----------------------
interface RegisterPayload {
  name: string;
  mobile: string;
  email: string;
  password: string;
  user_name: string;
}

interface RegisterResponse {
  status: boolean;
  message: string;
  data: {
    user_id: string;
    name: string;
    mobile: string;
    email: string;
    user_name: string;
  };
}

interface RegisterState {
  loading: boolean;
  regUser: any | null;
  error: string | null;
}

// ---------------------- Initial State ----------------------
const initialState: RegisterState = {
  loading: false,
  regUser: null,
  error: null,
};

// ---------------------- Async Thunk: User Register ----------------------
export const userRegister = createAsyncThunk<
  RegisterResponse,
  RegisterPayload,
  { rejectValue: string }
>("auth/userRegister", async (payload, { rejectWithValue }) => {
  try {
    const userId = getuserId();
    const response = await authApi.post(
      `${BASE_URL}${siteConfig.USER_REGISTER}/${await userId}`,
      payload
    );

    if (response.status === 200 || response.status === 201) {
      return response.data as RegisterResponse;
    } else {
      return rejectWithValue(response.data?.message || "Register failed");
    }
  } catch (err: unknown) {
    const axiosError = err as AxiosError<{ message: string }>;
    return rejectWithValue(
      axiosError.response?.data?.message || "Something went wrong"
    );
  }
});

// ---------------------- Slice ----------------------
const userRegisterSlice = createSlice({
  name: "userRegister",
  initialState,
  reducers: {
    clearRegisterData: (state) => {
      state.regUser = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(userRegister.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(userRegister.fulfilled, (state, action) => {
        state.loading = false;
        state.regUser = action.payload.data;
      })
      .addCase(userRegister.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Something went wrong";
      });
  },
});

export const { clearRegisterData, clearError } = userRegisterSlice.actions;
export default userRegisterSlice.reducer;
