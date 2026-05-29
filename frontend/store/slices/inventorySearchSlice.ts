import { authApi } from "@/utility/axiosConfig";
import siteConfig, { BASE_URL, getbusinessId } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosError } from "axios";

/* ---------------------- Types ---------------------- */

interface InventorySearchResponse {
  status: boolean;
  message: string;
  data: {
    items: any[];
  };
}

interface InventorySearchState {
  loading: boolean;
  items: any[];
  error: string | null;
}

/* ---------------------- Initial State ---------------------- */

const initialState: InventorySearchState = {
  loading: false,
  items: [],
  error: null,
};

/* ---------------------- SEARCH INVENTORY ---------------------- */

export const searchInventory = createAsyncThunk<
  InventorySearchResponse,
  { search: string; businessId: string },
  { rejectValue: string }
>("inventorySearch/search", async ({ search }, { rejectWithValue }) => {
  try {
    const businessId = await getbusinessId();
    const response = await authApi.get(
      `${BASE_URL}${siteConfig.INVENTORY_SEARCH}/${businessId}`,
      {
        params: { search },
      },
    );

    return response.data;
  } catch (err) {
    const axiosError = err as AxiosError<{ message: string }>;
    return rejectWithValue(
      axiosError.response?.data?.message || "Failed to search inventory",
    );
  }
});

/* ---------------------- Slice ---------------------- */

const inventorySearchSlice = createSlice({
  name: "inventorySearch",
  initialState,
  reducers: {
    clearInventorySearch: (state) => {
      state.items = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      /* SEARCH */
      .addCase(searchInventory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchInventory.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.data?.items || [];
      })
      .addCase(searchInventory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Inventory search failed";
      });
  },
});

export const { clearInventorySearch } = inventorySearchSlice.actions;
export default inventorySearchSlice.reducer;
