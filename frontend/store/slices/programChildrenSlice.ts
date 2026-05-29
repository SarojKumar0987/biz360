import { authApi } from "@/utility/axiosConfig";
import { getbusinessId, getLoginSource } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

/* ---------------- API CALL ---------------- */
export const getProgramChildren = createAsyncThunk(
  "programChildren/getProgramChildren",
  async (params: any, thunkAPI) => {
    try {
      const { type = "SCHEME", ...queryParams } = params;
      const loginSource = await getLoginSource();
      const businessId = await getbusinessId();
      let endpoint = "";
      // const baseEndpoint =
      //   loginSource === "user_login" ? "/user/program" : "/admin/program";
      if (loginSource === "user_login") {
        endpoint =
          type === "CAMPAIGN"
            ? `/user/program/campaigns/list`
            : `/user/program/schemes/list`;
      } else {
        endpoint =
          type === "CAMPAIGN"
            ? "/admin/program/campaigns/list"
            : "/admin/program/schemes/list";
      }
      // let  endpoint =
      //   type === "CAMPAIGN"
      //     ? `${baseEndpoint}/campaigns/list/`
      //     : `${baseEndpoint}/schemes/list/`;

      const res = await authApi.get(endpoint, { params: queryParams });
      return res.data;
    } catch (err: any) {
      return thunkAPI.rejectWithValue(err.response?.data || err.message);
    }
  },
);

const initialState = {
  list: [],
  child: {},
  pagination: null,
  loading: false,
  error: null,
};

const programChildrenSlice = createSlice({
  name: "programChildren",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getProgramChildren.pending, (state) => {
        state.loading = true;
      })
      .addCase(getProgramChildren.fulfilled, (state, action) => {
        state.loading = false;

        const args = action.meta.arg;

        const isSingleFetch = args?.campaign_id || args?.scheme_id;

        if (isSingleFetch) {
          state.child =
            action.payload?.data?.campaign ||
            action.payload?.data?.scheme ||
            {};

          return;
        }

        // ⭐ LIST FETCH (TABLE)
        state.list = action.payload?.data?.list || [];
        state.pagination = action.payload?.data?.pagination || null;
      })
      .addCase(getProgramChildren.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as any;
      });
  },
});

export default programChildrenSlice.reducer;
