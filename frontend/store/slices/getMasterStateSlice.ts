import { authApi } from "@/utility/axiosConfig";
import siteConfig, { BASE_URL } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosError } from "axios";

// ---------------------- Types -------------------------
export interface StateMaster {
  state_code: string;
  state_name: string;
}

interface GetAllStateResponse {
  status: boolean;
  message: string;
  data: StateMaster[];
}

interface GetAllStateState {
  loading: boolean;
  states: StateMaster[];
  error: string | null;
}

// ---------------------- Initial State ------------------
const initialState: GetAllStateState = {
  loading: false,
  states: [],
  error: null,
};

// ---------------------- Async Thunk ---------------------
export const getAllState = createAsyncThunk<
  GetAllStateResponse,
  void,
  { rejectValue: string }
>("state/getAllState", async (_, { rejectWithValue }) => {
  try {
    const response = await authApi.get(
      `${BASE_URL}${siteConfig.GET_ALL_STATE}`
    );

    if (response.status === 200) {
      return response.data;
    } else {
      return rejectWithValue(
        response.data?.message || "Failed to fetch states"
      );
    }
  } catch (err: unknown) {
    const axiosError = err as AxiosError<{ message: string }>;
    return rejectWithValue(
      axiosError.response?.data?.message || "Something went wrong"
    );
  }
});

// ---------------------- Slice --------------------------
const getAllStateSlice = createSlice({
  name: "getAllState",
  initialState,
  reducers: {
    clearStates: (state) => {
      state.states = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAllState.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllState.fulfilled, (state, action) => {
        state.loading = false;
        state.states = action.payload.data;
      })
      .addCase(getAllState.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to fetch states";
      });
  },
});

// ---------------------- Exports ------------------------
export const { clearStates } = getAllStateSlice.actions;
export default getAllStateSlice.reducer;
