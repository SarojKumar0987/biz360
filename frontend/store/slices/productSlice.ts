import { authApi } from "@/utility/axiosConfig";
import { getbusinessId, getLoginSource } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

/* ================= TYPES ================= */

interface GetAllItemParams {
  page?: number;
  perPage?: number;
  search?: string;
  status?: string;
  item_type?: string;
  category?: string;
}

interface ItemState {
  loading: boolean;
  error: string | null;
  list: any[];
  pagination: any | null;
  singleItem: any | null;
}

const initialState: ItemState = {
  loading: false,
  error: null,
  list: [],
  pagination: null,
  singleItem: null,
};

/* ---------- HELPERS ---------- */
const hasAnyFilterExceptPagination = (params?: GetAllItemParams) => {
  if (!params) return false;

  const { page, perPage, ...filters } = params;

  const cleanedFilters = Object.fromEntries(
    Object.entries(filters).filter(([_, v]) => v !== undefined && v !== ""),
  );

  return Object.keys(cleanedFilters).length > 0;
};

/* ---------- CREATE Product ---------- */
export const createProduct = createAsyncThunk<
  any,
  FormData,
  { rejectValue: string }
>("item/create", async (payload, { rejectWithValue }) => {
  try {
    const loginSource = await getLoginSource();

    // Using your specific endpoint for user_login, falling back to a standard admin route if admin
    const endpoint =
      loginSource === "user_login"
        ? "/user/product/productcreate"
        : "/admin/product/create";

    const res = await authApi.post(endpoint, payload);
    return res.data;
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || "Failed to create item",
    );
  }
});

/* ---------- GET ALL Products ---------- */
export const getAllProducts: any = createAsyncThunk<
  any,
  GetAllItemParams | undefined,
  { rejectValue: string }
>("item/getAll", async (params, { rejectWithValue }) => {
  try {
    const loginSource = await getLoginSource();
    const businessId = await getbusinessId();

    const endpoint =
      loginSource === "user_login"
        ? `/user/product/productlisting/${businessId}`
        : "/admin/product/productlisting";

    let finalParams: any = { ...params };

    // (Optional) Add any specific query param logic here similarly to program_type if needed
    // if (loginSource === "user_login") {
    //   const hasFilters = hasAnyFilterExceptPagination(finalParams);
    //   // Add specific filter logic here
    // }

    const { data } = await authApi.get(endpoint, { params: finalParams });
    return data;
  } catch (error: unknown) {
    const message =
      (error as any)?.response?.data?.message || "Failed to fetch items";
    return rejectWithValue(message);
  }
});

/* ---------- GET SINGLE Product ---------- */
export const getSingleProduct = createAsyncThunk<
  any,
  string,
  { rejectValue: string }
>("item/getSingle", async (id, { rejectWithValue }) => {
  try {
    const loginSource = await getLoginSource();

    const endpoint =
      loginSource === "user_login"
        ? `/user/product/ProductDetails/${id}`
        : `/admin/product/ProductDetails/${id}`;

    const res = await authApi.get(endpoint);

    const data = res?.data?.data;

    return Array.isArray(data) ? data[0] : data;
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || "Failed to fetch item",
    );
  }
});

/* ---------- UPDATE Product ---------- */
export const updateProduct = createAsyncThunk<
  any,
  { id: string; payload: FormData },
  { rejectValue: string }
>("item/update", async ({ id, payload }, { rejectWithValue }) => {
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
        ? `/user/product/update/${id}`
        : `/admin/product/update/${id}`;

    const res = await authApi.post(endpoint, finalPayload);
    return res.data;
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || "Failed to update item",
    );
  }
});

/* ================= SLICE ================= */

const productSlice = createSlice({
  name: "item",
  initialState,
  reducers: {
    resetSingleItem(state) {
      state.singleItem = null;
      state.error = null;
    },
    clearItemError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder

      /* ---------- CREATE ---------- */
      .addCase(createProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createProduct.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(createProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || null;
      })

      /* ---------- GET ALL ---------- */
      .addCase(getAllProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload?.data || [];
        state.pagination = action.payload?.data?.pagination || null;
      })
      .addCase(getAllProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || null;
      })

      /* ---------- GET SINGLE ---------- */
      .addCase(getSingleProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getSingleProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.singleItem = action.payload;
      })
      .addCase(getSingleProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || null;
      })

      /* ---------- UPDATE ---------- */
      .addCase(updateProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProduct.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(updateProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || null;
      });
  },
});

export const { resetSingleItem, clearItemError } = productSlice.actions;
export default productSlice.reducer;
