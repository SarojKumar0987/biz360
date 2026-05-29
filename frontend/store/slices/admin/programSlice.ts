import { authApi } from "@/utility/axiosConfig";
import {
  getAnchorData,
  getbusinessId,
  getLoginSource,
} from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

/* ================= TYPES ================= */

interface GetAllProgramParams {
  page?: number;
  perPage?: number;
  search?: string;
  status?: string;
  visibility?: string;
  program_type?: string;
}

interface ProgramState {
  loading: boolean;
  error: string | null;
  list: any[];
  pagination: any | null;
  singleProgram: any | null;
}

const initialState: ProgramState = {
  loading: false,
  error: null,
  list: [],
  pagination: null,
  singleProgram: null,
};

export const createProgram = createAsyncThunk<
  any,
  FormData,
  { rejectValue: string }
>("program/create", async (payload, { rejectWithValue }) => {
  try {
    const res = await authApi.post("/admin/program/create", payload);
    return res.data;
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || "Failed to create program",
    );
  }
});

/* ---------- HELPERS ---------- */
const hasAnyFilterExceptPagination = (params?: GetAllProgramParams) => {
  if (!params) return false;

  const { page, perPage, ...filters } = params;

  const cleanedFilters = Object.fromEntries(
    Object.entries(filters).filter(([_, v]) => v !== undefined && v !== ""),
  );

  return Object.keys(cleanedFilters).length > 0;
};

/* ---------- GET ALL PROGRAMS ---------- */
export const getAllProgram: any = createAsyncThunk<
  any,
  GetAllProgramParams | undefined,
  { rejectValue: string }
>("program/getAll", async (params, { rejectWithValue }) => {
  try {
    const loginSource = await getLoginSource();
    const businessId = await getbusinessId();
    const anchorData = await getAnchorData();
    const is_anchor = anchorData && JSON.parse(anchorData)?.is_anchor;

    const endpoint =
      loginSource === "user_login"
        ? `/user/program/all_details/${businessId}`
        : "/admin/program/all_details";

    let finalParams: any = { ...params };
    if (loginSource === "user_login") {
      const hasFilters = hasAnyFilterExceptPagination(finalParams);
      if (
        finalParams?.search &&
        finalParams.search.trim() !== "" &&
        !is_anchor
      ) {
        delete finalParams.program_type;
      } else if (finalParams?.program_type) {
      } else if (hasFilters) {
        delete finalParams.program_type;
      } else {
        finalParams.program_type = "MARKETPLACE";
      }
    }

    const { data } = await authApi.get(endpoint, { params: finalParams });
    return data;
  } catch (error: unknown) {
    const message =
      (error as any)?.response?.data?.message || "Failed to fetch programs";
    return rejectWithValue(message);
  }
});

/* ---------- GET SINGLE PROGRAM ---------- */
export const getSingleProgram = createAsyncThunk<
  any,
  string,
  { rejectValue: string }
>("program/getSingle", async (id, { rejectWithValue }) => {
  try {
    const loginSource = await getLoginSource();
    const businessId = await getbusinessId();
    const endpoint =
      loginSource === "user_login"
        ? `/user/program/all_details/${businessId}?program_id=${id}`
        : `/admin/program/all_details/${id}`;
    const res = await authApi.get(`${endpoint}`);
    return res?.data?.data?.program;
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || "Failed to fetch program",
    );
  }
});

/* ---------- UPDATE PROGRAM ---------- */
export const updateProgram = createAsyncThunk<
  any,
  { id: string; payload: FormData },
  { rejectValue: string }
>("program/update", async ({ id, payload }, { rejectWithValue }) => {
  try {
    const loginSource = await getLoginSource();
    let finalPayload = payload;

    if (loginSource === "user_login") {
      const businessId = await getbusinessId();

      if (businessId) {
        finalPayload.append("business_id", businessId);
      }
    }
    const endpoint =
      loginSource === "user_login"
        ? `/user/program/update/${id}`
        : `/admin/program/update/${id}`;
    const res = await authApi.post(endpoint, finalPayload);
    return res.data;
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || "Failed to update program",
    );
  }
});

/* ================= SLICE ================= */

const programSlice = createSlice({
  name: "program",
  initialState,
  reducers: {
    resetSingleProgram(state) {
      state.singleProgram = null;
      state.error = null;
    },
    clearProgramError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder

      /* ---------- CREATE ---------- */
      .addCase(createProgram.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createProgram.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(createProgram.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || null;
      })

      /* ---------- GET ALL ---------- */
      .addCase(getAllProgram.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllProgram.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload?.data?.list || [];
        state.pagination = action.payload?.data?.pagination || null;
      })
      .addCase(getAllProgram.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || null;
      })

      /* ---------- GET SINGLE ---------- */
      .addCase(getSingleProgram.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getSingleProgram.fulfilled, (state, action) => {
        state.loading = false;
        state.singleProgram = action.payload?.data || action.payload;
      })
      .addCase(getSingleProgram.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || null;
      })

      /* ---------- UPDATE ---------- */
      .addCase(updateProgram.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProgram.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(updateProgram.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || null;
      });
  },
});

export const { resetSingleProgram, clearProgramError } = programSlice.actions;
export default programSlice.reducer;
