import { authApi } from "@/utility/axiosConfig";
import siteConfig, { BASE_URL } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosError } from "axios";

// ---------------------- Types -------------------------

export interface Institution {
  id: number;
  name: string;
  inst_type: string;
  form26as_enabled: boolean;
}

// ---------------------- API Response -------------------

interface GetAllInstitutionResponse {
  status: boolean;
  message: string;
  data: {
    data: {
      status: string;
      data: Institution[];
    };
  };
}

// ---------------------- State --------------------------

interface GetAllInstitutionState {
  loading: boolean;
  institutions: Institution[];
  error: string | null;
}

// ---------------------- Initial State ------------------

const initialState: GetAllInstitutionState = {
  loading: false,
  institutions: [],
  error: null,
};

// ---------------------- Async Thunk ---------------------

export const getAllInstitution = createAsyncThunk<
  GetAllInstitutionResponse,
  void,
  { rejectValue: string }
>("institution/getAll", async (_, { rejectWithValue }) => {
  try {
    const response = await authApi.get(
      `${BASE_URL}${siteConfig.GET_ALL_INSTITUTION}`
    );

    if (response.status === 200 || response.status === 201) {
      return response.data;
    }

    return rejectWithValue(
      response.data?.message || "Failed to fetch institutions"
    );
  } catch (err: unknown) {
    const axiosError = err as AxiosError<{ message: string }>;
    return rejectWithValue(
      axiosError.response?.data?.message || "Something went wrong"
    );
  }
});

// ---------------------- Slice --------------------------

const getAllInstitutionSlice = createSlice({
  name: "getAllInstitution",
  initialState,
  reducers: {
    clearInstitutions: (state) => {
      state.institutions = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAllInstitution.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllInstitution.fulfilled, (state, action) => {
        state.loading = false;
        state.institutions =
          action.payload.data.data.data; // 👈 nested structure handled
      })
      .addCase(getAllInstitution.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload ?? "Failed to fetch institutions";
      });
  },
});

// ---------------------- Exports ------------------------

export const { clearInstitutions } =
  getAllInstitutionSlice.actions;

export default getAllInstitutionSlice.reducer;
