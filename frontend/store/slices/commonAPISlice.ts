import { authApi } from "@/utility/axiosConfig";
import { BASE_URL } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

export interface ApiRequestPayload {
  method: "GET" | "POST" | "PUT" | "DELETE" | "POST_FORMDATA" | "PUT_FORMDATA";
  endpoint: string;
  payload?: any;
}

export interface ApiSuccessResponse<T = any> {
  status: boolean;
  message: string;
  data?: T;
}

export interface ApiErrorResponse {
  status: boolean;
  message: string;
}

type ThunkConfig = {
  rejectValue: ApiErrorResponse;
};

/* -------------------------------------------------------------------------- */
/*                               COMMON API THUNK                             */
/* -------------------------------------------------------------------------- */

export const callCommonApi = createAsyncThunk<
  ApiSuccessResponse,
  ApiRequestPayload,
  ThunkConfig
>(
  "commonApi/request",
  async ({ method, endpoint, payload }, { rejectWithValue }) => {
    try {
      let response;

      switch (method) {
        case "GET":
          response = await authApi.get(`${BASE_URL}${endpoint}`);
          break;

        case "POST":
          response = await authApi.post(`${BASE_URL}${endpoint}`, payload);
          break;

        case "PUT":
          response = await authApi.put(`${BASE_URL}${endpoint}`, payload);
          break;

        case "DELETE":
          response = await authApi.delete(`${BASE_URL}${endpoint}`, {
            data: payload,
          });
          break;

        case "POST_FORMDATA":
          response = await authApi.post(`${BASE_URL}${endpoint}`, payload, {
            headers: { "Content-Type": "multipart/form-data" },
          });
          break;

        case "PUT_FORMDATA":
          response = await authApi.put(`${BASE_URL}${endpoint}`, payload, {
            headers: { "Content-Type": "multipart/form-data" },
          });
          break;

        default:
          throw new Error("Invalid API method");
      }

      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data || {
          status: false,
          message: error?.message,
        },
      );
    }
  },
);

/* -------------------------------------------------------------------------- */
/*                                   SLICE                                    */
/* -------------------------------------------------------------------------- */

interface CommonApiState {
  loading: boolean;
  data: ApiSuccessResponse | null;
  error: ApiErrorResponse | null;
}

const initialState: CommonApiState = {
  loading: false,
  data: null,
  error: null,
};

const commonApiSlice = createSlice({
  name: "commonApi",
  initialState,
  reducers: {
    resetCommonApiState: (state) => {
      state.loading = false;
      state.data = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(callCommonApi.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(callCommonApi.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
        // state.status = action.payload.status;
        // state.message = action.payload.message;
        // state.data = action.payload.data;
      })
      .addCase(callCommonApi.rejected, (state, action) => {
        state.loading = false;
        if (action.payload) {
          state.error = action.payload;
        }
      });
  },
});

/* -------------------------------------------------------------------------- */
/*                                   EXPORTS                                  */
/* -------------------------------------------------------------------------- */

export const { resetCommonApiState } = commonApiSlice.actions;

export default commonApiSlice.reducer;
